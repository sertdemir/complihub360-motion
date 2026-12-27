"""Klangbett für „Chasing Tuesday“ (Kling), Fassung 2. Jede Zeit kommt aus der Timeline.

    python3 -m sfx sfx/cues/chasing_kling_v2.py

Nacht in d-Moll mit leisem Puls, die Welle wird tief und dicht, mit dem Schweif
kippt das Bett nach D-Dur. Erzähler und Figuren liegen darüber, deshalb bleibt
alles sparsam. CompliHub-Regeln: kein riser(), kein impact(); Klarheit statt Druck.
"""

from sfx.synth import blip, chime, click, envelope, pad, pop, whoosh

TIMELINE = "videos/chasing-kling-v2/timeline.json"
OUT = "public/chasing-kling-v2-bed.wav"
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
        (0, 0.0), (1.0, 0.7), (e["black"], 0.5), (e["desk"], 0.75), (e["spent"], 0.5), (e["wave"], 0.7),
        (e["schweif"], 1.0), (e["white"], 0.6), (e["day"] + 1.5, 1.05), (e["outro"], 1.0),
        (e["iris"] + 0.6, 1.15), (dur - 1.2, 1.1), (dur, 0),
    ])
    mix.put_stereo(0, *pad(dur, [(0, DM), (e["wave"], LOW), (e["white"], DMAJ), (e["iris"], END)], volume=volume), gain=0.03)

    # Vorspann: der Schweif zeichnet das Logo
    put(0.5, whoosh(1.4, 500, 2600, peak=0.6), 0.16)
    put(e["logo"] + 0.5, chime([587.33, 880.0], dur=2.4, tau=0.9), 0.14)
    put(e["presents"], blip(440.0, dur=0.6, tau=0.2), 0.07)

    # Schreibtisch: Tippen als leises Ticken
    t, k = e["desk"] + 0.3, 0
    while t < e["tueFall"] - 0.4:
        put(t, click(1500 + (k * 137) % 500, dur=0.03), 0.06, pan=-0.2)
        t += 0.19 if k % 5 else 0.42
        k += 1

    # Dienstag fällt, zuckt, hüpft davon
    put(e["tueFall"] - 0.15, pop(520, 240, dur=0.16), 0.26, pan=0.2)
    put(e["tueFall"] + 0.45, whoosh(0.4, 1600, 500, peak=0.3), 0.1, pan=0.2)
    put(e["startle"], pop(180, 90, dur=0.14), 0.24, pan=0.3)
    for k in range(4):
        put(e["startle"] + 0.9 + k * 0.6, pop(300, 200, dur=0.08), 0.08, pan=0.3)

    def hops(t0, t1, per, f, gain, pan):
        t = t0
        while t < t1:
            put(t, pop(f, f * 0.6, dur=0.1), gain, pan=pan)
            t += per

    def pulse(t0, t1, step, gain):
        t, k = t0, 0
        while t < t1:
            put(t, pop(120, 60, dur=0.12), gain, pan=-0.15 if k % 2 else 0.15)
            if k % 2:
                put(t + step / 2, click(1700, dur=0.03), gain * 0.45)
            t += step
            k += 1

    hops(e["hop"], e["calendar"], 0.38, 330, 0.12, 0.45)
    pulse(e["hop"] + 0.9, e["calendar"], 0.32, 0.16)
    ARP = [293.66, 349.23, 440.0, 349.23, 293.66, 220.0, 293.66, 349.23]
    t, k = e["hop"] + 0.9, 0
    while t < e["calendar"]:
        put(t, blip(ARP[k % 8], dur=0.22, tau=0.07), 0.06, pan=0.35 if k % 2 else -0.35)
        t += 0.16
        k += 1
    put(e["calendar"] - 0.45, whoosh(0.5, 700, 1900, peak=0.7), 0.1)

    # Mittwoch und Donnerstag fallen
    for t, f in [(e["wed"], 480), (e["thu"], 430)]:
        put(t - 0.25, click(2000, dur=0.04), 0.12)
        put(t, pop(f, f * 0.45, dur=0.16), 0.24)
        put(t + 0.3, whoosh(0.4, 1500, 450, peak=0.3), 0.09)

    # Erschöpft: nur ein langsames Ticken
    t = e["spent"] + 0.6
    while t < e["dots"]:
        put(t, click(1100, dur=0.035), 0.07)
        t += 0.75

    # Punkte, dann die Welle
    for i in range(14):
        put(e["dots"] + 0.4 + i * 0.26, blip(880.0 + (i * 211) % 600, dur=0.2, tau=0.06), 0.03 + 0.002 * i, pan=0.2 + 0.5 * ((i % 4) / 3))
    put(e["wave"], whoosh(3.6, 90, 240, peak=0.8), 0.2)
    n = int((e["schweif"] - e["wave"]) / 0.15)
    for i in range(n):
        put(e["wave"] + 0.2 + i * 0.15, pop(170 + (i * 53) % 260, 120, dur=0.09), 0.04 + 0.05 * (i / n), pan=0.2 + 0.6 * ((i % 5) / 4))
    put(e["wave"] + 3.2, whoosh(4.2, 140, 420, peak=0.9), 0.14, pan=0.3)

    # Der Schweif teilt die Welle, Licht
    put(e["schweif"], whoosh(1.2, 300, 3600, peak=0.75), 0.3)
    put(e["part"], whoosh(1.6, 2400, 600, peak=0.2), 0.14)
    put(e["white"] - 0.3, chime(END_CHORD, dur=4.2, tau=1.4), 0.22)
    put(e["day"] + 1.0, whoosh(0.9, 1800, 500, peak=0.3), 0.07, pan=0.4)

    # Baustein
    put(e["give"] + 4.0, pop(300, 420, dur=0.12), 0.14, pan=-0.1)

    # Am Tisch: ruhiges, verspieltes Motiv, jedes Teil ein Ton
    ARP2 = [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 293.66, 220.0]
    t, k = e["table"], 0
    while t < e["week"]:
        put(t, blip(ARP2[k % 8] * (2 if k % 16 >= 8 else 1), dur=0.3, tau=0.09), 0.05, pan=0.3 if k % 2 else -0.3)
        if k % 2 == 0:
            put(t, pop(110, 60, dur=0.16), 0.08)
        t += 0.25
        k += 1
    for k, dt in enumerate([1.3, 2.6, 3.9, 5.0]):
        put(e["table"] + dt, click(2000, dur=0.04), 0.11)
        put(e["table"] + dt + 0.03, blip(WEEK[k] * 2, dur=0.6, tau=0.2), 0.1, pan=-0.3 + k * 0.2)
    put(e["last"] + 1.5, pop(190, 90, dur=0.16), 0.24, pan=0.3)
    for k in range(5):
        put(e["gold"] + k * 0.12, blip(WEEK[k] * 2, dur=0.5, tau=0.16), 0.12, pan=-0.4 + k * 0.2)
    put(e["gold"] + 0.6, chime([739.99, 1174.66], dur=1.6, tau=0.5), 0.13)

    # Ausklang: aus der Figur wird der Schweif, er legt sich um die Woche, Logo
    put(e["outro"] + 0.1, chime([880.0, 1318.5], dur=1.4, tau=0.5), 0.12, pan=0.3)
    put(e["wrap"], whoosh(1.5, 500, 2600, peak=0.6), 0.16)
    put(e["iris"], whoosh(0.7, 1800, 400, peak=0.4), 0.14)
    put(e["iris"] + 0.6, chime(END_CHORD, dur=3.8, tau=1.3), 0.24)
    put(e["line1"], blip(659.25, dur=0.6, tau=0.2), 0.09)
    put(e["line2"], blip(880.0, dur=0.6, tau=0.2), 0.09)
