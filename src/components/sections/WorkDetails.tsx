"use client";
import { useState } from "react";

/* ---------- Link Bell: RBAC matrix + audit + anomaly ---------- */

const MODULES = ["Leads", "Customers", "Loan files", "Documents", "Reports"] as const;
const ACTIONS = ["View", "Edit", "Delete", "Export"] as const;
type Perm = Record<(typeof MODULES)[number], string>; // letters V E D X

const RBAC: { role: string; user: string; perms: Perm }[] = [
  { role: "Sales agent", user: "agent.0142", perms: { Leads: "VE", Customers: "V", "Loan files": "V", Documents: "", Reports: "" } },
  { role: "Credit manager", user: "credit.0031", perms: { Leads: "V", Customers: "VE", "Loan files": "VE", Documents: "VE", Reports: "V" } },
  { role: "Auditor", user: "audit.0007", perms: { Leads: "V", Customers: "V", "Loan files": "V", Documents: "V", Reports: "VX" } },
  { role: "Admin", user: "admin.0001", perms: { Leads: "VEDX", Customers: "VEDX", "Loan files": "VEDX", Documents: "VEDX", Reports: "VEDX" } },
];
const LETTER: Record<(typeof ACTIONS)[number], string> = { View: "V", Edit: "E", Delete: "D", Export: "X" };

type Audit = { t: string; user: string; role: string; action: string; result: string; flags: string[] };

export function RbacDemo() {
  const [ri, setRi] = useState(0);
  const [audit, setAudit] = useState<Audit[]>([]);
  const [last, setLast] = useState<Audit | null>(null);
  const r = RBAC[ri];

  const attempt = () => {
    const can = r.perms.Customers.includes("X");
    const flags = ["Mass export: 5,000 rows, limit 1,000", "After hours: 23:40, window 08:00–21:00"];
    const entry: Audit = {
      t: `23:40:${String(7 + audit.length).padStart(2, "0")}`,
      user: r.user,
      role: r.role,
      action: "export customers · 5,000 rows · filter pan=ABCDE****F",
      result: can ? "Held for second approval" : "Denied",
      flags,
    };
    setAudit((a) => [entry, ...a].slice(0, 3));
    setLast(entry);
  };

  return (
    <div className="rbac">
      <div className="rbac-roles" role="radiogroup" aria-label="Role">
        {RBAC.map((x, i) => (
          <button
            key={x.role}
            type="button"
            role="radio"
            aria-checked={i === ri}
            className="sx-chip"
            onClick={() => {
              setRi(i);
              setLast(null);
            }}
          >
            {x.role}
          </button>
        ))}
      </div>
      <div className="rbac-grid">
        <div className="rbac-scroll">
          <table className="rbac-matrix">
            <caption className="sr-only">Permissions for {r.role}</caption>
            <thead>
              <tr>
                <th scope="col">Module</th>
                {ACTIONS.map((a) => (
                  <th key={a} scope="col">{a}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MODULES.map((m) => (
                <tr key={m}>
                  <th scope="row">{m}</th>
                  {ACTIONS.map((a) => {
                    const ok = r.perms[m].includes(LETTER[a]);
                    return (
                      <td key={a} data-ok={ok}>
                        <i aria-hidden="true" />
                        <span className="sr-only">{ok ? "allowed" : "not allowed"}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rbac-try">
          <button type="button" className="sx-btn" onClick={attempt}>
            Export 5,000 rows at 23:40
          </button>
          <div className="rbac-result" aria-live="polite">
            {last ? (
              <>
                <p className="rbac-verdict" data-denied={last.result === "Denied"}>{last.result}</p>
                <p className="rbac-why">
                  {last.result === "Denied" ? `${last.role} has no Export permission on Customers.` : "Admin can export, but anomaly rules hold it until a second admin approves."}
                </p>
                <ul className="rbac-flags">
                  {last.flags.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="rbac-why">Pick a role, then try the export.</p>
            )}
          </div>
        </div>
      </div>
      <div className="rbac-audit">
        <p className="sx-meta">audit_log · written on every attempt</p>
        <div className="rbac-scroll">
          <table className="rbac-log mono">
            <thead>
              <tr>
                <th scope="col">time</th>
                <th scope="col">actor</th>
                <th scope="col">action</th>
                <th scope="col">result</th>
                <th scope="col">flags</th>
              </tr>
            </thead>
            <tbody>
              {audit.length === 0 ? (
                <tr>
                  <td colSpan={5} className="rbac-empty">No entries yet.</td>
                </tr>
              ) : (
                audit.map((a, i) => (
                  <tr key={a.t + i} data-new={i === 0}>
                    <td>{a.t}</td>
                    <td>{a.user}</td>
                    <td>{a.action}</td>
                    <td>{a.result === "Denied" ? "denied" : "held"}</td>
                    <td>anomaly ×{a.flags.length}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- Tender: 5-step flow ---------- */

const STEPS = [
  { name: "Ingest", detail: "Tender PDF lands in S3. Prefect starts the flow." },
  { name: "Read", detail: "The LLM extracts every eligibility clause." },
  { name: "Check", detail: "Each clause is answered Yes, No or Missing from company records." },
  { name: "Match", detail: "Embeddings in Qdrant find the closest past bids." },
  { name: "Estimate", detail: "Win probability and a price band, from those matches." },
];
const CLAUSES = [
  { q: "Earnest money deposit ready", a: "Yes" },
  { q: "ISO 9001 certificate on file", a: "Missing" },
  { q: "Three similar projects in five years", a: "Yes" },
  { q: "Turnover above the stated minimum", a: "No" },
];

export function TenderFlow() {
  const [step, setStep] = useState(4);
  return (
    <div className="tender">
      <ol className="tender-steps" aria-label="Pipeline steps">
        {STEPS.map((s, i) => (
          <li key={s.name}>
            <button type="button" className="tender-step" aria-pressed={i === step} data-past={i <= step} onClick={() => setStep(i)}>
              <span className="tender-dot" aria-hidden="true" />
              <span className="tender-name">{s.name}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="tender-body">
        <p className="sx-body tender-detail" aria-live="polite">
          {STEPS[step].detail}
        </p>
        <ul className="tender-clauses" aria-label="Example checklist">
          {CLAUSES.map((c) => (
            <li key={c.q}>
              <span>{c.q}</span>
              <span className="pill" data-a={c.a}>{c.a}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------- AI Factory: rule diff ---------- */

export function RuleDiff() {
  return (
    <div className="diff">
      <div className="diff-head">
        <p className="mono sx-panel-title"><span className="sx-status" aria-hidden="true" />agents/qa/rules.md</p>
        <p className="mono diff-score">
          eval <s>6.1</s> → <b>8.4</b> / 10
        </p>
      </div>
      <pre className="diff-body mono">
        <span className="diff-ctx">  ## Test planning</span>
        <span className="diff-del">- Write test cases for the feature.</span>
        <span className="diff-add">+ Write one test per acceptance criterion in the PRD.</span>
        <span className="diff-add">+ Add a negative case for every user input.</span>
        <span className="diff-add">+ Cite the PRD section id in each test name.</span>
        <span className="diff-ctx">  ## Output format</span>
      </pre>
      <p className="diff-note">
        Example from a run. The evaluator found QA tests that skipped edge cases; the Coach agent rewrote the rule and the next run scored higher.
      </p>
    </div>
  );
}
