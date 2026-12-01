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
    uAmber: { value: new THREE.Color("#ffaa24") },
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
float mh(vec3 p){ p=fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float mn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float crackle(vec3 p){ float a = mn(p*9.0)*0.35 + mn(p*27.0)*0.35 + mn(p*61.0)*0.3; float ridge = 1.0 - abs(mn(p*13.0)*2.0-1.0); return a*0.85 + pow(ridge, 10.0)*0.35; }
float edgeMask(){ vec3 d = uHalf - abs(vLocal); float mn=min(d.x,min(d.y,d.z)); float mx=max(d.x,max(d.y,d.z)); float mid=d.x+d.y+d.z-mn-mx;
  return 1.0 - smoothstep(uEdge*0.55, uEdge, mid); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float eM = edgeMask();
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0,0.66,0.26), eM);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03,0.012,0.005), uHeat*(1.0-eM));`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
metalnessFactor = mix(metalnessFactor, 1.0, eM);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.16, eM);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
float molten = 0.62 + 0.38 * smoothstep(0.2, 0.9, mn(vLocal * 70.0) * 0.6 + mn(vLocal * vec3(140.0, 9.0, 140.0)) * 0.4);
totalEmissiveRadiance += uAmber * uGlow * eM + vec3(1.0, 0.26, 0.03) * uHeat * (0.42 + 1.2 * molten * molten + 2.0 * eM);`);
  };
  return m;
}
