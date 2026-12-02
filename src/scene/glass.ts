import * as THREE from "three";
// Clear glass without a transmission pass (transmission is too slow on weak GPUs).
// What sells glass here is not transparency but what it reflects: a cold fresnel rim, long highlight
// strips like studio reflection cards, and no point-light hotspots (direct specular is dropped).
//   kind "pipe": a cylinder whose local y axis is its length. Two thin strips along the top, a broad soft one along the bottom.
//   kind "fin":  a flat plate (box) in its local xy plane. One narrow vertical strip, plus broken cold reflections low down.
export function makeGlass(tint = "#cfe0f2", rim = 1.1, opacity = 0.08, kind: "pipe" | "fin" | "plain" = "plain") {
  const m = new THREE.MeshStandardMaterial({ color: "#4a5663", metalness: 0.0, roughness: 0.07, transparent: true, opacity, envMapIntensity: 3.0, depthWrite: false, side: THREE.DoubleSide });
  void tint;
  const K = kind === "pipe" ? 1 : kind === "fin" ? 2 : 0;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vGLocal; varying vec3 vGNw;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGLocal = position; vGNw = normalize(mat3(modelMatrix) * objectNormal);");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vGLocal; varying vec3 vGNw;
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
      float a1 = exp(-pow((ang - 0.42) / 0.035, 2.0)), a2 = exp(-pow((ang - 0.62) / 0.022, 2.0)) * 0.7;
      float lowB = exp(-pow((ang - 2.35) / 0.22, 2.0)) * (0.55 + 0.45 * gn(vec2(vGLocal.y * 1.3, 3.1)));
      strip = (a1 + a2) * front; stripCol = vec3(0.92, 0.96, 1.0) * strip * 1.25 + vec3(0.55, 0.7, 0.9) * lowB * 0.45 * front;
      strip += lowB * 0.25 * front;` : ""}
      ${K === 2 ? `
      float xw = vGLocal.x / 0.46 + 0.5; float yh = vGLocal.y / 3.3 + 0.5;
      float face = 1.0;
      float v1 = exp(-pow((xw - 0.3) / 0.025, 2.0)) * (0.35 + 0.65 * smoothstep(0.1, 0.9, yh));
      float low = (1.0 - smoothstep(0.08, 0.3, yh)) * smoothstep(0.45, 0.8, gn(vec2(xw * 3.0, yh * 14.0) + vGLocal.z * 40.0));
      strip = (v1 * 0.55 + low * 0.14) * face; stripCol = vec3(0.85, 0.92, 1.0) * strip;` : ""}
      totalEmissiveRadiance += vec3(0.62,0.74,0.9) * fr * ${(rim * 0.7).toFixed(2)} + stripCol;`)
      .replace("#include <opaque_fragment>", `#include <opaque_fragment>
      gl_FragColor.a = clamp(${(opacity * 1.4).toFixed(3)} + fr * 0.55 + dot(gl_FragColor.rgb, vec3(0.3)) * ${K === 2 ? "0.3" : "0.6"} + strip * 0.8, 0.0, 1.0);`);
  };
  return m;
}
