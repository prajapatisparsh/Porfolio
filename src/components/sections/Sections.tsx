"use client";
import { useEffect, useRef } from "react";
import { indicFontVars } from "./fonts";
import { PrivacySection } from "./PrivacySection";
import { CrmSection } from "./CrmSection";
import { WorkSection } from "./WorkSection";
import { PathSection } from "./PathSection";
import { StackSection } from "./StackSection";
import { ContactSection } from "./ContactSection";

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

        return () => {
          splits.forEach((s) => s.revert());
          splits.length = 0;
          el.querySelectorAll<HTMLElement>("[data-signal]").forEach((t) => delete t.dataset.animated);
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

  return (
    <div ref={root} id="sections" className={`sx ${indicFontVars}`}>
      <PrivacySection />
      <CrmSection />
      <WorkSection />
      <PathSection />
      <StackSection />
      <ContactSection />
    </div>
  );
}
