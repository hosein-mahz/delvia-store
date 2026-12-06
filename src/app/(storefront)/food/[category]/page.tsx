import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { foodCategoryBySlug, foodProductsInCategory } from "@/lib/store";
import { FilterableProducts } from "@/components/filterable-products";
import { getBrandConfig } from "@/lib/get-brand";

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category: slug } = await params;
  const [category, brand] = await Promise.all([foodCategoryBySlug(slug), getBrandConfig()]);
  return {
    title: category ? `${category.faName} — ${brand.sub.food.fa}` : `دسته‌بندی ${brand.sub.food.fa}`,
    description: category ? category.descriptionFa || `محصولات منتخب دسته ${category.faName} از ${brand.sub.food.fa}؛ با جزئیات قیمت و ویژگی‌ها.` : `دسته‌بندی خوراکی ${brand.sub.food.fa}.`,
    alternates: { canonical: `/food/${category?.slug ?? slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = await foodCategoryBySlug(slug);
  if (!category) notFound();
  const products = await foodProductsInCategory(category.id);

  return <main className="listing-main page-width">
    <nav className="breadcrumbs" aria-label="مسیر صفحه"><Link href="/">خانه</Link><span>›</span><Link href="/food">خوراکی</Link><span>›</span><span aria-current="page">{category.faName}</span></nav>
    <div className="listing-heading"><div><p className="eyebrow">فروشگاه خوراکی / {category.enName}</p><h1>{category.faName}</h1><p>{category.descriptionFa || `انتخاب‌های اصیل و دوست‌داشتنی در دسته ${category.faName}.`}</p></div><span className="result-count">{products.length.toLocaleString("fa-IR")} محصول</span></div>
    <FilterableProducts products={products.map((product) => ({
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
