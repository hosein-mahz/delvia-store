import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "حساب کاربری" };

export default async function AccountPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/auth/login");
  const [totalOrders, pendingOrders, savedAddresses] = await Promise.all([
    prisma.order.count({ where: { userId: customer.id } }),
    prisma.order.count({ where: { userId: customer.id, status: "PENDING" } }),
    prisma.address.count({ where: { userId: customer.id } }),
  ]);
  const quickLinks = [["/account/profile", "پروفایل من", "ویرایش اطلاعات شخصی و گذرواژه"], ["/account/orders", "سفارش‌های من", "مشاهده وضعیت و جزئیات خریدها"], ["/account/addresses", "نشانی‌های من", "مدیریت نشانی‌های ارسال"]];
  return <section className="account-dashboard"><div className="account-panel account-welcome"><p className="eyebrow">خوش آمدید</p><h2>سلام، {customer.name || "مشتری عزیز"}!</h2><p>از اینجا می‌توانید حساب و سفارش‌های خود را مدیریت کنید.</p></div><div className="account-summary-grid"><article><span>همه سفارش‌ها</span><strong>{totalOrders.toLocaleString("fa-IR")}</strong></article><article><span>در انتظار پیگیری</span><strong>{pendingOrders.toLocaleString("fa-IR")}</strong></article><article><span>نشانی‌های ذخیره‌شده</span><strong>{savedAddresses.toLocaleString("fa-IR")}</strong></article></div><div className="account-quick-links">{quickLinks.map(([href, title, description]) => <Link key={href} href={href}><strong>{title}</strong><span>{description}</span><b aria-hidden="true">←</b></Link>)}</div></section>;
}
