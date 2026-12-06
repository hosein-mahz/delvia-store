import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getCurrentCustomer() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return prisma.user.findFirst({ where: { id: session.user.id, role: "CUSTOMER" }, select: { id: true, name: true, email: true, phone: true } });
}
