"use client";
import * as THREE from "three";
import { reducedMotion } from "@/lib/motion";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useTex } from "./useTex";
import { makeEdgeMaterial } from "./edgeMaterial";
import { makeRodShared, makeRodMaterial, type RodShared } from "./rodMaterial";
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
// One parent→children link. Rects describe the link's shape (they overlap at joints and run into the blocks);
// tiles are the boxes actually drawn (they never overlap, so there is no z-fighting). The outline is computed
// from the union of the rects, so the link reads as one bent piece of metal.
type Rect = { cx: number; cy: number; hx: number; hy: number; leaves: string[]; level: number };
type Tile = { x0: number; x1: number; y0: number; y1: number; child?: string; stem?: boolean };
type Link = { rects: Rect[]; tiles: Tile[]; root: boolean };
const T = 0.125;
function link(p: Node, a: Node, b: Node, leavesA: string[], leavesB: string[]): Link {
  const h = T / 2, top = p.y - p.h / 2, low = a.y + a.h / 2, mid = (top + low) / 2 + 0.06, lv = mid < 1.6 ? 0 : 1;
  const R = (x0: number, x1: number, y0: number, y1: number, leaves: string[], level: number): Rect => ({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, hx: (x1 - x0) / 2, hy: (y1 - y0) / 2, leaves, level });
  return {
    root: p.id === "root",
    rects: [
      R(p.x - h, p.x + h, mid - h, top + 0.3, [...leavesA, ...leavesB], 1), // stem, into the parent
      R(a.x - h, p.x + h, mid - h, mid + h, leavesA, lv),                  // left run
      R(p.x - h, b.x + h, mid - h, mid + h, leavesB, lv),                  // right run
      R(a.x - h, a.x + h, low - 0.6, mid + h, leavesA, lv),                // drops, into the children
      R(b.x - h, b.x + h, low - 0.6, mid + h, leavesB, lv),
    ],
    tiles: [
      { x0: p.x - h, x1: p.x + h, y0: mid - h, y1: top, stem: true },
      { x0: a.x - h, x1: p.x - h, y0: mid - h, y1: mid + h },
      { x0: p.x + h, x1: b.x + h, y0: mid - h, y1: mid + h },
      { x0: a.x - h, x1: a.x + h, y0: low, y1: mid - h, child: a.id },
      { x0: b.x - h, x1: b.x + h, y0: low, y1: mid - h, child: b.id },
    ],
  };
}
export const LEAF_PATH: Record<string, string[]> = { l0: ["l0", "n0", "root"], l1: ["l1", "n0", "root"], l2: ["l2", "n1", "root"], l3: ["l3", "n1", "root"] };

export function Merkle({ position = [0, 0, 0] as [number, number, number], tampered = false, leaf = "l0", still = false }: { position?: [number, number, number]; tampered?: boolean; leaf?: string; still?: boolean }) {
  const [rough, normal] = useTex(["/tex/brushed_rough.jpg", "/tex/brushed_normal.jpg"]);
  useMemo(() => {
    for (const t of [rough, normal]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.5, 0.5); }
    normal.colorSpace = THREE.NoColorSpace;
  }, [rough, normal]);
  const N = Object.fromEntries(TREE.nodes.map((n) => [n.id, n])) as Record<string, Node>;
  const links = useMemo<Link[]>(() => [
    link(N.root, N.n0, N.n1, ["l0", "l1"], ["l2", "l3"]),
    link(N.n0, N.l0, N.l1, ["l0"], ["l1"]),
    link(N.n1, N.l2, N.l3, ["l2"], ["l3"]),
  ], []); // eslint-disable-line react-hooks/exhaustive-deps
  const nodeMats = useMemo(() => TREE.nodes.map((n) => makeEdgeMaterial({ half: new THREE.Vector3(n.w / 2, n.h / 2, TREE.depth / 2), edge: 0.05, glow: 0.22, base: "#2b3138", metalness: 0.75, roughness: 0.62, roughnessMap: rough, normalMap: normal, amber: "#d3a461" })), [rough, normal]);
  const forkMat = useMemo(() => makeEdgeMaterial({ half: new THREE.Vector3(N.root.w / 2, N.root.h / 2, TREE.depth / 2), edge: 0.05, glow: 0.32, base: "#2b3138", metalness: 0.75, roughness: 0.62, roughnessMap: rough, normalMap: normal }), [rough, normal]); // eslint-disable-line react-hooks/exhaustive-deps
  // per link: shared uniforms; tiles share one material (the root stem gets a duller twin with the same uniforms)
  const rods = useMemo(() => links.map((l) => {
    const shared: RodShared = makeRodShared(l.rects.map((r) => new THREE.Vector4(r.cx, r.cy, r.hx, r.hy)), T);
    const mat = makeRodMaterial(shared, { roughnessMap: rough, normalMap: normal });
    const stemMat = l.root ? makeRodMaterial(shared, { roughnessMap: rough, normalMap: normal, roughness: 0.95, env: 0.15 }) : mat;
    return { shared, mat, stemMat };
  }), [links, rough, normal]);
  const group = useRef<THREE.Group>(null!);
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
    if (group.current) group.current.updateWorldMatrix(true, false);
    links.forEach((l, li) => {
      const sh = rods[li].shared;
      if (group.current) sh.uGroupInv.value.copy(group.current.matrixWorld).invert();
      l.rects.forEach((r, i) => { sh.uLit.value[i] = r.leaves.includes(leaf) ? 2.4 * THREE.MathUtils.smoothstep(k, 0.2 + r.level * 0.2, 0.4 + r.level * 0.2) : 0; });
      // the drop into the failed leaf stretches down with it, so the path lands on the block instead of ending in mid-air
      l.tiles.forEach((t, i) => {
        const m = barRefs.current[li * 5 + i]; if (!m || !t.child) return;
        const ext = t.child === L.id ? 0.24 * THREE.MathUtils.smoothstep(k, 0, 0.3) : 0, h0 = t.y1 - t.y0;
        m.scale.y = (h0 + ext) / h0; m.position.y = (t.y0 + t.y1) / 2 - ext / 2;
      });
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
    <group ref={group} position={position} scale={0.87}>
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
      {links.map((l, li) => l.tiles.map((t, i) => (
        <mesh key={`${li}-${i}`} ref={(el) => { barRefs.current[li * 5 + i] = el; }} position={[(t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2, 0]} material={t.stem ? rods[li].stemMat : rods[li].mat}>
          <boxGeometry args={[t.x1 - t.x0, t.y1 - t.y0, T]} />
        </mesh>
      )))}
    </group>
  );
}
