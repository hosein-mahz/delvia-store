import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer";
import { prisma } from "@/lib/prisma";
import { AddressForm, DeleteAddressForm } from "@/components/account-forms";

export const metadata: Metadata = { title: "نشانی‌های من" };

export default async function CustomerAddressesPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/auth/login");
  const addresses = await prisma.address.findMany({ where: { userId: customer.id }, orderBy: { updatedAt: "desc" } });
  return <section className="account-panel"><p className="eyebrow">ارسال آسان‌تر</p><h2>نشانی‌های من</h2><div className="account-address-list">{addresses.map((address) => <article className="account-address-card" key={address.id}><AddressForm address={address} title="ویرایش نشانی" /><DeleteAddressForm id={address.id} /></article>)}</div><div className="account-address-new"><AddressForm title="افزودن نشانی تازه" /></div></section>;
}
