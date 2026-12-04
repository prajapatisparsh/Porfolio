import Link from "next/link";
import { contact, profile } from "@/content/site";
import { faqs, services } from "@/content/pages";
import { HireCta, JsonLd, PageShell } from "@/components/page/PageShell";
import { abs, breadcrumbs, pageMeta, PERSON_ID } from "@/lib/pageMeta";

const PATH = "/hire";
const TITLE = "Hire Sparsh Prajapati · Freelance & remote full-stack engineer (Next.js, DPDP, AI)";
const DESCRIPTION = "Full-stack engineer in Gurugram, India, open to freelance projects and remote roles worldwide: Next.js apps, DPDP consent systems, data migrations and AI features.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": abs(`${PATH}#page`),
      url: abs(PATH),
      name: TITLE,
      description: DESCRIPTION,
      about: { "@id": PERSON_ID },
      inLanguage: "en-IN",
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: profile.name,
      url: profile.url,
      jobTitle: profile.role,
      // what he offers, to anyone, anywhere: freelance, contract and remote work
      makesOffer: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.body, areaServed: "Worldwide", provider: { "@id": PERSON_ID } },
      })),
    },
    { "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    breadcrumbs([["Home", "/"], ["Hire me", PATH]]),
  ],
};

export default function Hire() {
  return (
    <PageShell current={PATH}>
      <JsonLd data={schema} />
      <p className="pg-kicker">Hire me</p>
      <h1>Freelance and remote full-stack engineer</h1>
      <p className="pg-lede">
        I&apos;m {profile.name}, a full-stack engineer in {profile.place.label}. I build web apps end to end, from the interface to the database,
        and I&apos;m open to freelance projects and remote roles, including with teams outside India.
      </p>
      <dl className="pg-facts">
        <div><dt>Open to</dt><dd>Freelance projects, contract work, remote full-time roles</dd></div>
        <div><dt>Where</dt><dd>Remote, worldwide. Based in {profile.place.label}</dd></div>
        <div><dt>Time zone</dt><dd>IST (UTC+5:30). We agree on a regular overlap with your hours</dd></div>
        <div><dt>Now</dt><dd>{profile.employer.title} at <a href={profile.employer.url} rel="noopener noreferrer" target="_blank">{profile.employer.name}</a>, primary developer of PrivacySuraksha</dd></div>
        <div><dt>Contact</dt><dd><a href={`mailto:${contact.email}?subject=Project%20enquiry`}>{contact.email}</a></dd></div>
      </dl>

      <h2>What I build</h2>
      <ul className="pg-cards">
        {services.map((s) => (
          <li key={s.title}>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
            <p>
              {s.proof.map(([label, href], i) => (
                <span key={href}>
                  {i > 0 && " · "}
                  {href.startsWith("http") ? <a href={href} rel="noopener noreferrer" target="_blank">{label}</a> : <Link href={href}>{label}</Link>}
                </span>
              ))}
            </p>
            <p className="pg-tags">{s.tags.join(" · ")}</p>
          </li>
        ))}
      </ul>

      <h2>How a project runs</h2>
      <ol>
        <li><strong>A short brief.</strong> You email what you&apos;re building, the current stack and the timeline.</li>
        <li><strong>Scope and estimate.</strong> I reply with questions, then a written scope with milestones.</li>
        <li><strong>Build in small pieces.</strong> Each milestone ships to a preview link you can click through, with written updates in between calls.</li>
        <li><strong>Hand-over.</strong> Your repository, your infrastructure, and a README that explains how it runs.</li>
      </ol>

      <h2>Questions</h2>
      <div className="pg-faq">
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>

      <HireCta title="Tell me what you're building" />
    </PageShell>
  );
}
