"use server";

import { redirect } from "next/navigation";

export async function submitContactMessage(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // Submission is intentionally simulated until a support inbox is connected.
  if (!name || name.length > 120 || !validEmail || !message || message.length > 4000) {
    redirect("/contact?sent=invalid");
  }

  redirect("/contact?sent=1");
}
