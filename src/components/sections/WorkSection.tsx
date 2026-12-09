"use client";
import { useState } from "react";
import { clientSites, work, type WorkRow } from "@/content/site";
import { ExtLink, Headline, Kicker, Vignette } from "./ui";
import { RbacDemo, RuleDiff, TenderFlow } from "./WorkDetails";
import { Ground } from "./Ground";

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

// Screenshots sit in aria-hidden previews (the row's text says the same), but crawlers and image search read the alt.
const shotAlt = (row: WorkRow) => `${row.name} homepage${row.hrefLabel ? ` (${row.hrefLabel})` : ""}`;

function Preview({ row }: { row: WorkRow }) {
  return (
    <div className="wk-preview" aria-hidden="true">
      <div className="wk-preview-bar"><span className="sx-status" /><span>{row.hrefLabel && row.href?.includes(".") && !row.href.includes("github") ? row.hrefLabel : row.id}</span></div>
      {row.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={row.image} alt={shotAlt(row)} loading="lazy" decoding="async" />
      ) : row.preview ? (
        <MiniUI kind={row.preview} />
      ) : null}
    </div>
  );
}

const PANEL_LABEL: Record<WorkRow["detail"], string> = {
  rbac: "Try it · RBAC with audit and anomaly rules, simulated",
  tender: "Pipeline · five steps, example checklist",
  factory: "Self-improving agents · one rule change",
  look: "A closer look",
};

function Look({ row }: { row: WorkRow }) {
  return (
    <div className="wk-look">
      <div className="wk-look-shot" aria-hidden="true">
        {row.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={row.image} alt={shotAlt(row)} loading="lazy" decoding="async" />
        ) : row.preview ? (
          <MiniUI kind={row.preview} />
        ) : null}
      </div>
      <ul className="wk-points">
        {row.points?.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}

function Row({ row, i }: { row: WorkRow; i: number }) {
  const [open, setOpen] = useState(false);
  const panelId = `wk-${row.id}-panel`;
  return (
    <li className="wk-row" data-open={open} data-vig={!!row.vignette}>
      <div className="wk-line">
        <h3 className="wk-name">
          <span className="wk-idx mono" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <button type="button" className="wk-toggle" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}>
            {row.name}
          </button>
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
        <span className="wk-end" aria-hidden="true">
          <svg className="wk-arrow" width="16" height="16" viewBox="0 0 16 16"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        </span>
      </div>
      <div id={panelId} className="wk-panel" hidden={!open}>
        <div className="wk-panel-inner">
          <p className="sx-meta wk-panel-label">{PANEL_LABEL[row.detail]}</p>
          {row.detail === "rbac" && <RbacDemo />}
          {row.detail === "tender" && <TenderFlow />}
          {row.detail === "factory" && <RuleDiff />}
          {row.detail === "look" && <Look row={row} />}
        </div>
      </div>
    </li>
  );
}

export function WorkSection() {
  return (
    <section id="work" className="sx-section" aria-labelledby="work-h">
      <Ground id="work" />
      <div className="sx-wrap">
        <div className="wk-head">
          <Kicker>Selected projects</Kicker>
          <Headline id="work-h" lines={["More work"]} className="sx-h2-xl" />
          <p className="sx-meta wk-hint" data-reveal>Open a row for details. Four have live links.</p>
        </div>
        <ul className="wk-list" data-float>
          {work.map((r, i) => (
            <Row key={r.id} row={r} i={i} />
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
