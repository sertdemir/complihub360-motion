#!/usr/bin/env python3
"""Stellt die goldene Figur aus dem Schlussbild frei (Fassung 3).

Aufruf: freistellen_v3.py public/chasing-v2/outro-bg.png public/chasing-v2

Schreibt outro-clean.png (Raum ohne Figur), outro-woman.png (Figur mit Alpha)
und outro-woman-gold.png (ihre Silhouette als Lichtfläche). Der Schluss blendet
damit erst die Figur aus und lässt aus ihrer Form den Schweif entstehen.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
a = np.asarray(im).astype(float)
H, W, _ = a.shape
x0, x1, y0, y1 = 1268, 1482, 196, 985  # Kasten um die Figur im Bild 1920x1080
sub = a[y0:y1, x0:x1]
lum, sat = sub.mean(2), sub.max(2) - sub.min(2)
yy, xx = np.mgrid[y0:y1, x0:x1]
m = (lum < 205) | (sat > 62)
tisch = (xx < 1322) & (yy > 600) & (yy < 732) & (sub[..., 0] > 195) & (sub[..., 2] > 100)
tisch = nd.binary_dilation(nd.binary_opening(tisch), iterations=2) & (xx < 1322) & (yy > 600) & (yy < 732)
tisch |= (xx < 1284) & (yy > 606)  # Tischbein
m &= ~tisch
m = nd.binary_fill_holes(nd.binary_closing(m, iterations=5)) & ~tisch
lab, n = nd.label(m)
m = lab == (1 + int(np.argmax(nd.sum(m, lab, range(1, n + 1)))))
m = nd.binary_dilation(m, iterations=2) & ~tisch
mask = np.zeros((H, W), bool); mask[y0:y1, x0:x1] = m
T = np.zeros((H, W), bool); T[y0:y1, x0:x1] = tisch
big = nd.binary_dilation(mask, iterations=7) & ~T
out = a.copy()
for y in range(H):  # rechts von ihr ist freie Wand: deren Farbe zeilenweise nach links ziehen
    xs = np.where(big[y])[0]
    if len(xs):
        out[y, big[y]] = a[y, xs[-1] + 2:xs[-1] + 8].mean(0)
clean = Image.fromarray(out.astype('uint8'))
soft = Image.fromarray((big * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))
clean = Image.composite(clean.filter(ImageFilter.GaussianBlur(5)), im, soft)
c = np.asarray(clean).copy(); c[T] = a[T]; c[:, :x0 - 8] = a[:, :x0 - 8]
f = c.astype(float)  # Reste von Hand, Hosennaht und Schuh an der Tischkante
navy = (f.mean(2) < 120) & (f[..., 2] >= f[..., 0])
skin = (f[..., 0] > 150) & (f[..., 2] < 150) & (f.max(2) - f.min(2) > 45)
rest = np.zeros((H, W), bool)
rest[590:965, 1266:1308] = navy[590:965, 1266:1308]
rest[594:642, 1268:1292] |= skin[594:642, 1268:1292]
rest = nd.binary_dilation(rest, iterations=3)
rest[:, :1266] = False
for y in np.where(rest.any(1))[0]:
    c[y, rest[y]] = c[y, 1336:1346].mean(0)
Image.fromarray(c).save(f'{dst}/outro-clean.png')
M = Image.fromarray((mask * 255).astype('uint8'))
w = im.convert('RGBA'); w.putalpha(M.filter(ImageFilter.GaussianBlur(1.0))); w.save(f'{dst}/outro-woman.png')
g = Image.new('RGBA', (W, H), (255, 226, 150, 255)); g.putalpha(M.filter(ImageFilter.GaussianBlur(4))); g.save(f'{dst}/outro-woman-gold.png')
