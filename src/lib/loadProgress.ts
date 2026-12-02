// The hall reports its loading stages to the loader through window.__ldr (set while the loader is mounted).
// Safe to call before the loader mounts or after it is gone.
declare global { interface Window { __ldr?: (p: number, label: string) => void } }
export function reportLoad(p: number, label: string) { if (typeof window !== "undefined") window.__ldr?.(p, label); }
