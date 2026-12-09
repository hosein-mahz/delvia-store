export const VERTICALS = ["food", "apparel", "beauty"] as const;

export type Vertical = (typeof VERTICALS)[number];

export type BrandProfile = {
  fa: string;
  en: string;
  pronunciationFa: string;
  pronunciationEn: string;
  lockupFa: string;
  lockupEn: string;
  prefixFa: string;
  prefixEn: string;
  taglineFa: string;
  taglineEn: string;
  logoLight: string | null;
  logoDark: string | null;
  monogram: string;
};

export type BrandConfig = {
  master: BrandProfile;
  sub: Record<Vertical, BrandProfile>;
  colors: {
    primary: string;
    accent: string;
    background: string;
    foreground: string;
  };
};

/**
 * Central brand registry. Components must consume this config and must not
 * contain literal brand names. Sub-brand prefixes are editable in admin.
 */
export const BRAND_CONFIG: BrandConfig = {
  master: {
    fa: "دلویا",
    en: "DELVIA",
    pronunciationFa: "دِلویا",
    pronunciationEn: "Del-vi-ya",
    lockupFa: "دلویا / DELVIA",
    lockupEn: "DELVIA / D monogram",
    prefixFa: "",
    prefixEn: "",
    taglineFa: "",
    taglineEn: "",
    logoLight: null,
    logoDark: null,
    monogram: "D",
  },
  sub: {
    food: {
      fa: "چکو دلویا",
      en: "Choco Delvia",
      pronunciationFa: "چُکو دِلویا",
      pronunciationEn: "Cho-ko Del-vi-ya",
      lockupFa: "چکو دلویا / Choco Delvia",
      lockupEn: "Choco Delvia",
      prefixFa: "چکو",
      prefixEn: "Choco",
      taglineFa: "",
      taglineEn: "",
      logoLight: null,
      logoDark: null,
      monogram: "",
    },
    apparel: {
      fa: "[پیشوند] دلویا",
      en: "[Prefix] Delvia",
      pronunciationFa: "[پیشوند] دلویا",
      pronunciationEn: "[Prefix] Delvia",
      lockupFa: "[پیشوند] دلویا",
      lockupEn: "[Prefix] Delvia",
      prefixFa: "",
      prefixEn: "",
      taglineFa: "",
      taglineEn: "",
      logoLight: null,
      logoDark: null,
      monogram: "",
    },
    beauty: {
      fa: "[پیشوند] دلویا",
      en: "[Prefix] Delvia",
      pronunciationFa: "[پیشوند] دلویا",
      pronunciationEn: "[Prefix] Delvia",
      lockupFa: "[پیشوند] دلویا",
      lockupEn: "[Prefix] Delvia",
      prefixFa: "",
      prefixEn: "",
      taglineFa: "",
      taglineEn: "",
      logoLight: null,
      logoDark: null,
      monogram: "",
    },
  },
  colors: {
    primary: "oklch(0.3647 0.1350 319.05)",
    accent: "oklch(0.7665 0.1387 91.06)",
    background: "oklch(0.98 0.012 85)",
    foreground: "oklch(0.23 0.02 30)",
  },
};

export function getMasterBrand(): BrandProfile {
  return BRAND_CONFIG.master;
}

export function getSubBrand(vertical: Vertical): BrandProfile {
  return BRAND_CONFIG.sub[vertical];
}

export function getBrandForVertical(vertical?: Vertical): BrandProfile {
  return vertical ? getSubBrand(vertical) : getMasterBrand();
}