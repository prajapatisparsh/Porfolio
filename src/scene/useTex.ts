import * as THREE from "three";
import { useMemo } from "react";
import { useLoader } from "@react-three/fiber";

// Textures decoded off the main thread (createImageBitmap) instead of at GPU upload time, so first load doesn't stutter.
// Same orientation as TextureLoader: the bitmap is flipped while decoding, so flipY stays false on the texture.
export function useTex(urls: string[]): THREE.Texture[] {
  const bitmaps = useLoader(THREE.ImageBitmapLoader, urls, (l) => {
    (l as THREE.ImageBitmapLoader).setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" });
  }) as unknown as ImageBitmap[];
  return useMemo(() => bitmaps.map((b) => { const t = new THREE.Texture(b as unknown as HTMLImageElement); t.flipY = false; t.needsUpdate = true; return t; }), [bitmaps]);
}
