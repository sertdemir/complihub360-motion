"""Teile-Bogen (weißer Grund, Teile ohne Berührung) in einzelne PNGs mit Alpha zerlegen.
python3 -I parts.py <bogen.jpg> <zielordner> <faktor>
Schreibt teil-<n>.png (n nach Fläche absteigend ist unzuverlässig, deshalb nach Position:
zeilenweise von links oben) und parts.json mit den Rahmen im Bogen-Koordinatensystem."""
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, out, k = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert('RGB')
a = np.asarray(im).astype(int)
solid = ndi.binary_opening(a.min(axis=2) < 246, iterations=1)
lab, n = ndi.label(ndi.binary_dilation(solid, iterations=3))
boxes = []
for i, sl in enumerate(ndi.find_objects(lab)):
    m = (lab[sl] == i + 1)
    if m.sum() < 800: continue
    boxes.append((sl, i + 1))
boxes.sort(key=lambda b: (b[0][0].start // 300, b[0][1].start))
meta = []
for idx, (sl, li) in enumerate(boxes):
    pad = 6
    y0, y1, x0, x1 = max(0, sl[0].start - pad), sl[0].stop + pad, max(0, sl[1].start - pad), sl[1].stop + pad
    m = ndi.binary_fill_holes((lab[y0:y1, x0:x1] == li) & ndi.binary_dilation(solid[y0:y1, x0:x1], iterations=1))
    m = ndi.binary_erosion(m, iterations=2)
    rgb = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * k, (y1 - y0) * k), Image.LANCZOS)
    al = Image.fromarray((m * 255).astype('uint8')).resize(rgb.size, Image.LANCZOS)
    al = al.point(lambda v: 0 if v < 96 else min(255, int((v - 96) * 255 / 64)))
    rgb.putalpha(al)
    rgb.save(f'{out}/teil-{idx + 1}.png')
    meta.append({'n': idx + 1, 'box': [int(x0), int(y0), int(x1), int(y1)]})
json.dump({'faktor': k, 'teile': meta}, open(f'{out}/parts.json', 'w'), indent=1)
print(meta)
