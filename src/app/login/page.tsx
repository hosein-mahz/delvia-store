import type { Metadata } from "next";
import { connection } from "next/server";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "ورود مدیران | دلویا", robots: { index: false, follow: false } };

export default async function LoginPage() {
  await connection();
  return <main className="login-page" dir="rtl"><section className="login-card"><div className="admin-logo"><span>د</span><b>DELVIA · ADMIN</b></div><p className="admin-eyebrow">پنل مدیریت دلویا</p><h1>خوش آمدید</h1><p className="login-intro">برای ادامه، با حساب کاربری مدیر وارد شوید.</p><LoginForm /><p className="login-help">فقط حساب‌های مدیر و مالک فروشگاه دسترسی دارند.</p></section></main>;
}
