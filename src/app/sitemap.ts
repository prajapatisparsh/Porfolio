import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://sparshprajapati.com/", changeFrequency: "monthly", priority: 1 }];
}
