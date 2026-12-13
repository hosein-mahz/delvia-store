import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      select: { id: true, slug: true, faName: true, enName: true, vertical: true, parentId: true, isActive: true },
      orderBy: [{ vertical: "asc" }, { sortOrder: "asc" }, { faName: "asc" }],
    });
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Admin API category listing failed.", error);
    return NextResponse.json({ error: "Unable to list categories." }, { status: 500 });
  }
}
