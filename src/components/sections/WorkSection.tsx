"use client";
import { useState } from "react";
import { clientSites, work, type WorkRow } from "@/content/site";
import { ExtLink, Headline, Kicker, Vignette } from "./ui";
import { RbacDemo, RuleDiff, TenderFlow } from "./WorkDetails";

function MiniUI({ kind }: { kind: NonNullable<WorkRow["preview"]> }) {
  if (kind === "stages")
    return (
      <div className="mini mini-stages">
        {["Reported", "Triage", "Review", "Closed"].map((s, i) => (
          <span key={s} data-on={i < 3}>{s}</span>
        ))}
      </div>
    );
  if (kind === "checklist")
    return (
      <div className="mini mini-check">
        {["Yes", "Missing", "Yes", "No"].map((a, i) => (
          <span key={i}><b /> <em data-a={a}>{a}</em></span>
        ))}
      </div>
    );
  if (kind === "agents")
    return (
      <div className="mini mini-agents">
        {["PM", "Tech Lead", "Dev", "QA", "Reviewer", "Coach"].map((a) => (
          <span key={a} data-coach={a === "Coach"}>{a}</span>
        ))}
      </div>
    );
  return (
    <div className="mini mini-score">
      {[["Structure", 82], ["Activity", 64], ["Quality", 71]].map(([k, v]) => (
        <span key={k}>
          <em>{k}</em>
          <b style={{ ["--v" as string]: `${v}%` }} />
        </span>
      ))}
    </div>
  );
}

function Preview({ row }: { row: WorkRow }) {
  return (
    <div className="wk-preview" aria-hidden="true">
      <div className="wk-preview-bar"><span className="sx-status" /><span>{row.hrefLabel && row.href?.includes(".") && !row.href.includes("github") ? row.hrefLabel : row.id}</span></div>
      {row.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={row.image} alt="" loading="lazy" decoding="async" />
      ) : row.preview ? (
        <MiniUI kind={row.preview} />
      ) : null}
    </div>
  );
}

function Row({ row }: { row: WorkRow }) {
  const [open, setOpen] = useState(false);
  const panelId = `wk-${row.id}-panel`;
  return (
    <li className="wk-row" data-open={open} data-vig={!!row.vignette}>
      <div className="wk-line">
        <h3 className="wk-name">
          {row.detail ? (
            <button type="button" className="wk-toggle" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}>
              {row.name}
            </button>
          ) : (
            <span>{row.name}</span>
          )}
        </h3>
        <div className="wk-desc">
          <p>{row.line}</p>
          {row.href && <ExtLink href={row.href} className="wk-href">{row.hrefLabel}</ExtLink>}
        </div>
        <p className="wk-tech mono">
          {row.tech.join(", ")}
          {row.year && <span className="wk-year"> · {row.year}</span>}
        </p>
        <div className="wk-media">
          {row.vignette && <Vignette name={row.vignette} />}
          <Preview row={row} />
        </div>
        <span className="wk-end" aria-hidden="true">{row.detail && <span className="wk-plus" />}</span>
      </div>
      {row.detail && (
        <div id={panelId} className="wk-panel" hidden={!open}>
          <div className="wk-panel-inner">
            <p className="sx-meta wk-panel-label">
              {row.detail === "rbac" ? "Try it · RBAC with audit and anomaly rules, simulated" : row.detail === "tender" ? "Pipeline · five steps, example checklist" : "Self-improving agents · one rule change"}
            </p>
            {row.detail === "rbac" && <RbacDemo />}
            {row.detail === "tender" && <TenderFlow />}
            {row.detail === "factory" && <RuleDiff />}
          </div>
        </div>
      )}
    </li>
  );
}

export function WorkSection() {
  return (
    <section id="work" className="sx-section" aria-labelledby="work-h">
      <div className="sx-wrap">
        <div className="wk-head">
          <Kicker>Selected projects</Kicker>
          <Headline id="work-h" lines={["More work"]} className="sx-h2-xl" />
          <p className="sx-meta wk-hint" data-reveal>Open a row for a live demo or a closer look.</p>
        </div>
        <ul className="wk-list">
          {work.map((r) => (
            <Row key={r.id} row={r} />
          ))}
        </ul>

        <div className="wk-clients">
          <div className="wk-clients-head" data-reveal>
            <h3 className="sx-h3">Client sites</h3>
            <p className="sx-meta">Designed and built at Cloudzent</p>
          </div>
          <ul className="wk-client-grid">
            {clientSites.map((c) => (
              <li key={c.name} data-reveal>
                <a href={c.href} target="_blank" rel="noopener noreferrer" className="wk-client">
                  <span className="wk-client-shot">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.image} alt={`${c.name} homepage`} loading="lazy" decoding="async" width={1200} height={750} />
                  </span>
                  <span className="wk-client-name">{c.name}</span>
                  <span className="wk-client-domain mono">{c.domain}</span>
                  <span className="wk-client-note">{c.note}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
