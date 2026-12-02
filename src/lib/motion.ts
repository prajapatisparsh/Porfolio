// prefers-reduced-motion, read live (users can toggle it while the page is open).
let mq: MediaQueryList | null = null;
export function reducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  mq ??= window.matchMedia("(prefers-reduced-motion: reduce)");
  return mq.matches;
}
