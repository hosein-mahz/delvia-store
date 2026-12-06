"use server";

import bcrypt from "bcrypt";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const registrationSchema = z.object({
  name: z.string().trim().min(2, "نام را وارد کنید.").max(120),
  email: z.string().trim().email("ایمیل معتبر وارد کنید.").max(254).transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(25).default(""),
  password: z.string().min(8, "گذرواژه باید دست‌کم ۸ نویسه باشد.").max(100),
  passwordConfirm: z.string(),
  orderNumber: z.string().trim().max(64).optional(),
}).refine((values) => values.password === values.passwordConfirm, { path: ["passwordConfirm"], message: "تکرار گذرواژه با آن مطابقت ندارد." });

export type RegistrationResult = { success?: boolean; email?: string; error?: string };

function normalizePhone(value: string) {
  const persian = "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩";
  const latin = "01234567890123456789";
  return value.replace(/[۰-۹٠-٩]/g, (digit) => latin[persian.indexOf(digit)] || digit).replace(/\D/g, "");
}

export async function registerCustomer(formData: FormData): Promise<RegistrationResult> {
  const parsed = registrationSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "اطلاعات ثبت‌نام معتبر نیست." };
  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { email: parsed.data.email, name: parsed.data.name, phone: parsed.data.phone || null, passwordHash, role: "CUSTOMER" }, select: { id: true } });
      if (!parsed.data.orderNumber) return;
      const order = await tx.order.findUnique({ where: { orderNumber: parsed.data.orderNumber }, select: { id: true, userId: true, shippingAddressJson: true } });
      if (!order || order.userId) return;
      const raw = order.shippingAddressJson;
      const shipping = raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
      const orderPhone = typeof shipping.phone === "string" ? normalizePhone(shipping.phone) : "";
      const orderEmail = typeof shipping.email === "string" ? shipping.email.trim().toLowerCase() : "";
      const phoneMatches = Boolean(parsed.data.phone && orderPhone && normalizePhone(parsed.data.phone) === orderPhone);
      const emailMatches = !orderEmail || orderEmail === parsed.data.email;
      if (phoneMatches && emailMatches) {
        await tx.order.updateMany({ where: { id: order.id, userId: null }, data: { userId: user.id } });
      }
    });
    return { success: true, email: parsed.data.email };
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return { error: "این ایمیل پیش‌تر ثبت شده است." };
    console.error("Customer registration failed", error);
    return { error: "ثبت‌نام انجام نشد. دوباره تلاش کنید." };
  }
}
