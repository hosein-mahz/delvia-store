import type { Prisma, ProductStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const idOrEmpty = z.string().trim().optional().default("");
const stringList = z.union([z.string(), z.array(z.string())]).default("");

function normalizeList(value: string | string[], separator: RegExp): string[] {
  return (Array.isArray(value) ? value : value.split(separator))
    .map((item) => item.trim())
    .filter(Boolean);
}

export const productSchema = z.object({
  id: idOrEmpty,
  faName: z.string().trim().min(1),
  enName: z.string().trim().min(1),
  slug: z.string().trim().min(1).regex(/^[a-z0-9-]+$/),
  descriptionFa: z.string().trim().default(""),
  descriptionEn: z.string().trim().default(""),
  price: z.coerce.number().nonnegative(),
  compareAtPrice: z.union([z.literal(""), z.coerce.number().nonnegative()]).optional().nullable(),
  stock: z.coerce.number().int().nonnegative(),
  categoryId: z.string().min(1),
  vertical: z.enum(["food", "apparel", "beauty"]),
  brandName: z.string().trim().optional().default(""),
  sku: z.string().trim().optional().default(""),
  originCountry: z.string().trim().default(""),
  dietaryAttributes: stringList,
  shelfLife: z.string().trim().default(""),
  shippingRestrictions: z.string().trim().default(""),
  perceivedValueNotes: z.string().trim().default(""),
  targetCustomerPsychology: z.string().trim().default(""),
  salesAngle: z.string().trim().default(""),
  images: stringList,
  isActive: z.union([z.string(), z.boolean()]).optional(),
}).transform((value) => ({
  ...value,
  dietaryAttributes: normalizeList(value.dietaryAttributes, /,/),
  images: normalizeList(value.images, /[\n,]+/),
}));

export type ProductInput = z.infer<typeof productSchema>;

export async function validateProductCategory(categoryId: string, vertical: string): Promise<void> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { vertical: true, isActive: true },
  });
  if (!category || category.vertical !== vertical) {
    throw new Error("دسته‌بندی باید به همان خط محصول تعلق داشته باشد.");
  }
  if (!category.isActive) {
    throw new Error("امکان افزودن محصول به دسته‌بندی غیرفعال نیست.");
  }
}

export function productDataFromInput(
  value: ProductInput,
  options: { status?: ProductStatus; isActive?: boolean } = {},
): Prisma.ProductUncheckedCreateInput {
  const nullable = (input: string) => input.trim() || null;
  const isActive = options.isActive ?? (value.isActive === true || value.isActive === "on");

  return {
    faName: value.faName,
    enName: value.enName,
    slug: value.slug,
    descriptionFa: value.descriptionFa || value.faName,
    descriptionEn: value.descriptionEn || value.enName,
    price: value.price,
    compareAtPrice: value.compareAtPrice === "" || value.compareAtPrice == null ? null : value.compareAtPrice,
    stock: value.stock,
    categoryId: value.categoryId,
    vertical: value.vertical,
    ...(!value.id || value.brandName ? { brandName: nullable(value.brandName) } : {}),
    ...(!value.id || value.sku ? { sku: nullable(value.sku) } : {}),
    originCountry: nullable(value.originCountry),
    dietaryAttributes: value.dietaryAttributes,
    shelfLife: nullable(value.shelfLife),
    shippingRestrictions: nullable(value.shippingRestrictions),
    perceivedValueNotes: nullable(value.perceivedValueNotes),
    targetCustomerPsychology: nullable(value.targetCustomerPsychology),
    salesAngle: nullable(value.salesAngle),
    imagesJson: value.images,
    isActive,
    ...(options.status ? { status: options.status } : {}),
  };
}
