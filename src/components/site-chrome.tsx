import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { getBrandProfile } from "@/lib/get-brand";
import { CartLink } from "@/components/cart-link";
import { auth } from "@/auth";

function Wordmark({ footer = false }: { footer?: boolean }) {
  return <Image
    src="/brand/logo-full.png"
    alt="Delvia — Feel Good, Choose Well"
    width={1600}
    height={1600}
    sizes={footer ? "96px" : "(max-width: 760px) 56px, 72px"}
    className="site-logo"
  />;
}

export async function Header() {
  const [master, session] = await Promise.all([getBrandProfile(), auth()]);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="wordmark" aria-label={`${master.fa} ${master.en}`}><Wordmark /></Link>
        <nav className="primary-nav" aria-label="ناوبری اصلی">
          <Link className="nav-active" href="/food">خوراکی</Link>
          <span className="nav-disabled">پوشاک <small>به‌زودی</small></span>
          <span className="nav-disabled">آرایشی <small>به‌زودی</small></span>
        </nav>
        <div className="header-tools">
          <form action="/food" className="search-form"><input name="q" aria-label="جستجو" placeholder={`جستجو در ${master.fa}`} /><button aria-label="جستجو" type="submit">⌕</button></form>
          <Link className="login-link" href={session?.user?.role === "CUSTOMER" ? "/account" : "/auth/login"}>{session?.user?.role === "CUSTOMER" ? "حساب کاربری" : "ورود / ثبت‌نام"}</Link>
          <CartLink />
        </div>
      </div>
    </header>
  );
}

export async function Footer() {
  await connection();
  const [master, currentYear] = await Promise.all([getBrandProfile(), Promise.resolve(new Date().getFullYear())]);
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand"><Link href="/" className="wordmark"><Wordmark footer /></Link><p>جهانی از انتخاب‌های خاص، با اطمینان {master.fa}.</p></div>
        <nav className="footer-links" aria-label="پیوندهای راهنما"><Link href="/about">درباره ما</Link><Link href="/contact">تماس با ما</Link><Link href="/terms">قوانین و مقررات</Link><Link href="/terms#privacy">حریم خصوصی</Link></nav>
        <div className="trust-badges"><span>✓ اصالت کالا</span><span>↗ ارسال امن</span><span>◷ پشتیبانی ۲۴/۷</span></div>
        <p className="copyright">© {currentYear} {master.fa} — تمامی حقوق محفوظ است.</p>
      </div>
    </footer>
  );
}
