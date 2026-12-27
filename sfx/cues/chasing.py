"""Ton für „Chasing Tuesday“ (Zeichentrick-Fassung). Jede Zeit kommt aus der Timeline.

    python3 -m sfx sfx/cues/chasing.py

Akt 1 treibt in d-Moll mit Puls, Akt 2 wird still und tief, mit dem Schweif kippt
das Bett nach D-Dur. CompliHub-Regeln: kein riser(), kein impact(); Klarheit statt Druck.
"""

from sfx.synth import blip, chime, click, envelope, pad, pop, whoosh

TIMELINE = "sims/chasing/timeline.json"
OUT = "public/chasing-bed.wav"
TARGET_LUFS = -14.0

DM = [73.42, 146.83, 174.61, 220.0]
LOW = [55.0, 73.42, 110.0, 146.83]
DMAJ = [146.83, 220.0, 293.66, 369.99]
END = [146.83, 220.0, 293.66, 440.0, 587.33]
END_CHORD = [587.33, 739.99, 880.0, 1174.66]
WEEK = [293.66, 329.63, 369.99, 440.0, 493.88]


def score(mix, tl):
    e, dur = tl["ev"], tl["duration"]
    put = mix.put
    volume = envelope([
        (0, 0.0), (0.8, 0.8), (e["brake2"], 0.8), (e["wave"], 0.55), (e["still"], 0.9), (e["comet"], 0.7),
        (e["light"] + 1, 1.15), (e["outro"], 1.0), (e["logo"] + 0.6, 1.15), (dur - 1.2, 1.1), (dur, 0),
    ])
    mix.put_stereo(0, *pad(dur, [(0, DM), (e["wave"], LOW), (e["light"], DMAJ), (e["iris"], END)], volume=volume), gain=0.03)

    # Akt 1: Laufpuls, schneller im Sprint, setzt beim Bremsen aus
    def pulse(t0, t1, step, gain):
        t, k = t0, 0
        while t < t1:
            put(t, pop(120, 60, dur=0.12), gain, pan=-0.15 if k % 2 else 0.15)
            if k % 2:
                put(t + step / 2, click(1700, dur=0.03), gain * 0.45)
            t += step
            k += 1
    pulse(0.3, e["brake"] + 0.3, 0.365, 0.2)
    pulse(e["go"] + 0.5, e["brake2"] + 0.4, 0.365, 0.2)
    ARP = [293.66, 349.23, 440.0, 349.23, 293.66, 220.0, 293.66, 349.23]
    for t0, t1 in [(0.3, e["brake"]), (e["run2"], e["brake2"])]:
        t, k = t0, 0
        while t < t1:
            put(t, blip(ARP[k % 8], dur=0.22, tau=0.07), 0.07, pan=0.35 if k % 2 else -0.35)
            t += 0.1825
            k += 1

    # Hüpfende Tage
    def hops(t0, t1, per, f, gain, pan):
        t = t0
        while t < t1:
            put(t, pop(f, f * 0.6, dur=0.1), gain, pan=pan)
            t += per
    hops(0.4, e["catch"], 0.4, 330, 0.13, 0.4)
    hops(e["wed"], e["wed"] + 2.0, 0.36, 290, 0.12, 0.0)
    hops(e["escape"] + 0.5, e["away"] + 1.5, 0.36, 330, 0.09, 0.5)
    hops(e["thu"], e["away"] + 1.5, 0.34, 370, 0.07, 0.3)

    put(e["catch"] - 0.05, pop(260, 420, dur=0.14), 0.3, pan=0.2)
    put(e["catch"] + 0.1, chime([587.33, 880.0], dur=0.9, tau=0.3), 0.14)
    put(e["brake"] + 0.25, whoosh(0.7, 2400, 500, peak=0.2), 0.12)
    put(e["apex"] - 0.25, whoosh(0.4, 600, 1800, peak=0.7), 0.1)
    put(e["escape"], pop(520, 240, dur=0.16), 0.28, pan=0.3)
    put(e["escape"] + 0.12, click(2200, dur=0.05), 0.2)
    put(e["grab"] + 0.5, whoosh(0.3, 900, 2000, peak=0.5), 0.1, pan=0.3)
    put(e["brake2"] + 0.3, whoosh(0.8, 2400, 400, peak=0.2), 0.12)
    # Verschnaufen: nur ein langsames Ticken
    t = e["brake2"] + 1.9
    while t < e["rumble"]:
        put(t, click(1100, dur=0.035), 0.09)
        t += 0.6

    # Akt 2: die Welle wächst
    put(e["rumble"], whoosh(3.6, 90, 240, peak=0.8), 0.22)
    for i in range(46):
        t = e["wave"] + 0.2 + i * 0.15
        put(t, pop(170 + (i * 53) % 260, 120, dur=0.09), 0.05 + 0.04 * (i / 46), pan=0.2 + 0.6 * ((i % 5) / 4))
    put(e["wave"] + 3.0, whoosh(4.5, 140, 420, peak=0.9), 0.14, pan=0.3)
    t, k = e["backoff"], 0
    while t < e["backoff"] + 1.3:
        put(t, pop(110, 70, dur=0.1), 0.12, pan=-0.4)
        t += 0.45
    t = e["still"]
    while t < e["comet"]:
        put(t, click(900, dur=0.04), 0.07)
        t += 0.85

    # Akt 3: der Schweif
    put(e["comet"], whoosh(2.8, 300, 3600, peak=0.75), 0.3)
    put(e["light"] + 0.3, chime(END_CHORD, dur=3.6, tau=1.2), 0.22)
    put(e["land"], pop(240, 480, dur=0.2), 0.22, pan=-0.2)
    put(e["land"] + 0.1, chime([739.99, 1174.66], dur=1.4, tau=0.5), 0.14, pan=-0.2)
    ARP2 = [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 293.66, 220.0]
    t, k = e["formed"], 0
    while t < e["outro"]:
        put(t, blip(ARP2[k % 8] * (2 if k % 16 >= 8 else 1), dur=0.3, tau=0.09), 0.06, pan=0.3 if k % 2 else -0.3)
        if k % 2 == 0:
            put(t, pop(110, 60, dur=0.16), 0.11)
        t += 0.25
        k += 1
    put(e["tueTouch"], chime([880.0, 1318.5], dur=1.2, tau=0.4), 0.16, pan=-0.2)
    put(e["tueGive"], pop(300, 420, dur=0.12), 0.18, pan=-0.3)
    t = e["goldWalk"]
    while t < e["goldBack"] - 0.4:
        put(t, pop(130, 80, dur=0.08), 0.08, pan=0.3)
        t += 0.5
    # Jeder Tag, der einrastet, ist ein Ton der Leiter
    lands = [(e["mon"] + 1.3 + 0.55, 0), (e["tuePlace"] + 0.55, 1), (e["wedPlace"] + 0.55, 2), (e["thu2"] + 1.3 + 0.55, 3), (e["fri2"] + 1.3 + 0.55, 4)]
    for t, k in lands:
        put(t - 0.5, whoosh(0.4, 700, 1500, peak=0.6), 0.07)
        put(t, pop(190, 90, dur=0.16), 0.3, pan=-0.4 + k * 0.2)
        put(t + 0.03, blip(WEEK[k] * 2, dur=0.7, tau=0.22), 0.14, pan=-0.4 + k * 0.2)
    for t in [e["mon"] + 0.85, e["fri2"] + 0.85, e["thu2"] + 0.85, e["wedPluck"] + 0.85, e["wedCatch"]]:
        put(t, click(2000, dur=0.04), 0.12)
    put(e["wedToss"], whoosh(0.6, 500, 1700, peak=0.5), 0.1)
    for k in range(5):
        put(e["done"] + k * 0.12, blip(WEEK[k] * 2, dur=0.5, tau=0.16), 0.12, pan=-0.4 + k * 0.2)
    put(e["cheerApex"] - 0.3, whoosh(0.4, 600, 1800, peak=0.7), 0.09)
    put(e["cheerApex"] + 0.35, pop(150, 80, dur=0.14), 0.2)

    # Ausklang: Schweif unterstreicht, Logo
    put(e["outro"], whoosh(0.9, 500, 2600, peak=0.6), 0.16)
    put(e["under"], whoosh(0.8, 800, 2200, peak=0.5), 0.14)
    put(e["iris"], whoosh(0.7, 1800, 400, peak=0.4), 0.14)
    put(e["logo"] + 0.3, chime(END_CHORD, dur=3.6, tau=1.2), 0.24)
    put(e["line1"], blip(659.25, dur=0.6, tau=0.2), 0.1)
    put(e["line2"], blip(880.0, dur=0.6, tau=0.2), 0.1)
