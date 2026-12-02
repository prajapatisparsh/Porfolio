import { hall } from "@/lib/store";
import { FLOOR, floorAlpha } from "./floorGrid";

/**
 * Instruments below the hall, loaded as a separate chunk once the page is idle.
 *
 * Speed rules every piece here follows:
 *  - one shared requestAnimationFrame loop; a piece is on it only while its element is on screen
 *  - nothing re-renders React per frame; pieces write a transform, a CSS variable or a canvas
 *  - canvases redraw only when something changed (pointer moved, ripple still settling)
 *  - layout is read before anything is written in a frame, and cached where it can be
 *  - reduced motion: every piece draws once, in its final state, and stops
 *  - touch screens get scroll- or touch-driven versions of the pointer pieces
 */

type Tick = (t: number, dt: number) => void;
const subs = new Set<Tick>();
let raf = 0, last = 0;
function frame(t: number) {
  raf = 0;
  const dt = last ? Math.min(64, t - last) : 16;
  last = t;
  subs.forEach((f) => f(t, dt));
  if (subs.size) raf = requestAnimationFrame(frame);
  else last = 0;
}
function onFrame(f: Tick) {
  subs.add(f);
  if (!raf) raf = requestAnimationFrame(frame);
  return () => void subs.delete(f);
}
/** Run `f` every frame while `el` is on screen (within `margin`). */
function whileVisible(el: Element, f: Tick, margin = "80px", onChange?: (on: boolean) => void) {
  let off: (() => void) | null = null;
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !off) off = onFrame(f);
    else if (!e.isIntersecting && off) { off(); off = null; }
    onChange?.(e.isIntersecting);
  }, { rootMargin: margin });
  io.observe(el);
  return () => { io.disconnect(); off?.(); };
}

const mq = (q: string) => window.matchMedia(q).matches;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Canvas sized to its box at a capped pixel ratio. */
function fitCanvas(cv: HTMLCanvasElement, maxDpr: number) {
  const r = cv.getBoundingClientRect();
  const d = Math.min(maxDpr, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  const g = cv.getContext("2d", { alpha: true })!;
  g.setTransform(d, 0, 0, d, 0, 0);
  return { g, w, h };
}

// Shared pointer, in viewport coordinates. Touch moves count too, so phones get the same pieces under the finger.
const ptr = { x: -1e4, y: -1e4, at: 0, touch: false };

export function mountFx(root: HTMLElement) {
  const reduced = mq("(prefers-reduced-motion: reduce)");
  const fine = mq("(hover: hover) and (pointer: fine)");
  const stops: (() => void)[] = [];
  const on = <K extends keyof WindowEventMap>(t: EventTarget, type: K | string, fn: (e: never) => void, opts: AddEventListenerOptions = { passive: true }) => {
    t.addEventListener(type, fn as EventListener, opts);
    stops.push(() => t.removeEventListener(type, fn as EventListener, opts));
  };

  on(window, "pointermove", (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.at = performance.now(); ptr.touch = e.pointerType === "touch"; });
  on(window, "touchmove", (e: TouchEvent) => { const t = e.touches[0]; if (t) { ptr.x = t.clientX; ptr.y = t.clientY; ptr.at = performance.now(); ptr.touch = true; } });
  on(window, "touchstart", (e: TouchEvent) => { const t = e.touches[0]; if (t) { ptr.x = t.clientX; ptr.y = t.clientY; ptr.at = performance.now(); ptr.touch = true; } });
  on(window, "mouseout", (e: MouseEvent) => { if (!e.relatedTarget) ptr.at = 0; });

  stops.push(field(root, reduced, fine));
  stops.push(telemetry(root, reduced));
  root.querySelectorAll<HTMLElement>("[data-lens]").forEach((el) => stops.push(lens(el, reduced, fine)));
  if (fine && !reduced) root.querySelectorAll<HTMLElement>("[data-float]").forEach((el) => stops.push(float(el)));
  root.querySelectorAll<HTMLElement>("[data-floor]").forEach((el) => stops.push(floor(el, reduced, fine)));
  return () => stops.forEach((s) => s());
}

/* ------------------------------------------------------------------ dot field + glowing panels */

function field(root: HTMLElement, reduced: boolean, fine: boolean) {
  const host = root.querySelector<HTMLElement>(".sx-field");
  const spot = host?.querySelector<HTMLElement>(".sx-spot");
  const inner = spot?.querySelector<HTMLElement>("i");
  if (!host || !spot || !inner) return () => {};
  // The dots are a CSS pattern on the field. Near the pointer, a pre-painted patch of larger amber dots
  // slides under a fixed soft mask, kept aligned to the grid. Moving it is two transforms: no repaint, no canvas.
  const G = fine ? 24 : 22;
  const HALF = spot.offsetWidth / 2;
  const m = { x: -1e4, y: -1e4, amp: 0 };
  let lastKey = "";

  // Panels: a thin ring (static mask) with a light inside it that slides toward the pointer.
  const panels = fine ? Array.from(root.querySelectorAll<HTMLElement>(".sx-window, .cs-browser, .pii, .lg, .diff, .ladder-panel, .pl, .ct-term")) : [];
  const visible = new Set<HTMLElement>();
  const lights = new Map<HTMLElement, { el: HTMLElement; key: string }>();
  const pio = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(e.target as HTMLElement) : visible.delete(e.target as HTMLElement))));
  panels.forEach((p) => {
    if (getComputedStyle(p).position === "static") p.style.position = "relative";
    const ring = document.createElement("span");
    ring.className = "fx-ring";
    ring.setAttribute("aria-hidden", "true");
    const light = document.createElement("i");
    ring.appendChild(light);
    p.appendChild(ring);
    lights.set(p, { el: light, key: "" });
    pio.observe(p);
  });

  let seenAt = -1, seenY = -1, still = true;
  const tick: Tick = (t) => {
    const y = window.scrollY;
    const live = ptr.at > 0 && t - ptr.at < (ptr.touch ? 900 : 4000);
    if (!live && still && ptr.at === seenAt && y === seenY) return; // nothing moved
    seenAt = ptr.at; seenY = y;
    const target = live ? 1 : 0;
    m.amp += (target - m.amp) * (target ? 0.14 : 0.07);
    if (Math.abs(target - m.amp) < 0.01) m.amp = target;
    if (live) {
      m.x = m.x < -1e3 ? ptr.x : m.x + (ptr.x - m.x) * 0.25;
      m.y = m.y < -1e3 ? ptr.y : m.y + (ptr.y - m.y) * 0.25;
    }
    still = !live && m.amp === 0;
    const sx = Math.round(m.x), sy = Math.round(m.y);
    const key = `${sx},${sy},${m.amp.toFixed(2)}`;
    if (key !== lastKey) {
      lastKey = key;
      const mod = (v: number) => ((v % G) + G) % G;
      spot.style.transform = `translate3d(${sx - HALF}px, ${sy - HALF}px, 0)`;
      inner.style.transform = `translate3d(${-mod(sx - HALF - G)}px, ${-mod(sy - HALF - G)}px, 0)`;
      spot.style.opacity = m.amp.toFixed(2);
    }

    // panel lights: read every visible panel's box first, then write
    if (!visible.size) return;
    const reads: [HTMLElement, number, number, number][] = [];
    visible.forEach((p) => {
      const r = p.getBoundingClientRect();
      const ddx = Math.max(r.left - ptr.x, 0, ptr.x - r.right), ddy = Math.max(r.top - ptr.y, 0, ptr.y - r.bottom);
      const gl = live ? Math.round(clamp(1 - Math.hypot(ddx, ddy) / 240, 0, 1) * 20) / 20 : 0;
      reads.push([p, gl, Math.round(ptr.x - r.left), Math.round(ptr.y - r.top)]);
    });
    for (const [p, gl, lx, ly] of reads) {
      const L = lights.get(p)!;
      const k = gl === 0 ? "0" : `${gl},${lx},${ly}`;
      if (L.key === k) continue;
      L.key = k;
      L.el.style.opacity = String(gl);
      if (gl > 0) L.el.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
    }
  };

  const clean = () => { pio.disconnect(); lights.forEach((_, p) => p.querySelector(":scope > .fx-ring")?.remove()); };
  if (reduced) return clean;
  const stop = whileVisible(root, tick, "0px");
  return () => { stop(); clean(); };
}

/* ------------------------------------------------------------------ telemetry strip + file tabs */

function telemetry(root: HTMLElement, reduced: boolean) {
  const tm = root.querySelector<HTMLElement>("[data-tm]");
  if (!tm) return () => {};
  const $ = (k: string) => tm.querySelector<HTMLElement>(`[data-tm-${k}]`)!;
  const clock = $("clock"), fps = $("fps"), lcp = $("lcp"), rootEl = $("root"), read = $("read");
  const tabsNav = tm.querySelector<HTMLElement>(".tm-tabs")!;
  const tabs = Array.from(tm.querySelectorAll<HTMLAnchorElement>("[data-tab]"));
  const secs = tabs.map((a) => document.getElementById(a.dataset.tab!)).filter(Boolean) as HTMLElement[];
  const stops: (() => void)[] = [];

  // section offsets are cached and re-measured only when the layout changes size
  let top0 = 0, height = 1, tops: number[] = [];
  const measure = () => {
    const y = window.scrollY;
    top0 = root.getBoundingClientRect().top + y;
    height = root.offsetHeight;
    tops = secs.map((s) => s.getBoundingClientRect().top + y);
  };
  const ro = new ResizeObserver(() => { measure(); onScroll(); });
  ro.observe(root);
  stops.push(() => ro.disconnect());

  let shown = false, cur = -1, pct = -1, pending = 0;
  const onScroll = () => {
    pending = 0;
    const y = window.scrollY, vh = window.innerHeight;
    const show = y >= top0 - 2;
    if (show !== shown) { shown = show; tm.dataset.on = String(show); show ? start() : halt(); }
    if (!show) return;
    let c = 0;
    tops.forEach((t, i) => { if (y + vh * 0.35 >= t) c = i; });
    if (c !== cur) {
      cur = c;
      tabs.forEach((a, i) => (i === c ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")));
      const a = tabs[c];
      if (tabsNav.scrollWidth > tabsNav.clientWidth) tabsNav.scrollTo({ left: a.offsetLeft - 12, behavior: reduced ? "auto" : "smooth" });
    }
    const p = Math.round(clamp((y - top0) / Math.max(1, height - vh), 0, 1) * 100);
    if (p !== pct) { pct = p; read.textContent = `${p}%`; }
  };
  const sched = () => { if (!pending) pending = requestAnimationFrame(onScroll); };
  window.addEventListener("scroll", sched, { passive: true });
  stops.push(() => { window.removeEventListener("scroll", sched); cancelAnimationFrame(pending); });

  // clock (Gurugram time) and frame rate run only while the strip is showing
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  let iv = 0, offFps: (() => void) | null = null, frames = 0, since = 0;
  const tickClock = () => { clock.textContent = fmt.format(new Date()); };
  const start = () => {
    tickClock(); iv = window.setInterval(tickClock, 1000);
    frames = 0; since = performance.now();
    offFps = onFrame((t) => { frames++; if (t - since >= 1000) { fps.textContent = String(Math.min(240, Math.round((frames * 1000) / (t - since)))); frames = 0; since = t; } });
  };
  const halt = () => { clearInterval(iv); offFps?.(); offFps = null; };
  stops.push(halt);
  const onVis = () => { if (document.hidden) halt(); else if (shown) { halt(); start(); } };
  document.addEventListener("visibilitychange", onVis);
  stops.push(() => document.removeEventListener("visibilitychange", onVis));

  // how fast this page painted its largest element
  try {
    const po = new PerformanceObserver((l) => { const e = l.getEntries().pop(); if (e) lcp.textContent = `${(e.startTime / 1000).toFixed(1)}s`; });
    po.observe({ type: "largest-contentful-paint", buffered: true });
    stops.push(() => po.disconnect());
  } catch { lcp.textContent = "n/a"; }

  // the ledger root the visitor verified in the hall; marked when they've edited a record
  const paintRoot = () => {
    const st = hall.get();
    const h = st.hashes;
    if (!h) { rootEl.textContent = "--------"; rootEl.dataset.state = ""; return; }
    rootEl.textContent = st.tampered ? `${h.root.slice(0, 8)} ✗` : `${h.signed.slice(0, 8)} ✓`;
    rootEl.dataset.state = st.tampered ? "bad" : "ok";
  };
  paintRoot();
  stops.push(hall.subscribe(paintRoot) as () => void);

  measure(); onScroll();
  return () => stops.forEach((s) => s());
}

/* ------------------------------------------------------------------ PII lens */

function lens(el: HTMLElement, reduced: boolean, fine: boolean) {
  const body = el.querySelector<HTMLElement>("[data-lens-body]")!;
  const win = el.querySelector<HTMLElement>("[data-lens-win]")!;
  const text = el.querySelector<HTMLElement>("[data-lens-text]")!;
  const plain = el.querySelector<HTMLElement>(".pl-plain")!;
  const m = { x: 0, y: 0, tx: 0, ty: 0, inside: false, w: 0, h: 0, r: 0, ox: 0, oy: 0 };
  let px = -1, py = -1;
  const place = () => {
    const x = Math.round(m.x), y = Math.round(m.y);
    if (x === px && y === py) return;
    px = x; py = y;
    // window centred on (x, y); the text inside sits where the plain table sits
    win.style.transform = `translate3d(${x - m.r}px, ${y - m.r}px, 0)`;
    text.style.transform = `translate3d(${m.ox - (x - m.r) - 1}px, ${m.oy - (y - m.r) - 1}px, 0)`;
  };
  const size = () => { m.w = body.clientWidth; m.h = body.clientHeight; m.r = win.offsetWidth / 2; m.ox = plain.offsetLeft; m.oy = plain.offsetTop; px = -1; };
  size();
  if (reduced) { m.x = m.w * 0.42; m.y = m.h * 0.5; place(); return () => {}; }
  m.x = m.tx = m.w * 0.4; m.y = m.ty = m.h * 0.5;
  place();
  let since = 0;
  const enter = () => { m.inside = true; }, leave = () => { m.inside = false; };
  body.addEventListener("pointerenter", enter); body.addEventListener("pointerleave", leave);
  const ro = new ResizeObserver(size); ro.observe(body);
  const stop = whileVisible(el, (t) => {
    if (fine && m.inside) {
      const r = body.getBoundingClientRect();
      m.tx = ptr.x - r.left; m.ty = ptr.y - r.top;
    } else if (fine) {
      // a short drift when it comes on screen shows what it does, then it parks until the pointer arrives
      if (!since) since = t;
      if (t - since < 6000) { m.tx = m.w * (0.45 + 0.3 * Math.sin((t - since) / 2100 + 1.2)); m.ty = m.h * (0.5 + 0.3 * Math.sin((t - since) / 1500)); }
    } else {
      // phones: the lens sweeps across and down the table as the page scrolls; still when the page is still
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const p = clamp((vh * 0.85 - r.top) / (vh * 0.7), 0, 1);
      m.ty = m.h * (0.14 + 0.76 * p); m.tx = m.w * (0.2 + 0.6 * (0.5 - 0.5 * Math.cos(p * Math.PI * 2)));
    }
    m.x += (m.tx - m.x) * 0.16; m.y += (m.ty - m.y) * 0.16;
    place();
  }, "80px", (v) => { if (v) since = 0; });
  return () => { stop(); ro.disconnect(); body.removeEventListener("pointerenter", enter); body.removeEventListener("pointerleave", leave); };
}

/* ------------------------------------------------------------------ work: the preview follows the cursor */

function float(list: HTMLElement) {
  const desk = () => window.matchMedia("(min-width: 861px)").matches;
  let row: HTMLElement | null = null, media: HTMLElement | null = null;
  let base = { cx: 0, cy: 0, w: 0, h: 0 };
  const f = { x: 0, y: 0, tx: 0, ty: 0 };
  let off: (() => void) | null = null;
  const lr = { left: 0, right: 0 };

  const tick: Tick = () => {
    if (!media) return;
    if (row) {
      // preview sits just right of the cursor, flipping to the left near the edge of the list
      let left = ptr.x + 36;
      if (left + base.w > lr.right) left = ptr.x - 36 - base.w;
      left = clamp(left, lr.left, lr.right - base.w);
      f.tx = left + base.w / 2 - base.cx;
      f.ty = ptr.y - base.cy;
    } else { f.tx = 0; f.ty = 0; }
    f.x += (f.tx - f.x) * 0.14; f.y += (f.ty - f.y) * 0.14;
    const rot = clamp((f.tx - f.x) * 0.02, -6, 6);
    media.style.transform = `translate3d(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    if (!row && Math.abs(f.x) < 0.5 && Math.abs(f.y) < 0.5) { media.style.transform = ""; media = null; off?.(); off = null; }
  };

  const enter = (e: Event) => {
    if (!desk()) return;
    const r = e.currentTarget as HTMLElement;
    if (r.dataset.open === "true") return;
    const md = r.querySelector<HTMLElement>(".wk-media");
    if (!md) return;
    if (media && media !== md) { media.style.transform = ""; }
    if (media !== md) { f.x = f.y = 0; }
    row = r; media = md;
    // resting box (without our transform) and the list's horizontal bounds, read once per row
    const prev = md.style.transform; md.style.transform = "";
    const b = (md.querySelector(".wk-preview") as HTMLElement | null)?.getBoundingClientRect() ?? md.getBoundingClientRect();
    const m = md.getBoundingClientRect();
    md.style.transform = prev;
    const l = list.getBoundingClientRect();
    base = { cx: m.left + m.width / 2, cy: m.top + m.height / 2, w: b.width, h: b.height };
    lr.left = l.left; lr.right = l.right;
    sy = window.scrollY;
    if (!off) off = onFrame(tick);
  };
  const leave = (e: Event) => { if (row === e.currentTarget) row = null; };
  // scrolling while hovering moves the resting box by the scroll distance; no layout read needed
  let sy = window.scrollY;
  const onScroll = () => { const y = window.scrollY; base.cy -= y - sy; sy = y; };
  const rows = Array.from(list.querySelectorAll<HTMLElement>(".wk-row"));
  rows.forEach((r) => { r.addEventListener("pointerenter", enter); r.addEventListener("pointerleave", leave); });
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    rows.forEach((r) => { r.removeEventListener("pointerenter", enter); r.removeEventListener("pointerleave", leave); });
    window.removeEventListener("scroll", onScroll);
    off?.(); if (media) media.style.transform = "";
  };
}

/* ------------------------------------------------------------------ contact: the hall floor, rippling */

function floor(host: HTMLElement, reduced: boolean, fine: boolean) {
  const cv = host.querySelector("canvas");
  const sec = host.closest("section") ?? host;
  // the prompt's cursor blinks on a slow timer, and only while the section is on screen
  const caret = sec.querySelector<HTMLElement>(".ct-caret");
  let blink = 0;
  const cio = new IntersectionObserver(([e]) => {
    clearInterval(blink);
    caret?.removeAttribute("data-off");
    if (e.isIntersecting && caret && !reduced) blink = window.setInterval(() => caret.toggleAttribute("data-off"), 560);
  });
  cio.observe(sec);
  if (!cv || reduced) return () => { cio.disconnect(); clearInterval(blink); };

  // At rest the floor is the static SVG. While a pointer or finger is on it, this canvas draws the same
  // grid with a ripple, then hides again once the ripple has settled.
  let s = { g: cv.getContext("2d")!, w: 0, h: 0 };
  const m = { x: 0, z: 3, amp: 0 };
  const XS = fine ? 0.25 : 0.5;
  let shown = false, sized = false;

  const draw = (t: number) => {
    const { g, w, h } = s;
    g.clearRect(0, 0, w, h);
    const hz = h * FLOOR.hz, amp = m.amp;
    const proj = (x: number, z: number): [number, number] => {
      const zz = Math.max(0.6, z);
      const d = Math.hypot(x - m.x, (z - m.z) * 0.8);
      const hgt = amp * 15 * Math.sin(d * 4 - t / 180) * Math.exp(-d * 0.8);
      return [w / 2 + (x / zz) * w * 0.5, hz + (h - hz) / zz - (hgt / zz) * 2];
    };
    g.lineWidth = 1;
    for (let z = FLOOR.zMin; z < FLOOR.zMax; z += FLOOR.zStep) {
      g.strokeStyle = `rgba(231,235,240,${floorAlpha(z).toFixed(3)})`;
      g.beginPath();
      for (let x = -FLOOR.xMax; x <= FLOOR.xMax; x += XS) { const [px, py] = proj(x, z); if (x === -FLOOR.xMax) g.moveTo(px, py); else g.lineTo(px, py); }
      g.stroke();
    }
    g.strokeStyle = "rgba(231,235,240,0.08)";
    g.beginPath();
    for (let x = -FLOOR.xMax; x <= FLOOR.xMax; x += FLOOR.xStep) {
      for (let z = FLOOR.zNear; z < FLOOR.zMax; z += XS) { const [px, py] = proj(x, z); if (z === FLOOR.zNear) g.moveTo(px, py); else g.lineTo(px, py); }
    }
    g.stroke();
  };

  const stop = whileVisible(sec, (t) => {
    const live = ptr.at > 0 && t - ptr.at < (ptr.touch ? 1200 : 2500);
    if (!live && !shown) return; // resting: nothing to do
    const r = cv.getBoundingClientRect();
    const hz = r.top + r.height * FLOOR.hz;
    const inside = live && ptr.x >= r.left && ptr.x <= r.right && ptr.y > hz + 4 && ptr.y <= r.bottom;
    if (inside) {
      const zz = (r.bottom - hz) / (ptr.y - hz);
      m.z = zz; m.x = ((ptr.x - r.left - r.width / 2) / (r.width * 0.5)) * zz;
    }
    m.amp += ((inside ? 1 : 0) - m.amp) * (inside ? 0.08 : 0.05);
    if (!inside && m.amp < 0.01) {
      if (shown) { m.amp = 0; host.removeAttribute("data-live"); shown = false; }
      return;
    }
    if (!sized) { s = fitCanvas(cv, fine ? 2 : 1.5); sized = true; }
    if (!shown) { host.setAttribute("data-live", ""); shown = true; }
    draw(t);
  });
  const resize = () => { sized = false; };
  window.addEventListener("resize", resize);
  return () => { stop(); cio.disconnect(); clearInterval(blink); window.removeEventListener("resize", resize); };
}
