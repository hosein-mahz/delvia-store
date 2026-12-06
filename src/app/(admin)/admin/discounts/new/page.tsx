import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { DiscountForm } from "@/components/admin-forms";
export const metadata: Metadata = { title: "تخفیف تازه" };
export default async function NewDiscountPage() {
  await connection();
  const [products, categories] = await Promise.all([prisma.product.findMany({ where: { isActive: true }, select: { id: true, faName: true } }), prisma.category.findMany({ where: { isActive: true }, select: { id: true, faName: true, vertical: true } })]);
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">پیشنهادهای فروش</p><h1>تخفیف تازه</h1><p>تخفیف را به یک محصول یا دسته اختصاص دهید.</p></div><Link href="/admin/discounts" className="admin-secondary-button">→ بازگشت</Link></div><DiscountForm products={products} categories={categories} /></div>;
}
