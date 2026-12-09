"use client";
import * as THREE from "three";
import { reducedMotion } from "@/lib/motion";
import { useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { makeGlass } from "../glass";
import { makeEdgeMaterial } from "../edgeMaterial";
import { GlbMeshLoader } from "../glbMesh";

// Exhibit 2: a chunked SQL Server -> Postgres sync, as two glass pipes with a break between them.
// Amber chunks travel along the left pipe and queue at the cut. When reconnected they flow through.
const R = 0.46, LEN = 5.3, GAP = 0.3, Y = 1.45;

// The stand is one welded solid modelled in Sculta (assets/3d/pipe-stand.sculta, built with `npm run models`):
// bevelled base plate with four bolts through real holes, gussets, column, yoke and a saddle with clamp ears.
// Only its geometry is used; the material stays the hall's tuned steel.
// The two pipe ends at the cut carry Sculta flange collars (assets/3d/pipe-flange.sculta): a bevelled ring with eight bolts.
const STAND_URL = "/models/pipe-stand.glb", FLANGE_URL = "/models/pipe-flange.glb";
const makeSteel = () => new THREE.MeshStandardMaterial({ color: "#6a737d", metalness: 0.95, roughness: 0.28, envMapIntensity: 1.6 });

function Stand({ x }: { x: number }) {
  const steel = useMemo(makeSteel, []);
  const geometry = useLoader(GlbMeshLoader, STAND_URL);
  return <mesh geometry={geometry} material={steel} position={[x, 0, 0]} />;
}

export function Pipes({ connected = false, still = false }: { connected?: boolean; still?: boolean }) {
  const glass = useMemo(() => makeGlass("#d7e6f5", 1.1, 0.035, "pipe"), []);
  const inner = useMemo(() => makeGlass("#d7e6f5", 0.7, 0.022), []);
  const rimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9d6e4", metalness: 0.2, roughness: 0.08, emissive: "#9fb6d2", emissiveIntensity: 0.22 }), []);
  const flangeMat = useMemo(makeSteel, []);
  const flange = useLoader(GlbMeshLoader, FLANGE_URL);
  // amber data chunks: glowing glass blocks with hot bevels and a darker, uneven core
  const N = 8, S = 0.33;
  const chunk = useMemo(() => makeEdgeMaterial({ half: new THREE.Vector3(S / 2, (S * 1.3) / 2, S * 0.45), edge: 0.026, glow: 1.2, base: "#b85b03", metalness: 0.2, roughness: 0.35, amber: "#ffb224", core: "#ed910a", coreGlow: 1.2 }), []);
  const group = useRef<THREE.Group>(null!);
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!still && !reducedMotion()) t.current += dt;
    const kids = group.current.children;
    for (let i = 0; i < N; i++) {
      const base = -GAP / 2 - S / 2 - 0.06 - (N - 1 - i) * (S + 0.035);
      let x = base;
      if (connected) x = ((base + t.current * 0.9 + LEN * 2) % (LEN * 2)) - LEN;
      else x = base - Math.max(0, 0.6 - t.current * 0.4) * (N - i) * 0.1;
      kids[i].position.set(x, Y - 0.07, 0);
    }
  });
  const pipe = (side: -1 | 1) => { const len = side > 0 ? LEN * 0.84 : LEN; return (
    <group position={[side * (GAP / 2 + len / 2), Y, 0]} rotation={[0, 0, Math.PI / 2]}>
      <mesh material={glass}><cylinderGeometry args={[R, R, len, 96, 1, true]} /></mesh>
      <mesh material={inner} scale={[0.95, 1, 0.95]}><cylinderGeometry args={[R, R, len, 96, 1, true]} /></mesh>
      {[-1, 1].map((e) => (
        // the end at the cut is local +side (checked in the S02 still)
        e === side
          ? <mesh key={e} geometry={flange} material={flangeMat} position={[0, e * (len / 2 - 0.02), 0]} />
          : <mesh key={e} material={rimMat} position={[0, e * len / 2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R * 0.985, 0.017, 10, 96]} /></mesh>
      ))}
    </group>
  ); };
  return (
    <group>
      {pipe(-1)}{pipe(1)}
      <group ref={group}>
        {Array.from({ length: N }, (_, i) => (
          <RoundedBox key={i} args={[S, S * 1.3, S * 0.9]} radius={0.03} smoothness={3} material={chunk} />
        ))}
      </group>
      {[-4.3, -1.0, 1.0, 3.7].map((x) => <Stand key={x} x={x} />)}
      <pointLight position={[-1.9, 0.35, 0.55]} intensity={5.5} distance={4.2} decay={1.5} color="#ff8a1c" />
    </group>
  );
}
