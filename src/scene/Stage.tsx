"use client";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise, SMAA, BrightnessContrast, HueSaturation } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { HallShell } from "./HallShell";
import { Floor, type FloorHot } from "./Floor";
import { Beam } from "./Beam";
import { Exhibits } from "./Exhibits";
import { Shaft, SHAFT } from "./Shaft";
import { hall, useHall } from "@/lib/store";
import { reportLoad } from "@/lib/loadProgress";
import { Haze } from "./Haze";
import { SHOTS, VAULT, type Shot } from "./shots";
import { hallEnv } from "./hallEnv";
import { reducedMotion } from "@/lib/motion";

declare global { interface Window { __frames?: number; __ready?: boolean; __still?: boolean; __leaf0?: { x: number; y: number; on: boolean } } }

const leafWorld = new THREE.Vector3(-3.42 * 0.87, (0.62 - 0.06 / 0.87) * 0.87 + 0.0, 1.0 + 0.55 * 0.87 / 2);
function ShotCamera({ shot }: { shot: Shot }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...shot.pos); c.fov = shot.fov; c.near = 0.05; c.far = 80; c.updateProjectionMatrix();
    c.lookAt(...shot.target);
  }, [camera, shot]);
  // vertical lens shift (architectural camera): keeps verticals straight while framing higher
  useFrame(() => {
    const c = camera as THREE.PerspectiveCamera; c.updateProjectionMatrix();
    const portrait = !shot.id.startsWith("S") || c.aspect < 0.8;
    // portrait: lift the subject clear of the record text and the panel in the lower half of the screen
    const base = window.__still ? (shot.shift ?? 0) : portrait ? -0.42 : -0.02;
    const fade = 1 - Math.min(1, hall.get().dive * 3);
    c.projectionMatrix.elements[9] = base * fade;
    c.projectionMatrix.elements[8] = 0; // subject centred (user request); no sideways lens shift
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    if (!window.__still) {
      const v = leafWorld.clone().project(c);
      window.__leaf0 = { x: (v.x * 0.5 + 0.5) * size.width, y: (-v.y * 0.5 + 0.5) * size.height, on: hall.get().exhibit === 0 && hall.get().dive < 0.02 && v.z < 1 };
    }
  }, 1);
  return null;
}

// Live camera: orbit the plinth with drag (horizontal only, so vertical scrolling is never trapped),
// inertia, and a slow idle drift. Keeps the S01 lens and lens shift.
function OrbitRig({ el }: { el: HTMLElement | null }) {
  const { camera } = useThree();
  const yaw = useRef(0), vel = useRef(0), drag = useRef<{ x: number; id: number } | null>(null), idle = useRef(0);
  // per-exhibit framing; the rig glides between them when the tab changes (yaw offset, height, radius, look-at)
  const frame = useRef({ yo: 0, y: SHOTS.S01.pos[1], r: 1, tx: 0, ty: SHOTS.S01.target[1], tz: 0 });
  const lastEx = useRef(0), homing = useRef(false);
  useEffect(() => {
    if (!el) return;
    const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest("button,a,textarea,input")) return; drag.current = { x: e.clientX, id: e.pointerId }; idle.current = 0; };
    const move = (e: PointerEvent) => { if (!drag.current || drag.current.id !== e.pointerId) return; const dx = e.clientX - drag.current.x; drag.current.x = e.clientX; vel.current = -dx * 0.0045; yaw.current += vel.current; };
    const up = () => { drag.current = null; };
    el.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    el.style.touchAction = "pan-y";
    return () => { el.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  }, [el]);
  useFrame((_, dt) => {
    const reduced = reducedMotion();
    if (!drag.current) { yaw.current += vel.current; vel.current *= Math.pow(0.04, dt); idle.current += dt; }
    // idle sway: a small bounded swing around where the visitor left the camera (never accumulates, same at any frame rate)
    const sway = reduced ? 0 : 0.03 * Math.sin(idle.current * 0.22) * THREE.MathUtils.smoothstep(idle.current, 3, 7);
    const base = SHOTS.S01, r = Math.hypot(base.pos[0], base.pos[2]);
    const c = camera as THREE.PerspectiveCamera;
    // keep the horizontal field of view of the 16:9 target on any screen; portrait screens step back instead of going fisheye
    const aspect = c.aspect || 16 / 9, hf = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base.fov / 2)) * (16 / 9));
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hf / 2) / aspect));
    const wantFov = aspect >= 1.25 ? base.fov : Math.min(fov, 72); const back = fov > 72 ? Math.tan(THREE.MathUtils.degToRad(fov / 2)) / Math.tan(THREE.MathUtils.degToRad(36)) : 1;
    if (Math.abs(c.fov - wantFov) > 0.01) { c.fov = wantFov; c.updateProjectionMatrix(); }
    const d = hall.get().dive;
    const ex = hall.get().exhibit;
    // switching exhibits opens the new one at its default view (the visitor's drag angle is reset), then they can look around
    if (ex !== lastEx.current) { lastEx.current = ex; homing.current = true; vel.current = 0; idle.current = 0; yaw.current = Math.atan2(Math.sin(yaw.current), Math.cos(yaw.current)); }
    if (homing.current) { if (drag.current) homing.current = false; else { yaw.current *= reduced ? 0 : Math.exp(-3 * dt); if (Math.abs(yaw.current) < 0.001) { yaw.current = 0; homing.current = false; } } }
    const want = ex === 1 ? { yo: 0, y: 1.15, r: 0.95, tx: 0, ty: 1.4, tz: 0.6 } : ex === 2 ? { yo: 0.31, y: 1.05, r: 1.08, tx: -3.0, ty: 1.3, tz: -1.0 } : { yo: 0, y: base.pos[1], r: 1, tx: 0, ty: base.target[1], tz: 0 };
    const f = frame.current, k = reduced ? 1 : 1 - Math.exp(-2.4 * dt);
    (Object.keys(want) as (keyof typeof want)[]).forEach((key) => { f[key] += (want[key] - f[key]) * k; });
    const yy = yaw.current + sway + f.yo;
    const rr = Math.min(r * back * f.r, 9.2); const pa = new THREE.Vector3(THREE.MathUtils.clamp(Math.sin(yy) * rr, -(VAULT.halfW - 0.7), VAULT.halfW - 0.7), f.y, THREE.MathUtils.clamp(Math.cos(yy) * rr, VAULT.zBack + 1, VAULT.zFront - 0.8)), ta = new THREE.Vector3(f.tx, f.ty, f.tz);
    // the camera rises and tilts down from the first scroll, while the exhibit sinks; the hatch opens once the exhibit is gone
    const a = THREE.MathUtils.smoothstep(d, 0.04, 0.42), b = THREE.MathUtils.smoothstep(d, 0.42, 1);
    const pb = new THREE.Vector3(Math.sin(yaw.current) * 0.9, 4.0, Math.cos(yaw.current) * 0.9), tb = new THREE.Vector3(0, -8, 0);
    const pc = new THREE.Vector3(0, -SHAFT.depth + 4.2, 0.05), tc = new THREE.Vector3(0, -SHAFT.depth - 2, 0);
    const p = pa.lerp(pb, a).lerp(pc, b), t = ta.lerp(tb, a).lerp(tc, b);
    c.position.copy(p); c.lookAt(t);
  });
  return null;
}

// The live wrappers subscribe to coarse flags only; the dive itself is read each frame (no re-render per scroll event).
function HazeLive({ still }: { still: boolean }) {
  const shallow = useHall((s) => s.dive < 0.2);
  return <group visible={still || shallow}><Haze still={still} /></group>;
}

function ShaftLive({ still, shot }: { still: boolean; shot: Shot }) {
  const small = typeof window !== "undefined" && Math.min(window.innerWidth, window.innerHeight) < 600;
  const diving = useHall((s) => s.dive > 0.04);
  const fixed = shot.state === "open" ? 1 : 0;
  const open = () => still ? fixed : THREE.MathUtils.clamp((hall.get().dive - 0.15) / 0.23, 0, 1);
  const hole = () => SHAFT.r * THREE.MathUtils.smoothstep(open(), 0, 1);
  const liveEx = useHall((s) => s.exhibit), liveT = useHall((s) => s.tampered);
  const ex = still ? shot.exhibit : diving ? -1 : liveEx, failed = still ? shot.state === "tampered" : liveT;
  // amber pool under the queued cubes; orange pool where the failed leaf touches the floor (Astra r29)
  const hot: FloorHot = ex === 1 ? { x: -1.15, z: 2.6, rx: 1.4, rz: 0.75, color: "#ff9208", k: 0.32 } : ex === 0 && failed ? { x: -3.05, z: 0.75, rx: 0.95, rz: 0.7, color: "#ff7400", k: 0.32 } : null;
  return <><Floor radius={9.5} resolution={still ? 1024 : small ? 512 : 640} hole={hole} hot={hot} /><Shaft open={open} /></>;
}

function ReadySignal() {
  const n = useRef(0);
  useFrame(() => {
    n.current++; window.__frames = n.current;
    // an event, not a flag the page polls: the loader starts its exit on the same frame
    if (!window.__ready && n.current > (window.__still ? 45 : 15)) { window.__ready = true; performance.mark?.("hall:ready"); window.dispatchEvent(new Event("hall:ready")); }
  });
  return null;
}

function Lights() {
  const spot = useRef<THREE.SpotLight>(null!);
  const target = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0, 0, VAULT.sky.z - 0.2); return o; }, []);
  // the skylight spot would blow out the open shaft: fade it as the dive starts
  useFrame(() => { if (spot.current) spot.current.intensity = 125 * (1 - THREE.MathUtils.smoothstep(hall.get().dive, 0.05, 0.2)); });
  return (
    <>
      <primitive object={target} />
      <spotLight ref={spot} position={[0, VAULT.crown + 1.6, VAULT.sky.z]} target={target} angle={0.36} penumbra={1} intensity={125} distance={22} decay={1.6}
        color="#bcd0e6" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <pointLight position={[0, 6.0, -6]} intensity={6} distance={12} decay={1.6} color="#6d88ad" />
      <hemisphereLight args={["#4f6075", "#0e1218", 0.65]} />
      <directionalLight position={[0.5, 2.2, 9]} intensity={0.55} color="#c9d3df" />
      <pointLight position={[-4.6, 3, 3]} intensity={10} distance={12} decay={1.4} color="#6a7a90" />
      <pointLight position={[4.6, 3, 3]} intensity={10} distance={12} decay={1.4} color="#6a7a90" />
    </>
  );
}

// ?perf=1: a small readout of real frame rate, pixel ratio and draw calls, for checking phones and laptops.
function PerfProbe() {
  const { gl } = useThree();
  const st = useRef({ n: 0, t: performance.now(), el: null as HTMLDivElement | null, worst: 0, last: performance.now() });
  useEffect(() => {
    const el = document.createElement("div");
    el.style.cssText = "position:fixed;left:8px;top:8px;z-index:99;font:12px/1.4 ui-monospace,monospace;color:#ffb224;background:rgba(0,0,0,.7);padding:6px 8px;border-radius:4px;pointer-events:none;white-space:pre";
    document.body.appendChild(el); st.current.el = el; return () => el.remove();
  }, []);
  useFrame(() => {
    const s = st.current, now = performance.now(); s.n++; s.worst = Math.max(s.worst, now - s.last); s.last = now;
    if (now - s.t > 1000 && s.el) {
      const fps = (s.n * 1000) / (now - s.t), i = gl.info.render;
      s.el.textContent = `${fps.toFixed(0)} fps  worst ${s.worst.toFixed(0)} ms\ndpr ${gl.getPixelRatio().toFixed(2)}  ${gl.domElement.width}x${gl.domElement.height}\ncalls ${i.calls}  tris ${(i.triangles / 1000).toFixed(0)}k`;
      s.n = 0; s.t = now; s.worst = 0;
    }
  });
  return null;
}

function Precompile({ onDone }: { onDone: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let off = false;
    const done = () => { if (!off) { off = true; onDone(); } };
    const fail = setTimeout(done, 6000);
    reportLoad(0.74, "compiling");
    requestAnimationFrame(() => {
      const r = gl as THREE.WebGLRenderer & { compileAsync?: (s: THREE.Object3D, c: THREE.Camera) => Promise<unknown> };
      // compile the hidden exhibits too (compile only walks visible objects), or the first tab switch freezes
      const hidden: THREE.Object3D[] = [];
      scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } });
      const restore = () => hidden.forEach((o) => { o.visible = false; });
      (r.compileAsync ? r.compileAsync(scene, camera) : Promise.resolve()).catch(() => {}).finally(() => {
        // one warm-up draw with every exhibit visible (still behind the loader): shadow programs, geometry and textures upload now, not on the first tab click
        try { gl.render(scene, camera); } catch { /* ignore */ }
        restore(); clearTimeout(fail); reportLoad(0.92, "warming up"); done();
      });
    });
    return () => { clearTimeout(fail); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export function Stage({ shotId = "S01", still = false, active = true, dragEl = null, onFail }: { shotId?: string; still?: boolean; active?: boolean; dragEl?: HTMLElement | null; onFail?: () => void }) {
  const shot = SHOTS[shotId] ?? SHOTS.S01;
  if (typeof window !== "undefined") window.__still = still;
  // loader stages: the 3D code has arrived; textures report through three's default loading manager
  useEffect(() => {
    if (still) return;
    reportLoad(0.28, "textures");
    const m = THREE.DefaultLoadingManager, prev = m.onProgress;
    m.onProgress = (url, loaded, total) => { reportLoad(0.28 + 0.42 * (total ? loaded / total : 0), "textures"); prev?.(url, loaded, total); };
    return () => { m.onProgress = prev; };
  }, [still]);
  const small = typeof window !== "undefined" && Math.min(window.innerWidth, window.innerHeight) < 600;
  // phones have 2.5–3x screens: never render them below 1.3x or everything goes soft (user report)
  const dprMax = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, small ? 2 : 1.8) : 1.6;
  const dprMin = small ? Math.min(1.3, dprMax) : 1;
  const [dpr, setDpr] = useState(still ? 1 : small ? Math.min(1.5, dprMax) : Math.min(1.6, dprMax));
  // first frame waits for shaders compiled in the background (KHR_parallel_shader_compile) so the loader never freezes
  const [compiled, setCompiled] = useState(still);
  return (
    <Canvas
      onCreated={({ gl }) => { gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onFail?.(); }); }}
      shadows
      dpr={dpr}
      gl={{ antialias: false, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12, preserveDrawingBuffer: still }}
      camera={{ position: shot.pos, fov: shot.fov }}
      frameloop={active && compiled ? "always" : "never"}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={["#0a0e13"]} />
      <fogExp2 attach="fog" args={["#17212c", 0.0135]} />
      {!still && <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(dprMin, d - 0.25))} onIncline={() => setDpr((d) => Math.min(dprMax, d + 0.2))} flipflops={3} />}
      <ShotCamera shot={shot} />
      {!still && <OrbitRig el={dragEl} />}
      <Suspense fallback={null}>
        <Environment map={hallEnv()} environmentIntensity={0.55} />
        <Lights />
        <HallShell />
        <ShaftLive still={still} shot={shot} />
        <Beam still={still} />
        <Exhibits still={still} forced={still ? { exhibit: shot.exhibit, tampered: shot.state === "tampered" } : undefined} />
        {(still || true) && <HazeLive still={still} />}
        <ReadySignal />
        {!still && <Precompile onDone={() => setCompiled(true)} />}
        {!still && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("perf") === "1" && <PerfProbe />}
      </Suspense>
      <EffectComposer multisampling={0}>
        <SMAA />
        <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.15} intensity={0.55} radius={0.6} />
        <BrightnessContrast brightness={0.018} contrast={0.06} />
        <HueSaturation saturation={0.04} />
        <Noise opacity={0.035} blendFunction={BlendFunction.OVERLAY} />
        <Vignette offset={0.25} darkness={0.66} />
      </EffectComposer>
    </Canvas>
  );
}
