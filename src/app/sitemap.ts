import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { foodCategories, foodProducts } from "@/lib/store";
import { getPublicSiteUrl } from "@/lib/get-brand";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = getPublicSiteUrl();
  const [categories, products] = await Promise.all([foodCategories(), foodProducts()]);
  return [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/food`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    ...categories.map((category) => ({ url: `${base}/food/${category.slug}`, lastModified: category.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((product) => ({ url: `${base}/food/${product.category.slug}/${product.slug}`, lastModified: product.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
