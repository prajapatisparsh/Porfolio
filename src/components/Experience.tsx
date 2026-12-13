"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Sections } from "@/components/sections/Sections";
import { HallOverlay } from "@/components/HallOverlay";
import { Component, type ReactNode } from "react";
import { canWebGL2 } from "@/lib/webgl";
import { DiveLabels } from "@/components/DiveLabels";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Loader } from "@/components/Loader";
import { reportLoad } from "@/lib/loadProgress";
import { hall, useHall } from "@/lib/store";
import { play } from "@/lib/sound";
// the 3D layers load on demand so the page, text and loader hydrate before three.js arrives
const VignetteLayer = dynamic(() => import("@/vignettes/VignetteLayer").then((m) => m.VignetteLayer), { ssr: false });
const VignettePreview = dynamic(() => import("@/vignettes/Preview").then((m) => m.VignettePreview), { ssr: false });

const loadStage = () => import("@/scene/Stage");
const Stage = dynamic(() => loadStage().then((m) => m.Stage), { ssr: false });
// Fetch the 3D code as soon as this module runs (before hydration), not after the first render and effects: it is the
// largest download on the hall's critical path. Only where the hall will run (the boot script's WebGL check).
// The hall's textures and font start at the same moment (window.__hallFetch, from the boot script in src/lib/boot.ts).
declare global { interface Window { __hallFetch?: () => void } }
if (typeof window !== "undefined" && window.__gl2 && !/[?&](sections|vignettes)=1/.test(window.location.search)) { loadStage().catch(() => {}); window.__hallFetch?.(); }

// If the 3D hall can't run (no WebGL2, a crash, or a lost GPU context) the hero shows a still of it instead of a black screen.
class HallBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}
function HallPoster() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    // shown only when the live hall cannot run, so it stands in for the hero and is described
    <img src="/hero-poster.webp" alt="A dark vaulted test hall at night: a Merkle tree of dark metal blocks with amber edges stands under a cold beam of light, reflected in a wet steel floor." className="hall-poster" width={1600} height={900} fetchPriority="high" />
  );
}

// Only this wrapper follows the dive: subscribing in Experience re-rendered the whole page, and the whole 3D scene,
// on every scroll event through the hero.
const overlay = <HallOverlay />;
function OverlayFade() {
  const dive = useHall((s) => s.dive);
  return <div style={{ opacity: Math.max(0, 1 - dive * 12), visibility: dive > 0.12 ? "hidden" : "visible" }}>{overlay}</div>;
}

type Mode = { kind: "still"; shot: string } | { kind: "sections" } | { kind: "vignettes" } | { kind: "site" };

export function Experience() {
  const [mode, setMode] = useState<Mode>({ kind: "site" });
  const [hero, setHero] = useState<HTMLElement | null>(null);
  const [active, setActive] = useState(true);
  const [wrap, setWrap] = useState<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  // the vignette canvas mounts once the loader has faded and the main thread is idle, so its 8 scenes, textures and
  // shader compiles don't land on the loader's fade or the hall's first frames
  const [vig, setVig] = useState(false);
  useEffect(() => {
    if (!ready) return;
    let idle = 0, late = 0;
    const show = () => setVig(true);
    const t = window.setTimeout(() => {
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(show, { timeout: 1500 });
      else late = setTimeout(show, 1) as unknown as number;
    }, 1000);
    return () => { clearTimeout(t); clearTimeout(late); if (idle) window.cancelIdleCallback(idle); };
  }, [ready]);
  // the live hall has drawn its first frames (ready can also come from the 20 s cap, before the hall is up)
  const [hallUp, setHallUp] = useState(false);
  const [gl, setGl] = useState<"unknown" | "ok" | "none">("unknown");
  useEffect(() => { setGl(canWebGL2() ? "ok" : "none"); }, []);
  useEffect(() => { if (gl === "none") setReady(true); if (gl === "ok") reportLoad(0.1, "3d engine"); }, [gl]);
  useEffect(() => {
    if (mode.kind !== "site") return;
    const go = () => setReady(true);
    const up = () => { setHallUp(true); go(); };
    if (window.__ready) up();
    window.addEventListener("hall:ready", up);
    const cap = setTimeout(go, 20000);
    return () => { window.removeEventListener("hall:ready", up); clearTimeout(cap); };
  }, [mode]);
  useEffect(() => {
    if (!wrap) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 });
    io.observe(wrap);
    const vv = window.visualViewport;
    const onScroll = () => {
      // Pinch-zoom on phones shrinks innerHeight and pans the page, which used to read as a scroll and sink the exhibit.
      // While zoomed, hold the dive where it is; measure against the layout viewport, not the zoomed one.
      if (vv && vv.scale > 1.01) return;
      const vh = document.documentElement.clientHeight || window.innerHeight;
      const r = wrap.getBoundingClientRect(), total = r.height - vh;
      const d = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      const prev = hall.get().dive; if (d > 0.04 && d < 1 && Math.abs(d - prev) > 0.004) play("whoosh", { intensity: Math.min(1, Math.abs(d - prev) * 25) });
      if (d !== prev) hall.set({ dive: d }); // past the hero the dive stays at 1: no need to wake every subscriber per scroll event
    };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
    vv?.addEventListener("resize", onScroll);
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); vv?.removeEventListener("resize", onScroll); };
  }, [wrap]);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("shot")) setMode({ kind: "still", shot: q.get("shot")! });
    else if (q.get("sections") === "1") setMode({ kind: "sections" });
    else if (q.get("vignettes") === "1") setMode({ kind: "vignettes" });
  }, []);
  if (mode.kind === "still") return <main style={{ position: "fixed", inset: 0 }}><Stage shotId={mode.shot} still /></main>;
  if (mode.kind === "sections") return <><Sections /><VignetteLayer /></>;
  if (mode.kind === "vignettes") return <VignettePreview />;
  return (
    <main>
      <a className="skip-link" href="#privacysuraksha">Skip to the work</a>
      <span id="top" />
      <div ref={setWrap} style={{ position: "relative", height: gl === "none" ? "100svh" : "420svh" }}>
        <section ref={setHero} aria-label="The hall" style={{ position: "sticky", top: 0, height: "100svh", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0 }}>
            {/* the poster is in the static HTML (fetched at once, the first big paint); the live hall draws over it and replaces it once ready */}
            {(gl !== "ok" || !hallUp) && <HallPoster />}
            {gl === "ok" && <HallBoundary onFail={() => setGl("none")}><Stage shotId="S01" active={active} dragEl={hero} onFail={() => setGl("none")} /></HallBoundary>}
          </div>
          <OverlayFade />
          {gl !== "none" && <DiveLabels />}
        </section>
      </div>
      <Sections />
      {/* the vignette canvas (8 small scenes) starts only after the hall is up, so first load compiles one scene at a time */}
      {vig && gl === "ok" && <VignetteLayer />}
      <SmoothScroll />
      <Loader ready={ready} />
    </main>
  );
}
