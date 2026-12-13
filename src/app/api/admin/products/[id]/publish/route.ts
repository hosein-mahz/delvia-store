import { ProductStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { serializeAdminProduct } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";

const categorySelect = { id: true, faName: true, enName: true, slug: true, vertical: true } as const;

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  try {
    const product = await prisma.product.update({
      where: { id },
      data: { status: ProductStatus.PUBLISHED, isActive: true },
      include: { category: { select: categorySelect } },
    });
    revalidatePath("/admin/products");
    revalidatePath("/food");
    return NextResponse.json({ product: serializeAdminProduct(product) });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    console.error("Admin API product publishing failed.", error);
    return NextResponse.json({ error: "Unable to publish product." }, { status: 500 });
  }
}
