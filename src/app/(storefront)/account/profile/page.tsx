import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer";
import { ProfileForm, PasswordForm } from "@/components/account-forms";

export const metadata: Metadata = { title: "پروفایل من" };

export default async function CustomerProfilePage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/auth/login");
  return <div className="account-profile-stack"><section className="account-panel"><p className="eyebrow">اطلاعات شخصی</p><h2>پروفایل من</h2><ProfileForm name={customer.name} email={customer.email} phone={customer.phone} /></section><section className="account-panel"><p className="eyebrow">امنیت حساب</p><h2>تغییر گذرواژه</h2><p className="account-password-note">برای تغییر گذرواژه، ابتدا گذرواژه فعلی را تأیید کنید.</p><PasswordForm /></section></div>;
}
