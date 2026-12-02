import * as THREE from "three";

// A dark machined-metal material whose box edges glow amber.
// Edge mask: for a point on an axis-aligned box, the second-smallest distance to the box planes is the distance to the nearest edge.
export function makeEdgeMaterial(opts: {
  half: THREE.Vector3; edge?: number; glow?: number; base?: THREE.ColorRepresentation;
  roughnessMap?: THREE.Texture | null; normalMap?: THREE.Texture | null;
  metalness?: number; roughness?: number; amber?: THREE.ColorRepresentation; core?: THREE.ColorRepresentation; coreGlow?: number; edgeTint?: "gold" | "cold";
}) {
  const m = new THREE.MeshStandardMaterial({
    color: opts.base ?? "#5c6168", roughness: opts.roughness ?? 1.0, metalness: opts.metalness ?? 0.3,
    roughnessMap: opts.roughnessMap ?? null, normalMap: opts.normalMap ?? null,
    normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 0.9,
  });
  const uniforms = {
    uHalf: { value: opts.half.clone() },
    uEdge: { value: opts.edge ?? 0.035 },
    uGlow: { value: opts.glow ?? 1.6 },
    uHeat: { value: 0 },
    uAmber: { value: new THREE.Color(opts.amber ?? "#ffaa24") },
    uCore: { value: new THREE.Color(opts.core ?? "#000000") },
    uCoreGlow: { value: opts.coreGlow ?? 0 },
    uCold: { value: opts.edgeTint === "cold" ? 1 : 0 },
    uSolid: { value: 0 },
  };
  m.userData.uniforms = uniforms;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocal = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vLocal; uniform vec3 uHalf; uniform float uEdge; uniform float uGlow; uniform float uHeat; uniform vec3 uAmber; uniform vec3 uCore; uniform float uCoreGlow; uniform float uCold; uniform float uSolid;
float mh(vec3 p){ p=fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float mn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float crackle(vec3 p){ float a = mn(p*9.0)*0.35 + mn(p*27.0)*0.35 + mn(p*61.0)*0.3; float ridge = 1.0 - abs(mn(p*13.0)*2.0-1.0); return a*0.85 + pow(ridge, 10.0)*0.35; }
float edgeMask(){ vec3 d = uHalf - abs(vLocal); float mn=min(d.x,min(d.y,d.z)); float mx=max(d.x,max(d.y,d.z)); float mid=d.x+d.y+d.z-mn-mx;
  return 1.0 - smoothstep(uEdge*0.55, uEdge, mid); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float eM = edgeMask();
vec3 edgeCol = mix(vec3(1.0,0.66,0.26), mix(vec3(0.42,0.27,0.12), vec3(0.78,0.83,0.9), smoothstep(-0.2, 0.6, vLocal.y / uHalf.y)), uCold);
diffuseColor.rgb = mix(diffuseColor.rgb, edgeCol, eM);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03,0.012,0.005), uHeat*(1.0-eM));`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
metalnessFactor = mix(metalnessFactor, 1.0, eM);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.16, eM);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
float turb = mn(vLocal * 6.0) * 0.5 + mn(vLocal * 19.0) * 0.3 + mn(vLocal * 57.0) * 0.2;
vec2 rq = abs(vLocal.xy) / uHalf.xy; float rim = smoothstep(0.35, 1.0, max(pow(rq.x, 1.6), rq.y));
float speck = pow(mn(vLocal * 220.0), 9.0) * 6.0;
// molten amber (Astra palette, linear): core #9E3303, face #E76C05, hot #FF980A, edges #FFC044.
// Kept at modest intensity so tone mapping does not wash the orange out to yellow-white.
vec3 hCore = vec3(0.34, 0.033, 0.001), hFace = vec3(0.80, 0.15, 0.0015), hHot = vec3(1.0, 0.31, 0.003), hEdge = vec3(1.0, 0.53, 0.058);
vec3 heatCol = mix(hCore, hFace, smoothstep(0.15, 0.85, 0.55 * rim + 0.75 * turb));
heatCol = mix(heatCol, hHot, clamp(speck * 0.5, 0.0, 1.0));
float nc = mn(vLocal * 9.0 + 3.0);
totalEmissiveRadiance += uAmber * uGlow * eM
  + uCore * uCoreGlow * (1.0 - eM) * (0.35 + 0.65 * rim) * (0.6 + 0.6 * nc)
  + uHeat * ((1.0 - eM) * heatCol * 1.55 + eM * hEdge * 1.7)
  + vec3(1.0, 0.376, 0.0103) * uSolid;`);
  };
  return m;
}
