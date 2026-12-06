"use server";

import bcrypt from "bcrypt";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentCustomer } from "@/lib/customer";
import { prisma } from "@/lib/prisma";

export type AccountActionState = { success?: string; error?: string };

const profileSchema = z.object({
  firstName: z.string().trim().min(1, "نام را وارد کنید.").max(60),
  lastName: z.string().trim().max(60).optional().default(""),
  email: z.string().trim().email("ایمیل معتبر وارد کنید.").max(254).transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(25).refine((value) => !value || /^(?:\+98|0098|98|0)?[9۹٩][0-9۰-۹٠-٩]{9}$/.test(value.replace(/[\s()-]/g, "")), "شماره همراه معتبر وارد کنید."),
});
const passwordSchema = z.object({
  currentPassword: z.string().min(1, "گذرواژه فعلی را وارد کنید."),
  newPassword: z.string().min(8, "گذرواژه جدید باید دست‌کم ۸ نویسه باشد.").max(100),
  confirmPassword: z.string(),
}).refine((values) => values.newPassword === values.confirmPassword, { path: ["confirmPassword"], message: "تکرار گذرواژه جدید مطابقت ندارد." });
const addressSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "عنوان نشانی را وارد کنید.").max(60),
  province: z.string().trim().min(2, "استان را وارد کنید.").max(80),
  city: z.string().trim().min(2, "شهر را وارد کنید.").max(80),
  fullAddress: z.string().trim().min(10, "نشانی کامل را وارد کنید.").max(500),
  postalCode: z.string().trim().min(5, "کد پستی را وارد کنید.").max(20),
  phone: z.string().trim().min(10, "شماره تلفن معتبر وارد کنید.").max(25),
});

export async function updateProfile(_previous: AccountActionState, formData: FormData): Promise<AccountActionState> {
  const customer = await getCurrentCustomer();
  if (!customer) return { error: "برای ویرایش حساب وارد شوید." };
  const parsed = profileSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "اطلاعات پروفایل معتبر نیست." };
  const emailOwner = await prisma.user.findFirst({ where: { email: parsed.data.email, id: { not: customer.id } }, select: { id: true } });
  if (emailOwner) return { error: "این ایمیل برای حساب دیگری ثبت شده است." };
  try {
    await prisma.user.update({ where: { id: customer.id }, data: { name: `${parsed.data.firstName} ${parsed.data.lastName}`.trim(), email: parsed.data.email, phone: parsed.data.phone || null } });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return { error: "این ایمیل برای حساب دیگری ثبت شده است." };
    throw error;
  }
  revalidatePath("/account"); revalidatePath("/account/profile"); revalidatePath("/checkout");
  return { success: "اطلاعات حساب به‌روز شد." };
}

export async function changePassword(_previous: AccountActionState, formData: FormData): Promise<AccountActionState> {
  const customer = await getCurrentCustomer();
  if (!customer) return { error: "برای تغییر گذرواژه وارد حساب شوید." };
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "اطلاعات گذرواژه معتبر نیست." };
  const current = await prisma.user.findFirst({ where: { id: customer.id, role: "CUSTOMER" }, select: { passwordHash: true } });
  if (!current?.passwordHash || !(await bcrypt.compare(parsed.data.currentPassword, current.passwordHash))) return { error: "گذرواژه فعلی صحیح نیست." };
  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.user.update({ where: { id: customer.id }, data: { passwordHash } });
  return { success: "گذرواژه با موفقیت تغییر کرد." };
}

export async function saveAddress(_previous: AccountActionState, formData: FormData): Promise<AccountActionState> {
  const customer = await getCurrentCustomer();
  if (!customer) return { error: "برای مدیریت نشانی‌ها وارد شوید." };
  const parsed = addressSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "اطلاعات نشانی معتبر نیست." };
  const { id, ...data } = parsed.data;
  if (id) {
    const result = await prisma.address.updateMany({ where: { id, userId: customer.id }, data });
    if (!result.count) return { error: "نشانی پیدا نشد یا اجازه ویرایش آن را ندارید." };
  } else {
    await prisma.address.create({ data: { ...data, userId: customer.id } });
  }
  revalidatePath("/account/addresses"); revalidatePath("/checkout");
  return { success: id ? "نشانی ویرایش شد." : "نشانی ذخیره شد." };
}

export async function deleteAddress(formData: FormData) {
  const customer = await getCurrentCustomer();
  const id = z.string().cuid().safeParse(formData.get("id"));
  if (!customer || !id.success) return;
  await prisma.address.deleteMany({ where: { id: id.data, userId: customer.id } });
  revalidatePath("/account/addresses"); revalidatePath("/checkout");
}
