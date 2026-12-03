// Every file the hall needs before its first frame. The boot script (src/lib/boot.ts) starts fetching and decoding
// these from the static HTML, while the 3D code is still downloading; useTex then picks up the decoded bitmaps.
// Keep in step with the useTex() calls in src/scene (a texture missing here still loads, just later).
export const HALL_TEXTURES = [
  "/tex/concrete_rough.jpg", "/tex/wall_color.jpg", "/tex/wall_normal.jpg", // HallShell, Shaft
  "/tex/floor_color.webp", "/tex/floor_normal.webp", "/tex/floor_rough.webp", "/tex/puddle.jpg", // Floor
  "/tex/brushed_rough.jpg", "/tex/brushed_normal.jpg", // Merkle, Shaft
];
export const HALL_FONT = "/fonts/GeistMono-500.ttf"; // the 3D hash labels (drei Text)
// createImageBitmap options: the same as useTex's ImageBitmapLoader, so the decoded pixels are identical
export const BITMAP_OPTIONS = { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" } as const;
