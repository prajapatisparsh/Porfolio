import * as THREE from "three";
// Clear glass without a transmission pass (transmission is too slow on weak GPUs):
// a nearly invisible dark body, environment reflections, and a thin cold fresnel rim.
export function makeGlass(tint = "#cfe0f2", rim = 1.1, opacity = 0.08) {
  const m = new THREE.MeshStandardMaterial({ color: "#4a5663", metalness: 0.0, roughness: 0.02, transparent: true, opacity, envMapIntensity: 3.2, depthWrite: false, side: THREE.DoubleSide });
  void tint;
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 5.0);
      totalEmissiveRadiance += vec3(0.62,0.74,0.9) * fr * ${(rim * 0.7).toFixed(2)};`)
      .replace("#include <opaque_fragment>", `#include <opaque_fragment>
      gl_FragColor.a = clamp(${(opacity * 1.4).toFixed(3)} + fr * 0.62 + dot(gl_FragColor.rgb, vec3(0.3)) * 0.8, 0.0, 1.0);`);
  };
  return m;
}
