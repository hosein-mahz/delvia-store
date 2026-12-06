import { cache } from "react";
import { connection } from "next/server";
import { BRAND_CONFIG, VERTICALS } from "@/config/brand.config";
import type { BrandConfig, BrandProfile, Vertical } from "@/config/brand.config";
import { prisma } from "@/lib/prisma";

type BrandRecord = Awaited<ReturnType<typeof prisma.brand.findMany>>[number];
type BrandColors = BrandConfig["colors"];

function text(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function profileFrom(record: BrandRecord | undefined, fallback: BrandProfile): BrandProfile {
  if (!record) return fallback;
  return {
    fa: text(record.faName, fallback.fa),
    en: text(record.enName, fallback.en),
    pronunciationFa: text(record.pronunciationFa, fallback.pronunciationFa),
    pronunciationEn: text(record.pronunciationEn, fallback.pronunciationEn),
    lockupFa: text(record.lockupFa, fallback.lockupFa),
    lockupEn: text(record.lockupEn, fallback.lockupEn),
    prefixFa: text(record.prefixFa, fallback.prefixFa),
    prefixEn: text(record.prefixEn, fallback.prefixEn),
    taglineFa: text(record.taglineFa, fallback.taglineFa),
    taglineEn: text(record.taglineEn, fallback.taglineEn),
    logoLight: record.logoLight || fallback.logoLight,
    logoDark: record.logoDark || fallback.logoDark,
    monogram: text(record.monogram, fallback.monogram),
  };
}

function safeColor(value: unknown, fallback: string): string {
  // Only accept simple CSS color tokens; malformed or executable CSS falls back.
  if (typeof value !== "string" || !/^[\w#(),.%\s-]+$/.test(value.trim())) return fallback;
  return value.trim() || fallback;
}

function colorsFrom(value: unknown, fallback: BrandColors): BrandColors {
  if (!value || typeof value !== "object" || Array.isArray(value)) return fallback;
  const colors = value as Record<string, unknown>;
  return {
    primary: safeColor(colors.primary, fallback.primary),
    accent: safeColor(colors.accent, fallback.accent),
    background: safeColor(colors.background, fallback.background),
    foreground: safeColor(colors.foreground, fallback.foreground),
  };
}

/**
 * Request-memoized brand resolver. All DB data is optional: missing rows,
 * partial records, and database outages retain the static brand configuration.
 */
export const getBrandConfig = cache(async (): Promise<BrandConfig> => {
  await connection();
  try {
    const records = await prisma.brand.findMany({ where: { vertical: { in: ["master", ...VERTICALS] } } });
    const byVertical = new Map(records.map((record) => [record.vertical, record]));
    const masterRecord = byVertical.get("master");
    const colorSource = masterRecord?.colorsJson ?? records.find((record) => record.colorsJson)?.colorsJson;

    return {
      master: profileFrom(masterRecord, BRAND_CONFIG.master),
      sub: Object.fromEntries(VERTICALS.map((vertical) => [
        vertical,
        profileFrom(byVertical.get(vertical), BRAND_CONFIG.sub[vertical]),
      ])) as BrandConfig["sub"],
      colors: colorsFrom(colorSource, BRAND_CONFIG.colors),
    };
  } catch (error) {
    console.error("Brand settings could not be loaded; using the static brand configuration.", error);
    return BRAND_CONFIG;
  }
});

export async function getBrandProfile(vertical?: Vertical): Promise<BrandProfile> {
  const config = await getBrandConfig();
  return vertical ? config.sub[vertical] : config.master;
}

export function getPublicSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("NEXT_PUBLIC_SITE_URL must be set to the public HTTPS site URL in production.");
    }
    return "http://localhost:3000";
  }

  let siteUrl: URL;
  try {
    siteUrl = new URL(configured);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid absolute URL.");
  }
  if (siteUrl.protocol !== "http:" && siteUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
  }
  if (process.env.NODE_ENV === "production" && (
    siteUrl.protocol !== "https:" ||
    siteUrl.hostname === "localhost" ||
    siteUrl.hostname === "127.0.0.1" ||
    siteUrl.hostname === "::1" ||
    siteUrl.hostname === "[::1]"
  )) {
    throw new Error("NEXT_PUBLIC_SITE_URL must use the public HTTPS domain in production; localhost is not allowed.");
  }
  return siteUrl.toString().replace(/\/$/, "");
}

export async function getOrganizationSchema(vertical?: Vertical) {
  const config = await getBrandConfig();
  const masterName = config.master.lockupFa || `${config.master.fa} / ${config.master.en}`;
  const siteUrl = getPublicSiteUrl();
  const master = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: masterName,
    alternateName: [config.master.fa, config.master.en],
    url: siteUrl,
    description: config.master.taglineFa || `${config.master.fa}؛ مقصدی برای سبک زندگی وارداتی و منتخب.`,
  };
  if (!vertical) return master;

  const sub = config.sub[vertical];
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/${vertical === "food" ? "food" : vertical}#organization`,
    name: sub.lockupFa || `${sub.fa} / ${sub.en}`,
    alternateName: [sub.fa, sub.en],
    url: `${siteUrl}/${vertical === "food" ? "food" : vertical}`,
    description: sub.taglineFa || `${sub.fa}؛ بخشی از جهان انتخاب‌های ${config.master.fa}.`,
    parentOrganization: { "@id": `${siteUrl}/#organization` },
  };
}
