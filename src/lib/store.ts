import { prisma } from "@/lib/prisma";
export { productImage, toman } from "@/lib/format";

async function withStoreFallback<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await query();
  } catch (error) {
    console.error("Storefront data could not be loaded.", error);
    return fallback;
  }
}

export const foodCategories = () => withStoreFallback(
  () => prisma.category.findMany({
    where: { vertical: "food", isActive: true, parentId: null },
    orderBy: [{ sortOrder: "asc" }, { faName: "asc" }],
  }),
  [],
);

export const foodProducts = (take?: number) => withStoreFallback(
  () => prisma.product.findMany({
    where: { vertical: "food", isActive: true, status: "PUBLISHED" },
    include: { category: true },
    orderBy: { createdAt: "desc" },
    ...(take ? { take } : {}),
  }),
  [],
);

export const foodCategoryBySlug = (slug: string) => withStoreFallback(
  () => prisma.category.findFirst({ where: { vertical: "food", isActive: true, slug } }),
  null,
);

export const foodProductBySlug = (categoryId: string, slug: string) => withStoreFallback(
  () => prisma.product.findFirst({
    where: { vertical: "food", isActive: true, status: "PUBLISHED", categoryId, slug },
    include: { category: true },
  }),
  null,
);

export const foodProductsInCategory = (categoryId: string, excludeId?: string, take?: number) => withStoreFallback(
  () => prisma.product.findMany({
    where: { vertical: "food", isActive: true, status: "PUBLISHED", categoryId, ...(excludeId ? { id: { not: excludeId } } : {}) },
    include: { category: true },
    orderBy: { createdAt: "desc" },
    ...(take ? { take } : {}),
  }),
  [],
);

