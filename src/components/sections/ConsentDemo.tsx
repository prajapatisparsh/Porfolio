"use client";
import { useEffect, useRef, useState } from "react";
import { consentLocales, trackers } from "@/content/site";
import { StatusDot, Switch } from "./ui";

export type Decision = "pending" | "accepted" | "rejected";

export function useConsent() {
  const [lang, setLang] = useState(0);
  const [decision, setDecision] = useState<Decision>("pending");
  const [on, setOn] = useState<boolean[]>(trackers.map(() => false));
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clear, []);

  const decide = (d: Decision) => {
    clear();
    setDecision(d);
    if (d === "accepted") {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      trackers.forEach((_, i) => {
        const flip = () => setOn((prev) => prev.map((v, j) => (j === i ? true : v)));
        if (reduce) flip();
        else timers.current.push(window.setTimeout(flip, 180 + i * 220));
      });
    } else {
      setOn(trackers.map(() => false));
    }
  };
  return { lang, setLang, decision, decide, on };
}

type Props = ReturnType<typeof useConsent>;

export function ConsentDemo({ lang, setLang, decision, decide, on }: Props) {
  const l = consentLocales[lang];
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onChipKey = (e: React.KeyboardEvent, i: number) => {
    const n = consentLocales.length;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next >= 0) {
      e.preventDefault();
      setLang(next);
      chipRefs.current[next]?.focus();
    }
  };

  const status =
    decision === "accepted"
      ? "Accepted. Google Analytics and Meta Pixel are now allowed to load."
      : decision === "rejected"
        ? "Rejected. Both trackers stay blocked."
        : `Showing the widget in ${l.name}. Trackers are blocked until the visitor accepts.`;

  return (
    <div className="cs">
      <div className="cs-browser" role="group" aria-label="Consent widget demo">
        <div className="cs-bar">
          <StatusDot state={decision === "accepted" ? "live" : "idle"} />
          <span className="sx-window-title cs-bar-title">widget preview</span>
          <span className="cs-url">
            <svg width="9" height="11" viewBox="0 0 9 11" aria-hidden="true"><rect x="0.5" y="4.5" width="8" height="6" rx="1" fill="none" stroke="currentColor" /><path d="M2.3 4.5V3a2.2 2.2 0 0 1 4.4 0v1.5" fill="none" stroke="currentColor" /></svg>
            shop.example.in
          </span>
        </div>
        <div className="cs-view">
          <div className="cs-site" aria-hidden="true">
            <div className="cs-site-nav"><i /><i /><i /><i /></div>
            <div className="cs-site-hero"><b /><b /><b className="short" /></div>
            <div className="cs-site-grid"><i /><i /><i /></div>
          </div>
          <div className="cs-card" lang={l.code} data-decision={decision}>
            <div className="cs-card-head">
              <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><path d="M9 1 1.5 4v5.5C1.5 14 4.7 17.7 9 19c4.3-1.3 7.5-5 7.5-9.5V4L9 1Z" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
              <h3 className="cs-title">{l.title}</h3>
            </div>
            <p className="cs-body">{l.body}</p>
            <div className="cs-actions">
              <button type="button" className="cs-btn cs-accept" aria-pressed={decision === "accepted"} onClick={() => decide("accepted")}>
                {l.accept}
              </button>
              <button type="button" className="cs-btn cs-reject" aria-pressed={decision === "rejected"} onClick={() => decide("rejected")}>
                {l.reject}
              </button>
            </div>
            <div className="cs-trackers">
              <p className="cs-trackers-h">{l.blocked}</p>
              <ul>
                {trackers.map((t, i) => (
                  <li key={t.id} className="cs-tracker" data-on={on[i]}>
                    <span lang="en">
                      <span className="cs-tracker-name">{t.name}</span>
                      <span className="cs-tracker-kind">{t.kind}</span>
                    </span>
                    <Switch checked={on[i]} label={`${t.name} ${on[i] ? "allowed" : "blocked"}`} disabled />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="cs-controls">
        <p className="sx-meta cs-rail-label">Widget language</p>
        <div className="cs-chips" role="radiogroup" aria-label="Widget language">
          {consentLocales.map((c, i) => (
            <button
              key={c.code}
              ref={(el) => {
                chipRefs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={i === lang}
              aria-label={c.name}
              tabIndex={i === lang ? 0 : -1}
              lang={c.code}
              className="sx-chip"
              onClick={() => setLang(i)}
              onKeyDown={(e) => onChipKey(e, i)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="cs-foot">
          <p className="sx-fine">11.8 KB · Shadow DOM · Consent Mode v2 · GPC</p>
          {decision !== "pending" && (
            <button type="button" className="sx-textbtn" onClick={() => decide("pending")}>
              Reset demo
            </button>
          )}
        </div>
        <p className="sr-only" aria-live="polite">{status}</p>
      </div>
    </div>
  );
}

export function ConsentSignals({ decision }: { decision: Decision }) {
  const g = decision === "accepted";
  const rows: [string, boolean][] = [
    ["analytics_storage", g],
    ["ad_storage", g],
    ["ad_user_data", g],
    ["ad_personalization", g],
  ];
  return (
    <div className="cs-signals" aria-label="Consent Mode v2 signals, live from the demo above" role="group">
      <p className="sx-meta">Consent Mode v2 · live from the widget</p>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k} className="cs-sig" data-on={v}>
            <dt>{k}</dt>
            <dd>{v ? "granted" : "denied"}</dd>
          </div>
        ))}
        <div className="cs-sig">
          <dt>Global Privacy Control</dt>
          <dd>honoured</dd>
        </div>
      </dl>
    </div>
  );
}
