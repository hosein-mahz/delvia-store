"use client";

import { useFormStatus } from "react-dom";
export function AdminSubmit({ children = "ذخیره تغییرات" }: { children?: string }) {
  const { pending } = useFormStatus();
  return <button className="admin-primary-button" type="submit" disabled={pending}>{pending ? "در حال ذخیره…" : children}</button>;
}
