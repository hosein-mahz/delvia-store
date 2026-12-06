"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { registerCustomer } from "@/app/(storefront)/auth/actions";

export function CustomerRegisterForm({ initialName, initialEmail, initialPhone, orderNumber }: { initialName: string; initialEmail: string; initialPhone: string; orderNumber: string }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();
  async function submit(formData: FormData) {
    setPending(true); setError("");
    const result = await registerCustomer(formData);
    if (result.error || !result.email) { setError(result.error || "ثبت‌نام انجام نشد."); setPending(false); return; }
    try {
      const login = await signIn("customer-credentials", { email: result.email, password: String(formData.get("password") ?? ""), redirect: false, redirectTo: orderNumber ? "/account/orders" : "/account" });
      if (login?.error) { router.push("/auth/login?registered=1"); return; }
      window.location.assign(orderNumber ? "/account/orders" : "/account");
    } catch {
      router.push("/auth/login?registered=1");
    }
  }
  return <form className="account-auth-form" action={submit}>
    <label>نام و نام خانوادگی<input name="name" autoComplete="name" defaultValue={initialName} required minLength={2} maxLength={120} /></label>
    <label>ایمیل<input name="email" type="email" autoComplete="email" defaultValue={initialEmail} required dir="ltr" /></label>
    <label>شماره تلفن همراه<input name="phone" type="tel" autoComplete="tel" defaultValue={initialPhone} dir="ltr" maxLength={25} /></label>
    <label>گذرواژه<input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={100} /></label>
    <label>تکرار گذرواژه<input name="passwordConfirm" type="password" autoComplete="new-password" required minLength={8} maxLength={100} /></label>
    {orderNumber && <input type="hidden" name="orderNumber" value={orderNumber} />}
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button button-primary" type="submit" disabled={pending}>{pending ? "در حال ساخت حساب…" : "ثبت‌نام"}</button>
    <p className="account-auth-switch">قبلاً ثبت‌نام کرده‌اید؟ <Link href="/auth/login">وارد شوید</Link></p>
  </form>;
}
