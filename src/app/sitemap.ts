import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/outil", "/contact", "/cgu", "/confidentialite"].map((p) => ({
    url: `${SITE}${p}`,
    changeFrequency: p === "" || p === "/outil" ? "weekly" : "yearly",
    priority: p === "" ? 1 : p === "/outil" ? 0.8 : 0.3,
  }));
}
