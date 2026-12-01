"use client";
import { useEffect, useRef, useState } from "react";
import { contact } from "@/content/site";
import { Kicker, Vignette } from "./ui";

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
        <div className="ct-top">
          <Kicker>Contact</Kicker>
          <Vignette name="minihall" className="ct-vig" />
        </div>
        <h2 id="ct-h" className="sx-h2 ct-line" data-split>
          <span className="sx-line">Let&apos;s build </span>
          <span className="sx-line">something precise.</span>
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
        <div className="ct-base">
          <p>{contact.place}</p>
          <p>{contact.colophon}</p>
        </div>
      </div>
    </section>
    </footer>
  );
}
