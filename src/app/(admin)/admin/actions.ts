"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Prisma } from "@prisma/client";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !["OWNER", "ADMIN"].includes(session.user.role)) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  if (!user || !["OWNER", "ADMIN"].includes(user.role)) redirect("/login");
  return session.user;
}
const idOrEmpty = z.string().trim().optional().default("");
const productSchema = z.object({
  id: idOrEmpty, faName: z.string().trim().min(1), enName: z.string().trim().min(1), slug: z.string().trim().min(1).regex(/^[a-z0-9-]+$/),
  descriptionFa: z.string().trim().default(""), descriptionEn: z.string().trim().default(""), price: z.coerce.number().nonnegative(),
  compareAtPrice: z.union([z.literal(""), z.coerce.number().nonnegative()]).optional(), stock: z.coerce.number().int().nonnegative(),
  categoryId: z.string().min(1), vertical: z.enum(["food", "apparel", "beauty"]), originCountry: z.string().trim().default(""),
  dietaryAttributes: z.string().default(""), shelfLife: z.string().trim().default(""), shippingRestrictions: z.string().trim().default(""),
  perceivedValueNotes: z.string().trim().default(""), targetCustomerPsychology: z.string().trim().default(""), salesAngle: z.string().trim().default(""), images: z.string().default(""), isActive: z.string().optional(),
});
const categorySchema = z.object({ id: idOrEmpty, faName: z.string().trim().min(1), enName: z.string().trim().min(1), slug: z.string().min(1).regex(/^[a-z0-9-]+$/), vertical: z.enum(["food", "apparel", "beauty"]), parentId: z.string().optional().default(""), descriptionFa: z.string().trim().default(""), isActive: z.string().optional() });
const discountSchema = z.object({ id: idOrEmpty, code: z.string().trim().default(""), type: z.enum(["PERCENTAGE", "FIXED"]), value: z.coerce.number().positive(), productId: z.string().default(""), categoryId: z.string().default(""), startsAt: z.string().default(""), endsAt: z.string().default(""), isActive: z.string().optional() }).refine((v) => !(v.productId && v.categoryId), { message: "انتخاب محصول یا دسته‌بندی، فقط یکی مجاز است" });
const brandFields = z.object({ faName: z.string().trim().min(1), enName: z.string().trim().min(1), pronunciationFa: z.string().trim().default(""), pronunciationEn: z.string().trim().default(""), prefixFa: z.string().trim().default(""), prefixEn: z.string().trim().default(""), taglineFa: z.string().trim().default(""), taglineEn: z.string().trim().default(""), primary: z.string().trim().default(""), accent: z.string().trim().default(""), background: z.string().trim().default(""), foreground: z.string().trim().default("") });
const subBrandFields = z.object({ faName: z.string().trim().min(1), enName: z.string().trim().min(1), prefixFa: z.string().trim().default(""), prefixEn: z.string().trim().default(""), taglineFa: z.string().trim().default(""), taglineEn: z.string().trim().default("") });
const entries = (data: FormData) => Object.fromEntries(data.entries());
const nullable = (value: string) => value.trim() || null;
const revalidateAdmin = (...paths: string[]) => { for (const path of paths) revalidatePath(path); };

export async function saveProduct(data: FormData) {
  await requireAdmin();
  const parsed = productSchema.safeParse(entries(data));
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "اطلاعات محصول معتبر نیست.");
  const v = parsed.data;
  const category = await prisma.category.findUnique({ where: { id: v.categoryId }, select: { vertical: true, isActive: true } });
  if (!category || category.vertical !== v.vertical) throw new Error("دسته‌بندی باید به همان خط محصول تعلق داشته باشد.");
  if (!category.isActive) throw new Error("امکان افزودن محصول به دسته‌بندی غیرفعال نیست.");
  const images = v.images.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
  const payload: Prisma.ProductUncheckedCreateInput = { faName: v.faName, enName: v.enName, slug: v.slug, descriptionFa: v.descriptionFa || v.faName, descriptionEn: v.descriptionEn || v.enName, price: v.price, compareAtPrice: v.compareAtPrice === "" || v.compareAtPrice == null ? null : v.compareAtPrice, stock: v.stock, categoryId: v.categoryId, vertical: v.vertical, originCountry: nullable(v.originCountry), dietaryAttributes: v.dietaryAttributes.split(",").map((s) => s.trim()).filter(Boolean), shelfLife: nullable(v.shelfLife), shippingRestrictions: nullable(v.shippingRestrictions), perceivedValueNotes: nullable(v.perceivedValueNotes), targetCustomerPsychology: nullable(v.targetCustomerPsychology), salesAngle: nullable(v.salesAngle), imagesJson: images, isActive: v.isActive === "on" };
  if (v.id) await prisma.product.update({ where: { id: v.id }, data: payload });
  else await prisma.product.create({ data: payload });
  revalidateAdmin("/admin", "/admin/products", "/food");
  redirect("/admin/products");
}

export async function toggleProduct(data: FormData) {
  await requireAdmin();
  const id = String(data.get("id") || "");
  const product = await prisma.product.findUniqueOrThrow({ where: { id } });
  await prisma.product.update({ where: { id }, data: { isActive: !product.isActive } });
  revalidateAdmin("/admin/products", "/food");
}

export type CategoryActionState = { error?: string };

export async function saveCategory(_previousState: CategoryActionState, data: FormData): Promise<CategoryActionState> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(entries(data));
  if (!parsed.success) {
    const slugIssue = parsed.error.issues.find((issue) => issue.path.includes("slug"));
    return { error: slugIssue ? "نامک (slug) باید فقط شامل حروف کوچک انگلیسی، اعداد و خط تیره باشد. مثال: chocolate" : "اطلاعات دسته‌بندی کامل یا معتبر نیست. لطفاً فیلدها را بررسی کنید." };
  }
  const v = parsed.data;
  const parentId = v.parentId && v.parentId !== v.id ? v.parentId : null;
  if (parentId) {
    const parent = await prisma.category.findUnique({ where: { id: parentId }, select: { vertical: true } });
    if (!parent || parent.vertical !== v.vertical) return { error: "دسته مادر باید در همان خط برند باشد." };
  }
  const payload: Prisma.CategoryUncheckedCreateInput = { faName: v.faName, enName: v.enName, slug: v.slug, vertical: v.vertical, parentId, descriptionFa: nullable(v.descriptionFa), isActive: v.isActive === "on" };
  try {
    if (v.id) await prisma.category.update({ where: { id: v.id }, data: payload });
    else await prisma.category.create({ data: payload });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return { error: "این نامک قبلاً برای همین خط برند استفاده شده است." };
    console.error("Unable to save category", error);
    return { error: "ذخیره دسته‌بندی انجام نشد. لطفاً اطلاعات را بررسی و دوباره تلاش کنید." };
  }
  revalidateAdmin("/admin", "/admin/categories", "/food");
  redirect("/admin/categories");
}

export async function toggleCategory(data: FormData) {
  await requireAdmin();
  const id = String(data.get("id") || "");
  const category = await prisma.category.findUniqueOrThrow({ where: { id } });
  await prisma.category.update({ where: { id }, data: { isActive: !category.isActive } });
  revalidateAdmin("/admin/categories", "/food");
}

export async function saveDiscount(data: FormData) {
  await requireAdmin();
  const parsed = discountSchema.safeParse(entries(data));
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "اطلاعات تخفیف معتبر نیست.");
  const v = parsed.data;
  const productId = v.productId || null;
  const categoryId = v.categoryId || null;
  if (productId && !(await prisma.product.findUnique({ where: { id: productId }, select: { id: true } }))) throw new Error("محصول انتخاب‌شده وجود ندارد.");
  if (categoryId && !(await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } }))) throw new Error("دسته‌بندی انتخاب‌شده وجود ندارد.");
  if (!productId && !categoryId) throw new Error("تخفیف باید به یک محصول یا دسته‌بندی متصل باشد.");
  if (v.startsAt && v.endsAt && new Date(v.endsAt) <= new Date(v.startsAt)) throw new Error("زمان پایان باید بعد از زمان شروع باشد.");
  const payload: Prisma.DiscountUncheckedCreateInput = { code: nullable(v.code), type: v.type, value: v.value, productId, categoryId, startsAt: v.startsAt ? new Date(v.startsAt) : null, endsAt: v.endsAt ? new Date(v.endsAt) : null, isActive: v.isActive === "on" };
  if (v.id) await prisma.discount.update({ where: { id: v.id }, data: payload });
  else await prisma.discount.create({ data: payload });
  revalidateAdmin("/admin", "/admin/discounts", "/food");
  redirect("/admin/discounts");
}

export async function deleteDiscount(data: FormData) {
  await requireAdmin();
  await prisma.discount.delete({ where: { id: String(data.get("id") || "") } });
  revalidateAdmin("/admin/discounts", "/admin");
}

export async function saveBrands(data: FormData) {
  await requireAdmin();
  const parsed = brandFields.safeParse(entries(data));
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "اطلاعات برند معتبر نیست.");
  const v = parsed.data;
  const colorsJson = { primary: v.primary, accent: v.accent, background: v.background, foreground: v.foreground };
  const master = await prisma.brand.upsert({ where: { vertical: "master" }, update: { faName: v.faName, enName: v.enName, pronunciationFa: v.pronunciationFa, pronunciationEn: v.pronunciationEn, taglineFa: v.taglineFa, taglineEn: v.taglineEn, lockupFa: `${v.faName} / ${v.enName}`, lockupEn: `${v.enName} / D monogram`, colorsJson }, create: { vertical: "master", faName: v.faName, enName: v.enName, pronunciationFa: v.pronunciationFa, pronunciationEn: v.pronunciationEn, lockupFa: `${v.faName} / ${v.enName}`, lockupEn: `${v.enName} / D monogram`, prefixFa: "", prefixEn: "", taglineFa: v.taglineFa, taglineEn: v.taglineEn, monogram: "D", colorsJson } });
  for (const vertical of ["food", "apparel", "beauty"] as const) {
    const subBrand = subBrandFields.safeParse({
      faName: data.get(`${vertical}.faName`), enName: data.get(`${vertical}.enName`),
      prefixFa: data.get(`${vertical}.prefixFa`), prefixEn: data.get(`${vertical}.prefixEn`),
      taglineFa: data.get(`${vertical}.taglineFa`), taglineEn: data.get(`${vertical}.taglineEn`),
    });
    if (!subBrand.success) throw new Error(subBrand.error.issues[0]?.message || `اطلاعات زیربرند ${vertical} معتبر نیست.`);
    const { faName, enName, prefixFa, prefixEn, taglineFa, taglineEn } = subBrand.data;
    await prisma.brand.upsert({ where: { vertical }, update: { parentId: master.id, faName, enName, prefixFa, prefixEn, taglineFa, taglineEn, lockupFa: `${prefixFa} ${faName}`.trim(), lockupEn: `${prefixEn} ${enName}`.trim(), colorsJson }, create: { vertical, parentId: master.id, faName, enName, pronunciationFa: "", pronunciationEn: "", prefixFa, prefixEn, taglineFa, taglineEn, lockupFa: `${prefixFa} ${faName}`.trim(), lockupEn: `${prefixEn} ${enName}`.trim(), monogram: "", colorsJson } });
  }
  revalidateAdmin("/admin/brands", "/admin", "/", "/food");
  redirect("/admin/brands");
}
