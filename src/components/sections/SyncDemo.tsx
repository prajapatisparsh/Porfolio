"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const CHUNK_ROWS = 50_000;
const TOTAL = 740; // 740 × 50,000 = 37,000,000 rows
const START = 404; // the simulation joins a run already in progress
const WINDOW = 18;
const CHUNK_MS = 900;

type Mode = "running" | "cut" | "done";
type Log = { t: string; msg: string; kind?: "warn" | "ok" };

const stamp = () => {
  const d = new Date();
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`;
};
// Deterministic grouping (no locale lookup) so SSR and hydration match.
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export function SyncDemo() {
  const [committed, setCommitted] = useState(START - 1); // last committed chunk
  const [mode, setMode] = useState<Mode>("running");
  const [resumedAt, setResumedAt] = useState(0);
  const [dupes] = useState(0);
  const [log, setLog] = useState<Log[]>(() =>
    [START - 3, START - 2, START - 1].map((c, i) => ({
      t: ["09:14:02.118", "09:14:03.402", "09:14:04.655"][i],
      msg: `chunk ${c} committed · rows ${fmt((c - 1) * CHUNK_ROWS + 1)}–${fmt(c * CHUNK_ROWS)}`,
      kind: "ok" as const,
    })),
  );
  const [status, setStatus] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const visible = useRef(false);
  const committedRef = useRef(START - 1);
  // Progress of the open chunk lives outside React. While running and on screen, the fill bars are
  // compositor animations (Web Animations API) and the counter ticks 10 times a second; JS acts once per chunk.
  const clk = useRef({ base: 0.35, at: 0, active: false });
  const pNow = useCallback(() => { const c = clk.current; return c.active ? Math.min(1, c.base + (performance.now() - c.at) / CHUNK_MS) : c.base; }, []);
  const fillRef = useRef<HTMLElement | null>(null);
  const cellRef = useRef<HTMLElement | null>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const anims = useRef(new Map<HTMLElement, Animation>());
  const visHandler = useRef<(v: boolean) => void>(() => {});
  const startFill = useCallback((el: HTMLElement | null, axis: "X" | "Y") => {
    if (!el) return;
    anims.current.get(el)?.cancel();
    anims.current.delete(el);
    const p = pNow();
    el.style.transform = `scale${axis}(${p.toFixed(3)})`;
    if (!clk.current.active || typeof el.animate !== "function") return;
    anims.current.set(el, el.animate([{ transform: `scale${axis}(${p})` }, { transform: `scale${axis}(1)` }], { duration: Math.max(1, (1 - p) * CHUNK_MS), easing: "linear", fill: "forwards" }));
  }, [pNow]);
  const paintCount = useCallback(() => {
    if (countRef.current) countRef.current.textContent = fmt(committedRef.current * CHUNK_ROWS + Math.round(pNow() * CHUNK_ROWS));
  }, [pNow]);
  const freeze = useCallback(() => {
    anims.current.forEach((a) => a.cancel());
    anims.current.clear();
    const p = pNow().toFixed(3);
    if (fillRef.current) fillRef.current.style.transform = `scaleY(${p})`;
    if (cellRef.current) cellRef.current.style.transform = `scaleX(${p})`;
    paintCount();
  }, [pNow, paintCount]);
  // stable ref callbacks: each new open-chunk element picks up the running fill when it mounts
  const fillCb = useCallback((n: HTMLElement | null) => { fillRef.current = n; startFill(n, "Y"); }, [startFill]);
  const cellCb = useCallback((n: HTMLElement | null) => { cellRef.current = n; startFill(n, "X"); }, [startFill]);

  const push = useCallback((l: Omit<Log, "t">) => setLog((prev) => [...prev.slice(-2), { t: stamp(), ...l }]), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; el.dataset.vis = String(e.isIntersecting); visHandler.current(e.isIntersecting); }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (mode !== "running") return;
    const c = clk.current;
    let timer = 0, iv = 0;
    const commit = () => {
      const n = committedRef.current + 1;
      committedRef.current = n;
      c.base = 0; c.at = performance.now();
      setCommitted(n);
      push({ msg: `chunk ${n} committed · rows ${fmt((n - 1) * CHUNK_ROWS + 1)}–${fmt(n * CHUNK_ROWS)}`, kind: "ok" });
      if (n >= TOTAL) {
        c.active = false; clearInterval(iv); freeze();
        setMode("done");
        setStatus("Sync complete. 37,000,000 rows, no duplicates.");
        return;
      }
      startFill(cellRef.current, "X");
      paintCount();
      timer = window.setTimeout(commit, CHUNK_MS);
    };
    const go = () => {
      if (c.active || !visible.current) return;
      c.active = true; c.at = performance.now();
      startFill(fillRef.current, "Y"); startFill(cellRef.current, "X");
      timer = window.setTimeout(commit, (1 - c.base) * CHUNK_MS);
      iv = window.setInterval(paintCount, 100);
    };
    const stop = () => {
      if (!c.active) return;
      c.base = pNow(); c.active = false;
      clearTimeout(timer); clearInterval(iv);
      freeze();
    };
    visHandler.current = (v) => (v ? go() : stop());
    go();
    return () => { visHandler.current = () => {}; stop(); };
  }, [mode, push, pNow, startFill, paintCount, freeze]);

  const cut = () => {
    const inflight = committed + 1;
    const lost = Math.round(pNow() * CHUNK_ROWS);
    clk.current.base = 0; clk.current.at = performance.now();
    setMode("cut");
    push({ msg: `connection reset during chunk ${inflight} · ${fmt(lost)} rows rolled back`, kind: "warn" });
    push({ msg: `last committed: chunk ${committed} · checkpoint saved` });
    setStatus(`Connection cut during chunk ${inflight}. Rolled back to the checkpoint at chunk ${committed}.`);
  };
  const resume = () => {
    setResumedAt(committed + 1);
    setMode("running");
    push({ msg: `resuming from chunk ${committed + 1} · upsert on source_id` });
    setStatus(`Resuming from chunk ${committed + 1}. Rows already committed are not written again.`);
  };

  const current = committed + 1;
  const first = Math.max(1, Math.min(current - 12, TOTAL - WINDOW + 1));
  const chunks = Array.from({ length: WINDOW }, (_, i) => first + i);
  const curIndex = current - first;
  const label = mode === "cut" ? `checkpoint at chunk ${committed}` : mode === "done" ? "all chunks committed" : resumedAt === current ? `resuming from chunk ${current}` : `writing chunk ${current}`;

  return (
    <div className="sync" ref={root}>
      <div className="sync-head">
        <div>
          <h3 className="win-h">Data sync</h3>
          <p className="mono sync-route">SQL Server → PostgreSQL</p>
        </div>
        <p className="mono sync-count">
          <span className="sync-n" ref={countRef}>{fmt(committed * CHUNK_ROWS + Math.round(pNow() * CHUNK_ROWS))}</span> <span>/ 37,000,000 rows</span>
        </p>
      </div>

      <div className="beam" data-mode={mode} aria-hidden="true">
        <div className="beam-node"><b>SQL Server</b><span>source · 37M rows</span></div>
        <div className="beam-line"><i /></div>
        <div className="beam-node beam-chunk">
          <b>chunk {mode === "done" ? TOTAL : current}</b>
          <span>{mode === "cut" ? "rolled back" : mode === "done" ? "all committed" : "open · 1 transaction"}</span>
          <em><i ref={cellCb} /></em>
        </div>
        <div className="beam-line beam-out"><i /></div>
        <div className="beam-node"><b>PostgreSQL</b><span>upsert on source_id</span></div>
      </div>

      <div className="sync-track" style={{ ["--cur" as string]: curIndex, ["--n" as string]: WINDOW }}>
        <ol className="sync-chunks" aria-label={`Chunks ${first} to ${first + WINDOW - 1}`}>
          {chunks.map((c) => {
            const state = c <= committed ? "done" : c === current && mode !== "done" ? (mode === "cut" ? "rolled" : "current") : "pending";
            return (
              <li key={c} className="sync-chunk" data-state={state} aria-label={`Chunk ${c}, ${state === "done" ? "committed" : state === "current" ? "writing" : state === "rolled" ? "rolled back" : "pending"}`}>
                {state === "current" && <i ref={fillCb} />}
              </li>
            );
          })}
        </ol>
        {mode !== "done" && (
          <div className="sync-leader" aria-hidden="true">
            <span className="mono">{label}</span>
          </div>
        )}
      </div>

      <div className="sync-actions">
        {mode === "running" && (
          <button type="button" className="sx-btn mono" onClick={cut}>
            Cut the connection
          </button>
        )}
        {mode === "cut" && (
          <button type="button" className="sx-btn sx-btn-hi mono" onClick={resume}>
            Resume
          </button>
        )}
        <p className="mono sync-dupes">duplicates: {dupes}</p>
      </div>

      <ol className="sync-log mono" role="log" aria-label="Operation log">
        {log.map((l, i) => (
          <li key={i + l.t} data-kind={l.kind}>
            <time>{l.t}</time> {l.msg}
          </li>
        ))}
      </ol>
      <p className="sr-only" aria-live="polite">{status}</p>
    </div>
  );
}
