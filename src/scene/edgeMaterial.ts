import * as THREE from "three";

// A dark machined-metal material whose box edges glow amber.
// Edge mask: for a point on an axis-aligned box, the second-smallest distance to the box planes is the distance to the nearest edge.
export function makeEdgeMaterial(opts: {
  half: THREE.Vector3; edge?: number; glow?: number; base?: THREE.ColorRepresentation;
  roughnessMap?: THREE.Texture | null; normalMap?: THREE.Texture | null;
}) {
  const m = new THREE.MeshStandardMaterial({
    color: opts.base ?? "#5c6168", roughness: 1.0, metalness: 0.3,
    roughnessMap: opts.roughnessMap ?? null, normalMap: opts.normalMap ?? null,
    normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 0.9,
  });
  const uniforms = {
    uHalf: { value: opts.half.clone() },
    uEdge: { value: opts.edge ?? 0.035 },
    uGlow: { value: opts.glow ?? 1.6 },
    uHeat: { value: 0 },
    uAmber: { value: new THREE.Color("#ff9e1f") },
  };
  m.userData.uniforms = uniforms;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocal = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vLocal; uniform vec3 uHalf; uniform float uEdge; uniform float uGlow; uniform float uHeat; uniform vec3 uAmber;
float edgeMask(){ vec3 d = uHalf - abs(vLocal); float mn=min(d.x,min(d.y,d.z)); float mx=max(d.x,max(d.y,d.z)); float mid=d.x+d.y+d.z-mn-mx;
  return 1.0 - smoothstep(uEdge*0.55, uEdge, mid); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float eM = edgeMask();
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0,0.66,0.26), eM);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12,0.05,0.02), uHeat*(1.0-eM)*0.7);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
metalnessFactor = mix(metalnessFactor, 1.0, eM);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.16, eM);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
#ifdef USE_ROUGHNESSMAP
  float crack = texture2D(roughnessMap, vRoughnessMapUv * 2.3).g;
#else
  float crack = 0.5;
#endif
float molten = smoothstep(0.35, 0.75, crack);
totalEmissiveRadiance += uAmber * uGlow * eM + vec3(1.0, 0.36, 0.06) * uHeat * (0.08 + 0.6 * molten * molten + 1.1 * eM);`);
  };
  return m;
}
