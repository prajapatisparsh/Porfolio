// The hall reports its loading stages to the loader through window.__ldr (set while the loader is mounted).
// Safe to call before the loader mounts or after it is gone. Each stage also leaves a performance mark
// ("hall:textures", "hall:compiling", ...), visible in DevTools' Performance panel and read by chaos/probe.mjs.
declare global { interface Window { __ldr?: (p: number, label: string) => void } }
const marked = new Set<string>();
export function reportLoad(p: number, label: string) {
  if (typeof window === "undefined") return;
  if (!marked.has(label)) { marked.add(label); performance.mark?.(`hall:${label}`); }
  window.__ldr?.(p, label);
}
