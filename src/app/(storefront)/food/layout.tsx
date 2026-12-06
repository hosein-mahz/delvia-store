import type { Metadata } from "next";
import type { ReactNode, CSSProperties } from "react";
import { JsonLd } from "@/components/json-ld";
import { getBrandConfig, getOrganizationSchema } from "@/lib/get-brand";

export async function generateMetadata(): Promise<Metadata> {
  const { master, sub } = await getBrandConfig();
  const food = sub.food;
  const lockup = food.lockupFa || `${food.fa} / ${food.en}`;
  return {
    title: { default: `${lockup} — خوراکی‌های منتخب وارداتی`, template: `%s | ${food.fa} — ${master.fa}` },
    description: food.taglineFa || `خوراکی‌های اصیل و منتخب از سراسر جهان؛ بخشی از جهان سبک زندگی ${master.fa}.`,
    openGraph: { title: lockup, description: food.taglineFa || `خوراکی‌های اصیل و منتخب از سراسر جهان با انتخاب ${master.fa}.` },
  };
}

export default async function FoodLayout({ children }: { children: ReactNode }) {
  const [brand, organization] = await Promise.all([getBrandConfig(), getOrganizationSchema("food")]);
  const foodVars = {
    "--primary": brand.colors.primary,
    "--accent": brand.colors.accent,
    "--background": brand.colors.background,
    "--foreground": brand.colors.foreground,
  } as CSSProperties;
  return <div className="food-scope" style={foodVars}><JsonLd data={organization} />{children}</div>;
}
