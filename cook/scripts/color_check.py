# usage: python cook/scripts/color_check.py reference.png render.png
import sys
import numpy as np
from PIL import Image
def cells(path, grid=4):
    img = Image.open(path).convert("RGB").resize((256, 144)).convert("HSV")
    hsv = np.asarray(img).astype(float) / 255.0
    h, w = hsv.shape[:2]
    return np.array([(hsv[y*h//grid:(y+1)*h//grid, x*w//grid:(x+1)*w//grid][..., 1].mean(), hsv[y*h//grid:(y+1)*h//grid, x*w//grid:(x+1)*w//grid][..., 2].mean()) for y in range(grid) for x in range(grid)])
d = cells(sys.argv[2]) - cells(sys.argv[1])
for name, col in (("saturation", 0), ("brightness", 1)):
    worst = d[np.abs(d[:, col]).argmax(), col]
    print(f"{name}: mean delta {d[:, col].mean():+.3f}, worst cell {worst:+.3f}")
