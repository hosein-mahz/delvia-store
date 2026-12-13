"use server";

import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/customer";

const cartLinesSchema = z.array(z.object({
  productId: z.string().min(1).max(64),
  quantity: z.number().int().min(1).max(99),
})).min(1).max(50).refine((lines) => new Set(lines.map((line) => line.productId)).size === lines.length, "سبد خرید نامعتبر است.");

type CartLine = z.infer<typeof cartLinesSchema>[number];
const persianDigits = "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩";
const westernDigits = "01234567890123456789";
function normalizeDigits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => westernDigits[persianDigits.indexOf(digit)] || digit);
}

const checkoutSchema = z.object({
  fullName: z.string().trim().min(3, "نام و نام خانوادگی را وارد کنید.").max(120),
  email: z.string().trim().max(254).refine((value) => !value || z.email().safeParse(value).success, "ایمیل معتبر وارد کنید.").transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(25).default(""),
  province: z.string().trim().max(80).default(""),
  city: z.string().trim().max(80).default(""),
  address: z.string().trim().max(500).default(""),
  postalCode: z.string().trim().default("").transform(normalizeDigits),
  discountCode: z.string().trim().max(40).default(""),
  savedAddressId: z.string().max(64).optional().transform((value) => value || undefined),
  saveAddress: z.enum(["yes"]).optional(),
  addressTitle: z.string().trim().max(60).default("خانه"),
}).superRefine((value, context) => {
  if (value.savedAddressId) return;
  if (value.province.length < 2) context.addIssue({ code: "custom", path: ["province"], message: "استان را وارد کنید." });
  if (value.city.length < 2) context.addIssue({ code: "custom", path: ["city"], message: "شهر را وارد کنید." });
  if (value.address.length < 10) context.addIssue({ code: "custom", path: ["address"], message: "نشانی کامل را وارد کنید." });
  if (!/^(?:\+98|0098|98|0)?9\d{9}$/.test(normalizeDigits(value.phone).replace(/[\s()-]/g, ""))) {
    context.addIssue({ code: "custom", path: ["phone"], message: "شماره تلفن همراه معتبر وارد کنید." });
  }
  if (!/^\d{10}$/.test(value.postalCode)) context.addIssue({ code: "custom", path: ["postalCode"], message: "کد پستی باید ۱۰ رقم باشد." });
});

type ProductForQuote = {
  id: string;
  faName: string;
  price: Prisma.Decimal;
  stock: number;
  categoryId: string;
  vertical: string;
};
type DiscountForQuote = { type: "PERCENTAGE" | "FIXED"; value: Prisma.Decimal; productId: string | null; categoryId: string | null };
type QuoteResult = { subtotal: Prisma.Decimal; discount: Prisma.Decimal; total: Prisma.Decimal };

function quoteFor(lines: CartLine[], products: ProductForQuote[], discount?: DiscountForQuote | null): QuoteResult {
  const byId = new Map(products.map((product) => [product.id, product]));
  const subtotal = lines.reduce((sum, line) => sum.plus(new Prisma.Decimal(byId.get(line.productId)!.price).mul(line.quantity)), new Prisma.Decimal(0));
  if (!discount) return { subtotal, discount: new Prisma.Decimal(0), total: subtotal };
  const eligibleSubtotal = lines.reduce((sum, line) => {
    const product = byId.get(line.productId)!;
    if (discount.productId !== product.id && discount.categoryId !== product.categoryId) return sum;
    return sum.plus(new Prisma.Decimal(product.price).mul(line.quantity));
  }, new Prisma.Decimal(0));
  const discountAmount = discount.type === "PERCENTAGE"
    ? eligibleSubtotal.mul(discount.value).div(100).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP)
    : discount.value;
  const cappedDiscount = Prisma.Decimal.min(discountAmount, eligibleSubtotal, subtotal);
  return { subtotal, discount: cappedDiscount, total: Prisma.Decimal.max(0, subtotal.minus(cappedDiscount)) };
}

async function findValidDiscount(code: string, now: Date) {
  return prisma.discount.findFirst({
    where: {
      isActive: true,
      code: { equals: code, mode: "insensitive" },
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    },
    orderBy: { createdAt: "desc" },
  });
}

async function loadProducts(lines: CartLine[]) {
  const products = await prisma.product.findMany({
    where: { id: { in: lines.map((line) => line.productId) }, isActive: true, status: "PUBLISHED" },
    select: { id: true, faName: true, price: true, stock: true, categoryId: true, vertical: true },
  });
  if (products.length !== lines.length) throw new Error("یک یا چند محصول دیگر در دسترس نیست. سبد خرید را تازه کنید.");
  for (const line of lines) {
    const product = products.find((item) => item.id === line.productId);
    if (!product || product.stock < line.quantity) throw new Error(`موجودی «${product?.faName || "محصول"}» برای تعداد درخواستی کافی نیست.`);
  }
  return products;
}

function parseLines(value: unknown): CartLine[] {
  let decoded: unknown = value;
  if (typeof value === "string") {
    try { decoded = JSON.parse(value); } catch { throw new Error("سبد خرید معتبر نیست."); }
  }
  const parsed = cartLinesSchema.safeParse(decoded);
  if (!parsed.success) throw new Error("سبد خرید خالی یا نامعتبر است.");
  return parsed.data;
}

export type CartQuoteState = { ok: boolean; message?: string; subtotal?: string; discountAmount?: string; total?: string; discountCode?: string };

export async function checkCartDiscount(code: string, rawLines: unknown): Promise<CartQuoteState> {
  try {
    const lines = parseLines(rawLines);
    const products = await loadProducts(lines);
    const normalizedCode = code.trim();
    let discount: DiscountForQuote | null = null;
    if (normalizedCode) {
      const found = await findValidDiscount(normalizedCode, new Date());
      if (!found) return { ok: false, message: "کد تخفیف نامعتبر یا منقضی شده است." };
      discount = { type: found.type, value: found.value, productId: found.productId, categoryId: found.categoryId };
      const quote = quoteFor(lines, products, discount);
      if (quote.discount.lte(0)) return { ok: false, message: "این کد تخفیف برای محصولات سبد شما قابل استفاده نیست." };
      return { ok: true, subtotal: quote.subtotal.toString(), discountAmount: quote.discount.toString(), total: quote.total.toString(), discountCode: found.code || normalizedCode };
    }
    const quote = quoteFor(lines, products);
    return { ok: true, subtotal: quote.subtotal.toString(), discountAmount: "0", total: quote.total.toString() };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "بررسی سبد خرید انجام نشد. دوباره تلاش کنید." };
  }
}

export type CheckoutActionState = { error?: string; orderNumber?: string };

export async function placeOrder(_previous: CheckoutActionState, formData: FormData): Promise<CheckoutActionState> {
  const parsed = checkoutSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "اطلاعات ارسال معتبر نیست." };

  let lines: CartLine[];
  try {
    lines = parseLines(formData.get("cartItems"));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "سبد خرید معتبر نیست." };
  }

  const address = parsed.data;
  const code = address.discountCode.trim();
  const customer = await getCurrentCustomer();
  if (address.saveAddress && !customer) return { error: "برای ذخیره نشانی، ابتدا وارد حساب مشتری شوید." };
  let savedAddress: { province: string; city: string; fullAddress: string; postalCode: string; phone: string } | null = null;
  if (address.savedAddressId) {
    if (!customer) return { error: "برای استفاده از نشانی ذخیره‌شده وارد حساب شوید." };
    savedAddress = await prisma.address.findFirst({ where: { id: address.savedAddressId, userId: customer.id }, select: { province: true, city: true, fullAddress: true, postalCode: true, phone: true } });
    if (!savedAddress) return { error: "نشانی انتخاب‌شده در حساب شما پیدا نشد." };
  }
  const shipping = savedAddress ? {
    ...address,
    province: savedAddress.province,
    city: savedAddress.city,
    address: savedAddress.fullAddress,
    postalCode: normalizeDigits(savedAddress.postalCode),
    phone: normalizeDigits(savedAddress.phone),
  } : address;
  try {
    const orderNumber = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: lines.map((line) => line.productId) }, isActive: true, status: "PUBLISHED" },
        select: { id: true, faName: true, price: true, stock: true, categoryId: true, vertical: true },
      });
      if (products.length !== lines.length) throw new Error("یک یا چند محصول دیگر در دسترس نیست. سبد خرید را بررسی کنید.");
      for (const line of lines) {
        const product = products.find((item) => item.id === line.productId);
        if (!product || product.stock < line.quantity) throw new Error(`موجودی «${product?.faName || "محصول"}» برای تعداد درخواستی کافی نیست.`);
      }

      let discount: DiscountForQuote | null = null;
      if (code) {
        const found = await tx.discount.findFirst({
          where: {
            isActive: true,
            code: { equals: code, mode: "insensitive" },
            AND: [
              { OR: [{ startsAt: null }, { startsAt: { lte: new Date() } }] },
              { OR: [{ endsAt: null }, { endsAt: { gte: new Date() } }] },
            ],
          },
          orderBy: { createdAt: "desc" },
        });
        if (!found) throw new Error("کد تخفیف نامعتبر یا منقضی شده است.");
        discount = { type: found.type, value: found.value, productId: found.productId, categoryId: found.categoryId };
      }

      const quote = quoteFor(lines, products, discount);
      if (discount && quote.discount.lte(0)) throw new Error("این کد تخفیف برای محصولات سبد شما قابل استفاده نیست.");
      for (const line of lines) {
        const updated = await tx.product.updateMany({
          where: { id: line.productId, isActive: true, status: "PUBLISHED", stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity } },
        });
        if (updated.count !== 1) throw new Error("موجودی یکی از محصولات همین حالا تغییر کرده است. سبد خرید را بررسی کنید.");
      }

      const number = `DLV-${Date.now().toString(36).toUpperCase()}-${randomBytes(12).toString("hex").toUpperCase()}`;
      const created = await tx.order.create({
        data: {
          orderNumber: number,
          userId: customer?.id,
          totalAmount: quote.total,
          currency: "IRR",
          shippingAddressJson: {
            fullName: shipping.fullName,
            email: shipping.email || null,
            phone: normalizeDigits(shipping.phone),
            province: shipping.province,
            city: shipping.city,
            address: shipping.address,
            postalCode: shipping.postalCode,
            discountCode: code || null,
            subtotal: quote.subtotal.toString(),
            discountAmount: quote.discount.toString(),
          },
        },
        select: { id: true, orderNumber: true },
      });
      await tx.orderItem.createMany({
        data: lines.map((line) => {
          const product = products.find((item) => item.id === line.productId)!;
          return { orderId: created.id, productId: product.id, quantity: line.quantity, unitPrice: product.price, productNameSnapshot: product.faName };
        }),
      });
      if (customer && address.saveAddress && !savedAddress) {
        await tx.address.create({ data: { userId: customer.id, title: address.addressTitle || "خانه", province: shipping.province, city: shipping.city, fullAddress: shipping.address, postalCode: shipping.postalCode, phone: normalizeDigits(shipping.phone) } });
      }
      return created.orderNumber;
    });

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/reports");
    revalidatePath("/account/orders");
    revalidatePath("/account/addresses");
    revalidatePath("/food");
    return { orderNumber };
  } catch (error) {
    console.error("Order creation failed", error);
    return { error: error instanceof Error ? error.message : "ثبت سفارش انجام نشد. لطفاً دوباره تلاش کنید." };
  }
}
