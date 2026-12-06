import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export async function GET(request: Request) {
  await connection();
  const session = await auth();
  if (!session?.user || !["OWNER", "ADMIN"].includes(session.user.role)) return new Response("Unauthorized", { status: 401 });
  const currentUser = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  if (!currentUser || !["OWNER", "ADMIN"].includes(currentUser.role)) return new Response("Unauthorized", { status: 401 });
  const url = new URL(request.url);
  const start = url.searchParams.get("start");
  const end = url.searchParams.get("end");
  const createdAt = start || end ? { ...(start ? { gte: new Date(start) } : {}), ...(end ? { lte: new Date(`${end}T23:59:59.999`) } : {}) } : undefined;
  const items = await prisma.orderItem.findMany({ where: createdAt ? { order: { createdAt, status: { in: ["PAID", "SHIPPED", "DELIVERED"] } } } : { order: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } } }, include: { order: true, product: true }, orderBy: { order: { createdAt: "desc" } } });
  const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  const lines = [["order_number", "order_date", "product", "quantity", "unit_price", "line_total", "status"], ...items.map((item) => [item.order.orderNumber, item.order.createdAt.toISOString(), item.productNameSnapshot, item.quantity, item.unitPrice.toString(), (Number(item.unitPrice) * item.quantity).toFixed(2), item.order.status])];
  const csv = "\uFEFF" + lines.map((row) => row.map(escape).join(",")).join("\r\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=delvia-sales-report.csv", "Cache-Control": "no-store" } });
}
