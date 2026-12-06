"use client";

import { useActionState } from "react";
import type { Category } from "@prisma/client";
import { saveCategory } from "@/app/(admin)/admin/actions";
import { AdminSubmit } from "@/components/admin-submit";

type CategoryOption = { id: string; faName: string; vertical: string; isActive?: boolean };
type CategoryActionState = { error?: string };
const initialState: CategoryActionState = {};

export function CategoryForm({ categories, category }: { categories: CategoryOption[]; category?: Category }) {
  const [state, action] = useActionState(saveCategory, initialState);
  return <form action={action} className="admin-form" onSubmit={(event) => {
    const form = event.currentTarget;
    const slug = new FormData(form).get("slug");
    if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) {
      event.preventDefault();
      const field = form.elements.namedItem("slug");
      if (field instanceof HTMLInputElement) field.setCustomValidity("نامک (slug) باید فقط شامل حروف کوچک انگلیسی، اعداد و خط تیره باشد. مثال: chocolate");
      form.reportValidity();
    }
  }}>
    <input type="hidden" name="id" value={category?.id || ""} />
    <div className="form-section"><h2>مشخصات دسته‌بندی</h2><div className="form-grid">
      <label>نام فارسی<input name="faName" required defaultValue={category?.faName} /></label>
      <label>نام انگلیسی<input name="enName" required dir="ltr" defaultValue={category?.enName} /></label>
      <label className="slug-field">نشانی (slug)
        <input name="slug" required pattern="[a-z0-9-]+" dir="ltr" defaultValue={category?.slug} onInput={(event) => event.currentTarget.setCustomValidity("")} onInvalid={(event) => event.currentTarget.setCustomValidity("نامک (slug) باید فقط شامل حروف کوچک انگلیسی، اعداد و خط تیره باشد. مثال: chocolate")} aria-describedby="category-slug-help" />
        <small id="category-slug-help">نامک (slug) باید فقط شامل حروف کوچک انگلیسی، اعداد و خط تیره باشد. مثال: chocolate</small>
      </label>
      <label>خط برند<select name="vertical" defaultValue={category?.vertical || "food"}><option value="food">خوراکی</option><option value="apparel">پوشاک</option><option value="beauty">آرایشی</option></select></label>
      <label>دسته مادر<select name="parentId" defaultValue={category?.parentId || ""}><option value="">بدون دسته مادر</option>{categories.filter((item) => item.id !== category?.id && item.vertical === (category?.vertical || "food") && item.isActive !== false).map((item) => <option key={item.id} value={item.id}>{item.faName}</option>)}</select></label>
      <label>وضعیت<select name="isActive" defaultValue={category?.isActive === false ? "off" : "on"}><option value="on">فعال</option><option value="off">غیرفعال</option></select></label>
      <label className="full-field">توضیحات فارسی<textarea name="descriptionFa" rows={3} defaultValue={category?.descriptionFa || ""} /></label>
    </div></div>
    {state.error && <p className="form-error" role="alert">{state.error}</p>}
    <div className="form-actions"><a className="admin-secondary-button" href="/admin/categories">انصراف</a><AdminSubmit /></div>
  </form>;
}
