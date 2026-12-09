import { profile, contact, path, privacy, crm, work, stack, security, languages, writing } from "@/content/site";
import { cases } from "@/content/pages";

// JSON-LD for search and answer engines, generated from the same content the page renders, so the facts cannot drift.
// One graph: the Person (the entity engines should resolve), the WebSite, and the ProfilePage that is about the Person,
// with the selected work as named CreativeWorks.
const ID = (k: string) => `${profile.url}/#${k}`;

export function personSchema() {
  const sameAs = contact.links.filter((l) => l.href.startsWith("http")).map((l) => l.href);
  const edu = path.filter((p) => /B\.Tech|Diploma/.test(p.title)).map((p) => ({ "@type": "EducationalOrganization", name: p.org, ...(p.orgUrl ? { url: p.orgUrl } : {}) }));
  const knowsAbout = [...languages, ...stack.flatMap((s) => s.items).slice(0, 18), ...security.items.slice(0, 3)];
  const projects = [
    { "@type": "SoftwareApplication", name: "PrivacySuraksha", applicationCategory: "BusinessApplication", url: "https://privacysuraksha.com", description: privacy.tldr[0][1], creator: { "@id": ID("person") } },
    { "@type": "CreativeWork", name: "CRM intelligence layer for an Indian steel manufacturer", description: crm.lede, creator: { "@id": ID("person") } },
    ...work.map((w) => ({ "@type": "CreativeWork", name: w.name, description: w.line, ...(w.href ? { url: w.href } : {}), keywords: w.tech.join(", "), creator: { "@id": ID("person") } })),
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": ID("person"),
        name: profile.name,
        givenName: profile.givenName,
        familyName: profile.familyName,
        alternateName: profile.handle,
        // several people share this name: this line is what tells them apart
        disambiguatingDescription: profile.disambiguation,
        url: profile.url,
        mainEntityOfPage: { "@id": ID("profile") },
        jobTitle: profile.role,
        description: profile.summary,
        email: `mailto:${contact.email}`,
        address: { "@type": "PostalAddress", addressLocality: profile.place.city, addressRegion: profile.place.region, addressCountry: profile.place.country },
        worksFor: { "@type": "Organization", name: profile.employer.name, url: profile.employer.url },
        hasOccupation: { "@type": "Occupation", name: profile.employer.title, occupationLocation: { "@type": "City", name: profile.place.city } },
        nationality: { "@type": "Country", name: "India" },
        homeLocation: { "@type": "Place", name: profile.place.label },
        // availability for work, for search and answer engines; the page itself no longer shows this line
        seeks: { "@type": "Demand", description: contact.open },
        alumniOf: edu,
        knowsAbout,
        sameAs,
      },
      ...writing.map((w) => ({ "@type": "BlogPosting", headline: w.title, url: w.href, description: w.about, author: { "@id": ID("person") } })),
      { "@type": "WebSite", "@id": ID("website"), url: profile.url, name: profile.name, inLanguage: "en-IN", publisher: { "@id": ID("person") } },
      {
        "@type": "ProfilePage",
        "@id": ID("profile"),
        url: profile.url,
        name: `${profile.name} · ${profile.role}`,
        isPartOf: { "@id": ID("website") },
        mainEntity: { "@id": ID("person") },
        about: { "@id": ID("person") },
        inLanguage: "en-IN",
        dateCreated: profile.since,
        dateModified: new Date().toISOString().slice(0, 10),
        // the reading pages are for search engines and AI tools, not visitors: never linked from the page itself, only listed here, in the sitemap and in llms.txt
        relatedLink: [`${profile.url}/hire`, `${profile.url}/work`, ...cases.map((c) => `${profile.url}/work/${c.slug}`), `${profile.url}/guides/dpdp-consent-implementation`, `${profile.url}/now`, `${profile.url}/uses`],
        hasPart: { "@type": "ItemList", name: "Selected work", itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: p })) },
      },
    ],
  };
}

