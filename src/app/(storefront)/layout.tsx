import type { ReactNode, CSSProperties } from "react";
import { Footer, Header } from "@/components/site-chrome";
import { JsonLd } from "@/components/json-ld";
import { getBrandConfig, getOrganizationSchema } from "@/lib/get-brand";
import { CartProvider } from "@/components/cart-provider";

export default async function StorefrontLayout({ children }: { children: ReactNode }) {
  const [brand, organization] = await Promise.all([getBrandConfig(), getOrganizationSchema()]);
  const brandVars = {
    "--primary": brand.colors.primary,
    "--accent": brand.colors.accent,
    "--background": brand.colors.background,
    "--foreground": brand.colors.foreground,
  } as CSSProperties;
  return <CartProvider><div className="site-body" style={brandVars}><JsonLd data={organization} /><Header />{children}<Footer /></div></CartProvider>;
}
