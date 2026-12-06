import { profile } from "@/content/site";
import { cases, CASES_PUBLISHED, GUIDE } from "@/content/pages";

export const dynamic = "force-static";

// /feed.xml: RSS 2.0 of the reading pages (the guide and the case studies), newest first.
// Directories such as Kagi Small Web take a site by its feed. Generated from the same content as the pages.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rfc822 = (d: string) => new Date(`${d}T00:00:00Z`).toUTCString();

export function GET() {
  const items = [
    { title: GUIDE.title, path: GUIDE.path, description: GUIDE.description, date: GUIDE.published },
    ...cases.map((c) => ({ title: c.title, path: `/work/${c.slug}`, description: c.description, date: CASES_PUBLISHED })),
  ];
  const latest = items.map((i) => i.date).sort().at(-1)!;
  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
    `<channel>`,
    `<title>${esc(profile.name)}</title>`,
    `<link>${profile.url}/</link>`,
    `<description>${esc(`Case studies and guides by ${profile.name}, ${profile.role.toLowerCase()} in ${profile.place.label}.`)}</description>`,
    `<language>en-IN</language>`,
    `<lastBuildDate>${rfc822(latest)}</lastBuildDate>`,
    `<atom:link href="${profile.url}/feed.xml" rel="self" type="application/rss+xml"/>`,
    ...items.map((i) =>
      [
        `<item>`,
        `<title>${esc(i.title)}</title>`,
        `<link>${profile.url}${i.path}</link>`,
        `<guid isPermaLink="true">${profile.url}${i.path}</guid>`,
        `<pubDate>${rfc822(i.date)}</pubDate>`,
        `<description>${esc(i.description)}</description>`,
        `</item>`,
      ].join("\n"),
    ),
    `</channel>`,
    `</rss>`,
    "",
  ].join("\n");
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
