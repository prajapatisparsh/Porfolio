import type { MetadataRoute } from "next";

export const dynamic = "force-static";

// lastModified is the build time: Bing weighs it when deciding what to crawl next
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: "https://sparshprajapati.com/", lastModified, changeFrequency: "monthly", priority: 1 },
    { url: "https://sparshprajapati.com/resume.pdf", lastModified, changeFrequency: "monthly", priority: 0.5 },
    { url: "https://sparshprajapati.com/credits", lastModified, changeFrequency: "yearly", priority: 0.3 },
  ];
}
