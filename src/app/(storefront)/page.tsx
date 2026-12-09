import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { foodProducts } from "@/lib/store";
import { getBrandConfig } from "@/lib/get-brand";

export async function generateMetadata(): Promise<Metadata> {
  const { master } = await getBrandConfig();
  return {
    title: `${master.fa} — سبک زندگی وارداتی و منتخب`,
    description: master.taglineFa || `${master.fa}، برند مادر سبک زندگی وارداتی؛ با خوراکی‌های منتخب به‌عنوان نخستین خط فعال و مجموعه‌هایی تازه در راه.`,
  };
}

const verticals = [
  { title: "خوراکی", en: "FOOD", href: "/food", active: true, number: "01", note: "دنیایی از طعم‌های اصیل" },
  { title: "پوشاک", en: "APPAREL", href: "#coming-soon", active: false, number: "02", note: "در حال آماده‌سازی" },
  { title: "آرایشی", en: "BEAUTY", href: "#coming-soon", active: false, number: "03", note: "در حال آماده‌سازی" },
];

export default async function Home() {
  await connection();
  const [products, { master }] = await Promise.all([foodProducts(6), getBrandConfig()]);
  return (
    <main>
      <section className="hero-wrap page-width">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> یک جهان، با انتخاب {master.fa}</p>
          <h1>زندگی، <span>با انتخاب‌های</span><br />خاص‌تر.</h1>
          <p className="hero-description">{master.fa} مجموعه‌ای منتخب از برندها و تجربه‌های وارداتی برای سبک زندگی امروز است؛ هر آنچه به زندگی رنگ تازه می‌بخشد، با دقت انتخاب می‌کنیم.</p>
          <div className="hero-actions"><Link className="button button-primary" href="/food">ورود به فروشگاه خوراکی <span>←</span></Link><a className="text-link" href="#verticals">کشف جهان {master.fa} <span>↓</span></a></div>
          <div className="hero-proof"><span className="proof-mark">✳</span><span>اصالت، کیفیت و انتخابی که می‌توانید به آن اعتماد کنید</span></div>
        </div>
        <div className="hero-art">
          <div className="hero-art-glow" aria-hidden="true" />
          <div className="hero-art-ring ring-one" aria-hidden="true" />
          <div className="hero-art-ring ring-two" aria-hidden="true" />
          <div className="hero-motion-frame">
            <Image
              src="/motion/hero-logo.gif"
              alt="Delvia monogram with a lotus flower"
              width={438}
              height={389}
              unoptimized
              className="hero-motion-image"
            />
          </div>
          <span className="hero-art-caption" aria-hidden="true">FEEL GOOD · CHOOSE WELL</span>
        </div>
        <span className="hero-index">01 — 03</span>
      </section>

      <section className="section page-width" id="verticals">
        <div className="section-heading"><div><p className="eyebrow">دنیای {master.fa}</p><h2>یک خانه، <em>چند جهان.</em></h2></div><p>هر خط با هویتی مستقل، زیر چتر انتخاب‌های {master.fa}.</p></div>
        <div className="vertical-grid">{verticals.map((item) => <article key={item.en} className={`vertical-card${item.active ? " vertical-active" : " vertical-soon"}`}>
          <div className="vertical-top"><span>{item.number} / 03</span><span className="vertical-symbol">{item.active ? "✳" : "✦"}</span></div>
          <p className="vertical-en">{item.en}</p><h3>{item.title}</h3><p className="vertical-note">{item.note}</p>
          {item.active ? <Link className="vertical-arrow" href={item.href} aria-label={`ورود به ${item.title}`}>↙</Link> : <span className="coming-badge">به‌زودی</span>}
        </article>)}</div>
      </section>

      <section className="trust-section" id="about"><div className="page-width trust-inner">
        <div className="trust-heading"><p className="eyebrow">قول {master.fa}</p><h2>چرا <em>{master.fa}؟</em></h2><p>زیبایی انتخاب، وقتی ارزشمند است که پشت آن اطمینان باشد.</p></div>
        <div className="trust-grid">
          <article><span>01</span><div className="trust-icon">✳</div><h3>اصالت بی‌چون‌وچرا</h3><p>هر محصول با وسواس انتخاب می‌شود تا با خیال آسوده به دست شما برسد.</p></article>
          <article><span>02</span><div className="trust-icon">◇</div><h3>انتخابی فراتر از معمول</h3><p>به‌جای شلوغی، سراغ برندها و محصولاتی می‌رویم که ارزش کشف کردن دارند.</p></article>
          <article><span>03</span><div className="trust-icon">↗</div><h3>ارسال مطمئن</h3><p>از لحظه انتخاب تا رسیدن سفارش، تجربه‌ای امن و شفاف برای شما می‌سازیم.</p></article>
          <article><span>04</span><div className="trust-icon">♡</div><h3>همراه و پاسخ‌گو</h3><p>تیم پشتیبانی {master.fa} برای پاسخ‌گویی و راهنمایی کنار شماست.</p></article>
        </div>
      </div></section>

      <section className="section page-width featured-section"><div className="section-heading"><div><p className="eyebrow">از خط خوراکی</p><h2>انتخاب‌های <em>ویژه.</em></h2></div><Link className="text-link" href="/food">دیدن همه محصولات <span>←</span></Link></div>
        {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-products"><div className="empty-spark">✳</div><div><h3>انتخاب‌های تازه در راه‌اند.</h3><p>به‌زودی محصولات منتخب خوراکی در اینجا معرفی می‌شوند.</p></div><Link className="text-link" href="/food">آشنایی با فروشگاه خوراکی <span>←</span></Link></div>}
      </section>

      <section className="editorial-section page-width"><div className="editorial-art"><div className="editorial-stamp">A NOTE<br />ON TASTE</div><span className="editorial-art-caption">DISCOVER / ENJOY / REPEAT</span></div><div className="editorial-copy"><p className="eyebrow">راهنمای انتخاب</p><h2>هر انتخاب،<br /><em>شروع یک کشف.</em></h2><p>{master.fa} فقط یک فروشگاه نیست؛ نقطه شروعی‌ست برای کشف طعم‌ها، برندها و جزئیاتی که روزمرگی را به تجربه‌ای دلنشین‌تر تبدیل می‌کنند. با راهنماهای ما، انتخاب بعدی‌تان را آگاهانه‌تر انجام دهید.</p><Link className="button button-outline" href="/food">دیدن انتخاب‌های خوراکی <span>←</span></Link></div></section>
      <div id="contact" className="sr-only">راه‌های ارتباط با {master.fa} به‌زودی اعلام می‌شود.</div><div id="terms" className="sr-only">قوانین و مقررات فروشگاه.</div><div id="privacy" className="sr-only">سیاست حفظ حریم خصوصی.</div>
    </main>
  );
}
