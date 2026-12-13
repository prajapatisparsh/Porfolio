import type { MetadataRoute } from "next";
import { cases, NOW_UPDATED, PAGE_UPDATED } from "@/content/pages";

export const dynamic = "force-static";

// lastModified is the day each page's content last changed (src/content/pages.ts), not the build time:
// Bing and Google weigh it when deciding what to recrawl, but only while it stays truthful
const day = (d: string) => new Date(`${d}T00:00:00Z`);

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://sparshprajapati.com/", lastModified: day(PAGE_UPDATED.home), changeFrequency: "monthly", priority: 1 },
    { url: "https://sparshprajapati.com/hire", lastModified: day(PAGE_UPDATED.hire), changeFrequency: "monthly", priority: 0.9 },
    { url: "https://sparshprajapati.com/work", lastModified: day(PAGE_UPDATED.work), changeFrequency: "monthly", priority: 0.8 },
    ...cases.map((c) => ({ url: `https://sparshprajapati.com/work/${c.slug}`, lastModified: day(PAGE_UPDATED.work), changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: "https://sparshprajapati.com/guides/dpdp-consent-implementation", lastModified: day(PAGE_UPDATED.guide), changeFrequency: "monthly", priority: 0.8 },
    { url: "https://sparshprajapati.com/now", lastModified: day(NOW_UPDATED), changeFrequency: "monthly", priority: 0.5 },
    { url: "https://sparshprajapati.com/uses", lastModified: day(PAGE_UPDATED.uses), changeFrequency: "yearly", priority: 0.4 },
    { url: "https://sparshprajapati.com/resume.pdf", lastModified: day(PAGE_UPDATED.resume), changeFrequency: "monthly", priority: 0.5 },
    { url: "https://sparshprajapati.com/credits", lastModified: day(PAGE_UPDATED.credits), changeFrequency: "yearly", priority: 0.3 },
  ];
}
