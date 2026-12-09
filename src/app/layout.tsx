import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./loading.css";
import "./cart-checkout.css";
import "./orders-admin.css";
import "./account.css";
import "./account-phase9.css";
import "./(admin)/admin/admin.css";
import { getBrandConfig, getPublicSiteUrl } from "@/lib/get-brand";

export async function generateMetadata(): Promise<Metadata> {
  const [{ master }, siteUrl] = await Promise.all([getBrandConfig(), getPublicSiteUrl()]);
  const title = master.lockupFa || `${master.fa} / ${master.en}`;
  return {
    metadataBase: new URL(siteUrl),
    icons: {
      icon: [{ url: "/brand/logo-monogram.png", type: "image/png" }],
      shortcut: [{ url: "/brand/logo-monogram.png", type: "image/png" }],
      apple: [{ url: "/brand/logo-monogram.png", type: "image/png" }],
    },
    alternates: { canonical: "/" },
    applicationName: master.en,
    title: { default: `${title} — سبک زندگی منتخب`, template: `%s | ${master.fa}` },
    description: master.taglineFa || `${master.fa}؛ مقصدی برای سبک زندگی وارداتی و منتخب.`,
    robots: { index: true, follow: true },
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
