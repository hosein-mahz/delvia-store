import type { ReactNode } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import "@/app/(admin)/admin/admin.css";

const links = [
  ["/admin", "▦", "داشبورد"], ["/admin/products", "◇", "محصولات"], ["/admin/categories", "▤", "دسته‌بندی‌ها"],
  ["/admin/discounts", "%", "تخفیف‌ها"], ["/admin/orders", "▣", "سفارش‌ها"], ["/admin/brands", "✳", "تنظیمات برند"], ["/admin/reports", "▥", "گزارش‌ها"],
];

export async function AdminShell({ children }: { children: ReactNode }) {
  await connection();
  const session = await auth();
  if (!session?.user || !["OWNER", "ADMIN"].includes(session.user.role)) redirect("/login");
  const currentUser = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true, email: true } });
  if (!currentUser || !["OWNER", "ADMIN"].includes(currentUser.role)) redirect("/login");
  return <div className="admin-shell" dir="rtl">
    <aside className="admin-sidebar"><Link href="/admin" className="admin-logo"><span>د</span><b>DELVIA</b></Link><p className="sidebar-label">فضای مدیریت</p><nav>{links.map(([href, icon, label]) => <Link key={href} href={href} className="admin-nav-link"><span>{icon}</span>{label}</Link>)}</nav><div className="sidebar-foot"><span className="admin-status-dot"/> پنل امن دلویا</div></aside>
    <section className="admin-content"><header className="admin-topbar"><div><span className="topbar-caption">فروشگاه دلویا</span><strong>مدیریت فروشگاه</strong></div><div className="admin-user"><span className="user-avatar">{currentUser.email?.[0]?.toUpperCase() || "A"}</span><span className="user-email" dir="ltr">{currentUser.email}</span><form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}><button className="logout-button">خروج <span>↗</span></button></form></div></header><main className="admin-main">{children}</main></section>
  </div>;
}
