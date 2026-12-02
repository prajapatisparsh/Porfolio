// Can this device run the hall? WebGL2 with a real context (some phones and locked-down browsers can't).
let cached: boolean | null = null;
export function canWebGL2(): boolean {
  if (cached !== null) return cached;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) as WebGL2RenderingContext | null;
    cached = !!gl && !gl.isContextLost();
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch { cached = false; }
  return cached;
}
