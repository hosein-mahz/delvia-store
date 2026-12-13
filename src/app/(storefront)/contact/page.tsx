import type { Metadata } from "next";
import { submitContactMessage } from "./actions";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "برای پرسش درباره محصولات و سفارش‌ها با تیم دلویا در تماس باشید.",
};

type ContactPageProps = { searchParams: Promise<{ sent?: string }> };

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const { sent } = await searchParams;
  return (
    <main className="page-width static-page contact-page">
      <header className="static-heading">
        <p className="eyebrow"><span className="eyebrow-dot" /> همراه شما هستیم</p>
        <h1>تماس با ما</h1>
        <p>سؤال یا پیشنهادی دارید؟ پیام‌تان را برای ما بنویسید؛ خوشحال می‌شویم صدایتان را بشنویم.</p>
      </header>
      <div className="contact-layout">
        <section className="contact-form-card">
          <h2>پیام شما</h2>
          <p>فرم را تکمیل کنید تا راه ارتباط را ادامه دهیم.</p>
          {sent === "1" && <div className="contact-notice" role="status">پیام شما ثبت شد. تیم ما در اولین فرصت با شما تماس می‌گیرد.</div>}
          {sent === "invalid" && <div className="contact-notice contact-notice-error" role="alert">لطفاً نام، ایمیل معتبر و پیام خود را بررسی کنید.</div>}
          <form action={submitContactMessage} className="contact-form">
            <label>نام و نام خانوادگی<input name="name" type="text" autoComplete="name" maxLength={120} required placeholder="نام شما" /></label>
            <label>ایمیل<input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com" dir="ltr" /></label>
            <label className="contact-message-field">پیام<textarea name="message" rows={6} maxLength={4000} required placeholder="چطور می‌توانیم کمک‌تان کنیم؟" /></label>
            <button className="button button-primary" type="submit">ارسال پیام <span>←</span></button>
          </form>
          <p className="contact-demo-note">در حال حاضر ارسال فرم به‌صورت آزمایشی شبیه‌سازی می‌شود.</p>
        </section>
        <aside className="contact-details">
          <p className="eyebrow">راه‌های ارتباطی</p>
          <h2>در ارتباط بمانیم.</h2>
          <p>برای پیگیری سفارش یا دریافت راهنمایی، از راه‌های زیر با ما در تماس باشید.</p>
          <a href="mailto:hello@delvia.ir"><span>ایمیل</span><strong dir="ltr">hello@delvia.ir</strong></a>
          <a href="tel:+982191000000"><span>تلفن پشتیبانی</span><strong dir="ltr">+98 21 9100 0000</strong></a>
          <div className="contact-socials"><span>شبکه‌های اجتماعی</span><a href="https://instagram.com/delvia" target="_blank" rel="noreferrer">اینستاگرام ↗</a><a href="https://t.me/delvia" target="_blank" rel="noreferrer">تلگرام ↗</a></div>
          <small>اطلاعات تماس و شبکه‌های اجتماعی این بخش نمونه‌اند؛ پیش از انتشار با اطلاعات رسمی جایگزین شوند.</small>
        </aside>
      </div>
    </main>
  );
}
