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
  const [progress, setProgress] = useState(0.35); // of chunk committed+1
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
  const progressRef = useRef(0.35);

  const push = useCallback((l: Omit<Log, "t">) => setLog((prev) => [...prev.slice(-2), { t: stamp(), ...l }]), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (mode !== "running") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (visible.current) {
        let np = progressRef.current + dt / CHUNK_MS;
        if (np >= 1) {
          np = 0;
          const c = committedRef.current + 1;
          committedRef.current = c;
          setCommitted(c);
          push({ msg: `chunk ${c} committed · rows ${fmt((c - 1) * CHUNK_ROWS + 1)}–${fmt(c * CHUNK_ROWS)}`, kind: "ok" });
          if (c >= TOTAL) {
            progressRef.current = 0;
            setProgress(0);
            setMode("done");
            setStatus("Sync complete. 37,000,000 rows, no duplicates.");
            return;
          }
        }
        progressRef.current = np;
        setProgress(np);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, push]);

  const cut = () => {
    const inflight = committed + 1;
    const lost = Math.round(progress * CHUNK_ROWS);
    setMode("cut");
    progressRef.current = 0;
    setProgress(0);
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
          {fmt(committed * CHUNK_ROWS)} <span>/ 37,000,000 rows</span>
        </p>
      </div>

      <div className="sync-track" style={{ ["--cur" as string]: curIndex, ["--n" as string]: WINDOW }}>
        <ol className="sync-chunks" aria-label={`Chunks ${first} to ${first + WINDOW - 1}`}>
          {chunks.map((c) => {
            const state = c <= committed ? "done" : c === current && mode !== "done" ? (mode === "cut" ? "rolled" : "current") : "pending";
            return (
              <li key={c} className="sync-chunk" data-state={state} aria-label={`Chunk ${c}, ${state === "done" ? "committed" : state === "current" ? "writing" : state === "rolled" ? "rolled back" : "pending"}`}>
                {state === "current" && <i style={{ transform: `scaleY(${progress})` }} />}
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
