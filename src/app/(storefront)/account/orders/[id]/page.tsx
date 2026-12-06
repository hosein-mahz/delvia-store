import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer";
import { prisma } from "@/lib/prisma";
import { toman } from "@/lib/format";

export const metadata: Metadata = { title: "جزئیات سفارش" };
const statusLabel: Record<string, string> = { PENDING: "در انتظار پرداخت", PAID: "پرداخت‌شده", SHIPPED: "ارسال‌شده", DELIVERED: "تحویل‌شده", CANCELLED: "لغوشده", REFUNDED: "مستردشده" };

export default async function CustomerOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/auth/login");
  const { id } = await params;
  const order = await prisma.order.findFirst({ where: { id, userId: customer.id }, include: { items: { orderBy: { createdAt: "asc" } } } });
  if (!order) notFound();
  const raw = order.shippingAddressJson;
  const shipping = raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
  const shippingValue = (key: string) => typeof shipping[key] === "string" ? shipping[key] as string : "—";
  return <section className="account-panel"><Link href="/account/orders" className="text-link">→ بازگشت به سفارش‌ها</Link><p className="eyebrow account-detail-eyebrow">جزئیات خرید</p><h2 dir="ltr">{order.orderNumber}</h2><p className="account-order-meta">{order.createdAt.toLocaleDateString("fa-IR")} · {statusLabel[order.status] ?? order.status}</p><div className="account-order-lines">{order.items.map((item) => <div key={item.id}><span>{item.productNameSnapshot} × {item.quantity.toLocaleString("fa-IR")}</span><strong>{toman(Number(item.unitPrice) * item.quantity)}</strong></div>)}</div><div className="account-order-breakdown">{typeof shipping.subtotal === "string" && <div><span>جمع کالاها</span><strong>{toman(Number(shipping.subtotal))}</strong></div>}{typeof shipping.discountAmount === "string" && Number(shipping.discountAmount) > 0 && <div><span>تخفیف</span><strong>− {toman(Number(shipping.discountAmount))}</strong></div>}<div className="account-order-total"><span>مبلغ کل</span><strong>{toman(order.totalAmount)}</strong></div></div><div className="account-shipping"><h3>نشانی ارسال</h3><p>{shippingValue("fullName")} · {shippingValue("phone")}</p><p>{shippingValue("province")}، {shippingValue("city")}، {shippingValue("address")}</p><p>کد پستی: {shippingValue("postalCode")}</p></div></section>;
}
