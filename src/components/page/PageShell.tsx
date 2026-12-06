import Link from "next/link";
import "@/styles/pages.css";
import { contact, profile } from "@/content/site";

// The frame for the reading pages (/hire, /work/*, /guides/*): plain server-rendered HTML, no 3D, no client script.
const NAV: [string, string][] = [
  ["/", "Home"],
  ["/work", "Work"],
  ["/hire", "Hire me"],
  ["/guides/dpdp-consent-implementation", "DPDP guide"],
];

// the small pages personal-site directories look for (nownownow.com, uses.tech, Kagi Small Web)
const FOOT: [string, string][] = [
  ["/now", "Now"],
  ["/uses", "Uses"],
  ["/feed.xml", "RSS"],
];

export function JsonLd({ data }: { data: object }) {
  // "<" escaped so the JSON can never close the script tag
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function PageShell({ current, children }: { current?: string; children: React.ReactNode }) {
  return (
    <div className="pg">
      <header className="pg-top">
        <div className="pg-wrap">
          <Link href="/" className="pg-brand">
            <svg viewBox="0 0 7 7" width="14" height="14" aria-hidden="true" focusable="false"><path fill="currentColor" d="M1 0h3v1h-3zM0 1h1v1h-1zM0 2h3v1h-3zM4 2h3v1h-3zM6 3h1v1h-1zM0 4h3v1h-3zM4 4h2v1h-2zM3 5h1v1h-1zM3 6h1v1h-1z"/><rect fill="var(--amber)" x="3" y="3" width="1" height="1"/></svg>
            {profile.name}
          </Link>
          <nav className="pg-nav" aria-label="Site">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} className={href === "/" ? "pg-nav-x" : undefined} aria-current={current === href ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="pg-wrap">{children}</main>
      <footer className="pg-foot">
        <div className="pg-wrap">
          <p style={{ margin: 0 }}>
            {profile.name} · {profile.role} · {profile.place.label} · <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </p>
          <ul>
            {contact.links.map((l) => (
              <li key={l.label}><a href={l.href} {...(/^https?:/.test(l.href) ? { rel: "me noopener noreferrer", target: "_blank" } : {})}>{l.label}</a></li>
            ))}
          </ul>
          <ul>
            {FOOT.map(([href, label]) => (<li key={href}><a href={href}>{label}</a></li>))}
          </ul>
        </div>
      </footer>
    </div>
  );
}

export function HireCta({ title = "Need this built?", body }: { title?: string; body?: string }) {
  return (
    <section className="pg-cta" aria-label="Work with me">
      <h2>{title}</h2>
      <p>{body ?? "I take on freelance projects and remote roles, including with teams outside India. Send a few lines about what you're building and when you need it."}</p>
      <a className="pg-btn" href={`mailto:${contact.email}?subject=Project%20enquiry`}>Email me</a>
      <Link className="pg-btn pg-btn-2" href="/hire">How I work</Link>
    </section>
  );
}
