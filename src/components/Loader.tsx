"use client";
import { useEffect, useState } from "react";

// Loading screen: the 7-block Merkle tree drawn in amber dots, assembling leaves-first while the hall loads.
type Seg = [number, number, number, number];
function treeSegments(): Seg[] {
  const segs: Seg[] = [];
  const box = (cx: number, cy: number, w: number, h: number, d = 0.035) => {
    const x0 = cx - w / 2, y0 = cy - h / 2;
    segs.push([x0, y0, x0 + w, y0], [x0 + w, y0, x0 + w, y0 + h], [x0 + w, y0 + h, x0, y0 + h], [x0, y0 + h, x0, y0]);
    segs.push([x0, y0, x0 + d, y0 - d], [x0 + w, y0, x0 + w + d, y0 - d], [x0 + d, y0 - d, x0 + w + d, y0 - d], [x0 + w, y0 + h, x0 + w + d, y0 + h - d], [x0 + w + d, y0 - d, x0 + w + d, y0 + h - d]);
  };
  const leaves = [-0.33, -0.11, 0.11, 0.33], mids = [-0.22, 0.22];
  const LY = 0.34, MY = 0.12, RY = -0.1, LH = 0.08, MH = 0.07, RH = 0.07;
  leaves.forEach((x) => box(x, LY, 0.15, LH));
  [[-0.33, -0.11, -0.22], [0.11, 0.33, 0.22]].forEach(([a, b, m]) => { const top = LY - LH / 2, bus = (top + MY + MH / 2) / 2; segs.push([a, top, a, bus], [b, top, b, bus], [a, bus, b, bus], [m, bus, m, MY + MH / 2]); });
  mids.forEach((x) => box(x, MY, 0.17, MH));
  { const top = MY - MH / 2, bus = (top + RY + RH / 2) / 2; segs.push([-0.22, top, -0.22, bus], [0.22, top, 0.22, bus], [-0.22, bus, 0.22, bus], [0, bus, 0, RY + RH / 2]); }
  box(0, RY, 0.17, RH);
  return segs;
}

// Each level is its own layer so the build-up runs on the compositor (CSS opacity/transform only):
// it stays smooth even while the main thread is busy decoding textures and compiling shaders.
const LEVELS: [number, number][] = [[0, 36], [36, 44], [44, 62], [62, 66], [66, 75]];
function pathFor(segs: Seg[]) { return segs.map(([x0, y0, x1, y1]) => `M${x0.toFixed(4)} ${y0.toFixed(4)}L${x1.toFixed(4)} ${y1.toFixed(4)}`).join(""); }
const SEGS = treeSegments();
const PATHS = LEVELS.map(([a, b]) => pathFor(SEGS.slice(a, b)));
const FLOOR = Array.from({ length: 9 }, (_, r) => { const z = 1 + r * 0.3, y = 0.5 + r * r * 0.004 + r * 0.02;
  return Array.from({ length: 41 }, (_, k) => `M${(((k - 20) * 0.03) / z).toFixed(4)} ${y.toFixed(4)}h0.0001`).join(""); });

export function Loader({ ready }: { ready: boolean }) {
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const t0 = performance.now();
    const tick = setInterval(() => { const el = (performance.now() - t0) / 1000; setPct((p) => Math.max(p, Math.round(Math.min(0.92, 1 - Math.exp(-el / 2.2)) * 100))); }, 250);
    return () => clearInterval(tick);
  }, []);
  useEffect(() => { if (!ready) return; setPct(100); const t = setTimeout(() => setGone(true), 900); return () => clearTimeout(t); }, [ready]);
  if (gone) return null;
  return (
    <div className="ldr" role="status" aria-live="polite" aria-label={`Loading the hall, ${pct} percent`} data-done={ready ? "1" : "0"}>
      <svg className="ldr-svg" viewBox="-0.52 -0.2 1.04 0.86" aria-hidden="true">
        <g className="ldr-floor">{FLOOR.map((d, r) => <path key={r} d={d} style={{ opacity: 0.5 * (1 - r / 9) }} />)}</g>
        {PATHS.map((d, i) => <path key={i} d={d} className="ldr-lvl" style={{ animationDelay: `${0.15 + i * 0.32}s` }} />)}
      </svg>
      <p className="ldr-txt">Loading the ledger · {pct}%</p>
    </div>
  );
}
