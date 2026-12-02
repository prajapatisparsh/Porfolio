"use client";
import * as THREE from "three";
import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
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
const ARCH_C = [2.75, 5.3, 7.55];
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
  const [col, nor, rou, wcol, wnor] = useTexture(["/tex/concrete_color.jpg", "/tex/concrete_normal.jpg", "/tex/concrete_rough.jpg", "/tex/wall_color.jpg", "/tex/wall_normal.jpg"]);
  useMemo(() => {
    for (const t of [col, nor, rou]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 1.6); t.anisotropy = 8; }
    col.colorSpace = THREE.SRGBColorSpace; nor.colorSpace = THREE.NoColorSpace;
    for (const t of [wcol, wnor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(28, 1.15 * SHELL.len / HALL.wallHeight); t.anisotropy = 8; }
    wcol.colorSpace = THREE.SRGBColorSpace; wnor.colorSpace = THREE.NoColorSpace;
  }, [col, nor, rou, wcol, wnor]);
  const shellGeo = useMemo(() => new THREE.LatheGeometry(SHELL.pts, 28), []);
  const ribs = useMemo(() => [...ARCH_C.flatMap((c) => [archGeometry("z", -c, 0.15, 0.22, 0.12), archGeometry("z", c, 0.15, 0.22, 0.12)]), archGeometry("x", -5.3, 0.08, 0.12, 0.1), archGeometry("x", 5.3, 0.08, 0.12, 0.1)], []);
  const steel = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: "#101820", metalness: 0.95, roughness: 0.22, envMapIntensity: 0.5 });
    // glassy rim: edges facing away from the viewer catch a cold highlight, like the acrylic-steel arches in the target
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vWorldY;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWorldY = (modelMatrix * vec4(transformed, 1.0)).y;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vWorldY;").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float rimF = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 7.0);
        totalEmissiveRadiance += vec3(0.51, 0.61, 0.67) * rimF * 0.5 * (1.0 - smoothstep(4.2, 5.4, vWorldY));`);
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
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat shellK = mix(1.0, 0.38, smoothstep(2.6, 6.2, vShellY));\ndiffuseColor.rgb *= shellK;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= shellK;");
  }; }, [concrete]);
  return (
    <group>
      <mesh geometry={shellGeo} material={concrete} receiveShadow />
      {ribs.map((g, i) => <mesh key={i} geometry={g} material={steel} />)}
      {/* oculus ring and sky */}

      <pointLight position={[0, HALL.top - 0.6, 0]} intensity={5} distance={4.5} decay={1.4} color="#c3cdd9" />
      <mesh position={[0, HALL.top + 0.17, 0]}>
        <cylinderGeometry args={[HALL.oculus, HALL.oculus, 0.35, 64, 1, true]} />
        <meshStandardMaterial color="#56606c" roughness={0.9} side={THREE.BackSide} emissive="#9fb7d6" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, HALL.top + 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[HALL.oculus, 64]} />
        <meshBasicMaterial color={new THREE.Color("#d3e8f8").multiplyScalar(1.9)} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
