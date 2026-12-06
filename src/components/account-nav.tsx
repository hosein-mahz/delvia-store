"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [["/account", "نمای کلی"], ["/account/profile", "پروفایل"], ["/account/orders", "سفارش‌های من"], ["/account/addresses", "نشانی‌های من"]] as const;

export function AccountNav() {
  const pathname = usePathname();
  return <nav aria-label="ناوبری حساب">{items.map(([href, label]) => {
    const active = pathname === href || (href !== "/account" && pathname.startsWith(`${href}/`));
    return <Link key={href} href={href} className={active ? "account-nav-active" : undefined} aria-current={active ? "page" : undefined}>{label}</Link>;
  })}</nav>;
}
