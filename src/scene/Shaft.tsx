"use client";
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { makeEdgeMaterial } from "./edgeMaterial";

// "Look underneath": a shaft under the plinth. Two lids slide apart, the camera descends past
// one ring of light per layer of the stack; only the deepest ring (the Bitcoin anchor) is amber.
export const SHAFT = { r: 1.7, depth: 15, rings: [1.6, 4.2, 6.8, 9.4, 12.0] };

export function Shaft({ open = 0 }: { open?: number }) {
  const [wcol, wnor] = useTexture(["/tex/wall_color.jpg", "/tex/wall_normal.jpg"]);
  const wall = useMemo(() => {
    const c = wcol.clone(), n = wnor.clone();
    for (const t of [c, n]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 5); t.needsUpdate = true; }
    c.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: c, normalMap: n, color: "#9aa3ad", roughness: 1, side: THREE.BackSide, emissiveMap: c, emissive: new THREE.Color("#22282f") });
  }, [wcol, wnor]);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4d5761", metalness: 0.9, roughness: 0.35, envMapIntensity: 1.3 }), []);
  const lidMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#20262d", metalness: 0.7, roughness: 0.45 }), []);
  const ringCold = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#dbe8ff").multiplyScalar(2.4), toneMapped: false }), []);
  const ringAmber = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb224").multiplyScalar(2.2), toneMapped: false }), []);
  const block = useMemo(() => makeEdgeMaterial({ half: new THREE.Vector3(0.45, 0.14, 0.25), edge: 0.03, glow: 1.2 }), []);
  const lidL = useRef<THREE.Mesh>(null!), lidR = useRef<THREE.Mesh>(null!);
  useFrame(() => {
    const s = THREE.MathUtils.smoothstep(open, 0, 1) * (SHAFT.r + 0.2);
    lidL.current.position.x = -s; lidR.current.position.x = s;
  });
  const bolts = useMemo(() => Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2), []);
  return (
    <group>
      {/* lids (two halves of a disc), flush with the floor */}
      <mesh ref={lidL} material={lidMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}><circleGeometry args={[SHAFT.r, 48, Math.PI / 2, Math.PI]} /></mesh>
      <mesh ref={lidR} material={lidMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}><circleGeometry args={[SHAFT.r, 48, -Math.PI / 2, Math.PI]} /></mesh>
      {/* bolted collar */}
      <mesh material={steel} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}><ringGeometry args={[SHAFT.r, SHAFT.r + 0.28, 96]} /></mesh>
      {bolts.map((a) => <mesh key={a} material={steel} position={[Math.cos(a) * (SHAFT.r + 0.14), 0.03, Math.sin(a) * (SHAFT.r + 0.14)]}><cylinderGeometry args={[0.035, 0.035, 0.03, 8]} /></mesh>)}
      {/* shaft */}
      <mesh material={wall} position={[0, -SHAFT.depth / 2, 0]}><cylinderGeometry args={[SHAFT.r, SHAFT.r, SHAFT.depth, 64, 1, true]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2).map((a) => (
        <mesh key={a} material={steel} position={[Math.cos(a) * (SHAFT.r - 0.06), -SHAFT.depth / 2, Math.sin(a) * (SHAFT.r - 0.06)]} rotation={[0, -a, 0]}>
          <boxGeometry args={[0.08, SHAFT.depth, 0.14]} />
        </mesh>
      ))}
      {SHAFT.rings.map((d, i) => (
        <mesh key={d} material={i === SHAFT.rings.length - 1 ? ringAmber : ringCold} position={[0, -d, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[SHAFT.r - 0.1 - i * 0.06, 0.012, 6, 128]} />
        </mesh>
      ))}
      {/* platform and the anchored block at the bottom */}
      <mesh material={lidMat} position={[0, -SHAFT.depth + 0.05, 0]}><boxGeometry args={[1.3, 0.1, 1.3]} /></mesh>
      <mesh material={block} position={[0, -SHAFT.depth + 0.25, 0]}><boxGeometry args={[0.9, 0.28, 0.5]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -SHAFT.depth + 0.002, 0]}><circleGeometry args={[SHAFT.r, 48]} /><meshStandardMaterial color="#0c0f13" roughness={0.6} /></mesh>
      <pointLight position={[0, -SHAFT.depth + 1.5, 0]} intensity={3} distance={5} color="#ffb224" />
      <pointLight position={[0, -6, 0]} intensity={6} distance={10} color="#b9c9e0" />
    </group>
  );
}
