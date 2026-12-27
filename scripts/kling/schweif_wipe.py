"""Schweif-Übergang: Nachtbild -> Tagbild, der goldene Schweif zieht die Blende hinter sich her.
Aufruf: schweif_wipe.py nacht.png tag.png out_dir sekunden fps
Schreibt nummerierte PNGs. Form wie makeSchweif: runder Kopf, Breite und Deckkraft laufen aus."""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

night_p, day_p, out, dur, fps = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), int(sys.argv[5])
W, H = 1920, 1080
GOLD = (201, 152, 58)
os.makedirs(out, exist_ok=True)
night = Image.open(night_p).convert('RGB').resize((W, H), Image.LANCZOS)
day = Image.open(day_p).convert('RGB').resize((W, H), Image.LANCZOS)

def sm(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)

# Bahn des Kopfes (Catmull-Rom durch Stützpunkte), u in 0..1
P = [(-260, 240), (220, 150), (640, 330), (1010, 620), (1420, 560), (1800, 250), (2240, 60)]
def cr(u):
    n = len(P) - 1; s = min(max(u, 0), 1) * n; i = min(int(s), n - 1); f = s - i
    p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n)]
    return tuple(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f ** 3) for k in (0, 1))

xx = np.arange(W)[None, :].astype(np.float32); yy = np.arange(H)[:, None].astype(np.float32)
T0, T1 = 0.25, dur - 0.55          # Flugzeit des Kopfes
N = int(round(dur * fps))
for fi in range(N):
    t = fi / fps
    u = sm((t - T0) / (T1 - T0)) * 0.55 + ((t - T0) / (T1 - T0)) * 0.45
    u = min(max(u, 0), 1)
    hx, hy = cr(u)
    # Blende: schräge, weiche Kante, die dem Kopf folgt
    front = hx - 90 + (yy - hy) * 0.22
    m = 1 / (1 + np.exp((xx - front) / 55.0))
    if u >= 1: m[:] = 1
    k = 1.0 + 0.035 * (t / dur)                      # sanfter Zoom
    def zoom(im):
        w, h = int(W * k), int(H * k); z = im.resize((w, h), Image.BILINEAR)
        return np.asarray(z.crop(((w - W) // 2, (h - H) // 2, (w - W) // 2 + W, (h - H) // 2 + H)), dtype=np.float32)
    a, b = zoom(night), zoom(day)
    frame = a * (1 - m[..., None]) + b * m[..., None]
    # Schweif
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    LEN = 0.34; S = 90
    for j in range(S, -1, -1):
        v = j / S                                     # 0 = Kopf, 1 = Ende
        uu = u - v * LEN
        if uu < 0: continue
        x, y = cr(uu); r = 30 * (1 - v) ** 1.25 + 2.5; al = int(235 * (1 - v) ** 1.6)
        d.ellipse((x - r, y - r, x + r, y + r), fill=GOLD + (al,))
    # Geschwindigkeitsstreifen
    for off, ln, al in ((-26, 0.20, 70), (22, 0.26, 55), (40, 0.14, 40)):
        pts = []
        for j in range(24):
            uu = u - 0.05 - j / 24 * ln
            if uu < 0: break
            x, y = cr(uu); x2, y2 = cr(uu + 0.004); nx, ny = -(y2 - y), (x2 - x); nl = math.hypot(nx, ny) or 1
            pts.append((x + nx / nl * off, y + ny / nl * off))
        if len(pts) > 2: d.line(pts, fill=GOLD + (al,), width=3)
    glow = lay.filter(ImageFilter.GaussianBlur(26))
    core = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dc = ImageDraw.Draw(core)
    dc.ellipse((hx - 30, hy - 30, hx + 30, hy + 30), fill=(232, 190, 104, 255))
    out_im = Image.fromarray(np.clip(frame, 0, 255).astype(np.uint8)).convert('RGBA')
    for L in (glow, lay, core): out_im = Image.alpha_composite(out_im, L)
    out_im.convert('RGB').save(f'{out}/{fi:04d}.png', compress_level=1)
print(N, 'Bilder')
