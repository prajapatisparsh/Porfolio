import * as THREE from "three";
// Clear glass without a transmission pass (transmission is too slow on weak GPUs).
// What sells glass here is not transparency but what it reflects: a cold fresnel rim, long highlight
// strips like studio reflection cards, and no point-light hotspots (direct specular is dropped).
//   kind "pipe": a cylinder whose local y axis is its length. Two thin strips along the top, a broad soft one along the bottom.
//   kind "fin":  a flat plate (box) in its local xy plane. One narrow vertical strip, plus broken cold reflections low down.
export function makeGlass(tint = "#cfe0f2", rim = 1.1, opacity = 0.08, kind: "pipe" | "fin" | "plain" = "plain") {
  const m = new THREE.MeshStandardMaterial({ color: "#4a5663", metalness: 0.0, roughness: 0.04, transparent: true, opacity, envMapIntensity: kind === "pipe" ? 1.6 : kind === "fin" ? 0.7 : 2.0, depthWrite: false, side: THREE.DoubleSide });
  void tint;
  const K = kind === "pipe" ? 1 : kind === "fin" ? 2 : 0;
  // each variant generates different GLSL from the same function, so give three a distinct program cache key
  m.customProgramCacheKey = () => `glass-${K}-${rim}-${opacity}`;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vGLocal; varying vec3 vGNw; varying float vGSeed;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGLocal = position; vGNw = normalize(mat3(modelMatrix) * objectNormal); vGSeed = fract(sin(dot(modelMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vGLocal; varying vec3 vGNw; varying float vGSeed;
float gh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float gn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y); }`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular *= 0.0;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 5.0);
      float strip = 0.0; vec3 stripCol = vec3(0.0);
      ${K === 1 ? `
      // angle around the pipe axis, 0 = straight up, positive toward the viewer side (+z)
      float ang = atan(vGNw.z, vGNw.y);
      float front = gl_FrontFacing ? 1.0 : 0.35;
      float wob = (gn(vec2(vGLocal.y * 0.8, 1.7)) - 0.5) * 0.09;
      float i1 = 0.7 + 0.6 * gn(vec2(vGLocal.y * 1.1, 5.0)), i2 = smoothstep(0.35, 0.6, gn(vec2(vGLocal.y * 0.9, 9.0)));
      float a1 = exp(-pow((ang - 0.42 - wob) / 0.03, 2.0)) * i1 + exp(-pow((ang - 0.27 + wob) / 0.02, 2.0)) * 0.6 * i2;
      float a2 = exp(-pow((ang - 0.62 + wob * 0.6) / 0.02, 2.0)) * 0.6 * (1.0 - i2 * 0.6);
      float lowB = exp(-pow((ang - 2.35 - wob * 2.0) / 0.2, 2.0)) * (0.35 + 0.65 * gn(vec2(vGLocal.y * 1.3, 3.1)));
      // secondary internal bands, dimmer and wandering
      float b3 = exp(-pow((ang - 1.15 + wob * 1.5) / 0.05, 2.0)) * 0.35 * gn(vec2(vGLocal.y * 0.6, 2.0));
      float b4 = exp(-pow((ang + 0.55 - wob) / 0.04, 2.0)) * 0.3 * gn(vec2(vGLocal.y * 0.7, 4.0));
      float b5 = exp(-pow((ang - 1.85 - wob) / 0.06, 2.0)) * 0.25;
      strip = (a1 + a2) * 1.6 * front + (b3 + b4 + b5) * front; stripCol = vec3(0.92, 0.96, 1.0) * strip * 1.25 + vec3(0.55, 0.7, 0.9) * lowB * 0.55 * front;
      strip += lowB * 0.25 * front;` : ""}
      ${K === 2 ? `
      float xw = vGLocal.x / 0.46 + 0.5; float yh = vGLocal.y / 3.3 + 0.5;
      float face = 1.0;
      float len = 0.12 + 0.45 * vGSeed; float on = step(0.35, fract(vGSeed * 7.31));
      float bx = min(xw, 1.0 - xw), by = min(yh, 1.0 - yh);
      float outline = (1.0 - smoothstep(0.0, 0.012, bx)) * 0.06 + (1.0 - smoothstep(0.0, 0.004, by)) * 0.08;
      float v1 = (1.0 - smoothstep(0.0, 0.02, xw)) * smoothstep(1.0 - len, 1.0 - len + 0.03, yh) * on * 0.4;
      float low = (1.0 - smoothstep(0.0, 0.006, yh)) * 0.35;
      strip = (v1 + low + outline) * face; stripCol = vec3(0.85, 0.92, 1.0) * strip;` : ""}
      totalEmissiveRadiance += vec3(0.62,0.74,0.9) * fr * ${(rim * 0.7).toFixed(2)} + stripCol;`)
      .replace("#include <opaque_fragment>", `#include <opaque_fragment>
      gl_FragColor.a = clamp(${(opacity * 1.4).toFixed(3)} + fr * ${K === 1 ? "0.34" : "0.5"} + dot(gl_FragColor.rgb, vec3(0.3)) * ${K === 2 ? "0.1" : K === 1 ? "0.3" : "0.5"} + strip * 0.8, 0.0, 1.0);`);
  };
  return m;
}
