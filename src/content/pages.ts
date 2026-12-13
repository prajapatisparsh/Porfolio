// Content for the reading pages: /hire, /work and /work/[slug]. Facts only, the same ones the home page shows
// (src/content/site.ts); nothing here may claim a client, number or rate that is not stated there.
import { crm, privacy, work, writing } from "@/content/site";

export type Service = { title: string; body: string; proof: [string, string][]; tags: string[] };

export const services: Service[] = [
  {
    title: "Full-stack web apps",
    body: "Product apps built end to end: the interface, the API, the database, auth and roles, deployed and monitored.",
    proof: [["Link Bell loan CRM", "/work/link-bell-loan-crm"], ["Domain, SSL & uptime monitor", "/work/domain-ssl-uptime-monitor"]],
    tags: ["Next.js", "React", "TypeScript", "Node", "Fastify", "Hono", "PostgreSQL"],
  },
  {
    title: "DPDP compliance engineering",
    body: "The technical side of India's Digital Personal Data Protection Act: notices and consent capture in Indian languages, consent records you can prove, withdrawal, PII discovery and a breach register.",
    proof: [["PrivacySuraksha", "/work/privacysuraksha"], ["DPDP consent guide", "/guides/dpdp-consent-implementation"]],
    tags: ["Consent management", "Audit logs", "PII discovery", "Cloudflare Workers"],
  },
  {
    title: "Data migrations and sync",
    body: "Moving large databases between engines without losing or duplicating rows: chunked, checkpointed and resumable when the connection drops.",
    proof: [["37M rows, SQL Server to PostgreSQL", "/work/crm-sql-server-to-postgresql-sync"]],
    tags: ["SQL Server", "PostgreSQL", "MariaDB", "FastAPI", "SQLAlchemy"],
  },
  {
    title: "AI features and agents",
    body: "LLM features that keep working when the model doesn't: document extraction, retrieval over your own data, lead scoring with rule-based fallbacks, and multi-agent pipelines.",
    proof: [["AI tender bid intelligence", "/work/ai-tender-bid-intelligence"], ["AI Factory", "/work/ai-factory-multi-agent"]],
    tags: ["OpenAI", "Groq", "Gemini", "RAG", "Qdrant", "Prefect"],
  },
  {
    title: "Interactive and 3D websites",
    body: "Sites people remember, that still load fast: real-time 3D with three.js and React Three Fiber, scroll animation with GSAP. This site is one.",
    proof: [["This site", "/"], ["Brandtable", "https://brandtable.co"]],
    tags: ["three.js", "React Three Fiber", "GSAP", "Next.js"],
  },
  {
    title: "Internal tools and admin panels",
    body: "Role-based access across many modules, audit logs with masked values, alerts on risky actions, scheduled jobs and monitoring.",
    proof: [["Link Bell loan CRM", "/work/link-bell-loan-crm"], ["Incident reporting & evidence", "/work"]],
    tags: ["RBAC", "Audit logging", "BullMQ", "S3", "SSO"],
  },
];

export const faqs: [string, string][] = [
  ["Are you available for freelance work?", "Yes. I take on freelance projects and contract work. Email me what you're building, your current stack and your timeline."],
  ["Do you work remotely with companies outside India?", "Yes. I'm open to remote freelance, contract and full-time work with teams anywhere, including companies abroad."],
  ["What time zone are you in?", "India Standard Time (UTC+5:30), in Gurugram. Tell me your working hours and we agree on a regular overlap for calls."],
  ["What kind of projects can you take on?", "Full-stack web apps, DPDP consent and compliance features, database migrations and data sync, AI features and agents, internal tools, and interactive 3D websites."],
  ["Can you make our website or app DPDP compliant?", "I can build the technical side: notices and consent capture in English and Indian languages, consent records you can prove, easy withdrawal, PII discovery and a breach register. The legal reading of your obligations should come from your counsel."],
  ["Where can I see your code?", "On GitHub (github.com/prajapatisparsh). AI Factory and the GitHub Repo Evaluator are public; client work is described on the case-study pages."],
  ["How do we start?", "Send an email with a few lines about the project. I reply with questions or an estimate, then we agree on scope, milestones and how we'll communicate."],
];

export type Case = {
  slug: string;
  name: string;
  title: string; // the page's h1
  metaTitle: string;
  description: string; // meta description, under ~160 characters
  kicker: string;
  lede: string;
  facts: [string, string][];
  sections: { h: string; body: string[]; list?: string[] }[];
  stack: string[];
  links: [string, string][];
};

const art = (i: number): [string, string] => [`Article: ${writing[i].title}`, writing[i].href];
const row = (id: string) => work.find((w) => w.id === id)!;

export const cases: Case[] = [
  {
    slug: "privacysuraksha",
    name: "PrivacySuraksha",
    title: "PrivacySuraksha: a DPDP consent management platform",
    metaTitle: "PrivacySuraksha case study: building a DPDP consent management platform · Sparsh Prajapati",
    description: "How Sparsh Prajapati built PrivacySuraksha, a DPDP Act compliance platform: an 11.8 KB consent widget in 22 Indian languages, PII scanners and a tamper-evident ledger.",
    kicker: "Case study · Compliance",
    lede: "A compliance platform for India's Digital Personal Data Protection (DPDP) Act: a consent widget, PII scanners and a consent ledger that auditors can verify without trusting the company's database.",
    facts: [["Role", "Primary developer, at Cloudzent"], ["Hard part", privacy.tldr[1][1]], ["Result", privacy.tldr[2][1]]],
    sections: [
      { h: "The consent widget", body: [privacy.widget, "It speaks 22 Indian languages and weighs 11.8 KB, so it can sit on any site without slowing it down."] },
      { h: "Finding personal data", body: [privacy.pii.body] },
      { h: "A ledger nobody can quietly edit", body: ["Every consent event is hashed. Every day is sealed into one SHA-256 Merkle root, signed with Ed25519 and anchored to Bitcoin.", "Auditors can check any single record against the signed root without having to trust the company's database. The home page has a live version: change one letter of a record and watch the proof fail."] },
      { h: "Architecture", body: [`${privacy.scope.title} ${privacy.scope.data}`], list: privacy.scope.apps.map((a) => `${a.name}: ${a.detail}`) },
      { h: "Compliance modules", body: ["Beyond consent, the platform covers the registers a compliance team works from:"], list: privacy.scope.modules },
    ],
    stack: ["Cloudflare Workers", "Hono", "React", "Clerk", "Astro", "PostgreSQL", "Drizzle", "Vitest"],
    links: [["privacysuraksha.com", privacy.url], art(0)],
  },
  {
    slug: "crm-sql-server-to-postgresql-sync",
    name: "CRM intelligence layer",
    title: "37 million rows from SQL Server to PostgreSQL, over a link that drops",
    metaTitle: "Case study: resumable SQL Server to PostgreSQL sync of 37M rows, with AI lead scoring · Sparsh Prajapati",
    description: "A CRM intelligence layer for a listed Indian steel manufacturer: a chunked, resumable SQL Server to PostgreSQL sync, LLM lead scoring with rule-based fallback, 12 role views.",
    kicker: "Case study · Data and AI",
    lede: crm.lede,
    facts: [["Client", "A publicly listed Indian steel manufacturer"], ["Hard part", crm.tldr[1][1]], ["Result", crm.tldr[2][1]]],
    sections: [
      { h: "A sync that survives a cut", body: [crm.sync, "37 million rows of sales history moved this way, with zero duplicates."] },
      { h: "Lead scoring that doesn't stop", body: [crm.scoring] },
      { h: "One dataset, twelve roles", body: [`${crm.ladder} A field officer sees their own accounts and today's follow-ups; a CMO sees everything aggregated, with drill-down to any account.`] },
    ],
    stack: crm.stack,
    links: [art(1)],
  },
  {
    slug: "link-bell-loan-crm",
    name: "Link Bell",
    title: "Link Bell: a loan CRM with role-based access and a masked audit log",
    metaTitle: "Link Bell case study: loan CRM with RBAC, audit log and export alerts · Sparsh Prajapati",
    description: "Link Bell, a loan CRM built with Next.js 16, Fastify and PostgreSQL: role-based access across 15+ modules, a masked audit log and alerts on mass exports.",
    kicker: "Case study · Fintech",
    lede: row("linkbell").line,
    facts: [["Product", "Loan CRM"], ["Live", "linkbell.co"]],
    sections: [
      { h: "Permissions per module and action", body: ["Every role gets its own set of permissions across more than 15 modules (leads, customers, loan files, documents, reports and more), down to view, edit, delete and export."] },
      { h: "An audit log that doesn't leak", body: ["Every action is written to an audit log, with personal values masked so the log itself doesn't become a data leak."] },
      { h: "Alerts on risky exports", body: ["Exports above a row limit or outside working hours raise an alert. The home page has a simulation: pick a role and try a 5,000-row export at 23:40."] },
    ],
    stack: row("linkbell").tech,
    links: [["linkbell.co", "https://linkbell.co"]],
  },
  {
    slug: "ai-tender-bid-intelligence",
    name: "AI Tender Bid Intelligence",
    title: "AI tender bid intelligence: read the tender, answer the checklist, estimate the win",
    metaTitle: "Case study: AI pipeline that reads tenders and predicts win probability and price · Sparsh Prajapati",
    description: "An AI pipeline that reads tender PDFs, answers their eligibility checklist from company records, and estimates win probability and a price band from similar past bids.",
    kicker: "Case study · AI pipeline",
    lede: row("tender").line,
    facts: [["What it does", "Turns a tender PDF into an eligibility checklist, a win probability and a price band"]],
    sections: [
      { h: "Five steps", body: ["The pipeline runs as a Prefect flow:"], list: ["Ingest: the tender PDF lands in S3 and Prefect starts the flow.", "Read: the LLM extracts every eligibility clause.", "Check: each clause is answered Yes, No or Missing from company records.", "Match: embeddings in Qdrant find the closest past bids.", "Estimate: win probability and a price band, from those matches."] },
    ],
    stack: row("tender").tech,
    links: [],
  },
  {
    slug: "ai-factory-multi-agent",
    name: "AI Factory",
    title: "AI Factory: six AI agents run a software team, and a seventh rewrites their rules",
    metaTitle: "AI Factory: a multi-agent software team with a Coach agent that improves the others · Sparsh Prajapati",
    description: "AI Factory, an open-source multi-agent system: PM, Tech Lead, Dev, QA and Reviewer agents build software, and a Coach agent rewrites their rules after each run.",
    kicker: "Case study · Multi-agent",
    lede: row("factory").line,
    facts: [["Year", "2026"], ["Code", "Open source on GitHub"]],
    sections: [
      { h: "The team", body: ["Agents play the roles of a small software team: PM, Tech Lead, Dev, QA and Reviewer. An evaluator scores each run."] },
      { h: "The Coach", body: ["After a run, the Coach agent reads the evaluator's findings and rewrites the other agents' rules. In one run the evaluator found QA tests that skipped edge cases; the Coach rewrote the QA rules to write one test per acceptance criterion and a negative case for every user input, and the next run's score went from 6.1 to 8.4 out of 10."] },
    ],
    stack: row("factory").tech,
    links: [["Code on GitHub", row("factory").href!], art(2)],
  },
  {
    slug: "domain-ssl-uptime-monitor",
    name: "Domain, SSL & Uptime Monitor",
    title: "A monitor for domains, SSL certificates and uptime, on one timeline",
    metaTitle: "Case study: domain expiry, SSL and uptime monitoring with Node and BullMQ · Sparsh Prajapati",
    description: "A monitoring tool that tracks domain expiry through RDAP, SSL certificate expiry and uptime on one timeline, with BullMQ-scheduled checks and alerts.",
    kicker: "Case study · Monitoring",
    lede: row("monitors").line,
    facts: [["Live", "monitors.cloudzent.com"]],
    sections: [{ h: "How it works", body: ["Four pieces:"], list: row("monitors").points! }],
    stack: row("monitors").tech,
    links: [["monitors.cloudzent.com", "https://monitors.cloudzent.com"]],
  },
];

// When the case studies and the guide went up (the commit that added them): the RSS feed's dates.
export const CASES_PUBLISHED = "2026-12-04";
export const GUIDE = {
  path: "/guides/dpdp-consent-implementation",
  title: "DPDP Act consent implementation: a developer's checklist (2026)",
  description: "How to implement consent under India's DPDP Act and DPDP Rules 2025: notices, consent capture, Indian languages, consent records you can prove, withdrawal, children and breaches.",
  published: "2026-12-04",
};

// The day each page's content last changed: the sitemap's lastmod and the home page's dateModified come from here.
// Change a date only when that page's content changes. A lastmod that moves on every build (the build time) is one
// search engines learn to ignore, and then they stop using it to decide what to recrawl.
export const PAGE_UPDATED = {
  home: "2026-12-09",
  hire: "2026-12-09",
  work: "2026-12-06",
  guide: "2026-12-06",
  uses: "2026-12-06",
  credits: "2026-12-04",
  resume: "2026-12-01",
} as const;

// /now (nownownow.com convention): what I'm focused on at the moment. Facts only, from src/content/site.ts.
// Change the date whenever the list changes: the page shows it.
export const NOW_UPDATED = "2026-12-06";
// an item is plain text, or [text, link]
export const now: { h: string; items: (string | [string, string])[] }[] = [
  {
    h: "Work",
    items: [
      "Associate Software Developer at Cloudzent in Gurugram, since July 2025.",
      "Primary developer of PrivacySuraksha, a DPDP consent platform: the consent widget, the PII scanners and the signed consent ledger.",
      "Also on the AI CRM layer, the tender bid pipeline and internal automations.",
    ],
  },
  {
    h: "Writing",
    items: [
      ["A developer's checklist for DPDP consent, on this site", GUIDE.path],
      ...writing.map((w): [string, string] => [`${w.title}: ${w.about}, on Hashnode`, w.href]),
    ],
  },
];
