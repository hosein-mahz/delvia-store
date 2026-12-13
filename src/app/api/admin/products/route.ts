import { ProductStatus, Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { serializeAdminProduct } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";
import { productDataFromInput, productSchema, validateProductCategory } from "@/lib/product-validation";

const categorySelect = { id: true, faName: true, enName: true, slug: true, vertical: true } as const;
const validStatuses = Object.values(ProductStatus);

function positiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const statusParam = params.get("status");
  if (statusParam && !validStatuses.includes(statusParam as ProductStatus)) {
    return NextResponse.json({ error: "status must be DRAFT or PUBLISHED." }, { status: 400 });
  }

  const page = positiveInteger(params.get("page"), 1);
  const limit = Math.min(100, positiveInteger(params.get("limit"), 20));
  const q = params.get("q")?.trim();
  const categoryId = params.get("categoryId")?.trim();
  const vertical = params.get("vertical")?.trim();
  if (vertical && !["food", "apparel", "beauty"].includes(vertical)) {
    return NextResponse.json({ error: "vertical must be food, apparel, or beauty." }, { status: 400 });
  }

  const where: Prisma.ProductWhereInput = {
    ...(statusParam ? { status: statusParam as ProductStatus } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(vertical ? { vertical } : {}),
    ...(q ? { OR: [{ faName: { contains: q, mode: "insensitive" } }, { enName: { contains: q, mode: "insensitive" } }] } : {}),
  };

  try {
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: { select: categorySelect } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);
    return NextResponse.json({
      products: products.map(serializeAdminProduct),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Admin API product listing failed.", error);
    return NextResponse.json({ error: "Unable to list products." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  if (input.images !== undefined && !Array.isArray(input.images)) {
    return NextResponse.json({ error: "images must be an array of URLs." }, { status: 400 });
  }

  const parsed = productSchema.safeParse({ ...input, id: "" });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid product data." }, { status: 400 });
  }

  try {
    await validateProductCategory(parsed.data.categoryId, parsed.data.vertical);
    const product = await prisma.product.create({
      data: productDataFromInput(parsed.data, { status: ProductStatus.DRAFT, isActive: false }),
      include: { category: { select: categorySelect } },
    });
    revalidatePath("/admin/products");
    revalidatePath("/food");
    return NextResponse.json({ product: serializeAdminProduct(product) }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("دسته‌بندی")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "A product with this slug or SKU already exists." }, { status: 409 });
    }
    console.error("Admin API product creation failed.", error);
    return NextResponse.json({ error: "Unable to create product." }, { status: 500 });
  }
}
