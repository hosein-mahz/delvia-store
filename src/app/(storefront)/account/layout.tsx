import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentCustomer } from "@/lib/customer";
import { AccountNav } from "@/components/account-nav";

export default async function AccountLayout({ children }: { children: ReactNode }) {
  await connection();
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/auth/login?callbackUrl=%2Faccount");
  return <main className="account-page page-width" dir="rtl"><div className="account-heading"><p className="eyebrow">فضای مشتریان</p><h1>حساب کاربری</h1></div><div className="account-layout"><aside className="account-sidebar"><p>سلام{customer.name ? `، ${customer.name}` : ""}</p><AccountNav /></aside><div className="account-content">{children}</div></div></main>;
}
