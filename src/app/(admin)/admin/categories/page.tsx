import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { toggleCategory } from "@/app/(admin)/admin/actions";
export const metadata: Metadata = { title: "دسته‌بندی‌ها" };
export default async function CategoriesPage() {
  await connection();
  const categories = await prisma.category.findMany({ include: { parent: true, _count: { select: { products: true } } }, orderBy: [{ vertical: "asc" }, { sortOrder: "asc" }, { faName: "asc" }] });
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">ساختار فروشگاه</p><h1>دسته‌بندی‌ها</h1><p>مدیریت دسته‌ها و زیر‌دسته‌های محصولات.</p></div><Link href="/admin/categories/new" className="admin-primary-button">+ دسته‌بندی تازه</Link></div><section className="admin-panel table-panel"><div className="table-scroll"><table className="admin-table"><thead><tr><th>نام</th><th>نشانی</th><th>خط</th><th>دسته مادر</th><th>محصولات</th><th>وضعیت</th><th>مدیریت</th></tr></thead><tbody>{categories.length ? categories.map((category) => <tr key={category.id}><td><strong>{category.faName}</strong><small className="cell-sub">{category.enName}</small></td><td dir="ltr">{category.slug}</td><td>{category.vertical}</td><td>{category.parent?.faName || "—"}</td><td>{category._count.products.toLocaleString("fa-IR")}</td><td><span className={`status-pill ${category.isActive ? "status-active" : "status-inactive"}`}>{category.isActive ? "فعال" : "غیرفعال"}</span></td><td><div className="table-actions"><Link href={`/admin/categories/${category.id}/edit`}>ویرایش</Link><form action={toggleCategory}><input type="hidden" name="id" value={category.id} /><button disabled={category.isActive && category._count.products > 0} title={category.isActive && category._count.products > 0 ? "ابتدا محصولات این دسته را منتقل یا غیرفعال کنید" : undefined}>{category.isActive ? "غیرفعال‌کردن" : "فعال‌کردن"}</button></form></div></td></tr>) : <tr><td colSpan={7} className="table-empty">هنوز دسته‌ای ساخته نشده است.</td></tr>}</tbody></table></div></section></div>;
}
