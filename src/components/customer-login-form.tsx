"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";

function safeDestination(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/admin") && !value.startsWith("/api/admin") ? value : "/account";
}

export function CustomerLoginForm() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const searchParams = useSearchParams();
  const destination = safeDestination(searchParams.get("callbackUrl"));
  async function submit(formData: FormData) {
    setPending(true); setError("");
    try {
      const result = await signIn("customer-credentials", { email: String(formData.get("email") ?? "").trim(), password: String(formData.get("password") ?? ""), redirect: false, redirectTo: destination });
      if (result?.error) setError("ایمیل یا گذرواژه درست نیست.");
      else window.location.assign(destination);
    } catch { setError("ورود انجام نشد. دوباره تلاش کنید."); }
    setPending(false);
  }
  return <form className="account-auth-form" action={submit}>
    <label>ایمیل<input name="email" type="email" autoComplete="username" required dir="ltr" /></label>
    <label>گذرواژه<input name="password" type="password" autoComplete="current-password" required /></label>
    {searchParams.get("registered") === "1" && <p className="form-success" role="status">حساب شما ساخته شد؛ حالا وارد شوید.</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button button-primary" type="submit" disabled={pending}>{pending ? "در حال ورود…" : "ورود به حساب"}</button>
    <p className="account-auth-switch">حساب ندارید؟ <Link href="/auth/register">ثبت‌نام کنید</Link></p>
  </form>;
}
