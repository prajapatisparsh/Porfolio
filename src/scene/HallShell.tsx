"use client";
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { hall } from "@/lib/store";
import { useTex } from "./useTex";
import { HALL, VAULT } from "./shots";

// The hall (r28, Astra review 6): a long barrel-vaulted chamber. Cross-section: vertical walls to VAULT.spring, then a
// rounded superellipse crown at VAULT.crown, extruded along z between two end walls. Calibrated so that, from the
// intact-tree camera, the rib feet land at 8.5 / 20 / 32 % of the frame like the target (cook/ROUNDS.md, r28).
const { halfW: W, spring: H0, crown: HC, p: PW, zBack: ZB, zFront: ZF } = VAULT;
function vaultY(x: number, inset = 0) {
  const a = W - inset, u = Math.min(1, Math.abs(x) / a);
  return H0 + (HC - inset - H0) * Math.pow(Math.max(0, 1 - Math.pow(u, PW)), 1 / PW);
}
// cross-section polyline (x, y) from the left foot over the crown to the right foot
function section(inset = 0, n = 120): [number, number][] {
  const a = W - inset, pts: [number, number][] = [[-a, 0], [-a, H0]];
  for (let i = 1; i < n; i++) { const x = -a + (2 * a * i) / n; pts.push([x, vaultY(x, inset)]); }
  pts.push([a, H0], [a, 0]);
  return pts;
}
function arcLen(pts: [number, number][]) { const acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return acc; }

// Shell: the section extruded along z, UVs in metres so the concrete panels keep their size up the vault.
function shellGeometry() {
  const sec = section(0, 140), acc = arcLen(sec), nz = 60;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nz; j++) { const z = ZB + ((ZF - ZB) * j) / nz;
    for (let i = 0; i < sec.length; i++) { pos.push(sec[i][0], sec[i][1], z); uv.push(z / 2.13, acc[i] / 2.87); } }
  const S = sec.length;
  for (let j = 0; j < nz; j++) for (let i = 0; i < S - 1; i++) { const a = j * S + i, b = a + 1, c = a + S, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// End walls: the section outline filled flat.
function endWall(z: number) {
  const sh = new THREE.Shape(); const sec = section(0, 80); sh.moveTo(sec[0][0], sec[0][1]); sec.slice(1).forEach(([x, y]) => sh.lineTo(x, y));
  const g = new THREE.ShapeGeometry(sh); g.translate(0, 0, z);
  const uv = g.attributes.uv as THREE.BufferAttribute, p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.13, p.getY(i) / 2.87);
  return g;
}
// A transverse rib that follows the vault (inset slightly), swept with a w x d box section, flat-shaded.
function rib(z: number, w: number, d: number) {
  const pts = section(0.1, 100), pos: number[] = [], idx: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const pp = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], pr = pts[Math.max(i - 1, 0)];
    const tu = q[0] - pr[0], ty = q[1] - pr[1]; const tl = Math.hypot(tu, ty) || 1; const nu = ty / tl, ny = -tu / tl; // inward
    for (const [s, t] of [[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]] as const) pos.push(pp[0] + nu * t, pp[1] + ny * t, z + s);
  }
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 4; k++) { const a0 = i * 4 + k, b0 = i * 4 + ((k + 1) % 4); idx.push(a0, a0 + 4, b0, b0, a0 + 4, b0 + 4); }
  const g0 = new THREE.BufferGeometry(); g0.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g0.setIndex(idx);
  const g = g0.toNonIndexed(); g.computeVertexNormals(); return g;
}
// Intermittent cold highlight along a rib's inner front edge: broken into segments of varying brightness (Astra r28).
function ribGlint(z: number, w: number, d: number, seed: number) {
  const pts = section(0.1 + d, 160), N = pts.length - 1, pos: number[] = [], col: number[] = [], idx: number[] = [], s = 0.016;
  for (let i = 0; i <= N; i++) {
    const t = i / N, [x, y] = pts[i];
    // glints only on the shoulders (about a third of the arc), varying ±25 %
    const shoulder = Math.exp(-Math.pow((t - 0.27) / 0.09, 2)) + Math.exp(-Math.pow((t - 0.73) / 0.09, 2));
    const seg = Math.min(1, shoulder) * (0.75 + 0.25 * Math.sin(t * 37 + seed));
    const k = Math.max(0, (0.3 + 0.7 * Math.pow(Math.sin(Math.PI * t), 0.5)) * seg * Math.min(1, y / 1.4)) * 0.55;
    for (const [dx, dy] of [[-s, -s], [s, -s], [s, s], [-s, s]]) { pos.push(x + dx * 0.5, y + dy * 0.5, z + w / 2 + 0.006); col.push(k, k * 1.04, k * 1.1); }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a0 = i * 4 + k, b0 = i * 4 + ((k + 1) % 4); idx.push(a0, a0 + 4, b0, b0, a0 + 4, b0 + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}

export function HallShell() {
  const [rou, wcol, wnor] = useTex(["/tex/concrete_rough.jpg", "/tex/wall_color.jpg", "/tex/wall_normal.jpg"]);
  useMemo(() => {
    for (const t of [rou, wcol, wnor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
    wcol.colorSpace = THREE.SRGBColorSpace; wnor.colorSpace = THREE.NoColorSpace;
  }, [rou, wcol, wnor]);
  const shellGeo = useMemo(() => shellGeometry(), []);
  const ends = useMemo(() => [endWall(ZB), endWall(ZF)], []);
  const ribs = useMemo(() => VAULT.ribs.map((z) => rib(z, 0.26, 0.32)), []);
  const glints = useMemo(() => VAULT.ribs.map((z, i) => { const g = ribGlint(z, 0.26, 0.32, i * 1.9 + 0.7); if (z < -5) { const c = g.attributes.color as THREE.BufferAttribute; for (let k = 0; k < c.array.length; k++) (c.array as Float32Array)[k] *= 0.5; } return g; }), []);
  const glintMat = useMemo(() => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color("#a6bccd").multiplyScalar(1.7) }), []);
  const steel = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: "#19232d", metalness: 0.95, roughness: 0.26, envMapIntensity: 0.65 });
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float rimF = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 7.0);
        totalEmissiveRadiance += vec3(0.51, 0.61, 0.67) * rimF * 0.4;`);
    };
    m.customProgramCacheKey = () => "hall-steel";
    return m;
  }, []);
  const concrete = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      map: wcol, normalMap: wnor, roughnessMap: rou, color: "#8c96a1", roughness: 1, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.18,
      emissiveMap: wcol, emissive: new THREE.Color("#1f2b3a"), normalScale: new THREE.Vector2(2.0, 2.0),
    });
    // darker with height (no hard wall/ceiling line), vertical weathering streaks, and the skylight cut through the crown
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vShellW;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvShellW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vShellW;
float sh1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float sn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(sh1(i),sh1(i+vec2(1,0)),f.x),mix(sh1(i+vec2(0,1)),sh1(i+vec2(1,1)),f.x),f.y); }`)
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
{ vec2 q = vec2(vShellW.x / ${VAULT.sky.rx.toFixed(3)}, (vShellW.z - (${VAULT.sky.z.toFixed(3)})) / ${VAULT.sky.rz.toFixed(3)}); if (vShellW.y > ${(HC - 0.8).toFixed(3)} && dot(q, q) < 1.0) discard; }`)
        .replace("#include <color_fragment>", `#include <color_fragment>
float along = abs(vShellW.x) > ${(W - 0.05).toFixed(3)} ? vShellW.z : vShellW.x;
float streak = smoothstep(0.45, 0.85, sn(vec2(along * 1.7, vShellW.y * 0.22)) * 0.7 + sn(vec2(along * 5.0, vShellW.y * 0.6)) * 0.3);
float rear = mix(1.0, mix(0.45, 0.85, smoothstep(4.0, 5.9, abs(vShellW.x))), smoothstep(-4.5, -10.0, vShellW.z)); // back bay darker, side walls kept
float shellK = mix(1.0, 0.22, smoothstep(3.0, 5.6, vShellW.y)) * (1.0 - 0.28 * streak) * rear;
diffuseColor.rgb *= shellK;`)
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= shellK;");
    };
    m.customProgramCacheKey = () => "hall-concrete";
    return m;
  }, [wcol, wnor, rou]);
  const { z: SZ, rx: SRX, rz: SRZ } = VAULT.sky;
  // during the dive the camera looks down at the wet floor, which mirrors the skylight as a white blob:
  // dim the skylight itself (the floor keeps its reflections)
  const skyMat = useRef<THREE.MeshBasicMaterial>(null!), throatMat = useRef<THREE.MeshStandardMaterial>(null!);
  const SKY = useMemo(() => new THREE.Color("#d5e9f9").multiplyScalar(1.25), []);
  useFrame(() => {
    const k = 1 - THREE.MathUtils.smoothstep(hall.get().dive, 0.04, 0.16);
    if (skyMat.current) skyMat.current.color.copy(SKY).multiplyScalar(k);
    if (throatMat.current) throatMat.current.emissiveIntensity = 0.34 * k;
  });
  return (
    <group>
      <mesh geometry={shellGeo} material={concrete} receiveShadow />
      {ends.map((g, i) => <mesh key={`e${i}`} geometry={g} material={concrete} />)}
      {ribs.map((g, i) => <mesh key={i} geometry={g} material={steel} />)}
      {glints.map((g, i) => <mesh key={`g${i}`} geometry={g} material={glintMat} />)}
      {/* skylight: a recessed elliptical opening through thick concrete, lit inner surface, sky beyond */}
      <mesh position={[0, HC + 0.25, SZ]} scale={[SRX, 1, SRZ]}>
        <cylinderGeometry args={[1, 1, 0.55, 64, 1, true]} />
        <meshStandardMaterial ref={throatMat} color="#56626e" roughness={0.9} side={THREE.BackSide} emissive="#9fbbd0" emissiveIntensity={0.34} />
      </mesh>
      <mesh position={[0, HC + 0.5, SZ]} rotation={[Math.PI / 2, 0, 0]} scale={[SRX, SRZ, 1]}>
        <circleGeometry args={[1, 64]} />
        <meshBasicMaterial ref={skyMat} color={SKY} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
