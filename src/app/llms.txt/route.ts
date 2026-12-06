import { profile, contact, privacy, crm, work, path, writing } from "@/content/site";
import { cases, services } from "@/content/pages";

export const dynamic = "force-static";

// /llms.txt (llmstxt.org): a plain-markdown summary for AI tools that read it. Google Search ignores it;
// it is generated from the same content as the page, so it cannot drift.
export function GET() {
  const links = contact.links.map((l) => `- [${l.label}](${l.href.startsWith("http") ? l.href : profile.url + l.href})`);
  const body = [
    `# ${profile.name}`,
    "",
    `> ${profile.summary}`,
    "",
    `Several people share the name ${profile.name}. This one is the ${profile.role.toLowerCase()} at ${profile.employer.name} (${profile.employer.url}) in ${profile.place.label}; handle "${profile.handle}" on GitHub and LinkedIn.`,
    "",
    "## Work with me",
    "",
    `${contact.open} Based in ${profile.place.label}, IST (UTC+5:30). Email: ${contact.email}. Details: ${profile.url}/hire`,
    "",
    ...services.map((s) => `- ${s.title}: ${s.body}`),
    "",
    "## Case studies",
    "",
    ...cases.map((c) => `- [${c.name}](${profile.url}/work/${c.slug}): ${c.description}`),
    "",
    "## Guides",
    "",
    `- [DPDP Act consent implementation: a developer's checklist](${profile.url}/guides/dpdp-consent-implementation)`,
    "",
    "## Profiles",
    "",
    `- [Website](${profile.url}/)`,
    `- [Now](${profile.url}/now): what I'm working on at the moment`,
    `- [Uses](${profile.url}/uses): the tools I build with`,
    `- [RSS](${profile.url}/feed.xml): case studies and guides`,
    ...links,
    "",
    "## Selected work",
    "",
    `- [PrivacySuraksha](https://privacysuraksha.com): ${privacy.tldr.map(([, v]) => v).join(" ")} ${privacy.lede}`,
    `- CRM intelligence layer: ${crm.lede}`,
    ...work.map((w) => `- ${w.href ? `[${w.name}](${w.href})` : w.name}: ${w.line}`),
    "",
    "## Writing",
    "",
    ...writing.map((w) => `- [${w.title}](${w.href}): ${w.about}.`),
    "",
    "## Path",
    "",
    ...path.map((p) => `- ${p.when}: ${p.title}, ${p.org}.${p.detail ? ` ${p.detail}` : ""}${p.metric ? ` (${p.metric})` : ""}`),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
