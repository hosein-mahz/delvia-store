import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/admin";
import { deleteDiscount } from "@/app/(admin)/admin/actions";
export const metadata: Metadata = { title: "تخفیف‌ها" };
export default async function DiscountsPage() {
  await connection();
  const discounts = await prisma.discount.findMany({ include: { product: true, category: true }, orderBy: { createdAt: "desc" } });
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">پیشنهادهای فروش</p><h1>تخفیف‌ها</h1><p>مدیریت تخفیف‌ها و پیشنهادهای فعال.</p></div><Link href="/admin/discounts/new" className="admin-primary-button">+ تخفیف تازه</Link></div><section className="admin-panel table-panel"><div className="table-scroll"><table className="admin-table"><thead><tr><th>کد</th><th>نوع</th><th>مقدار</th><th>اعمال‌شده روی</th><th>شروع / پایان</th><th>وضعیت</th><th>مدیریت</th></tr></thead><tbody>{discounts.length ? discounts.map((discount) => <tr key={discount.id}><td className="table-strong" dir="ltr">{discount.code || "—"}</td><td>{discount.type === "PERCENTAGE" ? "درصدی" : "مبلغ ثابت"}</td><td>{discount.type === "PERCENTAGE" ? `${Number(discount.value).toLocaleString("fa-IR")}٪` : money(discount.value)}</td><td>{discount.product?.faName || discount.category?.faName || "—"}</td><td>{discount.startsAt?.toLocaleDateString("fa-IR") || "بدون شروع"}<small className="cell-sub">{discount.endsAt?.toLocaleDateString("fa-IR") || "بدون پایان"}</small></td><td><span className={`status-pill ${discount.isActive ? "status-active" : "status-inactive"}`}>{discount.isActive ? "فعال" : "غیرفعال"}</span></td><td><div className="table-actions"><Link href={`/admin/discounts/${discount.id}/edit`}>ویرایش</Link><form action={deleteDiscount}><input type="hidden" name="id" value={discount.id} /><button className="danger-action">حذف</button></form></div></td></tr>) : <tr><td colSpan={7} className="table-empty">هنوز تخفیفی ثبت نشده است.</td></tr>}</tbody></table></div></section></div>;
}
