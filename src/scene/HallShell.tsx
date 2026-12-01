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
    pts.push(new THREE.Vector2(r0 + (R - r0) * Math.cos(a), H + (T - H) * Math.sin(a)));
  }
  return pts;
}

// Sweep a rectangular section (w along tangent-normal plane) along a curve in the r-y plane at angle theta.
function ribGeometry(theta: number, inset: number, w: number, d: number) {
  const prof = profile(48, 0.75);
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
  const [col, nor, rou] = useTexture(["/tex/concrete_color.jpg", "/tex/concrete_normal.jpg", "/tex/concrete_rough.jpg"]);
  useMemo(() => {
    for (const t of [col, nor, rou]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 1.6); t.anisotropy = 8; }
    col.colorSpace = THREE.SRGBColorSpace; nor.colorSpace = THREE.NoColorSpace;
  }, [col, nor, rou]);
  const wallGeo = useMemo(() => new THREE.LatheGeometry(profile(48).slice(0, 2), 128), []);
  const domeGeo = useMemo(() => new THREE.LatheGeometry(profile(48).slice(1), 128), []);
  const ribs = useMemo(() => Array.from({ length: 12 }, (_, i) => ribGeometry((i / 12) * Math.PI * 2 + Math.PI / 12, 0.02, 0.13, 0.2)), []);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5b6672", metalness: 0.9, roughness: 0.22, envMapIntensity: 2.2 }), []);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({
    map: col, normalMap: nor, roughnessMap: rou, color: "#7a838d", roughness: 1, metalness: 0, side: THREE.BackSide, envMapIntensity: 0.7, emissiveMap: col, emissive: new THREE.Color("#141a21"),
    normalScale: new THREE.Vector2(2.2, 2.2),
  }), [col, nor, rou]);
  const dome = useMemo(() => new THREE.MeshStandardMaterial({ map: col, normalMap: nor, color: "#2c333b", roughness: 1, side: THREE.BackSide, envMapIntensity: 0.4 }), [col, nor]);
  return (
    <group>
      <mesh geometry={wallGeo} material={concrete} receiveShadow />
      <mesh geometry={domeGeo} material={dome} />
      {/* concrete collar around the oculus */}
      <mesh position={[0, HALL.top + 0.08, 0]}>
        <cylinderGeometry args={[HALL.oculus + 0.05, HALL.oculus + 0.05, 0.22, 96, 1, true]} />
        <meshStandardMaterial color="#58616b" roughness={0.95} side={THREE.BackSide} />
      </mesh>
      {ribs.map((g, i) => <mesh key={i} geometry={g} material={steel} />)}
      {[HALL.wallHeight + 0.02, HALL.wallHeight + 0.75].map((y, i) => {
        const prof = profile(400); const p = prof.find((v) => v.y >= y) ?? prof[prof.length - 1];
        return (
          <mesh key={i} position={[0, p.y, 0]} rotation={[Math.PI / 2, 0, 0]} material={steel}>
            <torusGeometry args={[p.x - 0.12, 0.07, 6, 160]} />
          </mesh>
        );
      })}
      {/* oculus ring and sky */}

      <mesh position={[0, HALL.top + 0.35, 0]}>
        <cylinderGeometry args={[HALL.oculus, HALL.oculus, 0.7, 64, 1, true]} />
        <meshStandardMaterial color="#56606c" roughness={0.9} side={THREE.BackSide} emissive="#9fb7d6" emissiveIntensity={0.12} />
      </mesh>
      <mesh position={[0, HALL.top + 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[HALL.oculus, 64]} />
        <meshBasicMaterial color={new THREE.Color("#cfe4ff").multiplyScalar(4)} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
