"use client";
import * as THREE from "three";
import { reducedMotion } from "@/lib/motion";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useTex } from "./useTex";
import { makeEdgeMaterial } from "./edgeMaterial";
import { Sparks } from "./Sparks";
import { NodeLabel, ForkLabel } from "./HashLabels";

// Node layout (meters). Root on top, 2 internal nodes, 4 leaves: a 3-level Merkle tree.
export const TREE = {
  depth: 0.55,
  nodes: [
    { id: "root", x: 0, y: 3.62, w: 2.42, h: 0.74 },
    { id: "n0", x: -1.96, y: 2.12, w: 2.26, h: 0.68 },
    { id: "n1", x: 1.96, y: 2.12, w: 2.26, h: 0.68 },
    { id: "l0", x: -3.42, y: 0.62, w: 1.66, h: 0.64 },
    { id: "l1", x: -1.18, y: 0.62, w: 1.66, h: 0.64 },
    { id: "l2", x: 1.18, y: 0.62, w: 1.66, h: 0.64 },
    { id: "l3", x: 3.42, y: 0.62, w: 1.66, h: 0.64 },
  ],
};
type Node = (typeof TREE.nodes)[number];
type BarDef = { from: [number, number]; to: [number, number]; path: string[] };

// Connectors from a parent to its two children. Each segment records which leaves sit below it,
// so a tampered leaf can light only its own path to the root.
function bus(p: Node, a: Node, b: Node, leavesA: string[], leavesB: string[]): BarDef[] {
  const top = p.y - p.h / 2, low = a.y + a.h / 2, mid = (top + low) / 2 + 0.06;
  return [
    { from: [p.x, top], to: [p.x, mid], path: [...leavesA, ...leavesB] },
    { from: [a.x, mid], to: [p.x, mid], path: leavesA },
    { from: [p.x, mid], to: [b.x, mid], path: leavesB },
    { from: [a.x, mid], to: [a.x, low], path: leavesA },
    { from: [b.x, mid], to: [b.x, low], path: leavesB },
  ];
}
export const LEAF_PATH: Record<string, string[]> = { l0: ["l0", "n0", "root"], l1: ["l1", "n0", "root"], l2: ["l2", "n1", "root"], l3: ["l3", "n1", "root"] };

export function Merkle({ position = [0, 0, 0] as [number, number, number], tampered = false, leaf = "l0", still = false }: { position?: [number, number, number]; tampered?: boolean; leaf?: string; still?: boolean }) {
  const [rough, normal] = useTex(["/tex/brushed_rough.jpg", "/tex/brushed_normal.jpg"]);
  useMemo(() => {
    for (const t of [rough, normal]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.5, 0.5); }
    normal.colorSpace = THREE.NoColorSpace;
  }, [rough, normal]);
  const N = Object.fromEntries(TREE.nodes.map((n) => [n.id, n])) as Record<string, Node>;
  const bars = useMemo<BarDef[]>(() => [
    ...bus(N.root, N.n0, N.n1, ["l0", "l1"], ["l2", "l3"]),
    ...bus(N.n0, N.l0, N.l1, ["l0"], ["l1"]),
    ...bus(N.n1, N.l2, N.l3, ["l2"], ["l3"]),
  ], []); // eslint-disable-line react-hooks/exhaustive-deps
  const nodeMats = useMemo(() => TREE.nodes.map((n) => makeEdgeMaterial({ half: new THREE.Vector3(n.w / 2, n.h / 2, TREE.depth / 2), edge: 0.05, glow: 0.22, base: "#2b3138", metalness: 0.75, roughness: 0.62, roughnessMap: rough, normalMap: normal, amber: "#d3a461" })), [rough, normal]);
  const forkMat = useMemo(() => makeEdgeMaterial({ half: new THREE.Vector3(N.root.w / 2, N.root.h / 2, TREE.depth / 2), edge: 0.05, glow: 0.32, base: "#2b3138", metalness: 0.75, roughness: 0.62, roughnessMap: rough, normalMap: normal }), [rough, normal]); // eslint-disable-line react-hooks/exhaustive-deps
  const barMats = useMemo(() => bars.map((b) => {
    const t = 0.125, w = Math.max(Math.abs(b.to[0] - b.from[0]), t), h = Math.max(Math.abs(b.to[1] - b.from[1]), t);
    // bronze-black rods: no glow when intact, solid orange core when on the failing path
    const hz = w > h; // horizontal runs are built 8 % thinner (no z-fighting at joints); the material must know their real size
    const m = makeEdgeMaterial({ half: new THREE.Vector3(w / 2, (hz ? h * 0.92 : h) / 2, (hz ? t * 0.92 : t) / 2), edge: t * 0.2, glow: 0.0, base: "#3b2c1c", metalness: 0.9, roughness: 0.5, roughnessMap: rough, normalMap: normal }); const stem = b.from[1] > 2.8 && b.to[1] > 2.8 && b.from[0] === b.to[0]; m.envMapIntensity = stem ? 0.15 : 0.3; if (stem) m.roughness = 0.95; return m; // root stem dull; healthy branches no white glint
  }), [bars, rough, normal]);

  const p = useRef(tampered && still ? 1 : 0);
  const leafRef = useRef<THREE.Mesh>(null!);
  const barRefs = useRef<(THREE.Mesh | null)[]>([]);
  const fork = useRef<THREE.Mesh>(null!);
  const root = useRef<THREE.Mesh>(null!);
  useFrame((_, dt) => {
    const target = tampered ? 1 : 0;
    p.current = still || reducedMotion() ? target : THREE.MathUtils.damp(p.current, target, tampered ? 2.2 : 4, dt);
    const k = p.current;
    const path = LEAF_PATH[leaf] ?? LEAF_PATH.l0;
    // tampered leaf: heats up and tips over
    TREE.nodes.forEach((n, i) => {
      const u = nodeMats[i].userData.uniforms;
      const onPath = n.id === leaf;
      u.uHeat.value = onPath ? THREE.MathUtils.smoothstep(k, 0, 0.25) : 0;
      // only the failing proof path warms up; the rest of the system stays cold
      const onProof = path.includes(n.id) && n.id !== leaf;
      u.uGlow.value = n.id === "root" ? 0.22 * (1 - 0.6 * THREE.MathUtils.smoothstep(k, 0.6, 1)) + 0.3 * THREE.MathUtils.smoothstep(k, 0.5, 0.8) : 0.22 + (onProof ? 0.3 * THREE.MathUtils.smoothstep(k, 0.3, 0.6) : 0);
    });
    const L = N[leaf] ?? N.l0;
    if (leafRef.current) {
      const s = THREE.MathUtils.smoothstep(k, 0, 0.3);
      leafRef.current.position.set(L.x + 0.1 * s * Math.sign(L.x || -1), L.y - 0.24 * s, -0.5 * s);
      leafRef.current.rotation.set(0, 0.3 * s, -0.2 * s * Math.sign(L.x || -1));
    }
    // light the path bottom-up, one level at a time
    bars.forEach((b, i) => {
      const lit = b.path.includes(leaf);
      const level = b.from[1] < 1.6 ? 0 : 1;
      const on = lit ? THREE.MathUtils.smoothstep(k, 0.2 + level * 0.2, 0.4 + level * 0.2) : 0;
      barMats[i].userData.uniforms.uGlow.value = 0; barMats[i].userData.uniforms.uHeat.value = 0; barMats[i].userData.uniforms.uSolid.value = on * 2.4;
      // the drop into the failed leaf stretches down with it, so the path lands on the block instead of ending in mid-air
      const m = barRefs.current[i];
      if (m) { const into = b.to[0] === L.x && Math.abs(b.to[1] - (L.y + L.h / 2)) < 1e-6; const ext = into ? 0.24 * THREE.MathUtils.smoothstep(k, 0, 0.3) : 0;
        const h0 = Math.max(Math.abs(b.to[1] - b.from[1]), 0.125); m.scale.y = (h0 + ext) / h0; m.position.y = (b.from[1] + b.to[1]) / 2 - ext / 2; }
    });
    // the recomputed root splits away from the signed root
    const f = THREE.MathUtils.smoothstep(k, 0.6, 1);
    if (fork.current) {
      fork.current.visible = f > 0.001;
      fork.current.position.set(N.root.x + 2.7 * f, N.root.y + 0.5 * f, 0.3 * f);
      fork.current.rotation.set(0, -0.2 * f, 0.12 * f); fork.current.scale.setScalar(1 - 0.1 * f);
      forkMat.userData.uniforms.uHeat.value = f;
    }
    void root;
  });
  return (
    <group position={position} scale={0.87}>
      {TREE.nodes.map((n, i) => (
        <RoundedBox key={n.id} ref={n.id === leaf ? leafRef : n.id === "root" ? root : undefined} args={[n.w, n.h, TREE.depth]} radius={0.06} smoothness={3}
          position={[n.x, n.y, 0]} material={nodeMats[i]} castShadow receiveShadow>
          {!still && <NodeLabel id={n.id} w={n.w} tampered={tampered} />}
        </RoundedBox>
      ))}
      {tampered && (
        <mesh position={[(N[leaf]?.x ?? -3.42) - 0.1, -0.08 / 0.87 + 0.006, -0.45]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
          <planeGeometry args={[2.3, 1.1]} />
          <shaderMaterial transparent depthWrite={false} uniforms={{}} vertexShader={"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"}
            fragmentShader={"varying vec2 vUv; void main(){ vec2 p = (vUv - 0.5) * vec2(2.0, 2.0); float a = exp(-dot(p, p) * 3.2) * 0.7; gl_FragColor = vec4(0.0, 0.0, 0.0, a); }"} />
        </mesh>
      )}
      <Sparks active={tampered} still={still} position={[(N[leaf]?.x ?? -3.4) - 0.85, 0.02, -0.2]} />
      {tampered && <pointLight position={[(N[leaf]?.x ?? -3.4) + 0.8, 0.06, 1.3]} intensity={7.5} distance={3.2} decay={1.6} color="#ff8a1c" />}
      <RoundedBox ref={fork} args={[N.root.w, N.root.h, TREE.depth]} radius={0.06} smoothness={3} position={[N.root.x, N.root.y, 0]} material={forkMat} visible={false}>
        {!still && <ForkLabel w={N.root.w} />}
      </RoundedBox>
      {bars.map((b, i) => {
        const t = 0.125, [x0, y0] = b.from, [x1, y1] = b.to;
        const w = Math.max(Math.abs(x1 - x0), t), h = Math.max(Math.abs(y1 - y0), t);
        return <mesh key={i} ref={(el) => { barRefs.current[i] = el; }} position={[(x0 + x1) / 2, (y0 + y1) / 2, 0]} material={barMats[i]}><boxGeometry args={w > h ? [w, h * 0.92, t * 0.92] : [w, h, t]} /></mesh>;
      })}
    </group>
  );
}
