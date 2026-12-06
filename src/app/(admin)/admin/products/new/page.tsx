import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin-forms";
export const metadata: Metadata = { title: "افزودن محصول" };
export default async function NewProductPage() {
  await connection();
  const categories = await prisma.category.findMany({ where: { isActive: true }, orderBy: { faName: "asc" } });
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">کاتالوگ فروشگاه</p><h1>افزودن محصول</h1><p>اطلاعات محصول جدید را تکمیل کنید.</p></div><Link href="/admin/products" className="admin-secondary-button">→ بازگشت</Link></div>{categories.length ? <ProductForm categories={categories} /> : <div className="admin-panel"><p>برای افزودن محصول، ابتدا <Link className="admin-text-link" href="/admin/categories/new">یک دسته‌بندی ایجاد کنید.</Link></p></div>}</div>;
}
