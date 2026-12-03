import * as THREE from "three";
import { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import { BITMAP_OPTIONS } from "@/lib/hallAssets";

declare global { interface Window { __tex?: Record<string, Promise<ImageBitmap>> } }

// Takes the bitmap the boot script already fetched and decoded (window.__tex, same decode options), and loads it
// itself otherwise or if that failed. Still reports to three's loading manager, so the loader's progress is unchanged.
class PrefetchedBitmapLoader extends THREE.ImageBitmapLoader {
  load(url: string, onLoad?: (b: ImageBitmap) => void, onProgress?: (e: ProgressEvent) => void, onError?: (e: unknown) => void): void {
    const early = typeof window !== "undefined" ? window.__tex?.[url] : undefined;
    if (!early) { super.load(url, onLoad, onProgress, onError); return; }
    this.manager.itemStart(url);
    early.then(
      (b) => { onLoad?.(b); this.manager.itemEnd(url); },
      () => { this.manager.itemEnd(url); super.load(url, onLoad, onProgress, onError); },
    );
  }
}

// Textures decoded off the main thread (createImageBitmap) instead of at GPU upload time, so first load doesn't stutter.
// Same orientation as TextureLoader: the bitmap is flipped while decoding, so flipY stays false on the texture.
export function useTex(urls: string[]): THREE.Texture[] {
  const bitmaps = useLoader(PrefetchedBitmapLoader, urls, (l) => {
    // the boot script decodes with the same options (BITMAP_OPTIONS; three adds colorSpaceConversion: "none" itself)
    (l as THREE.ImageBitmapLoader).setOptions({ imageOrientation: BITMAP_OPTIONS.imageOrientation, premultiplyAlpha: BITMAP_OPTIONS.premultiplyAlpha });
  }) as unknown as ImageBitmap[];
  return useMemo(() => bitmaps.map((b) => { const t = new THREE.Texture(b as unknown as HTMLImageElement); t.flipY = false; t.needsUpdate = true; return t; }), [bitmaps]);
}
