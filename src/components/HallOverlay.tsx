"use client";
import { useEffect, useRef, useState } from "react";

// A thin amber leader from the sentence to the leaf block it lives in.
function LeafLeader({ from }: { from: React.RefObject<HTMLElement | null> }) {
  const line = useRef<SVGLineElement>(null), dot = useRef<SVGCircleElement>(null), svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    let raf = 0, last = "", hidAt = -1e9;
    const tick = () => {
      const l = window.__leaf0, a = from.current, s = svg.current;
      if (l && a && s && line.current && dot.current) {
        const show = l.on && window.innerWidth > 760;
        const op = show ? "1" : "0";
        if (s.style.opacity !== op) { s.style.opacity = op; if (!show) hidAt = performance.now(); }
        // once the leader has faded out (scrolled, another exhibit, phones) there is nothing to measure or move;
        // it keeps tracking through its 0.4 s fade, as before
        if (show || performance.now() - hidAt < 500) {
          const r = a.getBoundingClientRect(), sr = s.getBoundingClientRect();
          const x1 = r.right - sr.left + 12, y1 = r.top - sr.top + r.height / 2;
          const key = `${x1},${y1},${l.x},${l.y}`;
          // touch the SVG only when something moved, so a still camera costs no style or paint work
          if (key !== last) {
            last = key;
            line.current.setAttribute("x1", String(x1)); line.current.setAttribute("y1", String(y1));
            line.current.setAttribute("x2", String(l.x)); line.current.setAttribute("y2", String(l.y));
            dot.current.setAttribute("cx", String(l.x)); dot.current.setAttribute("cy", String(l.y));
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from]);
  return (
    <svg ref={svg} className="leaf-leader" aria-hidden="true">
      <line ref={line} stroke="rgba(255,178,36,0.9)" strokeWidth="1.4" strokeDasharray="4 5" />
      <circle ref={dot} r="4" fill="none" stroke="#ffb224" strokeWidth="1.2" />
    </svg>
  );
}
import { RECORDS, buildTree, short, type Tree } from "@/lib/merkle";
import { hall, useHall } from "@/lib/store";
import { play } from "@/lib/sound";
import { SoundToggle } from "@/components/SoundToggle";
import { profile } from "@/content/site";

const EXHIBITS = [
  { name: "Consent ledger", tab: "Ledger", hint: "Change one letter. Watch the proof fail." },
  { name: "Sync resilience", tab: "Sync", hint: "The link was cut mid-chunk. Nothing was written twice." },
  { name: "Permission wall", tab: "Wall", hint: "An after-hours export of 5,000 rows was stopped here." },
];

export function HallOverlay() {
  const exhibit = useHall((s) => s.exhibit);
  const linked = useHall((s) => s.linked);
  const exports = useHall((s) => s.exports);
  const [text, setText] = useState(RECORDS[0]);
  const [signed, setSigned] = useState<Tree | null>(null);
  const [live, setLive] = useState<Tree | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const head = useRef<HTMLDivElement>(null);

  useEffect(() => { buildTree(RECORDS).then((t) => { setSigned(t); setLive(t); }); }, []);
  useEffect(() => {
    let alive = true;
    buildTree([text, ...RECORDS.slice(1)]).then((t) => {
      if (!alive) return;
      setLive(t);
      hall.set({ tampered: !!signed && t.root !== signed.root, leaf: "l0", hashes: signed ? { leaves: t.leaves, nodes: t.nodes, root: t.root, signed: signed.root } : null });
    });
    return () => { alive = false; };
  }, [text, signed]);
  const wasFailed = useRef(false);
  useEffect(() => {
    const f = !!signed && !!live && live.root !== signed.root;
    if (f !== wasFailed.current) { play(f ? "fail" : "verify"); wasFailed.current = f; }
  }, [live, signed]);
  useEffect(() => { const a = area.current; if (a) { a.style.height = "auto"; a.style.height = a.scrollHeight + "px"; } }, [text]);
  // re-fit when the web font arrives or the width changes (a 2-row box used to clip the third line on phones)
  useEffect(() => {
    const a = area.current; if (!a) return;
    const fit = () => { a.style.height = "auto"; a.style.height = a.scrollHeight + "px"; };
    document.fonts?.ready.then(fit).catch(() => {});
    const ro = new ResizeObserver(fit); ro.observe(a);
    return () => ro.disconnect();
  }, []);

  // on phones the record sits directly above the panel, whose height changes with its button
  const panel = useRef<HTMLElement>(null), root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pn = panel.current, r = root.current; if (!pn || !r) return;
    const ro = new ResizeObserver(() => r.style.setProperty("--panel-h", pn.offsetHeight + "px")); ro.observe(pn);
    return () => ro.disconnect();
  }, []);

  const failed = !!signed && !!live && live.root !== signed.root;
  const diffAt = (() => { const a = RECORDS[0]; let i = 0; while (i < a.length && i < text.length && a[i] === text[i]) i++; return i; })();
  const diffNote = failed ? (diffAt < RECORDS[0].length && diffAt < text.length ? `“${RECORDS[0][diffAt]}” became “${text[diffAt]}” at character ${diffAt + 1}` : `length changed at character ${diffAt + 1}`) : "";

  return (
    <div className="hall-ui" ref={root}>
      {exhibit === 0 && <LeafLeader from={head} />}
      <header className="hall-top">
        <div className="hall-id">
        {/* the page's one visible main heading: the name (no hidden text) */}
        <h1 className="hall-name">
          {/* the mark: S and P on one 7x7 grid, joined by the amber cell (brand/make.py builds every other size) */}
          <svg className="hall-mark" viewBox="0 0 7 7" width="14" height="14" aria-hidden="true" focusable="false"><path fill="currentColor" d="M1 0h3v1h-3zM0 1h1v1h-1zM0 2h3v1h-3zM4 2h3v1h-3zM6 3h1v1h-1zM0 4h3v1h-3zM4 4h2v1h-2zM3 5h1v1h-1zM3 6h1v1h-1z"/><rect fill="var(--amber)" x="3" y="3" width="1" height="1"/></svg>
          Sparsh Prajapati
        </h1>
        {/* who this is, in plain words, before anything else: for people skimming and for search engines */}
        <p className="hall-who">{profile.role} at {profile.employer.name}, {profile.place.city}<span> · B.Tech, Manipal University Jaipur (2024)</span></p>
        </div>
        <nav aria-label="Sections"><a href="#privacysuraksha">Work</a><a href="#path">About</a><a href="/resume.pdf">Resume</a><a href="#contact">Contact</a><SoundToggle /></nav>
      </header>

      {exhibit === 0 ? (
        <div key="rec-0" className={`record swap${failed ? " is-failed" : ""}`}>
          <div className="record-head" ref={head} style={{ width: "fit-content" }}>
            <label htmlFor="record-0" className="record-label">Leaf 0 · consent record</label>
            <button className="chip" onClick={() => area.current?.focus()}>Edit</button>
          </div>
          <textarea id="record-0" ref={area} rows={2} spellCheck={false} value={text} onChange={(e) => { play("type"); setText(e.target.value); }}
            aria-describedby="record-hash record-hint" />
          <p id="record-hash" className="record-hash">sha-256 {live ? short(live.leaves[0]) : "…"}</p>
          {failed && live && signed ? (
            <p className="record-diff" aria-live="polite">
              <span>{diffNote}</span>
              <span>root expected {short(signed.root)} · computed <b>{short(live.root)}</b></span>
            </p>
          ) : <p id="record-hint" className="record-hint">{EXHIBITS[0].hint}</p>}
        </div>
      ) : (
        <div key={`rec-${exhibit}`} className="record swap">
          <p className="record-label">{EXHIBITS[exhibit].name}</p>
          <p className="record-static">{EXHIBITS[exhibit].hint}</p>
        </div>
      )}

      <aside ref={panel} className="panel" aria-label="Exhibit controls">
        <p className="panel-title">Try it · {exhibit + 1} of 3 · {EXHIBITS[exhibit]?.name}</p>
        <p key={`st-${exhibit}`} className="panel-status swap" aria-live="polite">
          <i className={failed && exhibit === 0 ? "dot dot-fail" : "dot"} />
          {exhibit === 0
            ? failed ? <>Verification failed · root mismatch</> : <>Root {signed ? short(signed.root) : "…"} · verified</>
            : exhibit === 1 ? (linked ? <>Resumed from chunk 412 · duplicates 0</> : <>Link cut at chunk 412 · checkpoint kept</>)
            : exports > 0 ? <>Denied · audit row {4811 + exports} · after-hours flag</> : <>Analyst role · export of 5,000 rows at 23:40</>}
        </p>
        {exhibit === 1 && <button className="btn btn-primary" onClick={() => { play(linked ? "cut" : "reconnect"); hall.set({ linked: !linked }); }}>{linked ? "Cut the link" : "Reconnect"}</button>}
        {exhibit === 2 && <button className="btn btn-primary" onClick={() => { play("deny"); hall.set({ exportAt: performance.now(), exports: exports + 1 }); }}>Try the export</button>}
        {exhibit === 0 && failed && <button className="btn btn-primary" onClick={() => setText(RECORDS[0])}>Undo the edit</button>}
        <div className="panel-tabs" role="tablist" aria-label="Exhibits" onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          const n = (exhibit + (e.key === "ArrowRight" ? 1 : 2)) % 3; play("click"); play("whoosh"); hall.set({ exhibit: n });
          (e.currentTarget.children[n] as HTMLElement | undefined)?.focus();
        }}>
          {EXHIBITS.map((e, i) => (
            <button key={e.tab} role="tab" aria-selected={exhibit === i} tabIndex={exhibit === i ? 0 : -1} className={exhibit === i ? "tab is-on" : "tab"} onClick={() => { if (i !== exhibit) { play("click"); play("whoosh"); } hall.set({ exhibit: i }); }}>{e.tab}</button>
          ))}
        </div>
        <p key={`cap-${exhibit}`} className="panel-cap swap">{["The ledger: every consent event, hashed into one signed root.", "The sync: 37M rows moved in chunks that survive a cut.", "The wall: role-based access that says no and writes it down."][exhibit]}</p>
      </aside>

      <a className="scroll-hint" href="#privacysuraksha">Scroll to look underneath <span aria-hidden="true">↓</span></a>
    </div>
  );
}
