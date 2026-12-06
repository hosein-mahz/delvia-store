import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/admin";

export const metadata: Metadata = { title: "داشبورد" };
export default async function AdminDashboard() {
  await connection();
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const [revenue, orders, activeProducts, activeDiscounts, recentOrders, lastWeekOrders] = await Promise.all([
    prisma.order.aggregate({ where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } }, _sum: { totalAmount: true } }),
    prisma.order.count(), prisma.product.count({ where: { isActive: true } }), prisma.discount.count({ where: { isActive: true } }),
    prisma.order.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { user: true, _count: { select: { items: true } } } }),
    prisma.order.findMany({ where: { createdAt: { gte: weekStart } }, select: { createdAt: true, totalAmount: true, status: true }, orderBy: { createdAt: "asc" } }),
  ]);
  const stats = [["فروش کل", money(revenue._sum.totalAmount), "مجموع سفارش‌های موفق", "↗"], ["سفارش‌ها", orders.toLocaleString("fa-IR"), "در تمام دوره‌ها", "▤"], ["محصولات فعال", activeProducts.toLocaleString("fa-IR"), "در ویترین فروشگاه", "◇"], ["تخفیف‌های فعال", activeDiscounts.toLocaleString("fa-IR"), "کدها و پیشنهادها", "%"]];
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">نگاهی سریع به فروشگاه</p><h1>داشبورد</h1><p>عملکرد دلویا را از یک نمای کلی دنبال کنید.</p></div><Link href="/admin/products/new" className="admin-primary-button">+ محصول تازه</Link></div>
    <section className="stats-grid">{stats.map(([label, value, note, icon]) => <article className="stat-card" key={label}><div className="stat-icon">{icon}</div><span>{label}</span><strong>{value}</strong><small>{note}</small></article>)}</section>
    <section className="admin-panel"><div className="panel-heading"><div><h2>فروش هفت روز گذشته</h2><p>بر اساس وضعیت سفارش و مبلغ ثبت‌شده</p></div><span className="panel-badge">۷ روز اخیر</span></div><div className="sales-bars">{Array.from({ length: 7 }, (_, i) => { const date = new Date(); date.setDate(date.getDate() - 6 + i); const dayOrders = lastWeekOrders.filter((order) => order.createdAt.toDateString() === date.toDateString() && ["PAID", "SHIPPED", "DELIVERED"].includes(order.status)); const sum = dayOrders.reduce((total, order) => total + Number(order.totalAmount), 0); const max = Math.max(...lastWeekOrders.map((order) => Number(order.totalAmount)), 1); return <div className="sales-day" key={date.toISOString()}><span className="bar-value">{sum ? money(sum) : "—"}</span><div className="bar-track"><i style={{ height: `${sum ? Math.max(8, Math.min(100, (sum / max) * 100)) : 3}%` }} /></div><span>{date.toLocaleDateString("fa-IR", { weekday: "short" })}</span></div>; })}</div></section>
    <section className="admin-panel"><div className="panel-heading"><div><h2>آخرین سفارش‌ها</h2><p>۵ سفارش تازه ثبت‌شده</p></div><Link className="admin-text-link" href="/admin/orders">مدیریت سفارش‌ها ←</Link></div><div className="table-scroll"><table className="admin-table"><thead><tr><th>شماره سفارش</th><th>مشتری</th><th>تاریخ</th><th>مبلغ</th><th>وضعیت</th></tr></thead><tbody>{recentOrders.length ? recentOrders.map((order) => { const shipping = order.shippingAddressJson && typeof order.shippingAddressJson === "object" && !Array.isArray(order.shippingAddressJson) ? order.shippingAddressJson : null; const customerName = shipping && "fullName" in shipping && typeof shipping.fullName === "string" ? shipping.fullName : order.user?.email || "مهمان"; return <tr key={order.id}><td className="table-strong">{order.orderNumber}</td><td>{customerName}<small className="cell-sub">{order._count.items.toLocaleString("fa-IR")} قلم</small></td><td>{order.createdAt.toLocaleDateString("fa-IR")}</td><td>{money(order.totalAmount)}</td><td><span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status}</span></td></tr>; }) : <tr><td colSpan={5} className="table-empty">هنوز سفارشی ثبت نشده است.</td></tr>}</tbody></table></div></section>
  </div>;
}
