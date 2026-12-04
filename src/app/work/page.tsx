import Link from "next/link";
import { clientSites, profile } from "@/content/site";
import { cases } from "@/content/pages";
import { HireCta, JsonLd, PageShell } from "@/components/page/PageShell";
import { abs, breadcrumbs, pageMeta, PERSON_ID } from "@/lib/pageMeta";

const PATH = "/work";
const TITLE = "Work and case studies · Sparsh Prajapati, full-stack engineer";
const DESCRIPTION = "Case studies by Sparsh Prajapati: a DPDP consent platform, a 37M-row SQL Server to PostgreSQL sync, a loan CRM, AI pipelines and agents, and client websites.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": abs(`${PATH}#page`),
      url: abs(PATH),
      name: TITLE,
      description: DESCRIPTION,
      author: { "@id": PERSON_ID },
      hasPart: cases.map((c) => ({ "@type": "Article", headline: c.title, url: abs(`/work/${c.slug}`) })),
    },
    breadcrumbs([["Home", "/"], ["Work", PATH]]),
  ],
};

export default function Work() {
  return (
    <PageShell current={PATH}>
      <JsonLd data={schema} />
      <p className="pg-kicker">Work</p>
      <h1>Case studies</h1>
      <p className="pg-lede">What {profile.name} has built, how, and what was hard about it.</p>
      <ul className="pg-cards">
        {cases.map((c) => (
          <li key={c.slug}>
            <h3><Link href={`/work/${c.slug}`}>{c.name}</Link></h3>
            <p>{c.lede}</p>
            <p className="pg-tags">{c.stack.slice(0, 5).join(" · ")}</p>
          </li>
        ))}
      </ul>
      <h2>Client websites</h2>
      <ul>
        {clientSites.map((s) => (
          <li key={s.href}><a href={s.href} rel="noopener noreferrer" target="_blank">{s.name}</a> ({s.domain}): {s.note}</li>
        ))}
      </ul>
      <HireCta />
    </PageShell>
  );
}
