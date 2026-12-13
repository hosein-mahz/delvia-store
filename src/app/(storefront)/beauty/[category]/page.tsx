import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { FilterableProducts } from "@/components/filterable-products";
import { getBrandConfig } from "@/lib/get-brand";
import { prisma } from "@/lib/prisma";

type RouteProps = { params: Promise<{ category: string }> };

async function findBeautyCategory(slug: string) {
  return prisma.category.findFirst({ where: { vertical: "beauty", isActive: true, slug } });
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { category: slug } = await params;
  const [category, brand] = await Promise.all([findBeautyCategory(slug), getBrandConfig()]);
  return {
    title: category ? `${category.faName} — ${brand.sub.beauty.fa}` : `دسته‌بندی ${brand.sub.beauty.fa}`,
    description: category ? category.descriptionFa || `محصولات منتخب دسته ${category.faName}؛ با جزئیات قیمت و ویژگی‌ها.` : `دسته‌بندی آرایشی ${brand.sub.beauty.fa}.`,
    alternates: { canonical: `/beauty/${category?.slug ?? slug}` },
  };
}

export default async function BeautyCategoryPage({ params }: RouteProps) {
  await connection();
  const { category: slug } = await params;
  const category = await findBeautyCategory(slug);
  if (!category) notFound();

  const products = await prisma.product.findMany({
    where: { vertical: "beauty", categoryId: category.id, isActive: true, status: "PUBLISHED" },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return <main className="listing-main page-width">
    <nav className="breadcrumbs" aria-label="مسیر صفحه"><Link href="/">خانه</Link><span>›</span><span>آرایشی</span><span>›</span><span aria-current="page">{category.faName}</span></nav>
    <div className="listing-heading"><div><p className="eyebrow">فروشگاه آرایشی / {category.enName}</p><h1>{category.faName}</h1><p>{category.descriptionFa || `انتخاب‌های منتخب در دسته ${category.faName}.`}</p></div><span className="result-count">{products.length.toLocaleString("fa-IR")} محصول</span></div>
    <FilterableProducts vertical="beauty" products={products.map((product) => ({
      id: product.id,
      vertical: product.vertical,
      stock: product.stock,
      slug: product.slug,
      faName: product.faName,
      enName: product.enName,
      price: Number(product.price.toString()),
      compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice.toString()) : null,
      imagesJson: product.imagesJson,
      category: { slug: category.slug, faName: category.faName },
      originCountry: product.originCountry,
      dietaryAttributes: product.dietaryAttributes,
    }))} />
  </main>;
}
