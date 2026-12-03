"""Builds every logo file from one 7x7 grid. Run: python3 brand/make.py (needs Pillow).

The mark: an S and a P sharing one grid, joined by a single amber cell. Every size is drawn
natively on whole pixels (2 px cells at 16, 4 at 32, 6 at 48 ...), so nothing is resampled."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
VOID, FG, AMBER = "#07090C", "#E7EBF0", "#FFB224"
N = 7
CELLS = [(1, 0), (2, 0), (3, 0), (0, 1), (0, 2), (1, 2), (2, 2), (4, 2), (5, 2), (6, 2), (6, 3),
         (0, 4), (1, 4), (2, 4), (4, 4), (5, 4), (3, 5), (3, 6)]
SIGN = (3, 3)


def runs():
    """Merge horizontal neighbours so the SVG is a few rects, not 18."""
    out = []
    for y in range(N):
        xs = sorted(x for x, yy in CELLS if yy == y)
        i = 0
        while i < len(xs):
            j = i
            while j + 1 < len(xs) and xs[j + 1] == xs[j] + 1:
                j += 1
            out.append((xs[i], y, xs[j] - xs[i] + 1))
            i = j + 1
    return out


def path(cell=1, off=0):
    d = "".join(f"M{off + x * cell} {off + y * cell}h{w * cell}v{cell}h{-w * cell}z" for x, y, w in runs())
    return d


def svg(size, cell, off, bg=None, rx=0, fg=FG, amber=AMBER):
    sx, sy = SIGN
    body = f'<g shape-rendering="crispEdges"><path fill="{fg}" d="{path(cell, off)}"/><rect fill="{amber}" x="{off + sx * cell}" y="{off + sy * cell}" width="{cell}" height="{cell}"/></g>'
    back = f'<rect width="{size}" height="{size}" rx="{rx}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">{back}{body}</svg>\n'


def png(size, cell, bg=VOID, radius=0, fg=FG, amber=AMBER):
    off = (size - N * cell) // 2
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if bg:
        d.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=bg) if radius else d.rectangle((0, 0, size, size), fill=bg)
    for x, y in CELLS:
        d.rectangle((off + x * cell, off + y * cell, off + (x + 1) * cell - 1, off + (y + 1) * cell - 1), fill=fg)
    x, y = SIGN
    d.rectangle((off + x * cell, off + y * cell, off + (x + 1) * cell - 1, off + (y + 1) * cell - 1), fill=amber)
    return im


pub, out = ROOT / "public", ROOT / "brand"
# favicon: 16-unit canvas, 2-unit cells, 1-unit margin -> pixel-exact at 16, 32, 48, 64 ...
(pub / "icon.svg").write_text(svg(16, 2, 1, bg=VOID, rx=3))
ico = [png(s, s // 8, radius=s * 3 // 16) for s in (16, 32, 48)]
ico[2].save(pub / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[:2])
png(180, 20).convert("RGB").save(pub / "apple-touch-icon.png")  # iOS rounds the corners itself
# search results: Google wants a square favicon in multiples of 48 px
png(192, 24, radius=36).save(pub / "icon-192.png")

# master files
(out / "mark.svg").write_text(svg(N, 1, 0))
(out / "mark-white.svg").write_text(svg(N, 1, 0, amber=FG))
(out / "mark-black.svg").write_text(svg(N, 1, 0, fg=VOID, amber=VOID))
(out / "mark-amber.svg").write_text(svg(N, 1, 0, fg=AMBER, amber=AMBER))
(out / "app-icon.svg").write_text(svg(16, 2, 1, bg=VOID, rx=3))
# avatars (GitHub / LinkedIn / X): safe inside a circle crop
png(1024, 88).convert("RGB").save(out / "avatar-1024.png")
png(512, 44).convert("RGB").save(out / "avatar-512.png")
png(512, 52, radius=112).save(out / "app-icon-512.png")
for s in (16, 32, 48):
    png(s, s // 8, radius=s * 3 // 16).save(out / f"favicon-{s}.png")
print("ok")
