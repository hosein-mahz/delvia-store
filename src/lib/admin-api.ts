import type { Prisma } from "@prisma/client";

export type AdminApiProduct = Prisma.ProductGetPayload<{
  include: { category: { select: { id: true; faName: true; enName: true; slug: true; vertical: true } } };
}>;

export function serializeAdminProduct(product: AdminApiProduct) {
  return {
    ...product,
    price: product.price.toString(),
    compareAtPrice: product.compareAtPrice?.toString() ?? null,
  };
}
