"use client";
import * as THREE from "three";
import { useMemo } from "react";
import { useTex } from "./useTex";
import { HALL } from "./shots";

// Profile of the room in (r, y): vertical wall, then a shallow dome that curves in to the oculus ring.
function profile(steps = 40, stopAt = 0) {
  const { radius: R, wallHeight: H, top: T } = HALL; const r0 = HALL.oculus + stopAt;
  const pts: THREE.Vector2[] = [new THREE.Vector2(R, 0), new THREE.Vector2(R, H)];
  for (let i = 1; i <= steps; i++) {
    const a = (i / steps) * Math.PI / 2;
    const c = Math.cos(a), s2 = Math.sin(a); pts.push(new THREE.Vector2(r0 + (R - r0) * Math.sign(c) * Math.pow(Math.abs(c), 0.8), H + (T - H) * Math.pow(s2, 0.6)));
  }
  return pts;
}

// Height of the room surface at horizontal distance r from the axis (wall below R, dome above).
const PROF = profile(400);
function surfY(r: number) {
  for (let i = PROF.length - 1; i > 0; i--) { const a = PROF[i], b = PROF[i - 1]; if (r >= a.x && r <= b.x) { const t = (r - a.x) / (b.x - a.x || 1); return a.y + (b.y - a.y) * t; } }
  return HALL.top;
}
// Transverse arch: the curve where the plane {axis = c} meets the wall and vault, swept with a w x d box section.
// Seen from inside, parallel arches recede like the ribs of a barrel-vaulted tunnel.
function archGeometry(axis: "x" | "z", c: number, w: number, d: number, inset: number) {
  const R = HALL.radius - inset; const s = Math.sqrt(R * R - c * c);
  const pts: [number, number][] = [[-s, 0], [-s, HALL.wallHeight]];
  const N = 90;
  for (let i = 1; i < N; i++) { const u = -s + (2 * s * i) / N; const r = Math.hypot(u, c) + inset; const y = Math.min(surfY(Math.min(r, HALL.radius)), HALL.top) - inset * 0.6; if (y > HALL.wallHeight) pts.push([u, y]); }
  pts.push([s, HALL.wallHeight], [s, 0]);
  const pos: number[] = [], idx: number[] = [];
  const toW = (u: number, y: number, off: number) => axis === "z" ? new THREE.Vector3(u, y, c + off) : new THREE.Vector3(c + off, y, u);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], pr = pts[Math.max(i - 1, 0)];
    const tu = q[0] - pr[0], ty = q[1] - pr[1]; const tl = Math.hypot(tu, ty) || 1;
    const nu = ty / tl, ny = -tu / tl; // inward normal in the arch plane
    for (const [a, b] of [[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]] as const) { const v = toW(p[0] + nu * b, p[1] + ny * b, a); pos.push(v.x, v.y, v.z); }
  }
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + ((k + 1) % 4); idx.push(a, a + 4, b, b, a + 4, b + 4); }
  const g0 = new THREE.BufferGeometry(); g0.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g0.setIndex(idx);
  const g = g0.toNonIndexed(); g.computeVertexNormals(); // flat faces: a machined box section, not a round pipe
  return g;
}
// Free-standing nave arches (Astra review 5): tall, rounded, springing from the floor, so the hall reads as a vaulted
// chamber rather than a low tunnel. Profile: vertical legs to h0, then a superellipse crown up to H. [z, half-span, H]
const NAVE: [number, number, number][] = [[3.2, 7.6, 5.5], [-2.6, 5.6, 5.5], [-5.2, 5.4, 5.35], [-7.3, 4.4, 4.9]];
function naveArch(z: number, a: number, Ht: number, w: number, d: number) {
  const h0 = 2.0, p = 2.4, pts: [number, number][] = [[-a, 0], [-a, h0]];
  for (let i = 1; i < 80; i++) { const u = -a + (2 * a * i) / 80; pts.push([u, h0 + (Ht - h0) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u) / a, p)), 1 / p)]); }
  pts.push([a, h0], [a, 0]);
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const pp = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], pr = pts[Math.max(i - 1, 0)];
    const tu = q[0] - pr[0], ty = q[1] - pr[1]; const tl = Math.hypot(tu, ty) || 1; const nu = ty / tl, ny = -tu / tl;
    for (const [s, t] of [[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]] as const) pos.push(pp[0] - nu * t, pp[1] - ny * t, z + s);
  }
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 4; k++) { const a0 = i * 4 + k, b0 = i * 4 + ((k + 1) % 4); idx.push(a0, a0 + 4, b0, b0, a0 + 4, b0 + 4); }
  const g0 = new THREE.BufferGeometry(); g0.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g0.setIndex(idx);
  const g = g0.toNonIndexed(); g.computeVertexNormals(); return g;
}
// A hairline cold highlight running along an arch's inner front edge, brightness varying along its length
// (the glassy steel edges catching the skylight in the target). Vertex colours carry the variation.
function naveHighlight(z: number, a: number, Ht: number, w: number, seed: number) {
  const h0 = 2.0, p = 2.4, N = 120, pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) { const t = i / N; let u: number, y: number;
    if (t < 0.14) { u = -a; y = (t / 0.14) * h0; } else if (t > 0.86) { u = a; y = ((1 - t) / 0.14) * h0; }
    else { u = -a + (2 * a * (t - 0.14)) / 0.72; y = h0 + (Ht - h0) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u) / a, p)), 1 / p); }
    pts.push([u, y]); }
  const pos: number[] = [], col: number[] = [], idx: number[] = [], s = 0.018;
  for (let i = 0; i < pts.length; i++) {
    const t = i / N, [u, y] = pts[i];
    // brighter where the arch faces the skylight (upper legs, shoulders), uneven, fading near the floor
    const k = Math.max(0, (0.25 + 0.75 * Math.pow(Math.sin(Math.PI * t), 0.6)) * (0.55 + 0.45 * Math.sin(t * 23.0 + seed) * Math.sin(t * 7.0 + seed * 2.0)) * Math.min(1, y / 1.2));
    const ix = u === 0 ? 0 : -Math.sign(u) * 0.006;
    for (const [dx, dy] of [[-s, -s], [s, -s], [s, s], [-s, s]]) { pos.push(u + ix + dx * 0.5, y + dy * 0.5, z + w / 2 + 0.006); col.push(k, k * 1.04, k * 1.1); }
  }
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 4; k++) { const a0 = i * 4 + k, b0 = i * 4 + ((k + 1) % 4); idx.push(a0, a0 + 4, b0, b0, a0 + 4, b0 + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}
// One continuous shell (wall flowing into the vault), resampled by arc length so the concrete panels run up into the ceiling.
function resample(pts: THREE.Vector2[], n: number) {
  const acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = acc[acc.length - 1], out: THREE.Vector2[] = [];
  for (let k = 0; k < n; k++) { const d = (k / (n - 1)) * L; let i = 1; while (i < acc.length - 1 && acc[i] < d) i++;
    const t = (d - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1]); out.push(pts[i - 1].clone().lerp(pts[i], t)); }
  return { pts: out, len: L };
}
const SHELL = resample(profile(120), 110);

export function HallShell() {
  const [rou, wcol, wnor] = useTex(["/tex/concrete_rough.jpg", "/tex/wall_color.jpg", "/tex/wall_normal.jpg"]);
  useMemo(() => {
    for (const t of [rou]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 1.6); t.anisotropy = 8; }
    for (const t of [wcol, wnor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(28, 1.15 * SHELL.len / HALL.wallHeight); t.anisotropy = 8; }
    wcol.colorSpace = THREE.SRGBColorSpace; wnor.colorSpace = THREE.NoColorSpace;
  }, [rou, wcol, wnor]);
  const shellGeo = useMemo(() => new THREE.LatheGeometry(SHELL.pts, 28), []);
  const glints = useMemo(() => NAVE.map(([z, a, h], i) => naveHighlight(z, a, h, 0.22, i * 1.7 + 0.4)), []);
  const glintMat = useMemo(() => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color("#9fb6c8").multiplyScalar(1.6), toneMapped: true }), []);
  const ribs = useMemo(() => [...NAVE.map(([z, a, h]) => naveArch(z, a, h, 0.22, 0.3)), archGeometry("x", -5.3, 0.08, 0.12, 0.1), archGeometry("x", 5.3, 0.08, 0.12, 0.1)], []);
  const steel = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: "#101820", metalness: 0.95, roughness: 0.2, envMapIntensity: 1.0 });
    // glassy rim: edges facing away from the viewer catch a cold highlight, like the acrylic-steel arches in the target
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vWorldY;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWorldY = (modelMatrix * vec4(transformed, 1.0)).y;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vWorldY;").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float rimF = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 7.0);
        totalEmissiveRadiance += vec3(0.51, 0.61, 0.67) * rimF * 0.75 * (1.0 - smoothstep(4.2, 5.4, vWorldY));`);
    };
    return m;
  }, []);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({
    map: wcol, normalMap: wnor, roughnessMap: rou, color: "#8c96a1", roughness: 1, metalness: 0, side: THREE.BackSide, envMapIntensity: 0.18, emissiveMap: wcol, emissive: new THREE.Color("#182230"),
    normalScale: new THREE.Vector2(2.0, 2.0),
  }), [wcol, wnor, rou]);
  // the concrete fades into darkness as it climbs into the vault (no hard wall/ceiling line)
  useMemo(() => { concrete.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vShellY;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvShellY = (modelMatrix * vec4(transformed, 1.0)).y;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vShellY;")
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat shellK = mix(1.0, 0.2, smoothstep(2.8, 5.2, vShellY));\ndiffuseColor.rgb *= shellK;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= shellK;");
  }; }, [concrete]);
  return (
    <group>
      <mesh geometry={shellGeo} material={concrete} receiveShadow />
      {ribs.map((g, i) => <mesh key={i} geometry={g} material={steel} />)}
      {glints.map((g, i) => <mesh key={`g${i}`} geometry={g} material={glintMat} />)}
      {/* oculus ring and sky */}

      <pointLight position={[0, HALL.top - 0.6, 0]} intensity={5} distance={4.5} decay={1.4} color="#c3cdd9" />
      <mesh position={[0, HALL.top + 0.17, 0]}>
        <cylinderGeometry args={[HALL.oculus, HALL.oculus, 0.35, 64, 1, true]} />
        <meshStandardMaterial color="#6b7784" roughness={0.85} side={THREE.BackSide} emissive="#9fb7d6" emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[0, HALL.top + 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[HALL.oculus, 64]} />
        <meshBasicMaterial color={new THREE.Color("#a9c8e6").multiplyScalar(1.15)} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
