"use client";
import { useEffect, useRef, useState } from "react";
import { contact, writing } from "@/content/site";
import { Kicker, Vignette } from "./ui";
import { useHall } from "@/lib/store";
import { Ground } from "./Ground";
import { floorPaths } from "./floorGrid";

const SITE_PAGES: [string, string][] = [
  ["/work", "Work"],
  ["/hire", "Hire me"],
  ["/guides/dpdp-consent-implementation", "DPDP guide"],
  ["/now", "Now"],
  ["/uses", "Uses"],
  ["/credits", "Credits"],
  ["/feed.xml", "RSS"],
];

const FLOOR_SVG = floorPaths(1000, 1000);

async function copyText(text: string) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

export function ContactSection() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const t = useRef<number>(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const onCopy = async () => {
    const ok = await copyText(contact.email);
    setState(ok ? "copied" : "failed");
    clearTimeout(t.current);
    t.current = window.setTimeout(() => setState("idle"), 2200);
  };

  return (
    <footer className="ct-footer">
    <section id="contact" className="sx-section ct" aria-labelledby="ct-h">
      <Ground id="contact">
        <div className="ct-floor" data-floor>
          <svg className="ct-floor-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none">
            {FLOOR_SVG.rows.map(([d, a]) => <path key={d} d={d} stroke={`rgba(231,235,240,${a.toFixed(3)})`} vectorEffect="non-scaling-stroke" />)}
            <path d={FLOOR_SVG.rails} stroke="rgba(231,235,240,.08)" vectorEffect="non-scaling-stroke" />
          </svg>
          <canvas />
        </div>
      </Ground>
      <div className="sx-wrap">
        <Kicker>Contact</Kicker>
        <h2 id="ct-h" className="sx-h2 ct-line" data-split>
          <span className="sx-line">Let&apos;s build something </span>
          <span className="sx-line">you can verify.</span>
        </h2>
        <div className="ct-row" data-reveal>
          <div className="ct-mail">
            <p className="ct-term mono">
              <span className="ct-prompt" aria-hidden="true">$ mail </span>
              <a href={`mailto:${contact.email}`} className="ct-email">
                {contact.email}
              </a>
              <span className="ct-caret" aria-hidden="true" />
            </p>
            <button type="button" className="ct-copy" onClick={onCopy}>
              {state === "copied" ? "Copied" : state === "failed" ? "Press Ctrl+C" : "Copy"}
            </button>
            <span className="sr-only" aria-live="polite">
              {state === "copied" ? "Email address copied to clipboard." : state === "failed" ? "Copy failed. Select the address to copy it." : ""}
            </span>
          </div>
          <Vignette name="minihall" className="ct-vig" />
          <ul className="ct-links">
            {contact.links.map((l) => (
              <li key={l.label}>
                <a href={l.href} {...(/^https?:/.test(l.href) ? { target: "_blank", rel: "me noopener noreferrer" } : {})}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="ct-open" data-reveal>{contact.open}</p>
        <div className="ct-writing" data-reveal>
          <h3 className="ct-writing-h mono">Writing</h3>
          <ul>
            {writing.map((w) => (
              <li key={w.href}>
                <a href={w.href} target="_blank" rel="noopener noreferrer">{w.title}</a>
                <span>{w.about}</span>
              </li>
            ))}
          </ul>
        </div>
        <hr className="sx-rule" />
        <LedgerCallback />
        <div className="ct-base">
          <p>{contact.place}</p>
          {/* the reading pages, reachable from the home page for people and crawlers */}
          <nav className="ct-pages" aria-label="More pages">
            <ul>
              {SITE_PAGES.map(([href, label]) => (<li key={href}><a href={href}>{label}</a></li>))}
            </ul>
          </nav>
          <p>{contact.colophon}</p>
        </div>
      </div>
    </section>
    </footer>
  );
}

// Closing callback to the hero: the visitor's ledger, still intact or still broken.
function LedgerCallback() {
  const h = useHall((s) => s.hashes);
  const tampered = useHall((s) => s.tampered);
  if (!h) return null;
  const sh = (x: string) => `${x.slice(0, 8)}…${x.slice(-8)}`;
  return (
    <p className="ct-ledger mono" aria-live="polite">
      {tampered
        ? <>Your edit is still in the ledger. Root {sh(h.root)} does not match the signed {sh(h.signed)}. <a href="#top">Go back and undo it</a></>
        : <>Ledger root {sh(h.signed)} · verified since you arrived.</>}
    </p>
  );
}
