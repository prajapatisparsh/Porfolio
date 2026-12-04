import type { MetadataRoute } from "next";
import { cases } from "@/content/pages";

export const dynamic = "force-static";

// lastModified is the build time: Bing weighs it when deciding what to crawl next
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: "https://sparshprajapati.com/", lastModified, changeFrequency: "monthly", priority: 1 },
    { url: "https://sparshprajapati.com/hire", lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: "https://sparshprajapati.com/work", lastModified, changeFrequency: "monthly", priority: 0.8 },
    ...cases.map((c) => ({ url: `https://sparshprajapati.com/work/${c.slug}`, lastModified, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: "https://sparshprajapati.com/guides/dpdp-consent-implementation", lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: "https://sparshprajapati.com/resume.pdf", lastModified, changeFrequency: "monthly", priority: 0.5 },
    { url: "https://sparshprajapati.com/credits", lastModified, changeFrequency: "yearly", priority: 0.3 },
  ];
}
