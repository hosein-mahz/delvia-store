"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";

export function LoginForm() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const searchParams = useSearchParams();
  async function submit(formData: FormData) {
    setPending(true);
    setError("");
    let result;
    try {
      result = await signIn("admin-credentials", {
        email: String(formData.get("email") ?? "").trim(),
        password: String(formData.get("password") ?? ""),
        redirect: false,
        redirectTo: searchParams.get("callbackUrl") || "/admin",
      });
    } catch {
      result = { error: "CredentialsSignin" };
    }
    setPending(false);
    if (result?.error) setError("ایمیل یا گذرواژه درست نیست، یا این حساب دسترسی مدیر ندارد.");
    else window.location.assign(searchParams.get("callbackUrl") || "/admin");
  }
  return <form className="login-form" action={submit}>
    <label>ایمیل<input name="email" type="email" autoComplete="username" required placeholder="name@example.com" dir="ltr" /></label>
    <label>گذرواژه<input name="password" type="password" autoComplete="current-password" required placeholder="گذرواژه حساب مدیر" /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="admin-primary-button" type="submit" disabled={pending}>{pending ? "در حال ورود…" : "ورود امن به پنل"}<span>←</span></button>
  </form>;
}
