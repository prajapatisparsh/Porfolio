"use client";
import { useEffect, useState } from "react";
import { ledgerRecords } from "@/content/site";
import { StatusDot } from "./ui";

const enc = new TextEncoder();
async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}
async function merkle(leaves: string[]) {
  const l0 = await Promise.all(leaves.map((x) => sha256("leaf:" + x)));
  const l1 = await Promise.all([sha256("node:" + l0[0] + l0[1]), sha256("node:" + l0[2] + l0[3])]);
  const root = await sha256("node:" + l1[0] + l1[1]);
  return { l0, l1, root };
}
type Tree = Awaited<ReturnType<typeof merkle>>;
const short = (h?: string) => (h ? h.slice(0, 8) + "…" + h.slice(-4) : "········");

const TAMPER_AT = 2;
const tampered = ledgerRecords.map((r, i) => (i === TAMPER_AT ? r.replace("analytics=denied", "analytics=granted") : r));

export function LedgerDemo() {
  const [signed, setSigned] = useState<Tree | null>(null);
  const [now, setNow] = useState<Tree | null>(null);
  const [isTampered, setTampered] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    if (!globalThis.crypto?.subtle) {
      setUnsupported(true);
      return;
    }
    merkle(ledgerRecords).then((t) => {
      setSigned(t);
      setNow(t);
    });
  }, []);
  useEffect(() => {
    if (!signed) return;
    let live = true;
    merkle(isTampered ? tampered : ledgerRecords).then((t) => live && setNow(t));
    return () => {
      live = false;
    };
  }, [isTampered, signed]);

  const records = isTampered ? tampered : ledgerRecords;
  const match = !!now && !!signed && now.root === signed.root;
  const bad = (h: string | undefined, ref: string | undefined) => !!h && !!ref && h !== ref;

  return (
    <div className="lg" role="group" aria-label="Tamper-evidence demo">
      <p className="sx-panel-bar mono">
        <StatusDot state={!now ? "idle" : match ? "idle" : "fail"} />
        ledger / 2026-11-30 · 4 events
      </p>
      <div className="lg-inner">
      <div className="lg-tree" aria-hidden="true">
        <div className="lg-level lg-root">
          <span className="lg-node" data-bad={bad(now?.root, signed?.root)}>
            <em>root</em>
            {short(now?.root)}
          </span>
        </div>
        <div className="lg-level lg-l1">
          {[0, 1].map((i) => (
            <span key={i} className="lg-node" data-bad={bad(now?.l1[i], signed?.l1[i])}>
              {short(now?.l1[i])}
            </span>
          ))}
        </div>
        <div className="lg-level lg-l0">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="lg-node" data-bad={bad(now?.l0[i], signed?.l0[i])}>
              {now ? now.l0[i].slice(0, 7) : "·······"}
            </span>
          ))}
        </div>
      </div>
      <ol className="lg-records">
        {records.map((r, i) => (
          <li key={i} data-bad={isTampered && i === TAMPER_AT}>
            <code>{r}</code>
          </li>
        ))}
      </ol>
      <div className="lg-foot">
        <dl className="lg-roots">
          <div>
            <dt>Signed root, 30 Nov</dt>
            <dd className="mono">{short(signed?.root)}</dd>
          </div>
          <div>
            <dt>Recomputed now</dt>
            <dd className="mono" data-bad={!match && !!now}>{short(now?.root)}</dd>
          </div>
        </dl>
        <button type="button" className="sx-btn" aria-pressed={isTampered} onClick={() => setTampered((v) => !v)} disabled={unsupported || !signed}>
          {isTampered ? "Restore record" : "Edit one record"}
        </button>
      </div>
      <p className="lg-status" aria-live="polite" data-bad={!match && !!now}>
        {unsupported
          ? "Web Crypto is unavailable here, so the hashes can't be computed."
          : !now
            ? "Hashing records in your browser…"
            : match
              ? "Roots match. The ledger is intact."
              : "Roots differ. Record cs_0143 was changed after signing."}
      </p>
      </div>
    </div>
  );
}
