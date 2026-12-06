"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { toman } from "@/lib/format";

export function CartPage() {
  const { items, hydrated, subtotal, setQuantity, removeItem } = useCart();
  if (!hydrated) return <main className="cart-page page-width"><h1>سبد خرید</h1><p>در حال بارگذاری سبد…</p></main>;
  return <main className="cart-page page-width">
    <div className="cart-page-heading"><div><p className="eyebrow">انتخاب‌های شما</p><h1>سبد خرید</h1></div><Link className="text-link" href="/food">ادامه خرید ←</Link></div>
    {!items.length ? <section className="cart-empty"><span aria-hidden="true">♧</span><h2>سبد خرید شما خالی است.</h2><p>محصولات دلخواهتان را به سبد اضافه کنید تا سفارش خود را ثبت کنید.</p><Link className="button button-primary" href="/food">مشاهده محصولات</Link></section> : <div className="cart-layout">
      <section className="cart-items" aria-label="اقلام سبد خرید">
        {items.map((item) => <article className="cart-item" key={item.productId}>
          <div className="cart-item-image">{item.image ? <Image src={item.image} alt={item.name} fill sizes="96px" unoptimized style={{ objectFit: "cover" }} /> : <span aria-hidden="true">✳</span>}</div>
          <div className="cart-item-info"><span className="cart-item-vertical">{item.vertical}</span><h2>{item.name}</h2><strong>{toman(item.price)}</strong></div>
          <div className="cart-item-controls"><div className="quantity-control" aria-label={`تعداد ${item.name}`}><button type="button" onClick={() => setQuantity(item.productId, item.quantity - 1)} aria-label="کم کردن تعداد">−</button><span>{item.quantity.toLocaleString("fa-IR")}</span><button type="button" onClick={() => setQuantity(item.productId, item.quantity + 1)} aria-label="افزودن تعداد">＋</button></div><button className="remove-cart-item" type="button" onClick={() => removeItem(item.productId)}>حذف</button></div>
          <strong className="cart-item-total">{toman(item.price * item.quantity)}</strong>
        </article>)}
      </section>
      <aside className="cart-summary"><h2>خلاصه سفارش</h2><div><span>جمع جزء ({items.reduce((count, item) => count + item.quantity, 0).toLocaleString("fa-IR")} قلم)</span><strong>{toman(subtotal)}</strong></div><p>قیمت نهایی و موجودی محصولات هنگام ادامه سفارش دوباره بررسی می‌شود.</p><Link className="button button-primary" href="/checkout">ادامه و ثبت سفارش <span>←</span></Link></aside>
    </div>}
  </main>;
}
