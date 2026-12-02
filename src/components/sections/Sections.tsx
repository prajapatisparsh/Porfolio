"use client";
import { useEffect, useRef } from "react";
import { indicFontVars } from "./fonts";
import { PrivacySection } from "./PrivacySection";
import { CrmSection } from "./CrmSection";
import { WorkSection } from "./WorkSection";
import { PathSection } from "./PathSection";
import { StackSection } from "./StackSection";
import { ContactSection } from "./ContactSection";
import { Telemetry } from "./Telemetry";

/**
 * Editorial sections. Everything renders in its final, readable state; motion
 * is layered on after mount and only when the visitor allows motion.
 */
export function Sections() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/SplitText"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      const mm = gsap.matchMedia();
      const splits: SplitText[] = [];

      // each headline split is a small layout job; run them one per idle slice instead of one long task at load
      const idle = (fn: () => void) => { const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }; if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 400 }); else setTimeout(fn, 16); };
      mm.add("(prefers-reduced-motion: no-preference)", (context) => {
        const ease = "expo.out";
        const once = (trigger: Element, start = "top 86%") => ({ trigger, start, once: true });

        // Headlines: line-by-line masks, one per idle slice (added to this matchMedia context so they revert with it)
        const heads = Array.from(el.querySelectorAll<HTMLElement>("[data-split]"));
        const next = () => {
          const h = heads.shift(); if (!h || cancelled) { ScrollTrigger.refresh(); return; }
          context.add(() => {
            const lines = h.querySelectorAll<HTMLElement>(".sx-line");
            const s = SplitText.create(lines.length ? Array.from(lines) : h, { type: "lines", mask: "lines", linesClass: "sx-split-line", aria: "none" });
            splits.push(s);
            gsap.from(s.lines, { yPercent: 105, duration: 1.15, ease, stagger: 0.09, scrollTrigger: once(h, "top 88%") });
          });
          idle(next);
        };
        idle(next);

        // Generic reveals: short rise, staggered within each parent.
        el.querySelectorAll<HTMLElement>("[data-reveal]").forEach((n) => {
          gsap.from(n, { y: 22, autoAlpha: 0, duration: 1, ease, scrollTrigger: once(n) });
        });

        // Stats count up once, only while actually on screen, and finish fast.
        // The server-rendered text is already the final value; it is restored on complete.
        el.querySelectorAll<HTMLElement>("[data-count]").forEach((n) => {
          const to = parseFloat(n.dataset.count || "0");
          const dec = parseInt(n.dataset.decimals || "0", 10);
          const pre = n.dataset.prefix || "";
          const suf = n.dataset.suffix || "";
          const final = n.textContent;
          ScrollTrigger.create({
            trigger: n,
            start: "top 92%",
            once: true,
            onEnter: () => {
              const r = n.getBoundingClientRect();
              if (r.bottom < 0 || r.top > window.innerHeight) return; // jumped past: keep the final value
              const o = { v: 0 };
              gsap.to(o, {
                v: to,
                duration: 0.8,
                ease: "expo.out",
                onUpdate: () => {
                  n.textContent = pre + o.v.toFixed(dec) + suf;
                },
                onComplete: () => {
                  n.textContent = final;
                },
              });
            },
          });
        });

        // Path: the signal line lights up with scroll.
        el.querySelectorAll<HTMLElement>("[data-signal]").forEach((track) => {
          const lit = track.querySelector<HTMLElement>("[data-signal-lit]");
          const nodes = Array.from(track.querySelectorAll<HTMLElement>("[data-node]"));
          if (!lit) return;
          const vertical = () => window.matchMedia("(max-width: 860px)").matches;
          track.dataset.animated = "true";
          const update = (p: number) => {
            lit.style.setProperty("--p", String(p));
            nodes.forEach((n, i) => {
              const at = nodes.length > 1 ? i / (nodes.length - 1) : 0;
              n.dataset.lit = String(p >= at * 0.98);
            });
          };
          update(0);
          ScrollTrigger.create({
            trigger: track,
            start: () => (vertical() ? "top 70%" : "top 75%"),
            end: () => (vertical() ? "bottom 55%" : "bottom 55%"),
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => update(self.progress),
          });
          return () => {
            delete track.dataset.animated;
          };
        });

        // Path: the summary fills in word by word as it passes, the word being read in amber.
        // The text is complete in the HTML; only its colour follows the scroll.
        el.querySelectorAll<HTMLElement>("[data-words]").forEach((p) => {
          const ws = Array.from(p.querySelectorAll<HTMLElement>(".w"));
          let shown = -1;
          const set = (n: number) => {
            if (n === shown) return;
            const lo = Math.max(0, Math.min(n, shown) - 1), hi = Math.min(ws.length, Math.max(n, shown) + 1);
            shown = n;
            for (let i = lo; i < hi; i++) ws[i].dataset.s = i < n ? "on" : i === n ? "hot" : "";
          };
          p.dataset.animated = "true";
          ws.forEach((w) => (w.dataset.s = ""));
          ScrollTrigger.create({ trigger: p, start: "top 84%", end: "bottom 44%", onUpdate: (st) => set(st.progress > 0.995 ? ws.length : Math.floor(st.progress * ws.length)), onRefresh: (st) => set(st.progress > 0.995 ? ws.length : Math.floor(st.progress * ws.length)) });
        });

        // Stack: a request drops from the screen to the data and the response climbs back, driven by the reader's scroll.
        el.querySelectorAll<HTMLElement>("[data-run]").forEach((run) => {
          const pk = run.querySelector<HTMLElement>("[data-run-pk]");
          const at = run.querySelector<HTMLElement>("[data-run-at]");
          const layers = Array.from(run.querySelectorAll<HTMLElement>("[data-run-layer]")).slice(0, 4);
          if (!pk || !at || layers.length < 4) return;
          const names = ["screen", "edge", "services", "data"];
          let cs: number[] = [], hs: number[] = [], lastLit = -2, lastLabel = "", prog = 0;
          const measure = () => { cs = layers.map((l) => l.offsetTop + l.offsetHeight / 2); hs = layers.map((l) => l.offsetHeight); };
          const update = (p: number) => {
            prog = p;
            const down = p < 0.5, k = down ? p / 0.5 : (1 - p) / 0.5;
            const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
            const y = cs[0] + (cs[3] - cs[0]) * e;
            pk.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
            pk.dataset.back = String(!down);
            let lit = -1;
            cs.forEach((c, i) => { if (Math.abs(c - y) < hs[i] * 0.55) lit = i; });
            if (lit !== lastLit) { layers.forEach((l, i) => (l.dataset.on = String(i === lit))); lastLit = lit; }
            const label = p > 0.985 ? "→ 200 OK · hash verified · 84 ms" : down ? `→ ${names[Math.max(0, lit)]}` : `← 200 OK via ${names[lit < 0 ? 3 : lit]}`;
            if (label !== lastLabel) { at.textContent = label; lastLabel = label; }
          };
          run.dataset.animated = "true";
          measure(); update(0);
          ScrollTrigger.create({ trigger: run, start: "top 72%", end: "bottom 38%", onUpdate: (st) => update(st.progress), onRefresh: (st) => { measure(); update(st.progress ?? prog); } });
        });

        return () => {
          splits.forEach((s) => s.revert());
          splits.length = 0;
          el.querySelectorAll<HTMLElement>("[data-signal]").forEach((t) => delete t.dataset.animated);
          el.querySelectorAll<HTMLElement>("[data-words]").forEach((p) => { delete p.dataset.animated; p.querySelectorAll<HTMLElement>(".w").forEach((w) => delete w.dataset.s); });
          el.querySelectorAll<HTMLElement>("[data-run]").forEach((run) => {
            delete run.dataset.animated;
            run.querySelectorAll<HTMLElement>("[data-run-layer]").forEach((l) => delete l.dataset.on);
            const at = run.querySelector<HTMLElement>("[data-run-at]"); if (at) at.textContent = "→ 200 OK · 84 ms";
          });
        };
      });

      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      window.addEventListener("load", refresh);
      cleanup = () => {
        window.removeEventListener("load", refresh);
        mm.revert();
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  // The instruments (dot field, telemetry, lens, previews, floor) load as their own chunk once the page is idle.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let stop = () => {};
    let dead = false;
    const go = () => import("./fx").then((m) => { if (!dead) stop = m.mountFx(el); });
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (h: number) => void };
    const h = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 2000 }) : window.setTimeout(go, 600);
    return () => { dead = true; if (w.cancelIdleCallback) w.cancelIdleCallback(h); else clearTimeout(h); stop(); };
  }, []);

  return (
    <div ref={root} id="sections" className={`sx ${indicFontVars}`}>
      <Telemetry />
      <div className="sx-field" aria-hidden="true"><div className="sx-spot"><i /></div></div>
      <PrivacySection />
      <CrmSection />
      <WorkSection />
      <PathSection />
      <StackSection />
      <ContactSection />
    </div>
  );
}
