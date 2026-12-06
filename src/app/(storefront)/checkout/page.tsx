import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { getCurrentCustomer } from "@/lib/customer";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "تکمیل سفارش", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const customer = await getCurrentCustomer();
  const addresses = customer ? await prisma.address.findMany({ where: { userId: customer.id }, orderBy: { updatedAt: "desc" }, select: { id: true, title: true, province: true, city: true, fullAddress: true, postalCode: true, phone: true } }) : [];
  return <CheckoutForm customer={customer ? { name: customer.name, email: customer.email, phone: customer.phone } : null} addresses={addresses} />;
}
