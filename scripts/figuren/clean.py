"""Teil entranden: Alpha nach innen ziehen, Randfarbe aus dem Inneren nachfüllen.
Aufruf: python3 -I clean.py <teil.png> <ziel.png> [pixel nach innen, Standard 4]"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
n = int(sys.argv[3]) if len(sys.argv) > 3 else 4
im = Image.open(src).convert('RGBA')
A = im.split()[3].point(lambda v: 255 if v > 200 else 0)
er = A.filter(ImageFilter.MinFilter(2 * n + 1))
rgb = np.asarray(im.convert('RGB')).astype(np.float32)
m = (np.asarray(er) > 0).astype(np.float32)
acc, w = rgb * m[..., None], m.copy()
for _ in range(n + 4):  # Innenfarbe Schritt für Schritt nach außen tragen
    pa = np.asarray(Image.fromarray((np.clip(w, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))).astype(np.float32) / 255
    grow = (pa > 0) & (w == 0)
    if not grow.any():
        break
    num = np.zeros_like(acc); den = np.zeros_like(w)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            num += np.roll(np.roll(acc, dy, 0), dx, 1); den += np.roll(np.roll(w, dy, 0), dx, 1)
    acc[grow] = num[grow] / np.maximum(den[grow], 1e-6)[..., None]; w[grow] = 1
out = np.dstack([np.clip(acc, 0, 255), np.asarray(er.filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32)]).astype(np.uint8)
Image.fromarray(out, 'RGBA').save(dst)
