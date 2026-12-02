#!/usr/bin/env python3
"""Bakes the perforated-steel floor maps that Floor.tsx used to build at runtime (a 1024^2 JS loop on the main thread).
Same recipe: staggered 7.2 mm holes every 65 mm, 1 m plates with seams, wet roughness from the ambientCG scan.
Outputs public/tex/floor_color.webp (RGBA), floor_normal.png, floor_rough.webp."""
import numpy as np
from PIL import Image
PX, TILE_M, HOLE_SP, HOLE_R, SEAM = 1024, 2, 0.065, 0.0072, 0.007
m2px = PX / TILE_M; holeR = HOLE_R * m2px; sp = HOLE_SP * m2px; seam = SEAM * m2px
def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
yy, xx = np.mgrid[0:PX, 0:PX].astype(np.float32)
height = np.ones((PX, PX), np.float32)
gy = 0
while gy * sp < PX + sp:
    gx = 0
    while gx * sp < PX + sp:
        cx = gx * sp + (sp / 2 if gy % 2 else 0) + sp / 4; cy = gy * sp + sp / 2
        r = int(np.ceil(holeR + 2)); x0, x1 = int(round(cx)) - r, int(round(cx)) + r + 1; y0, y1 = int(round(cy)) - r, int(round(cy)) + r + 1
        x0c, x1c, y0c, y1c = max(0, x0), min(PX, x1), max(0, y0), min(PX, y1)
        if x0c < x1c and y0c < y1c:
            d = np.hypot(xx[y0c:y1c, x0c:x1c] - cx, yy[y0c:y1c, x0c:x1c] - cy)
            height[y0c:y1c, x0c:x1c] = np.minimum(height[y0c:y1c, x0c:x1c], smooth(d, holeR - 0.8, holeR + 1.2))
        gx += 1
    gy += 1
half = PX / 2
dx = np.minimum(np.minimum(np.abs(xx - half), xx), PX - 1 - xx); dy = np.minimum(np.minimum(np.abs(yy - half), yy), PX - 1 - yy)
ds = np.minimum(dx, dy); sm = ds < seam + 2
height[sm] = np.minimum(height[sm], smooth(ds[sm], seam * 0.5, seam + 1.5) * 0.62 + 0.38)
wet = np.asarray(Image.open("public/tex/wet_rough.jpg").convert("L").resize((PX, PX), Image.BILINEAR), np.float32) / 255
hl, hr = np.roll(height, 1, 1), np.roll(height, -1, 1); hu, hd = np.roll(height, 1, 0), np.roll(height, -1, 0)
nx, ny = (hl - hr) * 4.3, (hd - hu) * 4.3; nz = np.ones_like(nx); ln = np.sqrt(nx * nx + ny * ny + nz * nz)
nor = np.stack([nx / ln, ny / ln, nz / ln], -1) * 0.5 + 0.5
base = 0.13 + wet * 0.05; v = base * (0.18 + 0.82 * height)
col = np.stack([v * 0.9, v * 0.95, v * 1.04, height], -1)
rough = 0.95 + (0.04 + wet ** 2.2 * 0.6 - 0.95) * height
to8 = lambda a: (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)
# colour is stored as the canvas did: values are already "sRGB-encoded" bytes
Image.fromarray(to8(col), "RGBA").save("public/tex/floor_color.webp", quality=92, method=6)
Image.fromarray(to8(nor), "RGB").save("public/tex/floor_normal.png", optimize=True)
Image.fromarray(to8(rough), "L").save("public/tex/floor_rough.webp", quality=92, method=6)
print("baked")
