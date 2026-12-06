"use client";

import { useActionState } from "react";
import type { Address } from "@prisma/client";
import { updateProfile, changePassword, saveAddress, deleteAddress, type AccountActionState } from "@/app/(storefront)/account/actions";

const emptyState: AccountActionState = {};

export function ProfileForm({ name, email, phone }: { name: string | null; email: string; phone: string | null }) {
  const [state, action, pending] = useActionState(updateProfile, emptyState);
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  return <form action={action} className="account-form">
    <label>نام<input name="firstName" defaultValue={parts[0] ?? ""} required minLength={1} maxLength={60} /></label>
    <label>نام خانوادگی<input name="lastName" defaultValue={parts.slice(1).join(" ")} maxLength={60} /></label>
    <label>ایمیل<input name="email" type="email" defaultValue={email} autoComplete="email" required dir="ltr" maxLength={254} /></label>
    <label>شماره تلفن همراه<input name="phone" defaultValue={phone ?? ""} type="tel" dir="ltr" autoComplete="tel" placeholder="09123456789" maxLength={25} /></label>
    {state.error && <p className="form-error" role="alert">{state.error}</p>}{state.success && <p className="form-success" role="status">{state.success}</p>}
    <button className="button button-primary" type="submit" disabled={pending}>{pending ? "در حال ذخیره…" : "ذخیره اطلاعات"}</button>
  </form>;
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, emptyState);
  return <form action={action} className="account-form password-form">
    <label>گذرواژه فعلی<input name="currentPassword" type="password" autoComplete="current-password" required /></label>
    <label>گذرواژه جدید<input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={100} required /></label>
    <label>تکرار گذرواژه جدید<input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={100} required /></label>
    {state.error && <p className="form-error" role="alert">{state.error}</p>}{state.success && <p className="form-success" role="status">{state.success}</p>}
    <button className="button button-primary" type="submit" disabled={pending}>{pending ? "در حال تغییر…" : "تغییر گذرواژه"}</button>
  </form>;
}

export function AddressForm({ address, title }: { address?: Pick<Address, "id" | "title" | "province" | "city" | "fullAddress" | "postalCode" | "phone">; title: string }) {
  const [state, action, pending] = useActionState(saveAddress, emptyState);
  return <form action={action} className="account-form address-form">
    {address && <input type="hidden" name="id" value={address.id} />}
    <h3>{title}</h3>
    <label>عنوان نشانی<input name="title" defaultValue={address?.title ?? ""} placeholder="خانه یا محل کار" required minLength={2} maxLength={60} /></label>
    <label>استان<input name="province" defaultValue={address?.province ?? ""} required maxLength={80} /></label>
    <label>شهر<input name="city" defaultValue={address?.city ?? ""} required maxLength={80} /></label>
    <label className="account-full-field">نشانی کامل<textarea name="fullAddress" defaultValue={address?.fullAddress ?? ""} required minLength={10} maxLength={500} rows={3} /></label>
    <label>کد پستی<input name="postalCode" defaultValue={address?.postalCode ?? ""} dir="ltr" required maxLength={20} /></label>
    <label>شماره همراه<input name="phone" defaultValue={address?.phone ?? ""} dir="ltr" type="tel" required minLength={10} maxLength={25} /></label>
    {state.error && <p className="form-error" role="alert">{state.error}</p>}{state.success && <p className="form-success" role="status">{state.success}</p>}
    <button className="button button-primary" type="submit" disabled={pending}>{pending ? "در حال ذخیره…" : "ذخیره نشانی"}</button>
  </form>;
}

export function DeleteAddressForm({ id }: { id: string }) {
  return <form action={deleteAddress}><input type="hidden" name="id" value={id} /><button className="account-delete-button" type="submit">حذف نشانی</button></form>;
}
