"use client";
import * as THREE from "three";
import { useMemo, useRef, type ComponentType } from "react";
import {
  AMBER, AMBER_HOT, Cam, FloorSpot, Halo, Mirror, Rig, WetFloor, box, chamferBox, damp, edgeMat, edgeUniforms,
  glowMat, hairMat, makeBeamMat, metalMat, smooth, tex, useTick, withReflect,
} from "./core";

const TAU = Math.PI * 2;

/* =============================================================================================
 * 1. hashblock: a long chamfered block, slowly turning and bobbing; hover shows a rolling hash
 * ============================================================================================= */
const HB = { w: 1.95, h: 0.6, d: 0.6, y: 0.56 };
function makeHashTexture() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, c.width, c.height);
  g.font = "600 50px ui-monospace, 'Geist Mono', Menlo, monospace";
  g.textBaseline = "middle"; g.fillStyle = "#ffb224";
  const hex = "0123456789abcdef";
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const lines = 8; // 4 hashes of 64 chars, two lines of 32 each
  for (let l = 0; l < lines; l++) {
    let s = ""; for (let i = 0; i < 32; i++) s += hex[Math.floor(rnd() * 16)];
    const y = (l + 0.5) * (c.height / lines);
    for (let i = 0; i < 32; i++) g.fillText(s[i], 26 + i * 30.6, y);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 2 / lines); t.anisotropy = 4;
  return t;
}
type HBState = { yaw: number; hash: number; roll: number };
function HashBlockModel({ st, hashMat }: { st: React.RefObject<HBState>; hashMat: THREE.MeshBasicMaterial }) {
  const g = useRef<THREE.Group>(null!);
  const mat = edgeMat(HB.w / 2, HB.h / 2, HB.d / 2, { edge: 0.024 });
  useTick((t) => {
    g.current.rotation.y = st.current.yaw;
    g.current.position.y = HB.y + Math.sin(t * 1.25) * 0.03;
  });
  return (
    <group ref={g} position-y={HB.y}>
      <mesh geometry={chamferBox(HB.w, HB.h, HB.d, 0.03)} material={mat} />
      <mesh position-z={HB.d / 2 + 0.003} material={hashMat}>
        <planeGeometry args={[HB.w * 0.88, HB.h * 0.56]} />
      </mesh>
    </group>
  );
}
function HashBlock() {
  const st = useRef<HBState>({ yaw: -0.42, hash: 0, roll: 0 });
  const hashTex = useMemo(makeHashTexture, []);
  const hashMat = useMemo(() => withReflect(new THREE.MeshBasicMaterial({
    map: hashTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), "hash"), [hashTex]);
  const camAz = THREE.MathUtils.degToRad(26);
  useTick((t, dt, v) => {
    const s = st.current, hov = v.hover.current;
    if (hov) {
      // ease the front face round to the camera
      const k = Math.round((s.yaw - camAz) / TAU);
      const target = camAz + k * TAU - 0.12;
      s.yaw = v.reduced ? target : damp(s.yaw, target, 2.6, dt);
      s.roll += dt * 0.35;
    } else {
      s.yaw += dt * THREE.MathUtils.degToRad(6);
    }
    s.hash = v.reduced ? (hov ? 1 : 0) : damp(s.hash, hov ? 1 : 0, 5, dt);
    hashMat.opacity = s.hash * 0.95;
    hashMat.visible = s.hash > 0.01;
    hashTex.offset.y = -Math.floor(s.roll * 8) / 8 - smooth(0.0, 1.0, (s.roll * 8) % 1) / 8;
  }, -1);
  return (
    <>
      <Cam dist={6.2} elev={15} azim={26} target={[0, 0.42, 0]} />
      <Rig />
      <WetFloor />
      <Mirror><HashBlockModel st={st} hashMat={hashMat} /></Mirror>
    </>
  );
}

/* =============================================================================================
 * 2. widget: a cube with six diamond tiles in an exploded view, breathing in and out
 * ============================================================================================= */
const AXES: [number, number, number][] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const unitZ = new THREE.Vector3(0, 0, 1);
const hairGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 1], 3));
function WidgetModel() {
  const root = useRef<THREE.Group>(null!);
  const tiles = useRef<(THREE.Mesh | null)[]>([]);
  const hairs = useRef<(THREE.LineSegments | null)[]>([]);
  const C = 0.42, T = 0.3, TH = 0.024;
  const cubeMat = edgeMat(C / 2, C / 2, C / 2, { edge: 0.02 });
  const tileMat = edgeMat(T / 2, T / 2, TH / 2, { edge: 0.016, glow: 2.2 });
  const quats = useMemo(() => AXES.map((a) => new THREE.Quaternion().setFromUnitVectors(unitZ, new THREE.Vector3(...a))), []);
  useTick((t) => {
    const k = 0.5 - 0.5 * Math.cos((t / 6) * TAU);
    const d = 0.5 + 0.2 * k;
    root.current.rotation.set(0.3, -0.6 + t * 0.07, 0.1);
    root.current.position.y = 0.88 + Math.sin(t * 1.1) * 0.02;
    for (let i = 0; i < 6; i++) {
      tiles.current[i]?.position.set(0, 0, d);
      const h = hairs.current[i];
      if (h) { h.position.z = C / 2; h.scale.z = Math.max(0.001, d - C / 2 - TH / 2); }
    }
  });
  return (
    <group ref={root} position-y={0.88}>
      <mesh geometry={chamferBox(C, C, C, 0.018)} material={cubeMat} />
      {quats.map((q, i) => (
        <group key={i} quaternion={q}>
          <mesh ref={(m) => { tiles.current[i] = m; }} rotation-z={Math.PI / 4} geometry={chamferBox(T, T, TH, 0.008)} material={tileMat} />
          <lineSegments ref={(m) => { hairs.current[i] = m; }} geometry={hairGeo} material={hairMat(AMBER, 0.65)} />
        </group>
      ))}
    </group>
  );
}
function Widget() {
  return (
    <>
      <Cam dist={6.1} elev={16} azim={26} target={[0, 0.56, 0]} />
      <Rig />
      <WetFloor />
      <Mirror><WidgetModel /></Mirror>
    </>
  );
}

/* =============================================================================================
 * 3. syncpipe: a glass pipe with bolted flanges; amber cubes flow, pause, one blinks, resume
 * ============================================================================================= */
const SP = { y: 0.62, r: 0.22, half: 1.02, flangeR: 0.38, flangeT: 0.08 };
const CUBES = [
  { s: 0.13, y: 0.0, z: 0.02 }, { s: 0.09, y: 0.05, z: -0.05 }, { s: 0.16, y: -0.02, z: 0.0 },
  { s: 0.08, y: -0.05, z: 0.06 }, { s: 0.11, y: 0.03, z: -0.03 },
];
const FOOT_H = SP.y - SP.flangeR + 0.06;
const LOOP = 2.7, SPEED = 0.5, CYCLE = 5.2, MOVE = 3.8;
let _glass: THREE.MeshStandardMaterial | null = null;
function glassMat() {
  if (_glass) return _glass;
  const m = new THREE.MeshStandardMaterial({
    color: "#c8d6e6", metalness: 0.0, roughness: 0.05, transparent: true, opacity: 0.04, depthWrite: false, envMapIntensity: 2.6,
    side: THREE.DoubleSide,
  });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <dithering_fragment>", `#include <dithering_fragment>
{ float fr = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0);
  gl_FragColor.rgb += vec3(0.62, 0.72, 0.86) * fr * 0.7; gl_FragColor.a = max(gl_FragColor.a, fr * 0.4); }`);
  };
  _glass = withReflect(m, "glass");
  return _glass;
}
function streakMat(o: number) {
  return glowStreaks[o] ??= withReflect(new THREE.MeshBasicMaterial({
    color: "#dfe9f7", transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), "streak");
}
const glowStreaks: Record<number, THREE.MeshBasicMaterial> = {};
function Flange({ x }: { x: number }) {
  const steel = metalMat("#8a919b", 0.42);
  const dark = metalMat("#2a2e34", 0.5);
  const dir = Math.sign(x);
  const bolts = useMemo(() => Array.from({ length: 8 }, (_, i) => (i / 8) * TAU + TAU / 16), []);
  const boltGeo = useMemo(() => new THREE.CylinderGeometry(0.024, 0.024, 0.03, 6), []);
  return (
    <group position-x={x}>
      {/* flange disc */}
      <mesh rotation-z={Math.PI / 2} material={steel}>
        <cylinderGeometry args={[SP.flangeR, SP.flangeR, SP.flangeT, 40]} />
      </mesh>
      {/* collar into the glass */}
      <mesh rotation-z={Math.PI / 2} position-x={-dir * 0.08} material={dark}>
        <cylinderGeometry args={[SP.r + 0.035, SP.r + 0.035, 0.1, 32]} />
      </mesh>
      {/* thin amber seal between collar and glass */}
      <mesh rotation-z={Math.PI / 2} position-x={-dir * 0.135} material={glowMat(AMBER)}>
        <cylinderGeometry args={[SP.r + 0.012, SP.r + 0.012, 0.008, 32, 1, true]} />
      </mesh>
      {[-1, 1].map((side) => bolts.map((a, i) => (
        <mesh key={`${side}${i}`} geometry={boltGeo} material={steel} rotation-z={Math.PI / 2}
          position={[side * (SP.flangeT / 2 + 0.014), Math.cos(a) * 0.3, Math.sin(a) * 0.3]} />
      )))}
      {/* foot down to the floor */}
      <mesh position-y={FOOT_H / 2 - SP.y} geometry={chamferBox(0.1, FOOT_H, 0.3, 0.01)}
        material={edgeMat(0.05, FOOT_H / 2, 0.15, { edge: 0.012, glow: 1.4 })} />
    </group>
  );
}
function syncPhase(t: number) {
  // moves for MOVE seconds (eased back in after each pause), then stops dead until the cycle ends
  const k = Math.floor(t / CYCLE), u = t - k * CYCLE;
  const inCycle = u < 0.4 ? (u * u) / 0.8 : Math.min(u, MOVE) - 0.2;
  return { s: (k * (MOVE - 0.2) + inCycle) * SPEED, paused: u > MOVE, pu: u - MOVE, k };
}
function SyncPipeModel() {
  const cubes = useRef<(THREE.Mesh | null)[]>([]);
  const halos = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useMemo(() => CUBES.map(() => withReflect(new THREE.MeshBasicMaterial({ color: AMBER.clone(), toneMapped: false }), "glow")), []);
  const haloMats = useRef<(THREE.ShaderMaterial | null)[]>([]);
  useTick((t) => {
    const { s, paused, pu, k } = syncPhase(t);
    const blink = k % CUBES.length;
    for (let i = 0; i < CUBES.length; i++) {
      const c = CUBES[i];
      const x = ((((s + i * (LOOP / CUBES.length) * (0.82 + 0.1 * (i % 2))) % LOOP) + LOOP) % LOOP) - LOOP / 2;
      const vis = 1 - smooth(SP.half - 0.18, SP.half - 0.04, Math.abs(x));
      const m = cubes.current[i];
      if (m) {
        m.position.set(x, c.y, c.z);
        m.scale.setScalar(Math.max(0.0001, vis));
        m.rotation.set(s * 1.3 + i, s * 0.9 + i * 0.5, 0);
      }
      let b = paused ? 0.35 : 1;
      if (paused && i === blink) b = (Math.floor(pu * 6) % 2 === 0) ? 1.25 : 0.12;
      mats[i].color.copy(AMBER).multiplyScalar(b).lerp(AMBER_HOT, b > 1 ? 0.6 : 0);
      const h = halos.current[i];
      if (h) { h.position.set(x, c.y, c.z); h.scale.setScalar(Math.max(0.0001, vis)); }
      const hm = haloMats.current[i];
      if (hm) hm.uniforms.uInt.value = 0.55 * b;
    }
  });
  return (
    <group position-y={SP.y}>
      <mesh rotation-z={Math.PI / 2} material={glassMat()} renderOrder={2}>
        <cylinderGeometry args={[SP.r, SP.r, SP.half * 2, 40, 1, true]} />
      </mesh>
      {/* specular streaks that sell the glass */}
      <mesh rotation-z={Math.PI / 2} material={streakMat(0.5)} renderOrder={3}>
        <cylinderGeometry args={[SP.r + 0.002, SP.r + 0.002, SP.half * 2 - 0.04, 6, 1, true, 0.35, 0.1]} />
      </mesh>
      <mesh rotation-z={Math.PI / 2} material={streakMat(0.18)} renderOrder={3}>
        <cylinderGeometry args={[SP.r + 0.002, SP.r + 0.002, SP.half * 2 - 0.04, 6, 1, true, 2.5, 0.14]} />
      </mesh>
      <Flange x={-SP.half - SP.flangeT / 2 + 0.02} />
      <Flange x={SP.half + SP.flangeT / 2 - 0.02} />
      {CUBES.map((c, i) => (
        <group key={i}>
          <mesh ref={(m) => { cubes.current[i] = m; }} geometry={box(c.s, c.s, c.s)} material={mats[i]} />
          <Halo ref={(m) => { halos.current[i] = m; }} size={c.s * 3.2} intensity={0.55}
            onMat={(m) => { haloMats.current[i] = m; }} />
        </group>
      ))}
    </group>
  );
}
function SyncPipe() {
  return (
    <>
      <Cam dist={6.4} elev={14} azim={24} target={[0, 0.55, 0]} />
      <Rig />
      <WetFloor />
      <Mirror><SyncPipeModel /></Mirror>
    </>
  );
}

/* =============================================================================================
 * 4. ladder: 12 thin plates; a highlight climbs the stack one plate per 0.4 s and resets
 * ============================================================================================= */
const LD = { n: 12, w: 1.36, d: 0.86, t: 0.044, gap: 0.042, y0: 0.08 };
function LadderModel() {
  const mats = useMemo(() => Array.from({ length: LD.n }, (_, i) =>
    edgeMat(LD.w / 2, LD.t / 2, LD.d / 2, { edge: i === LD.n - 1 ? 0.014 : 0.0001, glow: i === LD.n - 1 ? 1.9 : 0, id: `ladder${i}` })), []);
  useTick((t) => {
    const steps = LD.n + 4;
    const p = (t / 0.4) % steps;
    const k = Math.floor(p), f = p - k;
    for (let i = 0; i < LD.n; i++) {
      const u = edgeUniforms(mats[i]);
      let heat = 0;
      if (i === k) heat = 1 - f * 0.25;
      else if (i < k && k < LD.n + 2) heat = Math.exp(-(p - i) * 1.5) * 0.7;
      const top = i === LD.n - 1;
      u.uHeat.value = heat * (top ? 0.12 : 0.3);
      u.uEdge.value = top ? 0.014 : heat > 0.03 ? 0.012 : 0.0001;
      u.uGlow.value = top ? 1.9 + (k >= LD.n - 1 && k < LD.n + 2 ? 1.6 * Math.exp(-(p - (LD.n - 1)) * 1.2) : 0) : heat * 2.4;
    }
  });
  const geo = chamferBox(LD.w, LD.t, LD.d, 0.008);
  return (
    <group rotation-y={-0.32}>
      {mats.map((m, i) => (
        <mesh key={i} geometry={geo} material={m} position-y={LD.y0 + i * (LD.t + LD.gap) + LD.t / 2} />
      ))}
    </group>
  );
}
function Ladder() {
  return (
    <>
      <Cam dist={6.2} elev={17} azim={26} target={[0, 0.5, 0]} />
      <Rig />
      <WetFloor />
      <Mirror><LadderModel /></Mirror>
    </>
  );
}

/* =============================================================================================
 * 5. agents: a root and two leaves joined by orthogonal connectors; a pulse visits each in turn
 * ============================================================================================= */
const AG = {
  root: { p: [0, 1.28, 0] as const, s: [0.56, 0.3, 0.34] as const },
  left: { p: [-0.8, 0.38, 0] as const, s: [0.46, 0.26, 0.3] as const },
  right: { p: [0.8, 0.38, 0] as const, s: [0.46, 0.26, 0.3] as const },
  bus: 0.84,
};
const P = (x: number, y: number) => new THREE.Vector3(x, y, 0);
const rootB = AG.root.p[1] - AG.root.s[1] / 2, leafT = AG.left.p[1] + AG.left.s[1] / 2;
const LEGS: { pts: THREE.Vector3[]; to: number }[] = [
  { pts: [P(0, rootB), P(0, AG.bus), P(-0.8, AG.bus), P(-0.8, leafT)], to: 1 },
  { pts: [P(-0.8, leafT), P(-0.8, AG.bus), P(0.8, AG.bus), P(0.8, leafT)], to: 2 },
  { pts: [P(0.8, leafT), P(0.8, AG.bus), P(0, AG.bus), P(0, rootB)], to: 0 },
];
function along(pts: THREE.Vector3[], u: number, out: THREE.Vector3) {
  let total = 0; for (let i = 1; i < pts.length; i++) total += pts[i].distanceTo(pts[i - 1]);
  let d = u * total;
  for (let i = 1; i < pts.length; i++) {
    const l = pts[i].distanceTo(pts[i - 1]);
    if (d <= l) return out.lerpVectors(pts[i - 1], pts[i], l > 0 ? d / l : 0);
    d -= l;
  }
  return out.copy(pts[pts.length - 1]);
}
const LEG_T = 1.25, DWELL = 0.45;
function AgentsModel() {
  const nodes = [AG.root, AG.left, AG.right];
  const mats = useMemo(() => nodes.map((n, i) => edgeMat(n.s[0] / 2, n.s[1] / 2, n.s[2] / 2, { edge: 0.016, glow: 1.6, id: `agent${i}` })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []);
  const pulse = useRef<THREE.Group>(null!);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const W = 0.02;
  const bars: { p: [number, number, number]; s: [number, number, number] }[] = [
    { p: [0, (rootB + AG.bus) / 2, 0], s: [W, rootB - AG.bus, W] },
    { p: [0, AG.bus, 0], s: [1.6 + W, W, W] },
    { p: [-0.8, (AG.bus + leafT) / 2, 0], s: [W, AG.bus - leafT, W] },
    { p: [0.8, (AG.bus + leafT) / 2, 0], s: [W, AG.bus - leafT, W] },
  ];
  useTick((t) => {
    const per = LEG_T + DWELL, cyc = per * LEGS.length;
    const tc = t % cyc, li = Math.floor(tc / per), lt = tc - li * per;
    const leg = LEGS[li];
    const u = Math.min(1, lt / LEG_T);
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    along(leg.pts, e, tmp);
    pulse.current.position.copy(tmp);
    pulse.current.visible = u < 1;
    for (let n = 0; n < 3; n++) {
      // glow flash when the pulse arrives (and a softer echo on the node it left)
      let g = 1.6;
      if (n === leg.to && u >= 1) g += 3.2 * Math.exp(-(lt - LEG_T) * 5);
      const prev = LEGS[(li + LEGS.length - 1) % LEGS.length];
      if (n === prev.to && lt < 0.4) g += 1.4 * Math.exp(-lt * 6);
      const un = edgeUniforms(mats[n]);
      un.uGlow.value = g;
    }
  });
  return (
    <group>
      {nodes.map((n, i) => (
        <mesh key={i} position={n.p as unknown as [number, number, number]} geometry={chamferBox(n.s[0], n.s[1], n.s[2], 0.014)} material={mats[i]} />
      ))}
      {bars.map((b, i) => <mesh key={i} position={b.p} geometry={box(...b.s)} material={glowMat("#9a6516", "bar")} />)}
      <group ref={pulse}>
        <mesh geometry={box(0.055, 0.055, 0.055)} material={glowMat(AMBER_HOT)} />
        <Halo size={0.38} intensity={1.1} />
      </group>
    </group>
  );
}
function Agents() {
  return (
    <>
      <Cam dist={6.4} elev={14} azim={22} target={[0, 0.72, 0]} />
      <Rig />
      <WetFloor />
      <Mirror><AgentsModel /></Mirror>
    </>
  );
}

/* =============================================================================================
 * 6. satellite: boxy body with amber core, gridded solar wings, a thin cold beam to the floor
 * ============================================================================================= */
let _wingMat: THREE.MeshStandardMaterial | null = null;
function wingMat() {
  if (_wingMat) return _wingMat;
  const c = document.createElement("canvas"); c.width = 512; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1a2230"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#6f7f96"; g.lineWidth = 2;
  for (let x = 0; x <= 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 0; y <= 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = "#8b96a6"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 248);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  _wingMat = withReflect(new THREE.MeshStandardMaterial({
    map: t, emissiveMap: t, emissive: new THREE.Color("#3a465a"), metalness: 0.35, roughness: 0.4, envMapIntensity: 1.4,
  }), "wing");
  return _wingMat;
}
const SAT = { y: 1.3, bw: 0.36, bh: 0.44, bd: 0.36 };
function SatelliteModel() {
  const g = useRef<THREE.Group>(null!);
  const body = edgeMat(SAT.bw / 2, SAT.bh / 2, SAT.bd / 2, { edge: 0.016 });
  useTick((t) => {
    g.current.rotation.y = -0.6 + t * THREE.MathUtils.degToRad(7);
    g.current.position.y = SAT.y + Math.sin(t * 0.9) * 0.025;
  });
  const wing = (side: number) => (
    <group position-x={side * 0.2}>
      <mesh rotation-z={Math.PI / 2} position-x={side * 0.08} material={metalMat("#5d636c", 0.4)}>
        <cylinderGeometry args={[0.012, 0.012, 0.16, 8]} />
      </mesh>
      <mesh position-x={side * 0.6} rotation-x={-0.35} geometry={box(0.84, 0.34, 0.012)} material={wingMat()} />
    </group>
  );
  return (
    <group ref={g} position-y={SAT.y}>
      <mesh geometry={chamferBox(SAT.bw, SAT.bh, SAT.bd, 0.014)} material={body} />
      {[1, -1].map((s) => (
        <mesh key={s} position-z={s * (SAT.bd / 2 + 0.002)} rotation-y={s > 0 ? 0 : Math.PI} material={glowMat(AMBER)}>
          <planeGeometry args={[0.15, 0.24]} />
        </mesh>
      ))}
      {wing(1)}{wing(-1)}
      {/* antenna */}
      <mesh position-y={SAT.bh / 2 + 0.09} material={metalMat("#5d636c", 0.4)}>
        <cylinderGeometry args={[0.008, 0.008, 0.18, 6]} />
      </mesh>
      <mesh position-y={SAT.bh / 2 + 0.18} geometry={box(0.03, 0.03, 0.03)} material={glowMat(AMBER_HOT)} />
      {/* emitter under the body */}
      <mesh position-y={-SAT.bh / 2 - 0.02} geometry={box(0.1, 0.04, 0.1)} material={metalMat("#2a2e34", 0.5)} />
    </group>
  );
}
function SatBeam() {
  const m = useMemo(() => makeBeamMat("#a9c8ff", 0.9, 1.0, 0.4), []);
  const top = SAT.y - SAT.bh / 2 - 0.04;
  return (
    <mesh position-y={top / 2} material={m} renderOrder={4}>
      <cylinderGeometry args={[0.022, 0.11, top, 24, 1, true]} />
    </mesh>
  );
}
function Satellite() {
  return (
    <>
      <Cam dist={6.4} elev={15} azim={26} target={[0, 0.78, 0]} />
      <Rig />
      <WetFloor />
      <FloorSpot color="#a9c8ff" intensity={0.55} radius={0.32} />
      <Mirror><SatelliteModel /><SatBeam /></Mirror>
    </>
  );
}

/* =============================================================================================
 * 7. pulse: an amber heartbeat trace scrolling left like a monitor, just above the floor
 * ============================================================================================= */
const PL = { base: 0.34, period: 1.3, speed: 0.42, left: -1.25, right: 1.05 };
function beat(x: number) {
  const u = ((x % PL.period) + PL.period) % PL.period;
  const k: [number, number][] = [[0, 0], [0.62, 0], [0.67, 0.6], [0.725, -0.15], [0.77, 0], [PL.period, 0]];
  for (let i = 1; i < k.length; i++) if (u <= k[i][0]) {
    const a = k[i - 1], b = k[i]; return a[1] + (b[1] - a[1]) * ((u - a[0]) / (b[0] - a[0]));
  }
  return 0;
}
class BeatCurve extends THREE.Curve<THREE.Vector3> {
  constructor(private x0: number, private x1: number) { super(); this.arcLengthDivisions = 3000; }
  getPoint(u: number, out = new THREE.Vector3()) { const x = this.x0 + (this.x1 - this.x0) * u; return out.set(x, beat(x), 0); }
}
function traceMat(color: THREE.Color, opacity: number, key: string) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const uniforms = { uL: { value: PL.left }, uR: { value: PL.right } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uL; uniform float uR;")
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>
if (vVgW.x > uR) discard;
gl_FragColor *= smoothstep(uL, uL + 0.55, vVgW.x) * (0.55 + 0.45 * smoothstep(uL + 0.6, uR, vVgW.x));`);
  };
  return withReflect(m, key);
}
function PulseModel() {
  const g = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const { core, glow } = useMemo(() => {
    const curve = new BeatCurve(PL.left - 0.05, PL.right + PL.period + 0.05);
    return { core: new THREE.TubeGeometry(curve, 420, 0.011, 5, false), glow: new THREE.TubeGeometry(curve, 280, 0.038, 4, false) };
  }, []);
  const coreMat = useMemo(() => traceMat(new THREE.Color("#ffc65a"), 1, "trace-core"), []);
  const glowMat_ = useMemo(() => traceMat(new THREE.Color("#ff9e1f"), 0.28, "trace-glow"), []);
  useTick((t) => {
    const o = (t * PL.speed) % PL.period;
    g.current.position.x = -o;
    head.current.position.set(PL.right, PL.base + beat(PL.right + o), 0);
  });
  return (
    <group>
      <group ref={g} position-y={PL.base}>
        <mesh geometry={core} material={coreMat} />
        <mesh geometry={glow} material={glowMat_} />
      </group>
      <group ref={head}>
        <mesh material={glowMat(AMBER_HOT, "head")}><sphereGeometry args={[0.026, 12, 8]} /></mesh>
        <Halo size={0.36} intensity={1.0} />
      </group>
      {/* low plinth rail the trace stands over */}
      <mesh position={[-0.1, 0.03, -0.02]} geometry={chamferBox(2.5, 0.06, 0.16, 0.01)} material={edgeMat(1.25, 0.03, 0.08, { edge: 0.012 })} />
    </group>
  );
}
function Pulse() {
  return (
    <>
      <Cam dist={6.2} elev={12} azim={18} target={[0, 0.5, 0]} />
      <Rig />
      <WetFloor />
      <Mirror><PulseModel /></Mirror>
    </>
  );
}

/* =============================================================================================
 * 8. minihall: a ring wall of dark concrete with ribs, a cold beam falling onto an amber root
 * ============================================================================================= */
const MH = { r: 1.0, h: 0.34, t: 0.06, ribs: 28 };
let _concrete: THREE.MeshStandardMaterial | null = null;
function concreteMat() {
  if (_concrete) return _concrete;
  const t = tex();
  _concrete = withReflect(new THREE.MeshStandardMaterial({
    color: "#7d838c", map: t.concreteColor, normalMap: t.concreteNormal, normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: 0.82, metalness: 0.05, envMapIntensity: 0.7, side: THREE.DoubleSide,
  }), "concrete");
  return _concrete;
}
function MiniHallModel() {
  const ribs = useMemo(() => Array.from({ length: MH.ribs }, (_, i) => (i / MH.ribs) * TAU), []);
  const rib = metalMat("#363b43", 0.5);
  const dot = useRef<THREE.Mesh>(null!);
  const haloMat = useRef<THREE.ShaderMaterial | null>(null);
  const setHalo = useMemo(() => (m: THREE.ShaderMaterial) => { haloMat.current = m; }, []);
  useTick((t) => {
    const p = 0.85 + 0.15 * Math.sin(t * 2.0);
    if (haloMat.current) haloMat.current.uniforms.uInt.value = 1.5 * p;
  });
  return (
    <group>
      <mesh position-y={MH.h / 2} material={concreteMat()}>
        <cylinderGeometry args={[MH.r, MH.r, MH.h, 72, 1, true]} />
      </mesh>
      <mesh position-y={MH.h / 2} material={concreteMat()}>
        <cylinderGeometry args={[MH.r - MH.t, MH.r - MH.t, MH.h, 72, 1, true]} />
      </mesh>
      <mesh position-y={MH.h} rotation-x={-Math.PI / 2} material={concreteMat()}>
        <ringGeometry args={[MH.r - MH.t, MH.r, 72]} />
      </mesh>
      {ribs.map((a, i) => (
        <group key={i} rotation-y={a}>
          <mesh position={[0, MH.h / 2, MH.r + 0.008]} geometry={box(0.022, MH.h, 0.018)} material={rib} />
          <mesh position={[0, MH.h / 2, MH.r - MH.t - 0.008]} geometry={box(0.018, MH.h, 0.016)} material={rib} />
        </group>
      ))}
      {/* inner floor: dark, slightly glossy */}
      <mesh position-y={0.006} rotation-x={-Math.PI / 2} material={metalMat("#15191e", 0.28)}>
        <circleGeometry args={[MH.r - MH.t, 64]} />
      </mesh>
      <mesh ref={dot} position-y={0.05} material={glowMat(AMBER_HOT, "root")}><sphereGeometry args={[0.045, 14, 10]} /></mesh>
      <Halo position-y={0.06} size={0.6} intensity={1.5} onMat={setHalo} />
    </group>
  );
}
function HallBeam() {
  const m = useMemo(() => makeBeamMat("#b4cdf5", 0.7, 0.9, 0.35, 1.0), []);
  const h = 2.0;
  return (
    <mesh position-y={h / 2} material={m} renderOrder={4}>
      <cylinderGeometry args={[0.035, 0.085, h, 24, 1, true]} />
    </mesh>
  );
}
function MiniHall() {
  return (
    <>
      <Cam dist={6.2} elev={30} azim={20} target={[0, 0.42, 0]} />
      <Rig />
      <WetFloor />
      <Mirror><MiniHallModel /></Mirror>
      <HallBeam />
      <FloorSpot color="#b4cdf5" intensity={0.3} radius={0.3} y={0.01} />
    </>
  );
}

export const VIGNETTES: Record<string, ComponentType> = {
  hashblock: HashBlock,
  widget: Widget,
  syncpipe: SyncPipe,
  ladder: Ladder,
  agents: Agents,
  satellite: Satellite,
  pulse: Pulse,
  minihall: MiniHall,
};
export const VIGNETTE_NAMES = Object.keys(VIGNETTES);
