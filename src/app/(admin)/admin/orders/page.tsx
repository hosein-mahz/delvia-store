import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/admin";

export const metadata: Metadata = { title: "سفارش‌ها" };
const statusLabels: Record<string, string> = { PENDING: "در انتظار", PAID: "پرداخت‌شده", SHIPPED: "ارسال‌شده", DELIVERED: "تحویل‌شده", CANCELLED: "لغوشده", REFUNDED: "مستردشده" };

export default async function OrdersPage() {
  await connection();
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" }, include: { user: { select: { email: true } }, _count: { select: { items: true } } } });
  return <div className="admin-page">
    <div className="admin-page-heading"><div><p className="admin-eyebrow">مدیریت فروش</p><h1>سفارش‌ها</h1><p>سفارش‌های ثبت‌شده و وضعیت فعلی آن‌ها.</p></div><span className="panel-badge">{orders.length.toLocaleString("fa-IR")} سفارش</span></div>
    <section className="admin-panel table-panel"><div className="table-scroll"><table className="admin-table"><thead><tr><th>شماره سفارش</th><th>مشتری</th><th>تاریخ</th><th>تعداد اقلام</th><th>مبلغ</th><th>وضعیت</th><th>جزئیات</th></tr></thead><tbody>{orders.length ? orders.map((order) => {
      const shipping = order.shippingAddressJson && typeof order.shippingAddressJson === "object" && !Array.isArray(order.shippingAddressJson) ? order.shippingAddressJson : null;
      const customerName = shipping && "fullName" in shipping && typeof shipping.fullName === "string" ? shipping.fullName : order.user?.email || "مهمان";
      return <tr key={order.id}><td className="table-strong" dir="ltr">{order.orderNumber}</td><td>{customerName}<small className="cell-sub">{shipping && "phone" in shipping && typeof shipping.phone === "string" ? shipping.phone : order.user?.email || ""}</small></td><td>{order.createdAt.toLocaleDateString("fa-IR")}</td><td>{order._count.items.toLocaleString("fa-IR")}</td><td>{money(order.totalAmount)}</td><td><span className={`status-pill status-${order.status.toLowerCase()}`}>{statusLabels[order.status] || order.status}</span></td><td><Link className="admin-text-link" href={`/admin/orders/${order.id}`}>مشاهده و مدیریت ←</Link></td></tr>;
    }) : <tr><td colSpan={7} className="table-empty">هنوز سفارشی ثبت نشده است.</td></tr>}</tbody></table></div></section>
  </div>;
}
