// Typed content for the editorial sections. All demo data is synthetic.

export type Stat = { value: string; count?: number; decimals?: number; prefix?: string; suffix?: string; caption: string };

export type ConsentLocale = {
  code: string; // BCP 47
  label: string; // chip label in its own script
  name: string; // English name, for accessible labels
  title: string;
  body: string;
  accept: string;
  reject: string;
  blocked: string;
};

// the first entry is the widget's default language
export const consentLocales: ConsentLocale[] = [
  { code: "en", label: "English", name: "English", title: "Your privacy", body: "We only use cookies you allow.", accept: "Accept", reject: "Reject", blocked: "Blocked trackers" },
  { code: "hi", label: "हिन्दी", name: "Hindi", title: "आपकी गोपनीयता", body: "हम केवल वही कुकीज़ इस्तेमाल करते हैं जिनकी आप अनुमति देते हैं।", accept: "स्वीकार करें", reject: "अस्वीकार करें", blocked: "ब्लॉक किए गए ट्रैकर" },
  { code: "ta", label: "தமிழ்", name: "Tamil", title: "உங்கள் தனியுரிமை", body: "நீங்கள் அனுமதிக்கும் குக்கீகளை மட்டுமே நாங்கள் பயன்படுத்துகிறோம்.", accept: "ஏற்கவும்", reject: "நிராகரிக்கவும்", blocked: "தடுக்கப்பட்ட டிராக்கர்கள்" },
  { code: "bn", label: "বাংলা", name: "Bengali", title: "আপনার গোপনীয়তা", body: "আপনি যে কুকিগুলোর অনুমতি দেন, আমরা শুধু সেগুলোই ব্যবহার করি।", accept: "গ্রহণ করুন", reject: "প্রত্যাখ্যান করুন", blocked: "ব্লক করা ট্র্যাকার" },
  { code: "mr", label: "मराठी", name: "Marathi", title: "तुमची गोपनीयता", body: "तुम्ही परवानगी दिलेल्या कुकीजच आम्ही वापरतो.", accept: "स्वीकारा", reject: "नाकारा", blocked: "अवरोधित ट्रॅकर्स" },
  { code: "te", label: "తెలుగు", name: "Telugu", title: "మీ గోప్యత", body: "మీరు అనుమతించిన కుకీలను మాత్రమే మేము ఉపయోగిస్తాము.", accept: "అంగీకరించండి", reject: "తిరస్కరించండి", blocked: "బ్లాక్ చేసిన ట్రాకర్లు" },
  { code: "gu", label: "ગુજરાતી", name: "Gujarati", title: "તમારી ગોપનીયતા", body: "તમે મંજૂરી આપો તે જ કૂકીઝનો અમે ઉપયોગ કરીએ છીએ.", accept: "સ્વીકારો", reject: "નકારો", blocked: "બ્લૉક કરેલા ટ્રેકર્સ" },
  { code: "kn", label: "ಕನ್ನಡ", name: "Kannada", title: "ನಿಮ್ಮ ಗೌಪ್ಯತೆ", body: "ನೀವು ಅನುಮತಿಸುವ ಕುಕೀಗಳನ್ನು ಮಾತ್ರ ನಾವು ಬಳಸುತ್ತೇವೆ.", accept: "ಸ್ವೀಕರಿಸಿ", reject: "ತಿರಸ್ಕರಿಸಿ", blocked: "ನಿರ್ಬಂಧಿಸಲಾದ ಟ್ರ್ಯಾಕರ್‌ಗಳು" },
  { code: "ml", label: "മലയാളം", name: "Malayalam", title: "നിങ്ങളുടെ സ്വകാര്യത", body: "നിങ്ങൾ അനുവദിക്കുന്ന കുക്കികൾ മാത്രമേ ഞങ്ങൾ ഉപയോഗിക്കൂ.", accept: "അംഗീകരിക്കുക", reject: "നിരസിക്കുക", blocked: "തടഞ്ഞ ട്രാക്കറുകൾ" },
  { code: "pa", label: "ਪੰਜਾਬੀ", name: "Punjabi", title: "ਤੁਹਾਡੀ ਪਰਦੇਦਾਰੀ", body: "ਅਸੀਂ ਸਿਰਫ਼ ਉਹੀ ਕੂਕੀਜ਼ ਵਰਤਦੇ ਹਾਂ ਜਿਨ੍ਹਾਂ ਦੀ ਤੁਸੀਂ ਇਜਾਜ਼ਤ ਦਿੰਦੇ ਹੋ।", accept: "ਸਵੀਕਾਰ ਕਰੋ", reject: "ਅਸਵੀਕਾਰ ਕਰੋ", blocked: "ਬਲੌਕ ਕੀਤੇ ਟਰੈਕਰ" },
];

export const trackers = [
  { id: "ga", name: "Google Analytics", kind: "Analytics" },
  { id: "meta", name: "Meta Pixel", kind: "Marketing" },
] as const;

export const privacy = {
  kicker: "PrivacySuraksha",
  headline: ["Consent you", "can prove."],
  lede: "Primary developer.",
  stats: [
    { value: "11.8 KB", count: 11.8, decimals: 1, suffix: " KB", caption: "Consent widget" },
    { value: "22", count: 22, suffix: "", caption: "Indian languages" },
    { value: "1 ledger root", caption: "per day, signed" },
  ] satisfies Stat[],
  // the 10-second version, for a recruiter skimming
  tldr: [
    ["Built", "A compliance platform for India's Digital Personal Data Protection (DPDP) Act: consent widget, PII scanners, consent ledger."],
    ["Hard part", "Proving consent without asking anyone to trust our database."],
    ["Result", "Live in production. Auditors can verify any consent record without access to our database."],
  ] as [string, string][],
  url: "https://privacysuraksha.com",
  widget: "One script tag. Shadow DOM, so the host page can't break it. Consent Mode v2 and GPC, before the first click.",
  pii: {
    title: "Find personal data before an auditor does.",
    body: "Scans S3, Postgres, MySQL and every laptop. Classifies what it finds. Masks it in every report.",
  },
  ledger: {
    title: "A ledger nobody can quietly edit.",
    body: [
      "Every event hashed. Every day sealed into one signed Merkle root, anchored to Bitcoin.",
    ],
  },
  scope: {
    title: "One monorepo, five apps.",
    apps: [
      { name: "api", detail: "Hono on Cloudflare Workers" },
      { name: "dashboard", detail: "React, Clerk auth" },
      { name: "admin", detail: "React, internal operations" },
      { name: "scanner", detail: "S3, Postgres, MySQL + endpoint agent" },
      { name: "website", detail: "Astro" },
    ],
    data: "Postgres with Drizzle. Tested with Vitest.",
    modules: ["ROPA", "DPIA", "72-hour breach register", "Vendor risk", "Rights requests with SLA"],
  },
};

// Synthetic PII. PAN uses the textbook example format; Aadhaar numbers are generated to pass Verhoeff.
export const piiRows = [
  { name: "Asha Verma", pan: "ABCDE1234F", aadhaarBase: "23456789012", salary: 1240000, branch: "Pune" },
  { name: "Rohan Mehta", pan: "PQRSX5678K", aadhaarBase: "34567890123", salary: 865000, branch: "Indore" },
  { name: "Meera Iyer", pan: "LMNOP4321Z", aadhaarBase: "45678901234", salary: 1520000, branch: "Kochi" },
  { name: "Kabir Singh", pan: "FGHIJ8765Q", aadhaarBase: "56789012345", salary: 990000, branch: "Ludhiana" },
];

export const ledgerRecords = [
  "cs_0141 visitor 7f3a analytics=granted 2026-11-30T09:14Z",
  "cs_0142 visitor 1c9e marketing=denied 2026-11-30T09:20Z",
  "cs_0143 visitor 88b2 analytics=denied 2026-11-30T10:02Z",
  "cs_0144 visitor e410 marketing=granted 2026-11-30T11:47Z",
];

export const crm = {
  kicker: "CRM intelligence",
  headline: ["37 million rows.", "One answer per role."],
  lede:
    "Built for a publicly listed Indian steel manufacturer. Their sales history lived in SQL Server. I built the layer that syncs it into PostgreSQL, scores every lead, and gives each of 12 roles the view it needs.",
  tldr: [
    ["Built", "Sync, lead scoring and role views for a listed steel manufacturer."],
    ["Hard part", "Moving the whole sales history over a link that drops, with zero duplicates."],
    ["Result", "Every role, field officer to CMO, works from one live dataset. Lead scores keep coming when the LLM is down."],
  ] as [string, string][],
  stack: ["React 18", "TypeScript", "Vite", "FastAPI", "SQLAlchemy", "SQL Server", "PostgreSQL", "Groq LLM", "Google Cloud Run"],
  sync: "Every chunk commits with a checkpoint. Pull the plug: the chunk rolls back, the next run resumes. Retries can't duplicate.",
  scoring: "Groq scores the leads. When it stalls, rules take over, and the screen says so.",
  ladder: "Field officer to CMO. Same tables, same queries, different answers.",
};

export type Lead = { lead: string; account: string; score: number; priority: "Hot" | "Medium" | "Cold"; llm: string; rule: string };
export const leads: Lead[] = [
  { lead: "Coil enquiry", account: "Northfield Fabricators", score: 91, priority: "Hot", llm: "Reorder cycle due in 9 days. Accepted the last three quotes within 48 hours.", rule: "3+ orders in 90 days and a quote accepted within 7 days." },
  { lead: "Plate renewal", account: "Kaveri Infra Projects", score: 66, priority: "Medium", llm: "Annual contract ends next month. Asked about thicker grades.", rule: "Contract renewal inside 60 days." },
  { lead: "Rebar enquiry", account: "Delta Builders", score: 32, priority: "Cold", llm: "Price shopping across three suppliers. No reply to the last two quotes.", rule: "No reply to 2+ quotes in 30 days." },
];

export type Role = { title: string; sees: string };
export const roles: Role[] = [
  { title: "Field sales officer", sees: "Own accounts, visit plan, today's follow-ups." },
  { title: "Sales executive", sees: "Own accounts plus open quotes and pending payments." },
  { title: "Senior sales executive", sees: "Accounts for a cluster of officers, with lead scores." },
  { title: "Territory manager", sees: "Every account in one territory. Officer activity." },
  { title: "Area sales manager", sees: "Territories in the area. Conversion by product line." },
  { title: "Regional manager", sees: "Region-wide pipeline, dealer performance, price realisation." },
  { title: "Branch head", sees: "Branch P&L view, credit exposure, overdue receivables." },
  { title: "Zonal head", sees: "All branches in the zone. Targets against actuals." },
  { title: "State head", sees: "State demand trend, top accounts, at-risk accounts." },
  { title: "National sales head", sees: "Every zone. Forecast, mix, and the lead score distribution." },
  { title: "VP sales & marketing", sees: "National view plus campaign attribution." },
  { title: "CMO", sees: "Everything, aggregated. Drill-down to any account on request." },
];

export type WorkRow = {
  id: string;
  name: string;
  line: string;
  tech: string[];
  year?: string;
  preview?: "stages" | "checklist" | "agents" | "score";
  href?: string;
  hrefLabel?: string;
  image?: string;
  vignette?: string;
  detail: "rbac" | "tender" | "factory" | "look";
  caseSlug?: string; // its case-study page, /work/<caseSlug>
  points?: string[];
};

export const work: WorkRow[] = [
  {
    id: "linkbell",
    name: "Link Bell",
    line: "Loan CRM. RBAC across 15+ modules, a masked audit log, alerts on mass exports.",
    tech: ["Next.js 16", "Fastify", "PostgreSQL"],
    href: "https://linkbell.co",
    hrefLabel: "linkbell.co",
    image: "/shots/linkbell.jpg",
    detail: "rbac",
    caseSlug: "link-bell-loan-crm",
  },
  {
    id: "monitors",
    name: "Domain, SSL & Uptime Monitor",
    line: "Domains, certificates and uptime on one timeline.",
    tech: ["Node", "BullMQ", "RDAP", "JWT"],
    href: "https://monitors.cloudzent.com",
    hrefLabel: "monitors.cloudzent.com",
    image: "/shots/monitors.jpg",
    detail: "look",
    points: ["Domain expiry comes from an RDAP lookup engine.", "SSL expiry and uptime sit on the same timeline.", "BullMQ schedules the checks and the alerts.", "The admin panel sits behind JWT auth."],
    vignette: "pulse",
    caseSlug: "domain-ssl-uptime-monitor",
  },
  {
    id: "incident",
    name: "Incident Reporting & Evidence",
    line: "Evidence straight to S3. Role-gated review. SSO.",
    tech: ["Next.js 16", "React 19", "Supabase", "S3"],
    preview: "stages",
    detail: "look",
    points: ["Evidence uploads go straight to S3 through presigned URLs.", "Reports move through a multi-stage review, gated by role.", "Single sign-on for staff.", "Next.js 16 and React 19 on Supabase."],
  },
  {
    id: "tender",
    name: "AI Tender Bid Intelligence",
    line: "Reads a tender, answers its checklist, predicts the win and the price.",
    tech: ["Python", "Prefect", "FastAPI", "OpenAI", "Qdrant", "MariaDB", "S3", "Docker"],
    preview: "checklist",
    detail: "tender",
    caseSlug: "ai-tender-bid-intelligence",
  },
  {
    id: "factory",
    name: "AI Factory",
    line: "Six agents run a software team. The Coach rewrites their rules.",
    tech: ["Python", "Streamlit", "Groq", "Gemini"],
    preview: "agents",
    year: "2026",
    href: "https://github.com/prajapatisparsh/AI-factory",
    hrefLabel: "GitHub",
    vignette: "agents",
    detail: "factory",
    caseSlug: "ai-factory-multi-agent",
  },
  {
    id: "repoeval",
    name: "GitHub Repo Evaluator",
    line: "Scores any repo on structure, activity and quality.",
    tech: ["Next.js", "Prisma", "TypeScript", "GitHub API"],
    preview: "score",
    detail: "look",
    points: ["Pulls repository data from the GitHub API.", "Scoring algorithms rate structure, activity and quality.", "Next.js and Prisma, written in TypeScript."],
    year: "2025",
    href: "https://github.com/prajapatisparsh/github-repo-evaluator",
    hrefLabel: "GitHub",
  },
];

export const clientSites = [
  { name: "Brandtable", href: "https://brandtable.co", domain: "brandtable.co", note: "Next.js 16, GSAP and Lenis. 60fps parallax.", image: "/shots/brandtable.jpg" },
  { name: "Deene Consulting", href: "https://deene.in", domain: "deene.in", note: "Consulting firm site.", image: "/shots/deene.jpg" },
  { name: "TechVanta", href: "https://techvantaitsolutions.com", domain: "techvantaitsolutions.com", note: "AI infrastructure product site.", image: "/shots/techvanta.jpg" },
  { name: "Cloudzent", href: "https://cloudzent.com", domain: "cloudzent.com", note: "Company site.", image: "/shots/cloudzent.jpg" },
];

export type PathItem = { when: string; title: string; org: string; orgUrl?: string; detail: string; metric?: string; vignette?: string; current?: boolean };
export const path: PathItem[] = [
  { when: "Feb–Mar 2022", title: "Intern", org: "NCERT", detail: "Five textbooks, rebuilt for the web.", metric: "Readability +25%" },
  { when: "Feb–Jun 2024", title: "Intern", org: "DRDO", detail: "Satellite link budgets, automated.", metric: "45 min → 3 min, 99.8% accuracy", vignette: "satellite" },
  { when: "2024", title: "B.Tech, Computer Science", org: "Manipal University Jaipur", orgUrl: "https://jaipur.manipal.edu", detail: "" },
  { when: "Feb 2025", title: "PG Diploma in Advanced Computing", org: "CDAC ACTS, Pune", orgUrl: "https://acts.cdac.in", detail: "Systems, databases, enterprise apps." },
  {
    when: "Jul 2025–now",
    title: "Associate Software Developer",
    org: "Cloudzent",
    detail: "PrivacySuraksha, AI CRM, tender pipeline, automations.",
    metric: "Manual effort −40%",
    current: true,
  },
];

export const stack: { layer: string; note: string; items: string[] }[] = [
  { layer: "Interface", note: "What people touch", items: ["React", "Next.js", "Astro", "Tailwind", "GSAP", "three.js"] },
  { layer: "Edge & APIs", note: "Where requests land", items: ["Cloudflare Workers", "Hono", "Fastify", "Express", "Node", "FastAPI"] },
  { layer: "Services & AI", note: "Where decisions get made", items: ["Multi-agent systems", "RAG", "OpenAI", "Groq", "Gemini", "MCP", "LangChain", "LangGraph", "n8n", "Prefect"] },
  { layer: "Data", note: "What has to stay correct", items: ["PostgreSQL", "Supabase", "MySQL", "MariaDB", "SQL Server", "MongoDB", "Qdrant", "Pinecone", "Drizzle", "SQLAlchemy"] },
  { layer: "Infrastructure", note: "Where it all runs", items: ["AWS S3", "EC2", "SSM", "Google Cloud Run", "Docker", "Kubernetes", "GitHub Actions"] },
];
export const security = {
  layer: "Security & compliance",
  note: "Applies to every layer",
  items: ["DPDP Act 2023", "Consent management", "PII discovery & masking", "Audit logging", "RBAC", "JWT", "OAuth", "Clerk"],
};
export const tooling = { layer: "Tooling", items: ["Vitest", "Playwright", "Pytest", "Git", "Linux"] };
export const languages = ["TypeScript", "JavaScript", "Python", "SQL"];

// Who this is, stated plainly. The page, the structured data (src/lib/schema.ts) and the meta tags all read from here.
export const profile = {
  name: "Sparsh Prajapati",
  givenName: "Sparsh",
  familyName: "Prajapati",
  role: "Full-stack engineer",
  url: "https://sparshprajapati.com",
  employer: { name: "Cloudzent", url: "https://cloudzent.com", title: "Associate Software Developer" },
  place: { city: "Gurugram", region: "Haryana", country: "IN", label: "Gurugram, India" },
  handle: "prajapatisparsh",
  disambiguation: "Full-stack engineer at Cloudzent in Gurugram, India (B.Tech, Manipal University Jaipur, 2024), and primary developer of the PrivacySuraksha DPDP consent platform.",
  since: "2026-12-01",
  // the search-result snippet (meta description): third person, name first, under 160 characters
  metaDescription:
    "Sparsh Prajapati is a full-stack engineer in Gurugram, India, primary developer of the PrivacySuraksha DPDP consent platform. Open to freelance and remote work.",
  summary:
    "I'm Sparsh Prajapati, a full-stack engineer at Cloudzent in Gurugram, India. I build product interfaces and the systems underneath them: a DPDP consent platform with a tamper-evident ledger, data pipelines, and AI agents.",
};

// Articles on things I built (Hashnode). Shown in Contact, listed in llms.txt and the structured data.
export const writing = [
  { title: "Proving consent without asking anyone to trust our database", href: "https://sparshprajapati.hashnode.dev/proving-consent-without-asking-anyone-to-trust-our-database", about: "The Merkle consent ledger in PrivacySuraksha" },
  { title: "Moving 37 million rows over a connection that drops", href: "https://sparshprajapati.hashnode.dev/moving-37-million-rows-over-a-connection-that-drops", about: "A resumable SQL Server to PostgreSQL sync" },
  { title: "Six AI agents run a software team. The seventh rewrites their rules", href: "https://sparshprajapati.hashnode.dev/six-ai-agents-run-a-software-team-the-seventh-rewrites-their-rules", about: "AI Factory and its Coach agent" },
];

export const contact = {
  line: "Let's build something you can verify.",
  open: "Open to freelance projects and remote roles, including with teams outside India.",
  email: "sparshprajapati2002@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/prajapatisparsh" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/prajapatisparsh/" },
    { label: "X", href: "https://x.com/SparshP420" },
    { label: "Blog", href: "https://sparshprajapati.hashnode.dev" },
    { label: "Resume (PDF)", href: "/resume.pdf" },
  ],
  place: "Gurugram, India",
  colophon: "Built with Next.js, React Three Fiber and three.js. Hall images and assets credited in /credits.",
};
