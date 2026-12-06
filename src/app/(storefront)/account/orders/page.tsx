import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer";
import { prisma } from "@/lib/prisma";
import { toman } from "@/lib/format";

export const metadata: Metadata = { title: "سفارش‌های من" };
const statusLabel: Record<string, string> = { PENDING: "در انتظار", PAID: "پرداخت‌شده", SHIPPED: "ارسال‌شده", DELIVERED: "تحویل‌شده", CANCELLED: "لغوشده", REFUNDED: "مستردشده" };
const statusClass: Record<string, string> = { PENDING: "pending", PAID: "paid", SHIPPED: "shipped", DELIVERED: "delivered", CANCELLED: "cancelled", REFUNDED: "refunded" };

export default async function CustomerOrdersPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/auth/login");
  const orders = await prisma.order.findMany({ where: { userId: customer.id }, orderBy: { createdAt: "desc" }, select: { id: true, orderNumber: true, createdAt: true, totalAmount: true, status: true } });
  return <section className="account-panel"><p className="eyebrow">خریدهای شما</p><h2>سفارش‌های من</h2>{orders.length ? <div className="account-table-wrap"><table className="account-orders-table"><thead><tr><th>شماره سفارش</th><th>تاریخ</th><th>مبلغ کل</th><th>وضعیت</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><Link href={`/account/orders/${order.id}`} dir="ltr">{order.orderNumber}</Link></td><td>{order.createdAt.toLocaleDateString("fa-IR")}</td><td>{toman(order.totalAmount)}</td><td><span className={`order-status-badge status-${statusClass[order.status] ?? "other"}`}>{statusLabel[order.status] ?? order.status}</span></td></tr>)}</tbody></table></div> : <div className="account-empty"><p>هنوز سفارشی در حساب شما ثبت نشده است.</p><Link href="/food" className="text-link">مشاهده محصولات فروشگاه</Link></div>}</section>;
}
