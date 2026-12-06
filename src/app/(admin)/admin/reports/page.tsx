import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/admin";
export const metadata: Metadata = { title: "گزارش‌ها" };
export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ start?: string; end?: string }> }) {
  await connection();
  const params = await searchParams;
  const now = new Date();
  const defaultStart = new Date(now);
  defaultStart.setDate(defaultStart.getDate() - 30);
  const start = params.start ? new Date(params.start) : defaultStart;
  const end = params.end ? new Date(`${params.end}T23:59:59.999`) : now;
  const createdAt = { gte: start, lte: end };
  const [summary, products] = await Promise.all([
    prisma.order.aggregate({ where: { createdAt, status: { in: ["PAID", "SHIPPED", "DELIVERED"] } }, _sum: { totalAmount: true }, _count: { id: true }, _avg: { totalAmount: true } }),
    prisma.orderItem.groupBy({ by: ["productId", "productNameSnapshot"], where: { order: { createdAt, status: { in: ["PAID", "SHIPPED", "DELIVERED"] } } }, _sum: { quantity: true, unitPrice: true }, orderBy: { _sum: { quantity: "desc" } }, take: 10 }),
  ]);
  const exportUrl = `/admin/reports/export?start=${encodeURIComponent(params.start || start.toISOString().slice(0, 10))}&end=${encodeURIComponent(params.end || end.toISOString().slice(0, 10))}`;
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">تحلیل عملکرد</p><h1>گزارش فروش</h1><p>درآمد سفارش‌های موفق و پرفروش‌ترین محصولات را ببینید.</p></div><a href={exportUrl} className="admin-primary-button">↓ خروجی CSV</a></div><form action="/admin/reports" className="admin-filters report-date-filter"><label>از تاریخ<input type="date" name="start" defaultValue={params.start || start.toISOString().slice(0, 10)} /></label><label>تا تاریخ<input type="date" name="end" defaultValue={params.end || end.toISOString().slice(0, 10)} /></label><button className="admin-secondary-button">نمایش گزارش</button></form>
    <section className="stats-grid report-stats"><article className="stat-card"><div className="stat-icon">↗</div><span>مجموع درآمد</span><strong>{money(summary._sum.totalAmount)}</strong><small>سفارش‌های تکمیل‌شده</small></article><article className="stat-card"><div className="stat-icon">▤</div><span>تعداد سفارش</span><strong>{summary._count.id.toLocaleString("fa-IR")}</strong><small>در بازه انتخابی</small></article><article className="stat-card"><div className="stat-icon">◉</div><span>میانگین سفارش</span><strong>{money(summary._avg.totalAmount)}</strong><small>میانگین مبلغ سفارش موفق</small></article></section>
    <section className="admin-panel table-panel"><div className="panel-heading"><div><h2>۱۰ محصول پرفروش</h2><p>بر اساس تعداد اقلام فروخته‌شده در بازه زمانی</p></div></div><div className="table-scroll"><table className="admin-table"><thead><tr><th>#</th><th>محصول</th><th>تعداد فروخته‌شده</th></tr></thead><tbody>{products.length ? products.map((item, index) => <tr key={item.productId}><td>{(index + 1).toLocaleString("fa-IR")}</td><td><strong>{item.productNameSnapshot}</strong></td><td>{(item._sum.quantity || 0).toLocaleString("fa-IR")}</td></tr>) : <tr><td colSpan={3} className="table-empty">در این بازه فروش ثبت نشده است.</td></tr>}</tbody></table></div></section><p className="report-note">این گزارش فقط سفارش‌های پرداخت‌شده، ارسال‌شده و تحویل‌شده را در درآمد محاسبه می‌کند. <Link href="/admin">بازگشت به داشبورد ←</Link></p>
  </div>;
}
