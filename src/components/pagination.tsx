"use client";

export function Pagination({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (page: number) => void }) {
  if (pageCount <= 1) return null;
  return <nav className="pagination" aria-label="صفحه‌بندی"><button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>→ قبلی</button><span>صفحه {page.toLocaleString("fa-IR")} از {pageCount.toLocaleString("fa-IR")}</span><button type="button" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>بعدی ←</button></nav>;
}
