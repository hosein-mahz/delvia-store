import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { DiscountForm } from "@/components/admin-forms";
export const metadata: Metadata = { title: "ویرایش تخفیف" };
export default async function EditDiscountPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const [discount, products, categories] = await Promise.all([prisma.discount.findUnique({ where: { id } }), prisma.product.findMany({ select: { id: true, faName: true } }), prisma.category.findMany({ select: { id: true, faName: true, vertical: true } })]);
  if (!discount) notFound();
  return <div className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">پیشنهادهای فروش</p><h1>ویرایش تخفیف</h1><p>{discount.code || "تخفیف بدون کد"}</p></div><Link href="/admin/discounts" className="admin-secondary-button">→ بازگشت</Link></div><DiscountForm products={products} categories={categories} discount={discount} /></div>;
}
