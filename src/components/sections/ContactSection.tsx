"use client";
import { useEffect, useRef, useState } from "react";
import { contact } from "@/content/site";
import { Kicker, Vignette } from "./ui";
import { useHall } from "@/lib/store";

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
      <div className="sx-wrap">
        <Kicker>Contact</Kicker>
        <h2 id="ct-h" className="sx-h2 ct-line" data-split>
          <span className="sx-line">Let&apos;s build something </span>
          <span className="sx-line">you can verify.</span>
        </h2>
        <div className="ct-row" data-reveal>
          <div className="ct-mail">
            <a href={`mailto:${contact.email}`} className="ct-email">
              {contact.email}
            </a>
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
                <a href={l.href} {...(/^https?:/.test(l.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <hr className="sx-rule" />
        <LedgerCallback />
        <div className="ct-base">
          <p>{contact.place}</p>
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
