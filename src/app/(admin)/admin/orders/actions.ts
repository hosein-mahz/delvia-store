"use server";

import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const statusSchema = z.enum(["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]);

export async function updateOrderStatus(formData: FormData) {
  const session = await auth();
  if (!session?.user || !["OWNER", "ADMIN"].includes(session.user.role)) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  if (!user || !["OWNER", "ADMIN"].includes(user.role)) redirect("/login");

  const id = String(formData.get("id") || "");
  const parsed = statusSchema.safeParse(formData.get("status"));
  if (!id || !parsed.success) return;
  await prisma.order.update({ where: { id }, data: { status: parsed.data } });
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/reports");
}
