import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin-forms";
export const metadata: Metadata = { title: "ویرایش محصول" };
export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const [product, categories] = await Promise.all([prisma.product.findUnique({ where: { id } }), prisma.category.findMany({ where: { isActive: true }, orderBy: { faName: "asc" } })]);
  if (!product) notFound();
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">کاتالوگ فروشگاه / {product.faName}</p><h1>ویرایش محصول</h1><p>جزئیات و تنظیمات محصول را ویرایش کنید.</p></div><Link href="/admin/products" className="admin-secondary-button">→ بازگشت</Link></div><ProductForm categories={categories} product={product} /></div>;
}
