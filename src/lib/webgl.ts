// Can this device run the hall? WebGL2 with a real context AND a real GPU.
// Without a GPU, Chrome falls back to software WebGL (SwiftShader / llvmpipe). The hall then renders on the CPU at a
// frame every few seconds and pins the main thread: the page feels frozen, and PageSpeed / Lighthouse (whose machines
// have no GPU) time out. Those devices get the still poster of the hall instead, like devices without WebGL.
// ?gl=force skips the GPU check (for testing in headless browsers).
//
// The check runs once, in the boot script in the static HTML (src/lib/boot.ts), which leaves the answer in
// window.__gl2; canWebGL2() reuses it, so the page creates one test context, not two.
declare global { interface Window { __gl2?: boolean } }

// self-contained (no imports, no module scope): the boot script inlines it with detectWebGL2.toString()
export function detectWebGL2(force: boolean): boolean {
  try {
    const c = document.createElement("canvas");
    // failIfMajorPerformanceCaveat: the browser refuses the context when it would only be software-rendered
    const gl = c.getContext("webgl2", { failIfMajorPerformanceCaveat: !force }) as WebGL2RenderingContext | null;
    let ok = !!gl && !gl.isContextLost();
    if (ok && gl && !force) {
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
      if (/swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen/i.test(renderer)) ok = false;
    }
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch { return false; }
}

let cached: boolean | null = null;
export function canWebGL2(): boolean {
  if (cached !== null) return cached;
  if (typeof window.__gl2 === "boolean") return (cached = window.__gl2);
  return (cached = detectWebGL2(new URLSearchParams(window.location.search).get("gl") === "force"));
}
