import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { toman } from "@/lib/format";

export const metadata: Metadata = { title: "سفارش ثبت شد", robots: { index: false, follow: false } };

export default async function OrderSuccessPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  await connection();
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({ where: { orderNumber }, include: { items: true } });
  if (!order) notFound();
  const rawShipping = order.shippingAddressJson;
  const shipping = rawShipping && typeof rawShipping === "object" && !Array.isArray(rawShipping) ? rawShipping as Record<string, unknown> : {};
  return <main className="order-success page-width">
    <section className="success-card"><div className="success-mark" aria-hidden="true">✓</div><p className="eyebrow">سفارش شما ثبت شد</p><h1>از خریدتان سپاسگزاریم.</h1><p>سفارش شما با موفقیت در سیستم ثبت شد. در این نسخه پرداخت آنلاین انجام نمی‌شود.</p><div className="success-order-number"><span>شماره سفارش</span><strong dir="ltr">{order.orderNumber}</strong></div>
      <div className="success-order-lines">{order.items.map((item) => <div key={item.id}><span>{item.productNameSnapshot} <small>× {item.quantity.toLocaleString("fa-IR")}</small></span><strong>{toman(Number(item.unitPrice) * item.quantity)}</strong></div>)}</div>
      <div className="checkout-total-row checkout-grand-total"><span>مبلغ سفارش</span><strong>{toman(order.totalAmount)}</strong></div>
      <p className="success-recipient">گیرنده: {typeof shipping.fullName === "string" ? shipping.fullName : "—"} · {typeof shipping.city === "string" ? shipping.city : ""}</p>
      {!order.userId && <div className="guest-account-cta"><p>می‌خواهید حساب کاربری بسازید تا سفارشات خود را پیگیری کنید؟</p><Link className="button button-primary" href={`/auth/register?orderNumber=${encodeURIComponent(order.orderNumber)}`}>ساخت حساب و پیگیری سفارش</Link><small>نام، ایمیل و شماره همراه سفارش برای تکمیل ثبت‌نام از پیش وارد می‌شود.</small></div>}
      <Link href="/food" className="button button-primary">بازگشت به فروشگاه</Link>
    </section>
  </main>;
}
