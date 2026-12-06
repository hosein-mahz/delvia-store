"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { checkCartDiscount, placeOrder, type CartQuoteState, type CheckoutActionState } from "@/app/(storefront)/checkout/actions";
import { useCart } from "@/components/cart-provider";
import { toman } from "@/lib/format";

const emptyState: CheckoutActionState = {};
type CheckoutAddress = { id: string; title: string; province: string; city: string; fullAddress: string; postalCode: string; phone: string };
type CheckoutCustomer = { name: string | null; email: string; phone: string | null };

export function CheckoutForm({ customer, addresses }: { customer: CheckoutCustomer | null; addresses: CheckoutAddress[] }) {
  const router = useRouter();
  const { items, hydrated, subtotal: localSubtotal, clearCart } = useCart();
  const [state, action, pending] = useActionState(placeOrder, emptyState);
  const [discountInput, setDiscountInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [quote, setQuote] = useState<CartQuoteState | null>(null);
  const [quotePending, setQuotePending] = useState(false);
  const sequence = useRef(0);
  const cartPayload = useMemo(() => items.map(({ productId, quantity }) => ({ productId, quantity })), [items]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [saveForLater, setSaveForLater] = useState(false);
  const [shipping, setShipping] = useState({ fullName: customer?.name ?? "", email: customer?.email ?? "", phone: customer?.phone ?? "", province: "", city: "", address: "", postalCode: "" });
  function selectAddress(id: string) {
    setSelectedAddressId(id);
    const address = addresses.find((item) => item.id === id);
    if (address) setShipping((current) => ({ ...current, phone: address.phone, province: address.province, city: address.city, address: address.fullAddress, postalCode: address.postalCode }));
    else if (!id) setShipping((current) => ({ ...current, phone: customer?.phone ?? "", province: "", city: "", address: "", postalCode: "" }));
  }

  useEffect(() => {
    if (!hydrated || !cartPayload.length) return;
    const requestId = ++sequence.current;
    const timer = window.setTimeout(() => {
      setQuotePending(true);
      checkCartDiscount(appliedCode, cartPayload).then((result) => {
        if (requestId !== sequence.current) return;
        setQuote(result);
        if (!result.ok && result.message) setCouponMessage(result.message);
        setQuotePending(false);
      }).catch(() => {
        if (requestId === sequence.current) {
          setQuote({ ok: false, message: "بررسی سبد انجام نشد. لطفاً دوباره تلاش کنید." });
          setQuotePending(false);
        }
      });
    }, 0);
    return () => { window.clearTimeout(timer); sequence.current += 1; };
  }, [hydrated, cartPayload, appliedCode]);

  useEffect(() => {
    if (state.orderNumber) {
      clearCart();
      router.replace(`/checkout/success/${encodeURIComponent(state.orderNumber)}`);
    }
  }, [state.orderNumber, clearCart, router]);

  async function applyDiscount() {
    const code = discountInput.trim();
    if (!code) {
      setAppliedCode("");
      setCouponMessage("کد تخفیف حذف شد.");
      return;
    }
    if (!cartPayload.length) {
      setCouponMessage("سبد خرید شما خالی است.");
      return;
    }
    setQuotePending(true);
    const result = await checkCartDiscount(code, cartPayload);
    setQuote(result);
    setQuotePending(false);
    if (result.ok) {
      setAppliedCode(result.discountCode || code);
      setCouponMessage("کد تخفیف با موفقیت اعمال شد.");
    } else {
      setCouponMessage(result.message || "کد تخفیف معتبر نیست.");
    }
  }

  if (!hydrated) return <main className="checkout-page page-width"><h1>تکمیل سفارش</h1><p>در حال بارگذاری سبد خرید…</p></main>;
  if (!items.length) return <main className="checkout-page page-width"><h1>تکمیل سفارش</h1><section className="cart-empty"><h2>سبد خرید خالی است.</h2><p>برای ثبت سفارش، ابتدا محصولی به سبد خرید اضافه کنید.</p><Link className="button button-primary" href="/food">رفتن به فروشگاه</Link></section></main>;

  const displaySubtotal = quote?.subtotal ? Number(quote.subtotal) : localSubtotal;
  const displayDiscount = quote?.ok && quote.discountAmount ? Number(quote.discountAmount) : 0;
  const displayTotal = quote?.ok && quote.total ? Number(quote.total) : displaySubtotal;

  return <main className="checkout-page page-width">
    <div className="cart-page-heading"><div><p className="eyebrow">یک قدم تا ثبت سفارش</p><h1>اطلاعات ارسال</h1></div><Link className="text-link" href="/cart">بازگشت به سبد خرید ←</Link></div>
    <form action={action} className="checkout-layout">
      <section className="checkout-fields">
        <div className="checkout-panel"><h2>مشخصات گیرنده</h2>
          {addresses.length > 0 && <label className="saved-address-select">نشانی‌های ذخیره‌شده<select name="savedAddressId" value={selectedAddressId} onChange={(event) => selectAddress(event.currentTarget.value)}><option value="">نشانی تازه وارد می‌کنم</option>{addresses.map((item) => <option key={item.id} value={item.id}>{item.title} — {item.city}، {item.province}</option>)}</select></label>}
          <div className="checkout-form-grid">
          <label>نام و نام خانوادگی<input name="fullName" autoComplete="name" required minLength={3} maxLength={120} value={shipping.fullName} onChange={(event) => setShipping({ ...shipping, fullName: event.currentTarget.value })} /></label>
          <label>ایمیل (اختیاری؛ برای پیگیری سفارش)<input name="email" type="email" autoComplete="email" dir="ltr" value={shipping.email} onChange={(event) => setShipping({ ...shipping, email: event.currentTarget.value })} /></label>
          <label>شماره تلفن همراه<input name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="09123456789" required value={shipping.phone} onChange={(event) => setShipping({ ...shipping, phone: event.currentTarget.value })} /></label>
          <label>استان<input name="province" autoComplete="address-level1" required maxLength={80} value={shipping.province} onChange={(event) => setShipping({ ...shipping, province: event.currentTarget.value })} /></label>
          <label>شهر<input name="city" autoComplete="address-level2" required maxLength={80} value={shipping.city} onChange={(event) => setShipping({ ...shipping, city: event.currentTarget.value })} /></label>
          <label className="checkout-full-field">نشانی کامل<textarea name="address" autoComplete="street-address" rows={4} required minLength={10} maxLength={500} value={shipping.address} onChange={(event) => setShipping({ ...shipping, address: event.currentTarget.value })} /></label>
          <label>کد پستی<input name="postalCode" inputMode="numeric" autoComplete="postal-code" maxLength={10} required value={shipping.postalCode} onChange={(event) => setShipping({ ...shipping, postalCode: event.currentTarget.value })} /></label>
        </div>
        {customer && <div className="save-address-option"><label><input type="checkbox" name="saveAddress" value="yes" checked={saveForLater} onChange={(event) => setSaveForLater(event.currentTarget.checked)} /> ذخیره این نشانی برای سفارش‌های آینده</label>{saveForLater && <label>عنوان نشانی<input name="addressTitle" defaultValue="خانه" maxLength={60} /></label>}</div>}
        </div>
        <div className="checkout-panel"><h2>کد تخفیف</h2><div className="coupon-row"><input name="discountCode" value={discountInput} onChange={(event) => setDiscountInput(event.currentTarget.value)} placeholder="کد تخفیف را وارد کنید" dir="ltr" maxLength={40} /><button type="button" className="admin-secondary-button" onClick={applyDiscount} disabled={quotePending}>اعمال کد</button></div>{couponMessage && <p className={`coupon-message${quote && !quote.ok ? " coupon-error" : ""}`} role="status">{couponMessage}</p>}</div>
      </section>
      <aside className="checkout-summary"><h2>خلاصه سفارش</h2><div className="checkout-summary-items">{items.map((item) => <div className="checkout-summary-item" key={item.productId}><span>{item.name} <small>× {item.quantity.toLocaleString("fa-IR")}</small></span><strong>{toman(item.price * item.quantity)}</strong></div>)}</div><div className="checkout-total-row"><span>جمع جزء</span><strong>{toman(displaySubtotal)}</strong></div><div className="checkout-total-row"><span>تخفیف{appliedCode ? ` (${appliedCode})` : ""}</span><strong>{displayDiscount ? `− ${toman(displayDiscount)}` : toman(0)}</strong></div><div className="checkout-total-row checkout-grand-total"><span>مبلغ قابل پرداخت</span><strong>{toman(displayTotal)}</strong></div>{quote?.message && !quote.ok && <p className="coupon-message coupon-error" role="alert">{quote.message}</p>}<p className="checkout-payment-note">پرداخت آنلاین در این مرحله فعال نیست؛ سفارش به‌صورت آزمایشی ثبت می‌شود.</p><input type="hidden" name="cartItems" value={JSON.stringify(cartPayload)} /><button type="submit" className="button button-primary checkout-submit" disabled={pending || quotePending || !quote?.ok}>{pending ? "در حال ثبت سفارش…" : "ثبت سفارش"}</button>{state.error && <p className="form-error" role="alert">{state.error}</p>}</aside>
    </form>
  </main>;
}
