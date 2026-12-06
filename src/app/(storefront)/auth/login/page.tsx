import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CustomerLoginForm } from "@/components/customer-login-form";

export const metadata: Metadata = { title: "ورود مشتریان", robots: { index: false, follow: false } };

export default async function CustomerLoginPage() {
  await connection();
  return <main className="customer-auth-page page-width" dir="rtl"><section className="customer-auth-card"><p className="eyebrow">حساب مشتریان</p><h1>به حساب خود وارد شوید</h1><p>برای مشاهده سفارش‌ها و نشانی‌های ذخیره‌شده وارد شوید.</p><Suspense fallback={<p>در حال بارگذاری…</p>}><CustomerLoginForm /></Suspense></section></main>;
}
