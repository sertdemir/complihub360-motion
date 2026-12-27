"""Weißen Hintergrund freistellen: Flutfüllung vom Rand, weiche Kante, eingeschlossene
weiße Flächen ab einer Mindestgröße optional ebenfalls entfernen (Lücken zwischen Arm und Körper)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, dst = sys.argv[1], sys.argv[2]
holes = [tuple(map(int, h.split(','))) for h in sys.argv[3:]]  # x,y Punkte in eingeschlossenen Lücken
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
white = im.min(axis=2) > 236
lab, n = ndi.label(white)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
for x, y in holes:
    if lab[y, x]: edge.add(lab[y, x])
bg = np.isin(lab, list(edge))
info = [(i, int((lab == i).sum()), ndi.center_of_mass(lab == i)) for i in range(1, n + 1) if i not in edge]
for i, a, c in sorted(info, key=lambda t: -t[1])[:8]:
    if a > 150: print(f'  eingeschlossen: {a}px bei x={int(c[1])} y={int(c[0])}')
bg = ndi.binary_dilation(bg, iterations=1)
alpha = ndi.gaussian_filter((~bg).astype(np.float32), 0.8)
alpha = np.clip((alpha - 0.35) / 0.5, 0, 1)
# Farbsaum: Randpixel gegen Weiß zurückrechnen
a3 = np.maximum(alpha, 0.05)[..., None]
rgb = np.clip((im - 255 * (1 - a3)) / a3, 0, 255)
rgb = np.where((alpha > 0.98)[..., None], im, rgb)
out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
ys, xs = np.where(alpha > 0.02)
out = out[max(ys.min() - 8, 0):ys.max() + 9, max(xs.min() - 8, 0):xs.max() + 9]
Image.fromarray(out, 'RGBA').save(dst)
print(dst, out.shape[1], 'x', out.shape[0])
