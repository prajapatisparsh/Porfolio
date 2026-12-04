import Link from "next/link";
import { profile, writing } from "@/content/site";
import { HireCta, JsonLd, PageShell } from "@/components/page/PageShell";
import { abs, breadcrumbs, pageMeta, PERSON_ID, personRef } from "@/lib/pageMeta";

const PATH = "/guides/dpdp-consent-implementation";
const TITLE = "DPDP Act consent implementation: a developer's checklist (2026)";
const DESCRIPTION = "How to implement consent under India's DPDP Act and DPDP Rules 2025: notices, consent capture, Indian languages, consent records you can prove, withdrawal, children and breaches.";
const PUBLISHED = "2026-12-04";
const UPDATED = "2026-12-04";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH, type: "article" });

const FAQ: [string, string][] = [
  ["When do the DPDP consent rules apply?", "The DPDP Rules 2025 were notified in November 2025 and apply in phases. Consent Manager registration applies after one year (November 2026); the notice, security, breach and children's rules apply after eighteen months, around May 2027. Check the official notification for any change to these dates."],
  ["Do I need to use a registered Consent Manager?", "No. A Consent Manager under the Act is an entity registered with the Data Protection Board that people can use to manage their consents across companies. A consent management platform (CMP) is software a company runs for its own compliance and needs no registration."],
  ["Is a cookie banner enough for DPDP compliance?", "No. A banner is one place consent is collected. You also need an itemised notice, consent records you can produce later, withdrawal that is as easy as giving consent, handling of people's requests, security safeguards and a breach process."],
  ["Which languages must the notice be available in?", "The Act lets people read the notice and consent request in English or any of the 22 languages in the Eighth Schedule of the Constitution."],
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TechArticle",
      "@id": abs(`${PATH}#article`),
      url: abs(PATH),
      headline: TITLE,
      description: DESCRIPTION,
      author: personRef,
      publisher: { "@id": PERSON_ID },
      datePublished: PUBLISHED,
      dateModified: UPDATED,
      inLanguage: "en-IN",
      about: [{ "@type": "Legislation", name: "Digital Personal Data Protection Act, 2023", legislationJurisdiction: "IN" }, { "@type": "Thing", name: "Consent management" }],
      proficiencyLevel: "Expert",
    },
    { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    breadcrumbs([["Home", "/"], ["DPDP consent implementation", PATH]]),
  ],
};

const RECORD = `type ConsentEvent = {
  id: string;                 // uuid
  principal: string;          // pseudonymous id, never the raw email or phone
  purposes: Record<string, "granted" | "denied">; // one entry per purpose
  action: "given" | "withdrawn" | "updated";
  noticeVersion: string;      // which notice text the person saw
  noticeHash: string;         // sha-256 of that exact text, in that language
  language: string;           // "hi", "ta", "en", ...
  source: "web" | "app" | "api";
  at: string;                 // ISO 8601, server time
};`;

const CONSENT_MODE = `// before any Google tag loads: everything off until the person decides
gtag("consent", "default", {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
});

// after they accept analytics, and only analytics
gtag("consent", "update", { analytics_storage: "granted" });`;

export default function Guide() {
  return (
    <PageShell current={PATH}>
      <JsonLd data={schema} />
      <p className="pg-kicker">Guide · DPDP Act</p>
      <h1>DPDP Act consent implementation: a developer&apos;s checklist</h1>
      <p className="pg-lede">
        What India&apos;s Digital Personal Data Protection Act asks of the software that collects consent, and how to build it: the notice, the consent
        screen, the record you&apos;ll need to produce later, withdrawal, children and breaches.
      </p>
      <p className="pg-meta">
        By <Link href="/">{profile.name}</Link>, primary developer of <Link href="/work/privacysuraksha">PrivacySuraksha</Link>, a DPDP consent platform ·
        Updated <time dateTime={UPDATED}>4 December 2026</time>
      </p>
      <p className="pg-note">This is an engineering guide, not legal advice. Have your counsel confirm how the Act and the Rules apply to your product.</p>

      <h2>The timeline</h2>
      <ul>
        <li><strong>August 2023:</strong> the Digital Personal Data Protection Act is passed.</li>
        <li><strong>November 2025:</strong> the DPDP Rules 2025 are notified. A few rules, including the Data Protection Board&apos;s, apply at once.</li>
        <li><strong>November 2026:</strong> Consent Manager registration (Rule 4) applies.</li>
        <li><strong>Around May 2027:</strong> the rest, eighteen months after notification: notices (Rule 3), security safeguards (Rule 6), breach reporting (Rule 7), children&apos;s data (Rule 10) and more.</li>
      </ul>
      <p>If your product collects personal data from people in India, the consent flow is the piece that takes longest to get right, so it&apos;s the one to start now.</p>

      <h2>What the Act asks of consent, in plain words</h2>
      <ul>
        <li><strong>A real choice.</strong> Consent has to be free, specific, informed, unconditional and unambiguous, given by a clear action. No pre-ticked boxes, no &ldquo;by using this site you agree&rdquo;.</li>
        <li><strong>Notice first.</strong> The notice comes before or with the request, and says what personal data you collect, for what purpose, how to withdraw consent and how to complain to the Data Protection Board.</li>
        <li><strong>The person&apos;s language.</strong> People can read the notice and request in English or any of the 22 languages in the Eighth Schedule of the Constitution.</li>
        <li><strong>Easy to undo.</strong> Withdrawing consent must be as easy as giving it. Processing already done stays lawful; future processing stops.</li>
        <li><strong>You prove it.</strong> If it&apos;s ever questioned, the business has to show that notice was given and consent obtained. That makes the consent record a piece of evidence, not a log line.</li>
        <li><strong>Children need a parent.</strong> For anyone under 18, consent comes from a parent or guardian, verified (Rule 10).</li>
      </ul>

      <h2>The checklist</h2>

      <h3>1. Map the data before you design the screen</h3>
      <p>List every personal data field you collect and the purpose each one serves. Each purpose becomes its own toggle; data with no purpose is data you should stop collecting.</p>

      <h3>2. Write the notice as versioned content</h3>
      <p>Keep the notice in your repository or CMS with a version id, itemised by data and purpose. Store a hash of the exact text shown, per language, so you can later say which words a person agreed to.</p>

      <h3>3. Build the consent screen</h3>
      <ul>
        <li>One toggle per purpose, all off by default except what is strictly needed to provide the service.</li>
        <li>&ldquo;Reject&rdquo; as easy to reach and as visible as &ldquo;Accept&rdquo;.</li>
        <li>A language picker with English and the Indian languages your users speak; the notice renders in the chosen language.</li>
        <li>Isolate the widget (for example in a Shadow DOM) so the host page&apos;s CSS and scripts can&apos;t break it or hide the reject button.</li>
      </ul>

      <h3>4. Block before consent, not after</h3>
      <p>Analytics and advertising tags must not fire until the person has chosen. With Google tags, set Consent Mode defaults to denied before any tag loads, then update only the purposes they granted:</p>
      <pre><code>{CONSENT_MODE}</code></pre>
      <p>Respecting the browser&apos;s Global Privacy Control signal isn&apos;t named in the Act, but it costs little and shows good faith.</p>

      <h3>5. Record every decision as an event</h3>
      <p>Write an append-only event for every consent given, changed or withdrawn. Never update a row in place: the history is the evidence.</p>
      <pre><code>{RECORD}</code></pre>

      <h3>6. Make the records tamper-evident</h3>
      <p>
        An append-only table still lives in a database you control, so an auditor has to trust you. Hash each event, fold each day&apos;s hashes into a
        Merkle root, sign the root and publish or anchor it. Anyone can then check a single record against the signed root without access to your database.
        I wrote up how we did this in PrivacySuraksha:{" "}
        <a href={writing[0].href} rel="noopener noreferrer" target="_blank">{writing[0].title}</a>.
      </p>

      <h3>7. Withdrawal in one step, everywhere</h3>
      <ul>
        <li>A &ldquo;privacy choices&rdquo; link on every page and in account settings that reopens the same screen.</li>
        <li>Withdrawal writes an event, stops the processing and is passed on to every processor and vendor that received the data.</li>
      </ul>

      <h3>8. Handle people&apos;s requests</h3>
      <p>People can ask to access, correct or erase their data and can raise grievances. Give each request an id, an owner and a deadline, and track it to closure.</p>

      <h3>9. Children</h3>
      <p>If minors can use the product, add an age check and a verifiable parental consent flow before any processing, as Rule 10 requires.</p>

      <h3>10. Retention, security and breaches</h3>
      <ul>
        <li>Delete personal data once its purpose is served, but keep the logs the Rules require: at least one year for security logs (Rule 6).</li>
        <li>Access control, encryption and monitoring are &ldquo;reasonable security safeguards&rdquo;; failing them can draw penalties of up to ₹250 crore.</li>
        <li>Write the breach runbook now: inform the Data Protection Board and affected people without delay, and send the Board a detailed report within 72 hours (Rule 7).</li>
      </ul>

      <h2>Questions</h2>
      <div className="pg-faq">
        {FAQ.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>

      <h2>Sources</h2>
      <ul>
        <li><a href="https://legismith.com/dpdp-rules-2025-timeline/" rel="noopener noreferrer" target="_blank">DPDP Rules 2025 timeline, every deadline to May 2027 (Legismith)</a></li>
        <li><a href="https://www.dpdpa.com/dpdpa2023/chapter-2/section6.html" rel="noopener noreferrer" target="_blank">DPDP Act 2023, section 6: consent (text)</a></li>
        <li><a href="https://www.taxmann.com/post/blog/privacy-notice-dpdp-act-rule-3" rel="noopener noreferrer" target="_blank">Privacy notice under Rule 3 (Taxmann)</a></li>
        <li><a href="https://www.khaitanco.com/sites/default/files/2025-11/ERGO%20-%20Digital%20Personal%20%20Data%20Protection%20Rules%20-%2015%20November%202025.pdf" rel="noopener noreferrer" target="_blank">Digital Personal Data Protection Rules 2025, client note (Khaitan &amp; Co)</a></li>
        <li><a href="https://trustarc.com/resource/consent-manager-under-dpdpa-vs-consent-management-platform/" rel="noopener noreferrer" target="_blank">Consent Manager vs consent management platform (TrustArc)</a></li>
      </ul>

      <HireCta title="Need DPDP consent built into your product?" body="I build consent widgets, consent records you can prove, withdrawal flows and PII discovery, for teams in India and abroad." />
    </PageShell>
  );
}
