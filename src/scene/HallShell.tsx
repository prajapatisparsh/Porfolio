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
    const c = Math.cos(a), s2 = Math.sin(a); pts.push(new THREE.Vector2(r0 + (R - r0) * Math.sign(c) * Math.pow(Math.abs(c), 0.8), H + (T - H) * Math.pow(s2, 0.75)));
  }
  return pts;
}

// Sweep a rectangular section (w along tangent-normal plane) along a curve in the r-y plane at angle theta.
function ribGeometry(theta: number, inset: number, w: number, d: number) {
  const prof = profile(48, 2.6);
  const pos: number[] = [], idx: number[] = [];
  const dir = new THREE.Vector3(Math.cos(theta), 0, Math.sin(theta));
  const side = new THREE.Vector3(-Math.sin(theta), 0, Math.cos(theta));
  for (let i = 0; i < prof.length; i++) {
    const p = prof[i], q = prof[Math.min(i + 1, prof.length - 1)], pr = prof[Math.max(i - 1, 0)];
    const tr = q.x - pr.x, ty = q.y - pr.y; const tl = Math.hypot(tr, ty) || 1;
    const nr = ty / tl, ny = -tr / tl; // inward normal in r-y plane (points to axis/down)
    const base = new THREE.Vector3().addScaledVector(dir, p.x - inset * nr * 0 - inset).setY(p.y - inset * ny * 0);
    const inward = new THREE.Vector3().addScaledVector(dir, -nr).setY(-ny).normalize();
    const c = [[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]];
    for (const [s, t] of c) {
      const v = base.clone().addScaledVector(side, s).addScaledVector(inward, t);
      pos.push(v.x, v.y, v.z);
    }
  }
  for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < 4; k++) {
    const a = i * 4 + k, b = i * 4 + ((k + 1) % 4), c2 = a + 4, d2 = b + 4;
    idx.push(a, c2, b, b, c2, d2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function HallShell() {
  const [col, nor, rou, wcol, wnor] = useTexture(["/tex/concrete_color.jpg", "/tex/concrete_normal.jpg", "/tex/concrete_rough.jpg", "/tex/wall_color.jpg", "/tex/wall_normal.jpg"]);
  useMemo(() => {
    for (const t of [col, nor, rou]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 1.6); t.anisotropy = 8; }
    col.colorSpace = THREE.SRGBColorSpace; nor.colorSpace = THREE.NoColorSpace;
    for (const t of [wcol, wnor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 1.15); t.anisotropy = 8; }
    wcol.colorSpace = THREE.SRGBColorSpace; wnor.colorSpace = THREE.NoColorSpace;
  }, [col, nor, rou, wcol, wnor]);
  const wallGeo = useMemo(() => new THREE.LatheGeometry(profile(48).slice(0, 2), 128), []);
  const domeGeo = useMemo(() => new THREE.LatheGeometry(profile(48).slice(1), 128), []);
  const ribs = useMemo(() => Array.from({ length: 12 }, (_, i) => ribGeometry((i / 12) * Math.PI * 2 + Math.PI / 12, 0.02, 0.14, 0.24)), []);
  const steel = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: "#4f5964", metalness: 0.95, roughness: 0.3, envMapIntensity: 1.0 });
    // glassy rim: edges facing away from the viewer catch a cold highlight, like the acrylic-steel arches in the target
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vWorldY;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWorldY = (modelMatrix * vec4(transformed, 1.0)).y;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vWorldY;").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float rimF = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 4.0);
        totalEmissiveRadiance += vec3(0.55, 0.66, 0.8) * rimF * 0.32 * (1.0 - smoothstep(4.2, 5.4, vWorldY));`);
    };
    return m;
  }, []);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({
    map: wcol, normalMap: wnor, roughnessMap: rou, color: "#8c96a1", roughness: 1, metalness: 0, side: THREE.BackSide, envMapIntensity: 0.6, emissiveMap: wcol, emissive: new THREE.Color("#1b1f25"),
    normalScale: new THREE.Vector2(1.6, 1.6),
  }), [wcol, wnor, rou]);
  const dome = useMemo(() => new THREE.MeshStandardMaterial({ map: col, normalMap: nor, color: "#323a43", roughness: 1, side: THREE.BackSide, envMapIntensity: 0.35 }), [col, nor]);
  return (
    <group>
      <mesh geometry={wallGeo} material={concrete} receiveShadow />
      <mesh geometry={domeGeo} material={dome} />
      {/* concrete collar around the oculus */}
      <mesh position={[0, HALL.top - 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[HALL.oculus + 0.04, HALL.oculus + 0.42, 96]} />
        <meshStandardMaterial color="#4b545e" roughness={0.9} side={THREE.DoubleSide} map={col} />
      </mesh>
      {ribs.map((g, i) => <mesh key={i} geometry={g} material={steel} />)}
      {[HALL.wallHeight + 0.02, HALL.wallHeight + 1.2, -1].map((y, i) => {
        const prof = profile(400); const p = y < 0 ? new THREE.Vector2(HALL.oculus + 2.6 + 0.12, prof.find((v) => v.x <= HALL.oculus + 2.6)?.y ?? HALL.top) : prof.find((v) => v.y >= y) ?? prof[prof.length - 1];
        return (
          <mesh key={i} position={[0, p.y, 0]} rotation={[Math.PI / 2, 0, 0]} material={steel}>
            <torusGeometry args={[p.x - 0.12, 0.07, 6, 160]} />
          </mesh>
        );
      })}
      {/* oculus ring and sky */}

      <pointLight position={[0, HALL.top - 0.6, 0]} intensity={5} distance={4.5} decay={1.4} color="#c3cdd9" />
      <mesh position={[0, HALL.top + 0.35, 0]}>
        <cylinderGeometry args={[HALL.oculus, HALL.oculus, 0.7, 64, 1, true]} />
        <meshStandardMaterial color="#56606c" roughness={0.9} side={THREE.BackSide} emissive="#9fb7d6" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, HALL.top + 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[HALL.oculus, 64]} />
        <meshBasicMaterial color={new THREE.Color("#c8d4e2").multiplyScalar(1.9)} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
