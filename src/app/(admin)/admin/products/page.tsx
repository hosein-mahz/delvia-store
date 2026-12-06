import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/admin";
import { toggleProduct } from "@/app/(admin)/admin/actions";

export const metadata: Metadata = { title: "محصولات" };
export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; page?: string }> }) {
  await connection();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = 20;
  const where = { ...(params.q ? { OR: [{ faName: { contains: params.q, mode: "insensitive" as const } }, { enName: { contains: params.q, mode: "insensitive" as const } }] } : {}), ...(params.category ? { categoryId: params.category } : {}) };
  const [products, count, categories] = await Promise.all([prisma.product.findMany({ where, include: { category: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }), prisma.product.count({ where }), prisma.category.findMany({ orderBy: { faName: "asc" } })]);
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">کاتالوگ فروشگاه</p><h1>محصولات</h1><p>مدیریت اطلاعات و موجودی محصولات فروشگاه.</p></div><Link href="/admin/products/new" className="admin-primary-button">+ افزودن محصول</Link></div>
    <form className="admin-filters" action="/admin/products"><input name="q" defaultValue={params.q} placeholder="جستجوی نام محصول…" /><select name="category" defaultValue={params.category || ""}><option value="">همه دسته‌ها</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.faName}</option>)}</select><button className="admin-secondary-button">اعمال فیلتر</button></form>
    <section className="admin-panel table-panel"><div className="panel-heading"><div><h2>فهرست محصولات</h2><p>{count.toLocaleString("fa-IR")} محصول</p></div></div><div className="table-scroll"><table className="admin-table"><thead><tr><th>محصول</th><th>قیمت</th><th>موجودی</th><th>دسته‌بندی</th><th>وضعیت</th><th>مدیریت</th></tr></thead><tbody>{products.length ? products.map((product) => <tr key={product.id}><td><strong>{product.faName}</strong><small className="cell-sub" dir="ltr">{product.enName}</small></td><td>{money(product.price)}</td><td>{product.stock.toLocaleString("fa-IR")}</td><td>{product.category.faName}</td><td><span className={`status-pill ${product.isActive ? "status-active" : "status-inactive"}`}>{product.isActive ? "فعال" : "غیرفعال"}</span></td><td><div className="table-actions"><Link href={`/admin/products/${product.id}/edit`}>ویرایش</Link><form action={toggleProduct}><input type="hidden" name="id" value={product.id} /><button>{product.isActive ? "غیرفعال‌کردن" : "فعال‌کردن"}</button></form></div></td></tr>) : <tr><td colSpan={6} className="table-empty">محصولی مطابق جستجو پیدا نشد.</td></tr>}</tbody></table></div><div className="table-pagination"><span>صفحه {page.toLocaleString("fa-IR")} از {pageCount.toLocaleString("fa-IR")}</span><div>{page > 1 && <Link href={`/admin/products?page=${page - 1}${params.q ? `&q=${encodeURIComponent(params.q)}` : ""}${params.category ? `&category=${params.category}` : ""}`}>→ قبلی</Link>}{page < pageCount && <Link href={`/admin/products?page=${page + 1}${params.q ? `&q=${encodeURIComponent(params.q)}` : ""}${params.category ? `&category=${params.category}` : ""}`}>بعدی ←</Link>}</div></div></section>
  </div>;
}
