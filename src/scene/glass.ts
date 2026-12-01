import * as THREE from "three";
// Clear glass without a transmission pass: low-opacity body + fresnel rim + env reflections.
export function makeGlass(tint = "#cfe0f2", rim = 1.1, opacity = 0.08) {
  const m = new THREE.MeshStandardMaterial({ color: tint, metalness: 0.0, roughness: 0.04, transparent: true, opacity, envMapIntensity: 1.3, depthWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0);
      totalEmissiveRadiance += vec3(0.62,0.74,0.9) * fr * ${rim.toFixed(2)};`)
      .replace("#include <opaque_fragment>", `#include <opaque_fragment>
      gl_FragColor.a = clamp(${opacity.toFixed(3)} + fr * 0.75, 0.0, 1.0);`);
  };
  return m;
}
