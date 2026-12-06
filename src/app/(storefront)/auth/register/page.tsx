import type { Metadata } from "next";
import { connection } from "next/server";
import { CustomerRegisterForm } from "@/components/customer-register-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "ثبت‌نام مشتریان", robots: { index: false, follow: false } };

type RegisterPageProps = { searchParams: Promise<{ orderNumber?: string | string[] }> };

export default async function CustomerRegisterPage({ searchParams }: RegisterPageProps) {
  await connection();
  const query = await searchParams;
  const orderNumber = typeof query.orderNumber === "string" && query.orderNumber.length <= 64 ? query.orderNumber : "";
  let initial = { name: "", email: "", phone: "" };
  if (orderNumber) {
    const order = await prisma.order.findUnique({ where: { orderNumber }, select: { userId: true, shippingAddressJson: true } });
    if (order && !order.userId) {
      const raw = order.shippingAddressJson;
      const shipping = raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
      initial = {
        name: typeof shipping.fullName === "string" ? shipping.fullName : "",
        email: typeof shipping.email === "string" ? shipping.email : "",
        phone: typeof shipping.phone === "string" ? shipping.phone : "",
      };
    }
  }
  return <main className="customer-auth-page page-width" dir="rtl"><section className="customer-auth-card"><p className="eyebrow">ساخت حساب مشتری</p><h1>ثبت‌نام در دلویا</h1><p>برای پیگیری سفارش و ذخیره نشانی‌ها حساب بسازید.</p><CustomerRegisterForm initialName={initial.name} initialEmail={initial.email} initialPhone={initial.phone} orderNumber={orderNumber} /></section></main>;
}
