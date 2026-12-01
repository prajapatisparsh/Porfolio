"use client";
import { useEffect, useRef, useState } from "react";
import { RECORDS, buildTree, short, type Tree } from "@/lib/merkle";
import { hall, useHall } from "@/lib/store";

const EXHIBITS = [
  { name: "Consent ledger", hint: "Change one letter. Watch the proof fail." },
  { name: "Sync resilience", hint: "The link was cut mid-chunk. Nothing was written twice." },
  { name: "Permission wall", hint: "An after-hours export of 5,000 rows was stopped here." },
];

export function HallOverlay() {
  const exhibit = useHall((s) => s.exhibit);
  const linked = useHall((s) => s.linked);
  const exports = useHall((s) => s.exports);
  const [text, setText] = useState(RECORDS[0]);
  const [signed, setSigned] = useState<Tree | null>(null);
  const [live, setLive] = useState<Tree | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { buildTree(RECORDS).then((t) => { setSigned(t); setLive(t); }); }, []);
  useEffect(() => {
    let alive = true;
    buildTree([text, ...RECORDS.slice(1)]).then((t) => {
      if (!alive) return;
      setLive(t);
      hall.set({ tampered: !!signed && t.root !== signed.root, leaf: "l0" });
    });
    return () => { alive = false; };
  }, [text, signed]);
  useEffect(() => { const a = area.current; if (a) { a.style.height = "auto"; a.style.height = a.scrollHeight + "px"; } }, [text]);

  const failed = !!signed && !!live && live.root !== signed.root;
  const go = (d: number) => hall.set({ exhibit: (exhibit + d + 3) % 3 });

  return (
    <div className="hall-ui">
      <header className="hall-top">
        <span>Sparsh Prajapati</span>
        <nav aria-label="Sections"><a href="#privacysuraksha">Work</a><a href="#path">About</a><a href="#contact">Contact</a></nav>
      </header>

      {exhibit === 0 ? (
        <div className={`record${failed ? " is-failed" : ""}`}>
          <label htmlFor="record-0" className="record-label">Leaf 0 · consent record</label>
          <textarea id="record-0" ref={area} rows={2} spellCheck={false} value={text} onChange={(e) => setText(e.target.value)}
            aria-describedby="record-hash record-hint" />
          <p id="record-hash" className="record-hash">sha-256 {live ? short(live.leaves[0]) : "…"}</p>
          {failed && live && signed ? (
            <p className="record-diff" aria-live="polite">
              <span>root expected {short(signed.root)}</span>
              <span>root computed <b>{short(live.root)}</b></span>
            </p>
          ) : <p id="record-hint" className="record-hint">{EXHIBITS[0].hint}</p>}
        </div>
      ) : (
        <div className="record">
          <p className="record-label">{EXHIBITS[exhibit].name}</p>
          <p className="record-static">{EXHIBITS[exhibit].hint}</p>
        </div>
      )}

      <aside className="panel" aria-label="Exhibit controls">
        <p className="panel-status" aria-live="polite">
          <i className={failed && exhibit === 0 ? "dot dot-fail" : "dot"} />
          {exhibit === 0
            ? failed ? <>Verification failed · root mismatch</> : <>Root {signed ? short(signed.root) : "…"} · verified</>
            : exhibit === 1 ? (linked ? <>Resumed from chunk 412 · duplicates 0</> : <>Link cut at chunk 412 · checkpoint kept</>)
            : exports > 0 ? <>Denied · audit row {4811 + exports} · after-hours flag</> : <>Analyst role · export of 5,000 rows at 23:40</>}
        </p>
        {exhibit === 1 && <button className="btn" onClick={() => hall.set({ linked: !linked })}>{linked ? "Cut the link" : "Reconnect"}</button>}
        {exhibit === 2 && <button className="btn" onClick={() => hall.set({ exportAt: performance.now(), exports: exports + 1 })}>Try the export</button>}
        {exhibit === 0 && failed && <button className="btn btn-primary" onClick={() => setText(RECORDS[0])}>Undo the edit</button>}
        <div className="panel-nav">
          <button className="btn" onClick={() => go(-1)} aria-label="Previous exhibit">←</button>
          <span>{exhibit + 1} of 3 · {EXHIBITS[exhibit].name}</span>
          <button className="btn" onClick={() => go(1)} aria-label="Next exhibit">→</button>
        </div>
      </aside>

      <a className="scroll-hint" href="#privacysuraksha">Scroll to look underneath</a>
    </div>
  );
}
