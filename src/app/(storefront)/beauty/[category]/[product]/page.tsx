import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductCard } from "@/components/product-card";
import { getBrandConfig, getOrganizationSchema, getPublicSiteUrl } from "@/lib/get-brand";
import { productImage, toman } from "@/lib/format";
import { prisma } from "@/lib/prisma";

type RouteParams = Promise<{ category: string; product: string }>;

async function getBeautyPageProduct(params: RouteParams) {
  const { category: categorySlug, product: productSlug } = await params;
  const category = await prisma.category.findFirst({
    where: { vertical: "beauty", isActive: true, slug: categorySlug },
  });
  if (!category) return null;
  const record = await prisma.product.findFirst({
    where: {
      vertical: "beauty",
      isActive: true,
      status: "PUBLISHED",
      categoryId: category.id,
      slug: productSlug,
    },
  });
  return record ? { record, category } : null;
}

export async function generateMetadata({ params }: { params: RouteParams }): Promise<Metadata> {
  const [{ category: categorySlug, product: productSlug }, result, { sub }] = await Promise.all([
    params,
    getBeautyPageProduct(params),
    getBrandConfig(),
  ]);
  if (!result) return {
    title: "محصول آرایشی",
    description: `جزئیات محصول از ${sub.beauty.fa}.`,
    alternates: { canonical: `/beauty/${categorySlug}/${productSlug}` },
  };
  const { record: product, category } = result;
  const image = productImage(product.imagesJson);
  return {
    title: `${product.faName} — ${category.faName}`,
    description: product.descriptionFa.slice(0, 155),
    alternates: { canonical: `/beauty/${category.slug}/${product.slug}` },
    openGraph: { title: product.faName, description: product.descriptionFa, images: image ? [image] : undefined },
  };
}

export default async function BeautyProductPage({ params }: { params: RouteParams }) {
  await connection();
  const result = await getBeautyPageProduct(params);
  if (!result) notFound();
  const { record: product, category } = result;
  const related = await prisma.product.findMany({
    where: {
      vertical: "beauty",
      isActive: true,
      status: "PUBLISHED",
      categoryId: category.id,
      id: { not: product.id },
    },
    include: { category: true },
    orderBy: { createdAt: "desc" },
    take: 3,
  });
  const image = productImage(product.imagesJson);
  const [brandConfig, organization] = await Promise.all([getBrandConfig(), getOrganizationSchema("beauty")]);
  const brand = brandConfig.sub.beauty;
  const faq = [
    { "@type": "Question", name: "ارسال سفارش چقدر زمان می‌برد؟", acceptedAnswer: { "@type": "Answer", text: "زمان ارسال به مقصد سفارش بستگی دارد؛ جزئیات هنگام ثبت سفارش اعلام خواهد شد." } },
    { "@type": "Question", name: "آیا محصول شامل هزینه گمرکی جداگانه است؟", acceptedAnswer: { "@type": "Answer", text: "قیمت درج‌شده و شرایط نهایی خرید پیش از تکمیل سفارش به شما نمایش داده می‌شود." } },
    { "@type": "Question", name: "چطور از اصالت محصول مطمئن شوم؟", acceptedAnswer: { "@type": "Answer", text: `تمام محصولات ${brandConfig.master.fa} با توجه به اطلاعات مبدأ و تأمین‌کننده انتخاب می‌شوند.` } },
  ];
  const productSchema = {
    "@context": "https://schema.org", "@type": "Product", name: product.faName,
    image: image ? [image] : [], description: product.descriptionFa,
    brand: { "@type": "Brand", name: brand.lockupFa || `${brand.fa} / ${brand.en}`, alternateName: [brand.fa, brand.en] },
    countryOfOrigin: product.originCountry ? { "@type": "Country", name: product.originCountry } : undefined,
    offers: { "@type": "Offer", priceCurrency: "IRR", price: product.price.toString(), availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: `${getPublicSiteUrl()}/beauty/${category.slug}/${product.slug}` },
  };

  return <main className="product-main page-width">
    <JsonLd data={[organization, productSchema, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq }]} />
    <nav className="breadcrumbs" aria-label="مسیر صفحه"><Link href="/">خانه</Link><span>›</span><span>آرایشی</span><span>›</span><Link href={`/beauty/${category.slug}`}>{category.faName}</Link><span>›</span><span aria-current="page">{product.faName}</span></nav>
    <section className="product-detail"><div className="detail-visual">{image ? <Image src={image} alt={product.faName} fill unoptimized sizes="(max-width: 760px) 100vw, 50vw" style={{ objectFit: "cover" }} priority /> : <div className="detail-placeholder"><span>✳</span><small>{brand.lockupEn || brand.en}</small></div>}</div>
      <div className="detail-info"><p className="eyebrow">{category.faName} / {product.enName}</p><h1>{product.faName}</h1><p className="detail-description">{product.descriptionFa}</p><div className="detail-prices">{product.compareAtPrice != null && <del>{toman(product.compareAtPrice)}</del>}<strong>{toman(product.price)}</strong></div><p className={`stock-status${product.stock > 0 ? " in-stock" : " out-stock"}`}><span />{product.stock > 0 ? `موجود — ${product.stock.toLocaleString("fa-IR")} عدد` : "در حال حاضر ناموجود"}</p>
        <AddToCartButton productId={product.id} name={product.faName} price={Number(product.price.toString())} image={image} vertical={product.vertical} stock={product.stock} className="button button-primary detail-add" />
        <dl className="product-attributes"><div><dt>کشور مبدأ</dt><dd>{product.originCountry || "ثبت نشده"}</dd></div><div><dt>ویژگی غذایی</dt><dd>{product.dietaryAttributes.length ? product.dietaryAttributes.join("، ") : "ثبت نشده"}</dd></div><div><dt>ماندگاری</dt><dd>{product.shelfLife || "ثبت نشده"}</dd></div></dl>
      </div></section>
    {related.length > 0 && <section className="related-section"><div className="section-heading"><div><p className="eyebrow">انتخاب‌های هم‌خانواده</p><h2>شاید این‌ها هم <em>بپسندید.</em></h2></div></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>}
    <section className="faq-section"><p className="eyebrow">پاسخ پرسش‌های شما</p><h2>خریدی آسوده، با <em>اطمینان.</em></h2>{faq.map((item) => <details key={item.name}><summary>{item.name}<span>＋</span></summary><p>{item.acceptedAnswer.text}</p></details>)}</section>
  </main>;
}
