import type { Metadata } from "next";
import Link from "next/link";
import { getBrandConfig } from "@/lib/get-brand";

export const metadata: Metadata = {
  title: "درباره ما",
  description: "داستان و مأموریت دلویا؛ انتخابی مطمئن برای کشف کالاهای اصیل و وارداتی.",
};

export default async function AboutPage() {
  const { master } = await getBrandConfig();
  return (
    <main className="page-width static-page about-page">
      <header className="static-hero about-hero">
        <div className="static-hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> داستان {master.fa}</p>
          <h1>جهانی از انتخاب‌های <em>اصیل.</em></h1>
          <p>{master.fa} از یک باور ساده شکل گرفت: چیزهایی که وارد زندگی روزمره‌مان می‌کنیم، باید با دقت و اطمینان انتخاب شده باشند.</p>
        </div>
        <div className="about-seal" aria-hidden="true"><span>DELVIA</span><strong>انتخاب<br />با معنا</strong><small>FEEL GOOD · CHOOSE WELL</small></div>
      </header>

      <section className="story-grid">
        <div><p className="eyebrow">باور ما / 01</p><h2>کیفیت، در جزئیات زندگی است.</h2></div>
        <div className="story-copy">
          <p>{master.fa} خانه‌ای برای آوردن کالاهای وارداتی اصیل به ایران است؛ از خوراکی‌های خوش‌طعم تا پوشاک و محصولات زیبایی. ما می‌خواهیم پیدا کردن محصولی باکیفیت و قابل اعتماد، تجربه‌ای روشن و دلنشین باشد.</p>
          <p>هر انتخاب با توجه به اصالت، کیفیت و ارزشی که به زندگی می‌افزاید انجام می‌شود. به‌جای انبوهی از گزینه‌ها، مجموعه‌ای سنجیده را کنار هم می‌گذاریم و اطلاعات را شفاف در اختیار شما قرار می‌دهیم.</p>
        </div>
      </section>

      <section className="about-pillars" aria-label="ارزش‌های دلویا">
        <article><span>01</span><h3>اصالتِ قابل اعتماد</h3><p>در مسیر تهیه تا تحویل، شفافیت و اطمینان را جدی می‌گیریم.</p></article>
        <article><span>02</span><h3>کیفیتِ سنجیده</h3><p>محصولی را انتخاب می‌کنیم که دلیل روشنی برای حضور در مجموعه داشته باشد.</p></article>
        <article><span>03</span><h3>تجربه‌ای انسانی</h3><p>از کشف محصول تا دریافت سفارش، همراه و پاسخ‌گوی شما می‌مانیم.</p></article>
      </section>
      <section className="about-cta"><p className="eyebrow">کشف کنید</p><h2>انتخاب بعدی شما، از کجا شروع می‌شود؟</h2><div><Link className="button button-primary" href="/food">دیدن انتخاب‌های خوراکی <span>←</span></Link><Link className="text-link" href="/contact">با ما در تماس باشید <span>←</span></Link></div></section>
    </main>
  );
}
