import type { Metadata } from "next";
import { profile } from "@/content/site";

// Metadata for the reading pages. Each sets its own canonical, Open Graph URL and title: the root layout's
// canonical is "/", and a page that inherited it would tell search engines it is a copy of the home page.
export function pageMeta({ title, description, path, type = "website" }: { title: string; description: string; path: string; type?: "website" | "article" }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, types: { "application/rss+xml": [{ url: "/feed.xml", title: profile.name }] } },
    openGraph: { title, description, url: path, siteName: profile.name, locale: "en_IN", type, images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  };
}

export const abs = (path: string) => `${profile.url}${path}`;
export const PERSON_ID = `${profile.url}/#person`;

// The Person node the home page defines in full; other pages point at it by @id.
export const personRef = { "@type": "Person", "@id": PERSON_ID, name: profile.name, url: profile.url };

export function breadcrumbs(items: [string, string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}
