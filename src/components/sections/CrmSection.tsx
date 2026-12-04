"use client";
import { useState } from "react";
import { crm, leads, roles } from "@/content/site";
import { SyncDemo } from "./SyncDemo";
import { Ground } from "./Ground";
import { Headline, Kicker, Switch, Vignette, Window } from "./ui";

function LeadScores() {
  const [llmDown, setLlmDown] = useState(false);
  const [sel, setSel] = useState(0);
  const lead = leads[sel];
  return (
    <div className="leads">
      <div className="leads-head">
        <h3 className="win-h">Lead scores</h3>
        <label className="leads-toggle">
          <span className="mono">LLM unavailable</span>
          <Switch checked={llmDown} onChange={setLlmDown} label="Simulate LLM unavailable" />
        </label>
      </div>
      <table className="leads-table">
        <thead>
          <tr>
            <th scope="col">Lead</th>
            <th scope="col" className="num">Score</th>
            <th scope="col" className="end">Priority</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((l, i) => (
            <tr key={l.lead} data-sel={i === sel}>
              <td>
                <button type="button" className="leads-name" aria-pressed={i === sel} onClick={() => setSel(i)} onFocus={() => setSel(i)} onMouseEnter={() => setSel(i)}>
                  {l.lead}
                </button>
              </td>
              <td className="num mono">{l.score}</td>
              <td className="end">
                <span className="pill" data-p={l.priority}>{l.priority}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="leads-insight" aria-live="polite" data-down={llmDown}>
        <p className="leads-source mono">
          {lead.lead} · {llmDown ? "rule-based fallback, LLM timed out" : "Groq LLM"}
        </p>
        <p className="leads-text">{llmDown ? lead.rule : lead.llm}</p>
      </div>
    </div>
  );
}

function RoleLadder() {
  const [active, setActive] = useState(0);
  return (
    <div className="ladder">
      <ul className="ladder-list" aria-label="CRM roles, lowest to highest">
        {roles.map((r, i) => (
          <li key={r.title}>
            <button
              type="button"
              className="ladder-role"
              aria-pressed={i === active}
              aria-describedby={i === active ? "ladder-sees" : undefined}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              style={{ ["--w" as string]: `${((i + 1) / roles.length) * 100}%` }}
            >
              <span>{r.title}</span>
              <i aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div className="ladder-panel" aria-live="polite">
        <p className="sx-meta">Can see</p>
        <p className="ladder-role-name">{roles[active].title}</p>
        <p id="ladder-sees" className="ladder-sees">{roles[active].sees}</p>
      </div>
    </div>
  );
}

export function CrmSection() {
  return (
    <section id="crm" className="sx-section" aria-labelledby="crm-h">
      <Ground id="crm" />
      <div className="sx-wrap">
        <div className="crm-head">
          <Kicker>{crm.kicker}</Kicker>
          <Headline id="crm-h" lines={crm.headline} />
        </div>
        <div className="crm-hero">
          <div className="crm-copy">
            <dl className="cs-tldr" data-reveal>
              {crm.tldr.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
            </dl>
            <hr className="sx-rule" />
            <p className="crm-stack" data-reveal>
              {crm.stack.join(" · ")}
            </p>
            <a className="sx-case" href="/work/crm-sql-server-to-postgresql-sync" data-reveal>Read the case study <span aria-hidden="true">→</span></a>
          </div>
          <div className="crm-demo" data-reveal>
            <Window title="crm / intelligence" label="CRM demo, simulation" className="crm-window" state="live" aside="simulation · synthetic data">
              <SyncDemo />
              <hr className="sx-rule" />
              <LeadScores />
            </Window>
          </div>
        </div>

        <div className="crm-notes">
          <div className="crm-note">
            <Vignette name="syncpipe" />
            <div data-reveal>
              <h3 className="sx-h3">Cut it anywhere.</h3>
              <p className="sx-body">{crm.sync}</p>
            </div>
          </div>
          <div className="crm-note crm-note-b" data-reveal>
            <h3 className="sx-h3">Scores still ship when the model doesn't.</h3>
            <p className="sx-body">{crm.scoring}</p>
          </div>
        </div>

        <div className="crm-ladder">
          <div className="crm-ladder-copy">
            <div data-reveal>
              <h3 className="sx-h3">Twelve roles, one dataset.</h3>
              <p className="sx-body">{crm.ladder}</p>
              <p className="sx-meta crm-hint">Hover or focus a role.</p>
            </div>
            <Vignette name="ladder" />
          </div>
          <div data-reveal>
            <RoleLadder />
          </div>
        </div>
      </div>
    </section>
  );
}
