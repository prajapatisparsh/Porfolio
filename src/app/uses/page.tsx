import Link from "next/link";
import { languages, security, stack, tooling } from "@/content/site";
import { JsonLd, PageShell } from "@/components/page/PageShell";
import { abs, breadcrumbs, pageMeta, PERSON_ID } from "@/lib/pageMeta";

const PATH = "/uses";
const TITLE = "Uses · Sparsh Prajapati";
const DESCRIPTION = "The languages, frameworks, databases, AI tools and infrastructure Sparsh Prajapati builds with, and what this site runs on.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

// what this site itself is built and checked with (README, package.json, .github/workflows)
const site: [string, string][] = [
  ["Framework", "Next.js 16 as a static export, React 19, TypeScript"],
  ["3D", "three.js with WebGL2, React Three Fiber, drei, postprocessing"],
  ["Motion", "GSAP with ScrollTrigger and SplitText, Lenis"],
  ["Styling", "Tailwind 4 and plain CSS"],
  ["Hosting", "Vercel, with Web Analytics (no cookies) and Speed Insights"],
  ["Checks", "GitHub Actions: typecheck, build, mobile Lighthouse, and chaos tests that break the server with Pumba while Chromium loads the page"],
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebPage", "@id": abs(`${PATH}#page`), url: abs(PATH), name: TITLE, description: DESCRIPTION, about: { "@id": PERSON_ID }, inLanguage: "en-IN" },
    breadcrumbs([["Home", "/"], ["Uses", PATH]]),
  ],
};

export default function Uses() {
  return (
    <PageShell current={PATH}>
      <JsonLd data={schema} />
      <p className="pg-kicker">Uses</p>
      <h1>What I build with</h1>
      <p className="pg-lede">The tools behind the work on this site, layer by layer.</p>

      <h2>Languages</h2>
      <p className="pg-tags">{languages.join(" · ")}</p>

      {stack.map((s) => (
        <section key={s.layer}>
          <h2>{s.layer}</h2>
          <p>{s.note}.</p>
          <p className="pg-tags">{s.items.join(" · ")}</p>
        </section>
      ))}

      <h2>{security.layer}</h2>
      <p>{security.note}.</p>
      <p className="pg-tags">{security.items.join(" · ")}</p>

      <h2>{tooling.layer}</h2>
      <p className="pg-tags">{tooling.items.join(" · ")}</p>

      <h2>This site</h2>
      <dl className="pg-facts">
        {site.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
      </dl>
      <p className="pg-note">
        Fonts, textures and libraries are credited on <Link href="/credits">/credits</Link>. What I&apos;m working on is on <Link href="/now">/now</Link>.
      </p>
    </PageShell>
  );
}
