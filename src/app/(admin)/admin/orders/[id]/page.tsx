import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/admin";
import { updateOrderStatus } from "@/app/(admin)/admin/orders/actions";

export const metadata: Metadata = { title: "جزئیات سفارش" };
const statuses = [
  ["PENDING", "در انتظار"], ["PAID", "پرداخت‌شده"], ["SHIPPED", "ارسال‌شده"],
  ["DELIVERED", "تحویل‌شده"], ["CANCELLED", "لغوشده"], ["REFUNDED", "مستردشده"],
] as const;

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true, user: { select: { email: true } } } });
  if (!order) notFound();
  const shipping = order.shippingAddressJson && typeof order.shippingAddressJson === "object" && !Array.isArray(order.shippingAddressJson) ? order.shippingAddressJson : {};
  const value = (key: string) => key in shipping && typeof shipping[key] === "string" ? shipping[key] as string : "—";
  const discountCode = value("discountCode");
  const discountAmount = value("discountAmount");
  return <div className="admin-page">
    <div className="admin-page-heading"><div><p className="admin-eyebrow">جزئیات سفارش</p><h1 dir="ltr">{order.orderNumber}</h1><p>ثبت‌شده در {order.createdAt.toLocaleString("fa-IR")}</p></div><Link href="/admin/orders" className="admin-secondary-button">→ بازگشت به سفارش‌ها</Link></div>
    <div className="order-admin-grid">
      <section className="admin-panel"><div className="panel-heading"><div><h2>اقلام سفارش</h2><p>{order.items.length.toLocaleString("fa-IR")} قلم</p></div></div><div className="table-scroll"><table className="admin-table"><thead><tr><th>محصول (هنگام ثبت)</th><th>قیمت واحد</th><th>تعداد</th><th>جمع</th></tr></thead><tbody>{order.items.map((item) => <tr key={item.id}><td><strong>{item.productNameSnapshot}</strong></td><td>{money(item.unitPrice)}</td><td>{item.quantity.toLocaleString("fa-IR")}</td><td>{money(Number(item.unitPrice) * item.quantity)}</td></tr>)}</tbody></table></div><div className="order-admin-total"><span>مبلغ نهایی سفارش</span><strong>{money(order.totalAmount)}</strong></div>{discountCode !== "—" && <p className="order-discount-note">کد تخفیف {discountCode} · مبلغ تخفیف {money(Number(discountAmount === "—" ? 0 : discountAmount))}</p>}</section>
      <div className="order-admin-side">
        <section className="admin-panel"><div className="panel-heading"><div><h2>وضعیت سفارش</h2><p>به‌روزرسانی وضعیت پردازش</p></div></div><form action={updateOrderStatus} className="order-status-form"><input type="hidden" name="id" value={order.id} /><label>وضعیت<select name="status" defaultValue={order.status}>{statuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label><button type="submit" className="admin-primary-button">ذخیره وضعیت</button></form></section>
        <section className="admin-panel"><div className="panel-heading"><div><h2>اطلاعات ارسال</h2><p>اطلاعات ثبت‌شده توسط مشتری</p></div></div><dl className="shipping-details"><div><dt>گیرنده</dt><dd>{value("fullName")}</dd></div><div><dt>تلفن</dt><dd dir="ltr">{value("phone")}</dd></div><div><dt>استان و شهر</dt><dd>{value("province")}، {value("city")}</dd></div><div><dt>نشانی کامل</dt><dd>{value("address")}</dd></div><div><dt>کد پستی</dt><dd dir="ltr">{value("postalCode")}</dd></div><div><dt>ایمیل حساب</dt><dd dir="ltr">{order.user?.email || "مهمان"}</dd></div></dl></section>
      </div>
    </div>
  </div>;
}
