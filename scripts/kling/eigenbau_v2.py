#!/usr/bin/env python3
"""Eigenbau-Einstellungen für „Chasing Tuesday“ (Kling), Fassung 2.

Aufruf: eigenbau_v2.py <teil> timeline.json
Teile: tue-fall · split · wave-split · fade-in · gold-tint

Alle Zeiten, Dateien und Bildpositionen stehen unter "own" in der Timeline.
Schreibt mp4 (1920×1080, 24 fps, stumm) an die dort genannten Ziele.
"""
import json
import math
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1920, 1080, 24
GOLD = (201, 152, 58)
BOLD = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'


def sm(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def frames(path, start, dur):
    """Liest dur Sekunden ab start als Liste von RGB-Arrays."""
    n = int(round(dur * FPS))
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), '-i', path, '-frames:v', str(n),
                        '-vf', f'fps={FPS},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                       capture_output=True, check=True)
    a = np.frombuffer(r.stdout, np.uint8).reshape(-1, H, W, 3)
    if len(a) < n:  # Clip kürzer: letztes Bild halten
        a = np.concatenate([a, np.repeat(a[-1:], n - len(a), 0)])
    return a


class Writer:
    def __init__(self, out):
        self.p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                                   '-r', str(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-crf', '14',
                                   '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)

    def put(self, a):
        self.p.stdin.write(np.clip(a, 0, 255).astype(np.uint8).tobytes())

    def close(self):
        self.p.stdin.close()
        self.p.wait()


def cr(P, u):
    """Catmull-Rom durch die Stützpunkte P, u in 0..1."""
    n = len(P) - 1
    s = min(max(u, 0), 1) * n
    i = min(int(s), n - 1)
    f = s - i
    p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n)]
    return tuple(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f
                        + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f ** 3) for k in (0, 1))


def schweif(P, u, alpha=1.0, length=0.36, r0=30):
    """Schweif als RGBA-Ebene: vorn spitz, Breite und Deckkraft laufen nach hinten aus."""
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if alpha <= 0:
        return lay
    d = ImageDraw.Draw(lay)
    S = 110
    for j in range(S, -1, -1):
        v = j / S
        uu = u - v * length
        if uu < 0 or uu > 1:
            continue
        x, y = cr(P, uu)
        r = (r0 * (1 - v) ** 1.25 + 2.5) * min(1.0, (v / 0.14) ** 0.8 + 0.06)  # vorn spitz, kein runder Kopf
        d.ellipse((x - r, y - r, x + r, y + r), fill=GOLD + (int(235 * alpha * (1 - v) ** 1.6),))
    for off, ln, al in ((-26, 0.20, 70), (22, 0.26, 55), (40, 0.14, 40)):
        pts = []
        for j in range(24):
            uu = u - 0.05 - j / 24 * ln
            if uu < 0 or uu > 1:
                continue
            x, y = cr(P, uu)
            x2, y2 = cr(P, min(uu + 0.004, 1))
            nx, ny = -(y2 - y), (x2 - x)
            nl = math.hypot(nx, ny) or 1
            pts.append((x + nx / nl * off, y + ny / nl * off))
        if len(pts) > 2:
            d.line(pts, fill=GOLD + (int(al * alpha),), width=3)
    glow = lay.filter(ImageFilter.GaussianBlur(14))
    return Image.alpha_composite(glow, lay)


def over(a, lay):
    """RGBA-Ebene über RGB-Array legen."""
    l = np.asarray(lay, np.float32)
    al = l[..., 3:4] / 255
    return a * (1 - al) + l[..., :3] * al


def zoomed(im, k, cx=W / 2, cy=H / 2):
    w, h = int(W * k), int(H * k)
    z = im.resize((w, h), Image.BILINEAR)
    x0 = int(min(max(cx * k - W / 2, 0), w - W))
    y0 = int(min(max(cy * k - H / 2, 0), h - H))
    return z.crop((x0, y0, x0 + W, y0 + H))


def tue_fall(o):
    """Der Dienstag wackelt im Wandkalender, springt heraus und fällt nach unten aus dem Bild."""
    base = Image.fromarray(frames(o['src'], o['srcAt'], 1 / FPS)[0])
    x0, y0, x1, y1 = o['tile']                       # Kachel MON als Vorlage
    tile = base.crop((x0, y0, x1, y1)).convert('RGBA')
    px = tile.load()
    lx0, ly0, lx1, ly1 = [v - (x0, y0)[i % 2] for i, v in enumerate(o['label'])]
    for y in range(ly0, ly1):                        # Schrift mit der Kachelfarbe der Zeile überdecken
        c = px[lx0 - 6, y]
        for x in range(lx0, lx1):
            px[x, y] = c
    d = ImageDraw.Draw(tile)
    f = ImageFont.truetype(BOLD, o['fontSize'])
    tw = d.textlength('TUE', font=f)
    d.text(((lx0 + lx1 - tw) / 2, (ly0 + ly1) / 2), 'TUE', font=f, fill=tuple(o['ink']) + (255,), anchor='lm')
    w = Writer(o['out'])
    gx, gy = x0 + o['dx'], y0
    T = o['t']
    for fi in range(int(round(o['duration'] * FPS))):
        t = fi / FPS
        fr = base.copy().convert('RGBA')
        wig = sm((t - T['wiggle']) / 0.12) * (1 - sm((t - T['pop']) / 0.1))
        rot = math.sin((t - T['wiggle']) * 34) * 4.5 * wig
        pop = sm((t - T['pop']) / 0.14)
        fall = max(0.0, t - T['fall'])
        dy = 0.5 * o['gravity'] * fall * fall
        k = 1 + 0.1 * pop
        tl = tile.resize((int(tile.width * k), int(tile.height * k)), Image.LANCZOS).rotate(rot + fall * 40, Image.BICUBIC, expand=True)
        if gy + dy < H + 200:
            if pop > 0:                                 # Schatten, sobald die Kachel vorn ist
                sh = Image.new('RGBA', fr.size, (0, 0, 0, 0))
                ImageDraw.Draw(sh).rounded_rectangle((gx + 18, gy + 30 + dy, gx + tile.width - 6, gy + tile.height + 14 + dy), 26, fill=(4, 18, 22, int(110 * pop)))
                fr = Image.alpha_composite(fr, sh.filter(ImageFilter.GaussianBlur(16)))
            fr.alpha_composite(tl, (int(gx + tile.width / 2 - tl.width / 2), int(gy + tile.height / 2 - tl.height / 2 + dy - 14 * pop)))
        z = zoomed(fr.convert('RGB'), 1 + 0.03 * t / o['duration'], gx + tile.width / 2, gy + tile.height / 2)
        w.put(np.asarray(z))
    w.close()


def split(o):
    """Geteiltes Bild: links der Kalender mit der Lücke, rechts der Lauf. Am Ende schiebt sich der Kalender über alles."""
    cal = Image.fromarray(frames(o['left'], o['leftAt'], 1 / FPS)[0])
    run = frames(o['right'], o['rightAt'], o['duration'])
    w = Writer(o['out'])
    n = int(round(o['duration'] * FPS))
    for fi in range(n):
        t = fi / FPS
        e = sm((t - o['open']) / (o['duration'] - o['open']))
        wl = int(W / 2 + (W / 2) * e)                    # Breite des linken Felds
        xl = int(o['leftX'] * (1 - e))
        k = 1 + 0.02 * min(t, o['open']) / o['open'] * (1 - e)
        c = zoomed(cal, k).crop((xl, 0, xl + wl, H))
        fr = Image.new('RGB', (W, H))
        fr.paste(c, (0, 0))
        if wl < W:
            r = Image.fromarray(run[fi]).crop((o['rightX'], 0, o['rightX'] + W - wl, H))
            fr.paste(r, (wl, 0))
            ImageDraw.Draw(fr).rectangle((wl - 3, 0, wl + 3, H), fill=(232, 240, 238))
        w.put(np.asarray(fr))
    w.close()


def wave_split(o):
    """Der Schweif fährt von unten durch die Welle und teilt sie; goldenes Licht strömt durch und überstrahlt weich zu Weiß."""
    src = frames(o['src'], o['srcAt'], o['hold'])
    last = src[-1].astype(np.float32)
    P = [tuple(p) for p in o['path']]
    T = o['t']
    yy = np.arange(H, dtype=np.float32)[:, None]
    xx = np.arange(W, dtype=np.float32)[None, :]
    xc = np.array([cr(P, 1 - y / H * 0.86 - 0.07)[0] for y in range(H)], np.float32)[:, None]   # Nahtlinie folgt der Bahn
    w = Writer(o['out'])
    n = int(round(o['duration'] * FPS))
    for fi in range(n):
        t = fi / FPS
        img = src[fi].astype(np.float32) if fi < len(src) else last
        u = sm((t - T['fly'][0]) / (T['fly'][1] - T['fly'][0]))
        hy = cr(P, u)[1]
        d = (sm((t - T['part'][0]) / (T['part'][1] - T['part'][0])) ** 1.6) * o['gap']
        d_row = d * np.clip((yy - hy) / 260 + 0.25, 0, 1)                    # die Naht öffnet sich hinter dem Kopf
        left = xx < xc - d_row
        right = xx > xc + d_row
        sx = np.where(left, xx + d_row, np.where(right, xx - d_row, xx)).astype(np.int32).clip(0, W - 1)
        fr = np.take_along_axis(img, np.repeat(sx[..., None], 3, 2), 1)
        gapm = (~left & ~right).astype(np.float32)
        wv = 1 - np.abs(xx - xc) / np.maximum(d_row, 1)
        core = np.clip(wv, 0, 1) ** 0.5
        light = np.stack([np.full_like(core, 255), 222 + 30 * core, 150 + 95 * core], -1)
        fr = fr * (1 - gapm[..., None]) + light * gapm[..., None]
        glow = np.asarray(Image.fromarray((gapm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(60 + d * 0.25)), np.float32) / 255
        fr += glow[..., None] * np.array([255, 214, 140], np.float32) * (0.55 + 0.9 * d / o['gap'])
        fr = over(np.clip(fr, 0, 255), schweif(P, u * 1.25, alpha=1 - sm((t - T['fly'][1]) / 0.35), length=0.42, r0=34))
        b = sm((t - T['bloom'][0]) / (T['bloom'][1] - T['bloom'][0]))
        fr = fr + (np.array(o['white'], np.float32) - fr) * b
        w.put(fr)
    w.close()


def fade_in(o):
    """Langsame Aufblende aus dem Weiß; der Schweif, der die Figur geschaffen hat, verschwindet gerade noch."""
    src = frames(o['src'], o['srcAt'], o['duration'])
    P = [tuple(p) for p in o['path']]
    white = np.array(o['white'], np.float32)
    w = Writer(o['out'])
    for fi in range(len(src)):
        t = fi / FPS
        a = sm(t / o['fade']) ** 1.3
        fr = white + (src[fi].astype(np.float32) - white) * a
        u = o['u'][0] + (o['u'][1] - o['u'][0]) * sm(t / o['schweif'])
        fr = over(fr, schweif(P, u, alpha=(1 - sm((t - o['schweif'] * 0.45) / (o['schweif'] * 0.55))) * min(1, 0.35 + a), length=0.5))
        w.put(fr)
    w.close()


def gold_tint(o):
    """Der letzte Tag wird golden, sobald das letzte Teil sitzt (Kling ließ ihn weiß)."""
    src = frames(o['src'], o['srcAt'], o['duration'])
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in o['poly']], fill=255)
    poly = np.asarray(m.filter(ImageFilter.GaussianBlur(5)), np.float32) / 255
    gold = np.array(o['gold'], np.float32) / 255
    w = Writer(o['out'])
    for fi in range(len(src)):
        t = fi / FPS
        k = sm((t - o['t'][0]) / (o['t'][1] - o['t'][0]))
        fr = src[fi].astype(np.float32)
        if k > 0:
            bright = np.clip((fr.min(-1) - 150) / 50, 0, 1)                   # nur die hellen Teile, nicht der Holzrahmen
            mk = (poly * bright * k)[..., None]
            flash = 1 + 0.25 * math.sin(min(1, (t - o['t'][0]) / 0.9) * math.pi)
            fr = fr * (1 - mk) + fr * gold * flash * mk
            glow = np.asarray(Image.fromarray((poly * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(40)), np.float32) / 255
            fr += glow[..., None] * np.array([70, 52, 12], np.float32) * k * (flash - 0.75)
        w.put(fr)
    w.close()


if __name__ == '__main__':
    part, tl = sys.argv[1], json.load(open(sys.argv[2]))
    {'tue-fall': tue_fall, 'split': split, 'wave-split': wave_split, 'fade-in': fade_in, 'gold-tint': gold_tint}[part](tl['own'][part])
    print(tl['own'][part]['out'])
