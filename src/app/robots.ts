import type { MetadataRoute } from "next";
import { getPublicSiteUrl } from "@/lib/get-brand";

export default function robots(): MetadataRoute.Robots {
  const base = getPublicSiteUrl();
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${base}/sitemap.xml`, host: base };
}
