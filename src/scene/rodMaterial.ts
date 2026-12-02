import * as THREE from "three";

// Connector rods of one parent→children link, drawn as ONE piece.
// Every tile of the link shares these uniforms: the link's rectangles (in the tree's group space) and how lit each is.
// The gold outline follows the outer boundary of the union of the rectangles, so joints show no seams,
// and the molten core of a failing path turns corners as one continuous line.
export const ROD_RECTS = 5;
export type RodShared = {
  uRects: { value: THREE.Vector4[] }; // cx, cy, half-x, half-y
  uLit: { value: number[] };
  uGroupInv: { value: THREE.Matrix4 };
  uT: { value: number };
  uEdge: { value: number };
};
export function makeRodShared(rects: THREE.Vector4[], t: number): RodShared {
  return { uRects: { value: rects }, uLit: { value: rects.map(() => 0) }, uGroupInv: { value: new THREE.Matrix4() }, uT: { value: t }, uEdge: { value: t * 0.2 } };
}

export function makeRodMaterial(shared: RodShared, opts: { roughnessMap?: THREE.Texture | null; normalMap?: THREE.Texture | null; roughness?: number; env?: number }) {
  const m = new THREE.MeshStandardMaterial({
    color: "#3b2c1c", metalness: 0.9, roughness: opts.roughness ?? 0.5,
    roughnessMap: opts.roughnessMap ?? null, normalMap: opts.normalMap ?? null,
    normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: opts.env ?? 0.3,
  });
  m.customProgramCacheKey = () => "rod";
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 uGroupInv; varying vec3 vG;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvG = (uGroupInv * modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
uniform vec4 uRects[${ROD_RECTS}]; uniform float uLit[${ROD_RECTS}]; uniform float uT; uniform float uEdge; varying vec3 vG;
float rodInner(vec4 r){ vec2 d = r.zw - abs(vG.xy - r.xy); return min(d.x, d.y); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float rh = uT * 0.5;
float dz = rh - abs(vG.z);           // distance to the front/back faces
float dIn = -1.0; float rodCore = 0.0;
for (int i = 0; i < ${ROD_RECTS}; i++) {
  float di = rodInner(uRects[i]);
  dIn = max(dIn, di);                // distance to the union's outline (inside)
  float acr = 1.0 - max(di, dz) / rh;
  rodCore = max(rodCore, uLit[i] * step(-0.003, di) * (1.0 - smoothstep(0.45, 0.78, acr)));
}
float rodE = 1.0 - smoothstep(uEdge * 0.55, uEdge, max(dIn, dz));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.66, 0.26), rodE);`)
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 1.0, rodE);")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.16, rodE);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.3, 0.035) * rodCore;");
  };
  return m;
}
