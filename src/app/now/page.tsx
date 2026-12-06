import Link from "next/link";
import { profile } from "@/content/site";
import { now, NOW_UPDATED } from "@/content/pages";
import { HireCta, JsonLd, PageShell } from "@/components/page/PageShell";
import { abs, breadcrumbs, pageMeta, PERSON_ID } from "@/lib/pageMeta";

const PATH = "/now";
const TITLE = "Now · Sparsh Prajapati";
const DESCRIPTION = "What Sparsh Prajapati, full-stack engineer in Gurugram, is working on right now: PrivacySuraksha at Cloudzent, writing about DPDP consent, and open to freelance work.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const updated = new Date(`${NOW_UPDATED}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebPage", "@id": abs(`${PATH}#page`), url: abs(PATH), name: TITLE, description: DESCRIPTION, about: { "@id": PERSON_ID }, dateModified: NOW_UPDATED, inLanguage: "en-IN" },
    breadcrumbs([["Home", "/"], ["Now", PATH]]),
  ],
};

export default function Now() {
  return (
    <PageShell current={PATH}>
      <JsonLd data={schema} />
      <p className="pg-kicker">Now</p>
      <h1>What I&apos;m doing now</h1>
      <p className="pg-meta">Updated <time dateTime={NOW_UPDATED}>{updated}</time> · {profile.place.label}</p>
      {now.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          <ul>
            {s.items.map((i) =>
              typeof i === "string" ? <li key={i}>{i}</li>
              : i[1].startsWith("/") ? <li key={i[0]}><Link href={i[1]}>{i[0]}</Link></li>
              : <li key={i[0]}><a href={i[1]} rel="noopener noreferrer" target="_blank">{i[0]}</a></li>,
            )}
          </ul>
        </section>
      ))}
      <p className="pg-note">
        This is a <a href="https://nownownow.com/about" rel="noopener noreferrer" target="_blank">now page</a>. The tools I use are on <Link href="/uses">/uses</Link>.
      </p>
      <HireCta />
    </PageShell>
  );
}
