"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { piiRows } from "@/content/site";
import { StatusDot } from "./ui";

// Verhoeff checksum, the scheme Aadhaar numbers use.
const D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6], [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1], [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2], [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1], [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
const INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];
export function verhoeffDigit(num: string) {
  let c = 0;
  const d = num.split("").reverse().map(Number);
  for (let i = 0; i < d.length; i++) c = D[c][P[(i + 1) % 8][d[i]]];
  return INV[c];
}
function verhoeffValid(num: string) {
  let c = 0;
  const d = num.split("").reverse().map(Number);
  for (let i = 0; i < d.length; i++) c = D[c][P[i % 8][d[i]]];
  return c === 0;
}
const fmtAadhaar = (n: string) => n.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3");
// Indian digit grouping (12,40,000), written out so server and client render identically.
export const inr = (n: number) => {
  const s = String(Math.round(n));
  if (s.length <= 3) return "₹" + s;
  const head = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return "₹" + head + "," + s.slice(-3);
};

const PAN_RE = /^[A-Z]{5}\d{4}[A-Z]$/;

type Col = "name" | "pan" | "aadhaar" | "salary" | "branch";
const COLS: { key: Col; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "pan", label: "PAN" },
  { key: "aadhaar", label: "Aadhaar" },
  { key: "salary", label: "Salary" },
  { key: "branch", label: "Branch" },
];

export function PiiScan() {
  const rows = useMemo(
    () => piiRows.map((r) => ({ ...r, aadhaar: r.aadhaarBase + verhoeffDigit(r.aadhaarBase) })),
    [],
  );
  const [phase, setPhase] = useState<"idle" | "scanning" | "done">("idle");
  const [found, setFound] = useState<Record<Col, string | null>>({ name: null, pan: null, aadhaar: null, salary: null, branch: null });
  const [cursor, setCursor] = useState(-1);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const detect = (key: Col): string | null => {
    const vals = rows.map((r) => r[key]);
    if (key === "pan" && vals.every((v) => PAN_RE.test(String(v)))) return "PAN · format";
    if (key === "aadhaar" && vals.every((v) => /^[2-9]\d{11}$/.test(String(v)) && verhoeffValid(String(v)))) return "Aadhaar · Verhoeff";
    if (key === "salary") return "Financial · range";
    if (key === "name") return "Name · dictionary";
    return null;
  };

  const scan = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const result = Object.fromEntries(COLS.map((c) => [c.key, detect(c.key)])) as Record<Col, string | null>;
    if (reduce) {
      setFound(result);
      setPhase("done");
      setCursor(-1);
      return;
    }
    setPhase("scanning");
    setFound({ name: null, pan: null, aadhaar: null, salary: null, branch: null });
    COLS.forEach((c, i) => {
      timers.current.push(
        window.setTimeout(() => {
          setCursor(i);
          setFound((f) => ({ ...f, [c.key]: result[c.key] }));
        }, 260 + i * 280),
      );
    });
    timers.current.push(
      window.setTimeout(() => {
        setCursor(-1);
        setPhase("done");
      }, 260 + COLS.length * 280),
    );
  };
  const reset = () => {
    timers.current.forEach(clearTimeout);
    setPhase("idle");
    setCursor(-1);
    setFound({ name: null, pan: null, aadhaar: null, salary: null, branch: null });
  };

  const show = (key: Col, raw: string, masked: string) => (found[key] ? masked : raw);
  const piiCount = COLS.filter((c) => found[c.key]).length;

  return (
    <div className="pii" role="group" aria-label="PII discovery demo">
      <div className="pii-head">
        <p className="sx-meta sx-panel-title"><StatusDot state={phase === "scanning" ? "live" : "idle"} />scanner / customers.csv · 4 rows</p>
        <div className="pii-actions">
          {phase === "done" && (
            <button type="button" className="sx-textbtn" onClick={reset}>
              Reset
            </button>
          )}
          <button type="button" className="sx-btn" onClick={scan} disabled={phase === "scanning"}>
            {phase === "scanning" ? "Scanning…" : phase === "done" ? "Scan again" : "Scan"}
          </button>
        </div>
      </div>
      <div className="pii-scroll">
        <table className="pii-table">
          <thead>
            <tr>
              {COLS.map((c, i) => (
                <th key={c.key} scope="col" data-pii={!!found[c.key]} data-cursor={cursor === i}>
                  <span>{c.label}</span>
                  <span className="pii-tag">{found[c.key] ?? (phase === "done" ? "Not personal" : " ")}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.pan}>
                <td data-pii={!!found.name}>{show("name", r.name, r.name.split(" ").map((w) => w[0] + "•".repeat(w.length - 1)).join(" "))}</td>
                <td data-pii={!!found.pan} className="mono">{show("pan", r.pan, r.pan.slice(0, 5) + "****" + r.pan.slice(9))}</td>
                <td data-pii={!!found.aadhaar} className="mono">{show("aadhaar", fmtAadhaar(r.aadhaar), "XXXX XXXX " + r.aadhaar.slice(8))}</td>
                <td data-pii={!!found.salary} className="mono">{show("salary", inr(r.salary), "₹•••••")}</td>
                <td>{r.branch}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="pii-foot">
        <span>Synthetic data. Nothing leaves your browser.</span>
        <span aria-live="polite" className="pii-result">
          {phase === "done" ? `${piiCount} of 5 columns hold personal data. Values masked.` : phase === "scanning" ? "Scanning columns…" : ""}
        </span>
      </p>
    </div>
  );
}
