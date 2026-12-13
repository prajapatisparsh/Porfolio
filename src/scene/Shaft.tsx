"use client";
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Text } from "@react-three/drei";
import { useTex } from "./useTex";
import { useHall } from "@/lib/store";
import { makeEdgeMaterial } from "./edgeMaterial";

// "Look underneath": a shaft under the plinth. Two lids slide apart, the camera descends past
// one ring of light per layer of the stack; only the deepest ring (the Bitcoin anchor) is amber.
export const SHAFT = { r: 1.7, depth: 15, rings: [1.6, 4.2, 6.8, 9.4, 12.0] };

// open can be a getter, read each frame, so the dive doesn't re-render the scene on every scroll event
export function Shaft({ open = 0 }: { open?: number | (() => number) }) {
  const [wcol, wnor] = useTex(["/tex/wall_color.jpg", "/tex/wall_normal.jpg"]);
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
  const [br, bn] = useTex(["/tex/brushed_rough.jpg", "/tex/brushed_normal.jpg"]);
  const block = useMemo(() => makeEdgeMaterial({ half: new THREE.Vector3(0.6, 0.18, 0.14), edge: 0.022, glow: 0.9, roughnessMap: br, normalMap: bn }), [br, bn]);
  const hashes = useHall((s) => s.hashes);
  const collar = useRef<THREE.Group>(null!);
  const pit = useRef<THREE.Group>(null!);
  const openRef = useRef(open); openRef.current = open;
  useFrame(() => {
    const o = typeof openRef.current === "function" ? openRef.current() : openRef.current;
    const v = THREE.MathUtils.smoothstep(o, 0, 0.6); collar.current.visible = v > 0.01; collar.current.scale.set(1, v, 1);
    // everything in the pit sits under the solid floor until the hatch opens (and the floor's mirror clips below it), so
    // drawing it then only cost ~35 draw calls in each pass and in the shadow map. Its two lights stay on: they light the hall.
    pit.current.visible = o > 0;
  });
  const bolts = useMemo(() => Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2), []);
  return (
    <group>
      {/* bolted collar, rises out of the floor as the iris opens */}
      <group ref={collar}>
      <mesh material={steel} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}><ringGeometry args={[SHAFT.r, SHAFT.r + 0.28, 96]} /></mesh>
      {bolts.map((a) => <mesh key={a} material={steel} position={[Math.cos(a) * (SHAFT.r + 0.14), 0.03, Math.sin(a) * (SHAFT.r + 0.14)]}><cylinderGeometry args={[0.035, 0.035, 0.03, 8]} /></mesh>)}
      </group>
      {/* shaft */}
      <group ref={pit}>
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
      {/* the signed root, anchored: the same block as the hall's root, lying face up on the platform */}
      <group position={[0, -SHAFT.depth + 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <RoundedBox args={[1.2, 0.36, 0.28]} radius={0.02} smoothness={1} material={block} />
        <group position={[-0.5, 0, 0.142]}>
          <Text font="/fonts/GeistMono-500.ttf" fontSize={0.05} anchorX="left" anchorY="bottom" position={[0, 0.03, 0]} color="#8d97a5" sdfGlyphSize={128}>root · anchored on Bitcoin</Text>
          <Text font="/fonts/GeistMono-500.ttf" fontSize={0.075} anchorX="left" anchorY="top" color="#e8c98d" sdfGlyphSize={128}>{hashes ? `${hashes.signed.slice(0, 10)}…${hashes.signed.slice(-10)}` : "··········…··········"}</Text>
        </group>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -SHAFT.depth + 0.002, 0]}><circleGeometry args={[SHAFT.r, 48]} /><meshStandardMaterial color="#0c0f13" roughness={0.6} /></mesh>
      </group>
      <pointLight position={[0, -SHAFT.depth + 1.5, 0]} intensity={3} distance={5} color="#ffb224" />
      <pointLight position={[0, -6, 0]} intensity={6} distance={10} color="#b9c9e0" />
    </group>
  );
}
