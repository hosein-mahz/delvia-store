import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CategoryForm } from "@/components/admin-forms";
export const metadata: Metadata = { title: "دسته‌بندی تازه" };
export default async function NewCategoryPage() {
  await connection();
  const categories = await prisma.category.findMany({ orderBy: { faName: "asc" } });
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">ساختار فروشگاه</p><h1>دسته‌بندی تازه</h1><p>یک دسته یا زیر‌دسته ایجاد کنید.</p></div><Link href="/admin/categories" className="admin-secondary-button">→ بازگشت</Link></div><CategoryForm categories={categories} /></div>;
}
