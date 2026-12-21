"""Pullover umfärben: erkennt die grüne Pulloverfläche (Farbton, Sättigung, Helligkeit)
und setzt sie auf eine Zielfarbe; Schattierungen bleiben über das Helligkeitsverhältnis erhalten."""
import sys, numpy as np
from PIL import Image
src, dst, hexcol = sys.argv[1:4]
tgt = np.array([int(hexcol[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
im = np.asarray(Image.open(src)).astype(np.float32)
rgb = im[..., :3] / 255
mx, mn = rgb.max(-1), rgb.min(-1)
v, s = mx, np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
d = np.maximum(mx - mn, 1e-6)
h = np.where(mx == g, 120 + 60 * (b - r) / d, np.where(mx == b, 240 + 60 * (r - g) / d, (60 * (g - b) / d) % 360))
ss = lambda x, a, c: np.clip((x - a) / (c - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (c - a), 0, 1))
hue = (h > 140) & (h < 185)
# helle Pulloverfläche, dazu ihre dunklen Falten (sehr satt, anders als die Hose)
w = np.maximum(ss(v, 0.225, 0.265) * ss(s, 0.5, 0.65), ss(s, 0.76, 0.86) * ss(v, 0.13, 0.17)) * hue * (v < 0.5)
vref = np.median(v[w > 0.9])
shade = np.clip(v / vref, 0.55, 1.25)[..., None]
new = np.clip(tgt * shade, 0, 255)
out = im.copy()
out[..., :3] = im[..., :3] * (1 - w[..., None]) + new * w[..., None]
Image.fromarray(out.astype(np.uint8), 'RGBA').save(dst)
