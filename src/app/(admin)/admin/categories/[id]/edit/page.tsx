import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CategoryForm } from "@/components/admin-forms";
export const metadata: Metadata = { title: "ویرایش دسته‌بندی" };
export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const [category, categories] = await Promise.all([prisma.category.findUnique({ where: { id } }), prisma.category.findMany({ where: { isActive: true }, orderBy: { faName: "asc" } })]);
  if (!category) notFound();
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">ساختار فروشگاه / {category.faName}</p><h1>ویرایش دسته‌بندی</h1><p>مشخصات دسته را به‌روزرسانی کنید.</p></div><Link href="/admin/categories" className="admin-secondary-button">→ بازگشت</Link></div><CategoryForm categories={categories} category={category} /></div>;
}
