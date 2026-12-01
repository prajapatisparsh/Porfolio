"use client";
import * as THREE from "three";
import { createContext, useContext, useLayoutEffect, useMemo, useRef, type ReactNode, type Ref } from "react";
import { useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { makeEdgeMaterial } from "@/scene/edgeMaterial";

// ---------------------------------------------------------------------------------------------
// Shared conventions for every vignette scene:
//   floor plane at y = 0, centred on the origin, radius FLOOR_R (world units)
//   objects live above y = 0; <Mirror> renders a y-flipped copy below it
//   every material is patched with withReflect(), which fades/clips anything below y = 0
//   so the flipped copy reads as a wet-floor reflection that dies out towards the rim.
// ---------------------------------------------------------------------------------------------

export const FLOOR_R = 1.45;
export const AMBER = new THREE.Color("#ffb224");
export const AMBER_HOT = new THREE.Color("#ffd37a");
export const COLD = new THREE.Color("#cfe0ff");

const reflectUniforms = {
  uFloorR: { value: FLOOR_R },
  uReflect: { value: 0.42 },
  uFade: { value: 1.9 },
};

const reflectGLSL = (lit: boolean) => /* glsl */ `
if (vVgW.y < -0.0005) {
  float vgR = length(vVgW.xz);
  if (vgR > uFloorR) discard;
  float vgF = uReflect * exp(vVgW.y * uFade) * (1.0 - smoothstep(uFloorR * 0.4, uFloorR, vgR));
  vgF *= smoothstep(-1.0, -0.6, vVgClip.x / vVgClip.y); // die out before the bottom of the slot
  ${lit ? `// faces of the flipped copy that point up are the original's unlit undersides: keep them dark
  float vgUp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
  vgF *= mix(1.0, 0.2, smoothstep(0.2, 0.8, vgUp));` : ""}
  gl_FragColor *= vgF;
}`;

/** Patch a built-in material so fragments below the floor (the mirrored copy) fade out like a wet reflection. */
export function withReflect<T extends THREE.Material>(m: T, key: string, lit = (m as unknown as { isMeshStandardMaterial?: boolean }).isMeshStandardMaterial === true): T {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    Object.assign(s.uniforms, reflectUniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vVgW; varying vec2 vVgClip;")
      .replace("#include <project_vertex>", `#include <project_vertex>
vVgClip = gl_Position.yw;
{ vec4 vgw = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  vgw = instanceMatrix * vgw;
#endif
  vVgW = (modelMatrix * vgw).xyz; }`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vVgW; varying vec2 vVgClip; uniform float uFloorR; uniform float uReflect; uniform float uFade;")
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n" + reflectGLSL(lit));
  };
  m.customProgramCacheKey = () => "vgn-" + key;
  return m;
}

// ---------------------------------------------------------------------------------------------
// Textures (lazy singletons, client only)
// ---------------------------------------------------------------------------------------------
let _tex: Record<string, THREE.Texture> | null = null;
export function tex() {
  if (_tex) return _tex;
  const L = new THREE.TextureLoader();
  const load = (url: string, srgb: boolean, rep = 1) => {
    const t = L.load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const env = L.load("/env/hall.jpg");
  env.mapping = THREE.EquirectangularReflectionMapping; env.colorSpace = THREE.SRGBColorSpace;
  _tex = {
    env,
    brushedRough: load("/tex/brushed_rough.jpg", false),
    brushedNormal: load("/tex/brushed_normal.jpg", false),
    concreteColor: load("/tex/concrete_color.jpg", true, 2),
    concreteNormal: load("/tex/concrete_normal.jpg", false, 2),
    wet: load("/tex/wet_rough.jpg", false),
  };
  return _tex;
}

// ---------------------------------------------------------------------------------------------
// Material cache (materials are shared between views and between the object and its reflection)
// ---------------------------------------------------------------------------------------------
const cache = new Map<string, THREE.Material>();
function cached<T extends THREE.Material>(key: string, make: () => T): T {
  let m = cache.get(key) as T | undefined;
  if (!m) { m = make(); cache.set(key, m); }
  return m;
}

/** Dark brushed metal with glowing amber box edges. `half` = half extents of the box geometry. */
export function edgeMat(hx: number, hy: number, hz: number, opts: { edge?: number; glow?: number; id?: string } = {}) {
  const key = `edge:${hx}:${hy}:${hz}:${opts.edge ?? ""}:${opts.glow ?? ""}:${opts.id ?? ""}`;
  return cached(key, () => {
    const t = tex();
    const m = makeEdgeMaterial({
      half: new THREE.Vector3(hx, hy, hz), edge: opts.edge ?? 0.022, glow: opts.glow ?? 1.9,
      base: "#565b63", roughnessMap: t.brushedRough, normalMap: t.brushedNormal,
    });
    (m.userData.uniforms as { uAmber: { value: THREE.Color } }).uAmber.value.set("#ffb224");
    m.envMapIntensity = 1.0;
    return withReflect(m, "edge");
  });
}
export type EdgeUniforms = { uEdge: { value: number }; uGlow: { value: number }; uHeat: { value: number } };
export const edgeUniforms = (m: THREE.Material) => m.userData.uniforms as EdgeUniforms;

/** Plain dark brushed metal (no glowing edges). */
export function metalMat(tone = "#3c4148", rough = 0.55) {
  return cached(`metal:${tone}:${rough}`, () => {
    const t = tex();
    const m = new THREE.MeshStandardMaterial({
      color: tone, metalness: 0.7, roughness: rough, roughnessMap: t.brushedRough, normalMap: t.brushedNormal,
      normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 1.1,
    });
    return withReflect(m, "metal");
  });
}

/** Unlit glowing solid (amber cubes, dots, core panels). */
export function glowMat(color: THREE.ColorRepresentation, key = "") {
  return cached(`glow:${new THREE.Color(color).getHexString()}:${key}`, () =>
    withReflect(new THREE.MeshBasicMaterial({ color, toneMapped: false }), "glow"));
}

/** Thin hairline material for THREE.Line / LineSegments. */
export function hairMat(color: THREE.ColorRepresentation, opacity = 0.7) {
  return cached(`hair:${new THREE.Color(color).getHexString()}:${opacity}`, () =>
    withReflect(new THREE.LineBasicMaterial({ color, transparent: true, opacity, toneMapped: false, depthWrite: false }), "hair"));
}

// ---------------------------------------------------------------------------------------------
// Additive glow shaders (halo billboards and light beams). Output: colour * a with additive blend,
// alpha stays small so the page shows through the transparent canvas.
// ---------------------------------------------------------------------------------------------
const HALO_V = /* glsl */ `
uniform float uSize; varying vec2 vUv; varying vec3 vC; varying vec2 vClip;
void main(){
  vec4 c = modelMatrix * vec4(0.0,0.0,0.0,1.0); vC = c.xyz;
  float s = uSize * length(modelMatrix[0].xyz);
  vec4 mv = viewMatrix * c; mv.xy += position.xy * s; vUv = uv;
  gl_Position = projectionMatrix * mv; vClip = gl_Position.yw; }`;
const HALO_F = /* glsl */ `
uniform vec3 uColor; uniform float uInt; uniform float uFloorR; uniform float uReflect; uniform float uFade;
varying vec2 vUv; varying vec3 vC; varying vec2 vClip;
void main(){
  float r = length(vUv - 0.5) * 2.0; if (r > 1.0) discard;
  float a = pow(1.0 - r, 2.4) * uInt;
  if (vC.y < 0.0) { float rr = length(vC.xz); a *= uReflect * exp(vC.y * uFade) * (1.0 - smoothstep(uFloorR*0.4, uFloorR, rr)) * smoothstep(-1.0, -0.6, vClip.x / vClip.y); }
  gl_FragColor = vec4(uColor, a); }`;

export function makeHaloMat(color: THREE.ColorRepresentation, intensity = 1, size = 0.3) {
  return new THREE.ShaderMaterial({
    vertexShader: HALO_V, fragmentShader: HALO_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uInt: { value: intensity }, uSize: { value: size }, ...reflectUniforms },
  });
}
const haloGeo = new THREE.PlaneGeometry(1, 1);
export function Halo({ color = AMBER, intensity = 0.9, size = 0.35, onMat, ref, ...props }: {
  color?: THREE.ColorRepresentation; intensity?: number; size?: number; onMat?: (m: THREE.ShaderMaterial) => void;
  ref?: Ref<THREE.Mesh>;
} & Omit<ThreeElements["mesh"], "ref">) {
  const m = useMemo(() => makeHaloMat(color, intensity, size), [color, intensity, size]);
  useLayoutEffect(() => { onMat?.(m); }, [m, onMat]);
  return <mesh ref={ref} geometry={haloGeo} material={m} frustumCulled={false} renderOrder={5} {...props} />;
}

const BEAM_V = /* glsl */ `
varying vec3 vW; varying vec3 vN; varying float vH; varying vec2 vClip;
void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); vH = uv.y;
  gl_Position = projectionMatrix * viewMatrix * w; vClip = gl_Position.yw; }`;
const BEAM_F = /* glsl */ `
uniform vec3 uColor; uniform float uInt; uniform float uTop; uniform float uBottom; uniform float uTopFade; uniform float uFloorR; uniform float uReflect; uniform float uFade;
varying vec3 vW; varying vec3 vN; varying float vH; varying vec2 vClip;
void main(){
  vec3 V = normalize(cameraPosition - vW);
  float facing = abs(dot(normalize(vN), V));
  float a = pow(facing, 2.0) * mix(uBottom, uTop, vH) * uInt * (1.0 - uTopFade * smoothstep(0.45, 1.0, vH));
  if (vW.y < 0.0) { float rr = length(vW.xz); if (rr > uFloorR) discard; a *= uReflect * exp(vW.y * uFade * 1.5) * (1.0 - smoothstep(uFloorR*0.4, uFloorR, rr)) * smoothstep(-1.0, -0.6, vClip.x / vClip.y); }
  gl_FragColor = vec4(uColor, a); }`;
export function makeBeamMat(color: THREE.ColorRepresentation, intensity = 1, top = 1, bottom = 0.3, topFade = 0) {
  return new THREE.ShaderMaterial({
    vertexShader: BEAM_V, fragmentShader: BEAM_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uInt: { value: intensity }, uTop: { value: top }, uBottom: { value: bottom }, uTopFade: { value: topFade }, ...reflectUniforms },
  });
}

// ---------------------------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------------------------
const geoCache = new Map<string, THREE.BufferGeometry>();
export function chamferBox(w: number, h: number, d: number, r = 0.03) {
  const key = `cb:${w}:${h}:${d}:${r}`;
  let g = geoCache.get(key);
  if (!g) { g = new RoundedBoxGeometry(w, h, d, 1, r); geoCache.set(key, g); }
  return g;
}
export function box(w: number, h: number, d: number) {
  const key = `b:${w}:${h}:${d}`;
  let g = geoCache.get(key);
  if (!g) { g = new THREE.BoxGeometry(w, h, d); geoCache.set(key, g); }
  return g;
}

// ---------------------------------------------------------------------------------------------
// Per-view state: active (on screen), hover (pointer over the slot), reduced motion, local clock
// ---------------------------------------------------------------------------------------------
export type VState = {
  active: { current: boolean };
  hover: { current: boolean };
  reduced: boolean;
  time: { current: number };
};
export const VCtx = createContext<VState | null>(null);
export function useV() {
  const v = useContext(VCtx);
  if (!v) throw new Error("vignette context missing");
  return v;
}

/** Advance the view's local clock (only while on screen and when motion is allowed). */
export function ViewClock() {
  const v = useV();
  useFrame((_, dt) => { if (v.active.current && !v.reduced) v.time.current += Math.min(dt, 0.05); }, -2);
  return null;
}

/** useFrame that only runs while the view is on screen. t is the view's local clock (frozen under reduced motion). */
export function useTick(cb: (t: number, dt: number, v: VState) => void, priority = 0) {
  const v = useV();
  const ref = useRef(cb); ref.current = cb;
  useFrame((_, dt) => {
    if (!v.active.current) return;
    ref.current(v.time.current, v.reduced ? 0 : Math.min(dt, 0.05), v);
  }, priority);
}

// ---------------------------------------------------------------------------------------------
// Scene furniture: camera, lights, env, wet floor, mirror
// ---------------------------------------------------------------------------------------------
export function Cam({ dist = 6.6, elev = 15, azim = 26, fov = 26, target = [0, 0.55, 0] as [number, number, number] }) {
  const set = useThree((s) => s.set);
  const cam = useMemo(() => new THREE.PerspectiveCamera(fov, 1, 0.1, 60), [fov]);
  useLayoutEffect(() => {
    const e = THREE.MathUtils.degToRad(elev), a = THREE.MathUtils.degToRad(azim);
    cam.position.set(target[0] + dist * Math.cos(e) * Math.sin(a), target[1] + dist * Math.sin(e), target[2] + dist * Math.cos(e) * Math.cos(a));
    cam.lookAt(target[0], target[1], target[2]);
    cam.updateProjectionMatrix();
    set({ camera: cam });
  }, [cam, dist, elev, azim, target, set]);
  return null;
}

export function Rig({ envIntensity = 0.9 }: { envIntensity?: number }) {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.environment = tex().env;
    scene.environmentIntensity = envIntensity;
    scene.background = null;
  }, [scene, envIntensity]);
  return (
    <>
      {/* cold blue-white rim light from above and slightly behind */}
      <directionalLight position={[-0.6, 5, -3.2]} intensity={2.6} color="#cfe0ff" />
      <directionalLight position={[1.5, 4, 1.2]} intensity={0.6} color="#b9c9e2" />
      {/* soft cool key from the camera side so the brushed faces read */}
      <directionalLight position={[3, 1.6, 4.5]} intensity={1.1} color="#c3cfe0" />
      <hemisphereLight args={["#5a6474", "#07090c", 0.9]} />
    </>
  );
}

const FLOOR_V = /* glsl */ `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const FLOOR_F = /* glsl */ `
uniform sampler2D uWet; uniform float uR; uniform vec3 uSheen; varying vec3 vP;
void main(){
  vec2 p = vP.xy; float r = length(p) / uR;
  if (r > 1.0) discard;
  float wet = texture2D(uWet, p * 0.32 + 0.5).r;
  float edge = 1.0 - smoothstep(0.55, 1.0, r);
  vec3 col = vec3(0.036, 0.044, 0.056);
  // broad cold sheen, strongest on the far side where the rim light grazes the wet surface
  float far = exp(-dot((p - vec2(0.0, 0.42 * uR)) * vec2(0.9, 1.6), (p - vec2(0.0, 0.42 * uR)) * vec2(0.9, 1.6)) * 1.1);
  col += uSheen * ((1.0 - smoothstep(0.0, 0.85, r)) * 0.6 + far * 1.4) * (0.45 + 0.8 * wet);
  float a = edge * mix(0.8, 0.45, smoothstep(0.25, 0.75, wet));
  gl_FragColor = vec4(col, a); }`;

/** A small circular patch of wet dark floor. Drawn before other transparents and over the mirrored copy. */
export function WetFloor({ sheen = 0.07 }: { sheen?: number }) {
  const m = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: FLOOR_V, fragmentShader: FLOOR_F, transparent: true, depthWrite: false,
    uniforms: { uWet: { value: tex().wet }, uR: { value: FLOOR_R }, uSheen: { value: new THREE.Color(0.55, 0.68, 0.9).multiplyScalar(sheen) } },
  }), [sheen]);
  return (
    <mesh rotation-x={-Math.PI / 2} material={m} renderOrder={-10}>
      <circleGeometry args={[FLOOR_R, 64]} />
    </mesh>
  );
}

const MirrorCtx = createContext(false);
export const useMirrored = () => useContext(MirrorCtx);
/** Renders children, plus a copy flipped about y = 0 that reads as the wet-floor reflection. */
export function Mirror({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <group scale={[1, -1, 1]}>
        <MirrorCtx.Provider value={true}>{children}</MirrorCtx.Provider>
      </group>
    </>
  );
}

export const damp = THREE.MathUtils.damp;
export const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

const SPOT_V = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const SPOT_F = /* glsl */ `uniform vec3 uColor; uniform float uInt; varying vec2 vUv;
void main(){ float r = length(vUv - 0.5) * 2.0; if (r > 1.0) discard; float a = pow(1.0 - r, 2.2) * uInt; gl_FragColor = vec4(uColor, a); }`;
/** Flat additive pool of light lying on the floor (not mirrored). */
export function FloorSpot({ color = COLD, intensity = 0.5, radius = 0.4, y = 0.004 }: {
  color?: THREE.ColorRepresentation; intensity?: number; radius?: number; y?: number;
}) {
  const m = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: SPOT_V, fragmentShader: SPOT_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uInt: { value: intensity } },
  }), [color, intensity]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} material={m} renderOrder={-5}>
      <planeGeometry args={[radius * 2, radius * 2]} />
    </mesh>
  );
}
