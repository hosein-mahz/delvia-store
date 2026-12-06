import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { foodCategories, foodProducts } from "@/lib/store";
import { getBrandConfig } from "@/lib/get-brand";

export async function generateMetadata(): Promise<Metadata> {
  const { master, sub } = await getBrandConfig();
  const food = sub.food;
  return {
    alternates: { canonical: "/food" },
    title: `${food.lockupFa || food.fa} — فروشگاه خوراکی منتخب`,
    description: food.taglineFa || `از خوراکی‌های منتخب ${food.fa} دیدن کنید؛ دسته‌بندی‌ها و محصولات اصیل وارداتی با انتخاب ${master.fa}.`,
  };
}

export default async function FoodPage() {
  await connection();
  const [categories, products, brand] = await Promise.all([foodCategories(), foodProducts(8), getBrandConfig()]);
  const food = brand.sub.food;
  const master = brand.master;
  return <main className="food-main">
    <section className="food-hero page-width"><div className="food-hero-copy"><p className="eyebrow">خط خوراکی {master.fa}</p><p className="food-lockup">{food.lockupFa || food.fa} <span>/ {food.lockupEn || food.en}</span></p><h1>طعم‌هایی برای<br /><em>لحظه‌های خاص.</em></h1><p>از طعم‌های آشنای دوست‌داشتنی تا کشف‌های تازه از گوشه‌وکنار جهان؛ انتخاب‌های اصیل و خوش‌کیفیت، با امضای {master.fa}.</p><a className="button button-primary" href="#categories">کشف دسته‌بندی‌ها <span>↓</span></a></div><div className="food-hero-art"><div className="food-art-disc disc-one"/><div className="food-art-disc disc-two"/><div className="food-art-orbit">{food.prefixEn || food.en}&nbsp; / &nbsp;{master.en}</div><span className="food-art-mark">✳</span><span className="food-art-caption">A LITTLE TASTE<br />OF EVERYWHERE</span></div></section>
    <section className="section page-width" id="categories"><div className="section-heading"><div><p className="eyebrow">گشت‌وگذار کنید</p><h2>از کجا <em>شروع کنیم؟</em></h2></div><p>دسته‌بندی‌های خوراکی را برای انتخاب دلخواهتان ببینید.</p></div>
      {categories.length ? <div className="category-grid">{categories.map((category, i) => <Link key={category.id} href={`/food/${category.slug}`} className="category-card"><span className="category-number">۰{i + 1}</span><span className="category-mark">{["✳", "◇", "❋", "✦"][i % 4]}</span><span className="category-en">{category.enName}</span><h3>{category.faName}</h3><span className="category-arrow">←</span></Link>)}</div> : <div className="category-empty">دسته‌بندی‌های تازه به‌زودی معرفی می‌شوند.</div>}
    </section>
    <section className="section page-width"><div className="section-heading"><div><p className="eyebrow">منتخب {master.fa}</p><h2>محبوب‌های <em>خوراکی.</em></h2></div></div>{products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-products"><div className="empty-spark">✳</div><div><h3>محصولات منتخب در راه‌اند.</h3><p>به‌زودی طعم‌های دوست‌داشتنی را اینجا خواهید دید.</p></div></div>}</section>
    <section className="food-seo page-width"><p className="eyebrow">{food.lockupFa || food.fa}</p><h2>خوراکی‌های وارداتی، <em>با انتخابی آگاهانه.</em></h2><p>در {food.fa}، هر محصول بخشی از داستانی از طعم، کیفیت و اصالت است. از میان برندهای دوست‌داشتنی جهانی، انتخاب‌هایی فراهم می‌کنیم که هر روز را کمی خاص‌تر کنند. جزئیات محصولات، کشور مبدأ و ویژگی‌های تغذیه‌ای را در صفحه هر محصول بخوانید.</p></section>
  </main>;
}
