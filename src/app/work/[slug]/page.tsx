import Link from "next/link";
import { notFound } from "next/navigation";
import { cases } from "@/content/pages";
import { HireCta, JsonLd, PageShell } from "@/components/page/PageShell";
import { abs, breadcrumbs, pageMeta, PERSON_ID, personRef } from "@/lib/pageMeta";

// static export: one HTML file per case study, nothing else under /work/
export const dynamicParams = false;
export function generateStaticParams() {
  return cases.map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const c = cases.find((x) => x.slug === slug);
  if (!c) return {};
  return pageMeta({ title: c.metaTitle, description: c.description, path: `/work/${c.slug}`, type: "article" });
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const c = cases.find((x) => x.slug === slug);
  if (!c) notFound();
  const path = `/work/${c.slug}`;
  const others = cases.filter((x) => x.slug !== c.slug).slice(0, 4);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": abs(`${path}#article`),
        url: abs(path),
        headline: c.title,
        description: c.description,
        author: personRef,
        publisher: { "@id": PERSON_ID },
        about: { "@type": "SoftwareApplication", name: c.name, keywords: c.stack.join(", ") },
        inLanguage: "en-IN",
      },
      breadcrumbs([["Home", "/"], ["Work", "/work"], [c.name, path]]),
    ],
  };
  return (
    <PageShell current="/work">
      <JsonLd data={schema} />
      <p className="pg-crumbs"><Link href="/work">Work</Link> / {c.name}</p>
      <p className="pg-kicker">{c.kicker}</p>
      <h1>{c.title}</h1>
      <p className="pg-lede">{c.lede}</p>
      <dl className="pg-facts">
        {c.facts.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
        <div><dt>Built by</dt><dd><Link href="/">Sparsh Prajapati</Link>, full-stack engineer</dd></div>
      </dl>
      {c.sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.body.map((p) => <p key={p}>{p}</p>)}
          {s.list && <ul>{s.list.map((li) => <li key={li}>{li}</li>)}</ul>}
        </section>
      ))}
      <h2>Stack</h2>
      <p className="pg-tags">{c.stack.join(" · ")}</p>
      {c.links.length > 0 && (
        <>
          <h2>Links</h2>
          <ul>{c.links.map(([label, href]) => <li key={href}><a href={href} rel="noopener noreferrer" target="_blank">{label}</a></li>)}</ul>
        </>
      )}
      <HireCta title="Need something like this?" />
      <h2>More work</h2>
      <ul>{others.map((o) => <li key={o.slug}><Link href={`/work/${o.slug}`}>{o.name}</Link>: {o.lede}</li>)}</ul>
    </PageShell>
  );
}
