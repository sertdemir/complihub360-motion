#!/usr/bin/env python3
"""Schneidet den Kling-Trickfilm aus einem Schnittplan (JSON).

Aufruf: schnitt.py plan.json out.mp4

Der Plan nennt je Einstellung Datei, Ausschnitt (in/out in Sekunden), ob der
eigene Ton des Clips bleibt, und Untertitel mit Zeiten relativ zur Einstellung. Mit "xfade" (Sekunden) blendet
eine Einstellung weich aus der vorigen über; der Film wird um diese Zeit kürzer.
Dazu die Erzählerstimme mit Ausschnitten, ein Klangbett und wahlweise Musik ("music"). Erzähler ("vo"),
Untertitel ("captions") und Kennzeichnung ("label") können auch oben im Plan
stehen, dann mit Zeiten auf der Filmachse: so läuft ein Satz über Schnitte
hinweg. Alle Zeiten stehen im Plan, nichts im Skript.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 24
FONT = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
FONT_S = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'


def run(args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode:
        sys.exit('ffmpeg: ' + r.stderr[-1500:])


def caption(text, path, small=None):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if text:
        f = ImageFont.truetype(FONT, 54)
        tw = d.textlength(text, font=f)
        x, y = (W - tw) / 2, H - 168
        d.rounded_rectangle((x - 28, y - 14, x + tw + 28, y + 80), 18, fill=(14, 42, 46, 215))
        d.text((x, y), text, font=f, fill=(255, 255, 255, 255))
    if small:
        f = ImageFont.truetype(FONT_S, 28)
        d.text((48, H - 64), small, font=f, fill=(255, 255, 255, 190),
               stroke_width=2, stroke_fill=(14, 42, 46, 160))
    im.save(path)


def main():
    plan = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    tmp = Path(tempfile.mkdtemp())
    parts, lens, t0, voice, dialog = [], [], 0.0, [], []
    for i, s in enumerate(plan['shots']):
        a, b = s.get('in', 0), s['out']
        dur = round((b - a) * FPS) / FPS
        ins = ['-ss', str(a), '-t', str(dur), '-i', s['file']]
        chain = f'[0:v]fps={FPS},scale={W}:{H},setsar=1,setpts=PTS-STARTPTS[v0]'
        last, n = 'v0', 1
        for c in s.get('caps', []) + ([{'label': s['label']}] if s.get('label') else []):
            p = tmp / f'c{i}_{n}.png'
            caption(c.get('text'), p, c.get('label'))
            ins += ['-i', str(p)]
            en = f"=enable='between(t,{c['from']},{c['to']})'" if 'from' in c else ''
            chain += f';[{last}][{n}:v]overlay{en}[v{n}]'
            last, n = f'v{n}', n + 1
        part = tmp / f'p{i:02d}.mp4'
        run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', chain, '-map', f'[{last}]',
             '-an', '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', str(FPS), str(part)])
        x = s.get('xfade', 0)
        if x and parts:  # weich aus der vorigen Einstellung überblenden
            prev, merged = parts.pop(), tmp / f'x{i:02d}.mp4'
            run(['ffmpeg', '-v', 'error', '-y', '-i', str(prev), '-i', str(part), '-filter_complex',
                 f'[0:v][1:v]xfade=transition=fade:duration={x}:offset={lens[-1] - x}[v]', '-map', '[v]',
                 '-an', '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', str(FPS), str(merged)])
            part, t0 = merged, t0 - x
            lens[-1] += dur - x
        else:
            lens.append(dur)
        parts.append(part)
        if s.get('audio'):
            dialog.append((s['file'], a, dur, t0, s.get('gain', 1.0)))
        for v in s.get('vo', []):
            voice.append((v['in'], v['out'], t0 + v['at'], v.get('file')))
        t0 += dur
    lst = tmp / 'list.txt'
    lst.write_text(''.join(f"file '{p}'\n" for p in parts))
    silent = tmp / 'silent.mp4'
    run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', str(silent)])
    for v in plan.get('vo', []):
        voice.append((v['in'], v['out'], v['at'], v.get('file')))
    glob = plan.get('captions', []) + ([dict(plan['label'], label=plan['label']['text'], text=None)] if plan.get('label') else [])
    if glob:
        ins, chain, last = ['-i', str(silent)], [], '0:v'
        for n, c in enumerate(glob, 1):
            p = tmp / f'g{n}.png'
            caption(c.get('text'), p, c.get('label'))
            ins += ['-i', str(p)]
            chain.append(f"[{last}][{n}:v]overlay=enable='between(t,{c['from']},{c['to']})'[g{n}]")
            last = f'g{n}'
        silent = tmp / 'silent2.mp4'
        run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(chain), '-map', f'[{last}]',
             '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', str(FPS), str(silent)])

    ins, fc, mix = ['-i', str(silent), '-i', plan['bed']], [], []
    fc.append(f"[1:a]atrim=0:{t0},afade=t=in:d=0.6,afade=t=out:st={t0 - 1.5}:d=1.5,volume={plan.get('bedGain', 0.5)}[bed]")
    n = 2
    if plan.get('music'):  # Musik unter das Klangbett; beide weichen der Sprache aus
        m = plan['music']
        ins += ['-i', m['file']]
        fc.append(f"[2:a]aresample=48000,atrim={m.get('in', 0)}:{m.get('in', 0) + t0},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,"
                  f"afade=t=out:st={t0 - 2.0}:d=2.0,volume={m.get('gain', 0.5)}[mus]")
        fc.append("[bed][mus]amix=inputs=2:normalize=0[bed2]")
        n = 3
    for a, b, at, vf in voice:
        ins += ['-i', vf or plan['voice']]
        fc.append(f"[{n}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b - a - 0.05}:d=0.05,"
                  f"adelay={int(at * 1000)}:all=1[s{n}]")
        mix.append(f'[s{n}]')
        n += 1
    for f, a, dur, at, g in dialog:
        ins += ['-ss', str(a), '-t', str(dur), '-i', f]
        fc.append(f"[{n}:a]aresample=48000,volume={g},afade=t=in:d=0.05,afade=t=out:st={dur - 0.15}:d=0.15,"
                  f"adelay={int(at * 1000)}:all=1[s{n}]")
        mix.append(f'[s{n}]')
        n += 1
    fc.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,asplit[sp1][sp2]")
    fc.append(f"[{'bed2' if plan.get('music') else 'bed'}][sp1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[duck]")
    fc.append("[duck][sp2]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]")
    run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]',
         '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-t', str(t0), out])
    print(out, round(t0, 2), 's')


if __name__ == '__main__':
    main()
