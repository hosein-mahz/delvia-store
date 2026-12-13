"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { Pagination } from "@/components/pagination";
import { toman } from "@/lib/format";

export type FilterProduct = {
  id: string;
  vertical: string;
  stock: number;
  slug: string;
  faName: string;
  enName: string;
  price: number;
  compareAtPrice: number | null;
  imagesJson: unknown;
  category: { slug: string; faName: string };
  originCountry: string | null;
  dietaryAttributes: string[];
};

export function FilterableProducts({ products, vertical }: { products: FilterProduct[]; vertical?: string }) {
  const isFood = (vertical ?? products[0]?.vertical ?? "food") === "food";
  const origins = useMemo(() => [...new Set(products.map((product) => product.originCountry).filter((value): value is string => Boolean(value)))], [products]);
  const diets = useMemo(() => [...new Set(products.flatMap((product) => product.dietaryAttributes))], [products]);
  const priceValues = products.map((product) => product.price);
  const minimum = priceValues.length ? Math.min(...priceValues) : 0;
  const maximum = priceValues.length ? Math.max(...priceValues) : 0;
  const [selectedOrigins, setSelectedOrigins] = useState<string[]>([]);
  const [selectedDiets, setSelectedDiets] = useState<string[]>([]);
  const [low, setLow] = useState(minimum);
  const [high, setHigh] = useState(maximum);
  const [page, setPage] = useState(1);
  const filtered = products.filter((product) =>
    (!selectedOrigins.length || (product.originCountry !== null && selectedOrigins.includes(product.originCountry))) &&
    (!selectedDiets.length || selectedDiets.every((diet) => product.dietaryAttributes.includes(diet))) &&
    product.price >= low && product.price <= high,
  );
  const pageSize = 12;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageProducts = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const toggle = (value: string, values: string[], setValues: (next: string[]) => void) => {
    setPage(1);
    setValues(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
  };
  const applyMinimum = (value: number) => { setLow(Math.min(value, high)); setPage(1); };
  const applyMaximum = (value: number) => { setHigh(Math.max(value, low)); setPage(1); };
  const clear = () => { setSelectedOrigins([]); setSelectedDiets([]); setLow(minimum); setHigh(maximum); setPage(1); };

  return <div className="listing-layout"><aside className="filters"><h2>فیلترها <button type="button" className="filter-reset" onClick={clear}>پاک‌کردن</button></h2>
    <fieldset><legend>کشور مبدأ</legend>{origins.length ? origins.map((origin) => <label key={origin} className="filter-option"><input type="checkbox" checked={selectedOrigins.includes(origin)} onChange={() => toggle(origin, selectedOrigins, setSelectedOrigins)} />{origin}</label>) : <p className="filter-none">اطلاعات مبدأ موجود نیست</p>}</fieldset>
    {isFood && <fieldset><legend>ویژگی‌ها</legend>{diets.length ? diets.map((diet) => <label key={diet} className="filter-option"><input type="checkbox" checked={selectedDiets.includes(diet)} onChange={() => toggle(diet, selectedDiets, setSelectedDiets)} />{diet}</label>) : <p className="filter-none">ویژگی ثبت نشده</p>}</fieldset>}
    <fieldset><legend>محدوده قیمت</legend>{products.length ? <><label className="range-label">از <strong>{toman(low)}</strong></label><input className="price-range" type="range" min={minimum} max={maximum === minimum ? maximum + 1 : maximum} value={Math.min(low, maximum)} onChange={(event) => applyMinimum(Number(event.target.value))} aria-label="حداقل قیمت" /><label className="range-label">تا <strong>{toman(high)}</strong></label><input className="price-range" type="range" min={minimum} max={maximum === minimum ? maximum + 1 : maximum} value={Math.min(high, maximum)} onChange={(event) => applyMaximum(Number(event.target.value))} aria-label="حداکثر قیمت" /></> : <p className="filter-none">قیمتی برای نمایش وجود ندارد</p>}</fieldset>
  </aside><section className="listing-results" aria-label="محصولات دسته‌بندی" aria-live="polite">
    <p className="filtered-count">نمایش {filtered.length.toLocaleString("fa-IR")} از {products.length.toLocaleString("fa-IR")} محصول</p>
    {filtered.length ? <><div className="product-grid">{pageProducts.map((product) => <ProductCard key={product.slug} product={product} />)}</div><Pagination page={safePage} pageCount={pageCount} onChange={(nextPage) => { setPage(nextPage); window.scrollTo({ top: 0, behavior: "smooth" }); }} /></> : <div className="empty-products"><div className="empty-spark">✳</div><div><h3>{products.length ? "محصولی با این فیلترها پیدا نشد." : "به‌زودی محصول اضافه می‌شود."}</h3><p>{products.length ? "فیلترها را تغییر دهید یا پاک کنید تا انتخاب‌های بیشتری ببینید." : "در حال آماده‌سازی انتخاب‌های تازه برای این دسته هستیم."}</p></div></div>}
  </section></div>;
}
