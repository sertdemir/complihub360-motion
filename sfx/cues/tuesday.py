"""Ton für „Who took Tuesday?“ (Provider). Jede Zeit kommt aus der Timeline.

    python3 -m sfx sfx/cues/tuesday.py

Nacht in d-Moll, leise und trocken. Mit dem Schweif kippt das Bett nach D-Dur.
CompliHub-Regeln: kein riser(), kein impact(); Klarheit statt Druck.
"""

from sfx.synth import blip, chime, click, envelope, pad, pop, scratch, whoosh

TIMELINE = "sims/tuesday/timeline.json"
OUT = "public/tuesday-bed.wav"
TARGET_LUFS = -14.0

DM = [73.42, 146.83, 174.61, 220.0]  # d-Moll, tief
DMAJ = [146.83, 220.0, 293.66, 369.99]
ROOM = [146.83, 196.0, 293.66, 392.0, 493.88]  # G-Dur über D: Wärme im Gespräch
END = [146.83, 220.0, 293.66, 440.0, 587.33]
NOTES = [659.25, 739.99, 880.0]
END_CHORD = [587.33, 739.99, 880.0, 1174.66]


def hops(put, t0, t1, n, f0, gain, pan0, pan1, fade=False):
    for i in range(n):
        u = (i + 1) / n
        g = gain * (1 - 0.75 * u if fade else 1)
        put(t0 + (t1 - t0) * u - 0.03, pop(f0, f0 * 0.55, dur=0.12), g, pan=pan0 + (pan1 - pan0) * u)


def score(mix, tl):
    e, s, dur = tl["ev"], tl["scenes"], tl["duration"]
    put = mix.put

    volume = envelope([
        (0, 0.0), (1.0, 0.8), (e["swoosh"], 0.8), (s["s4"], 1.15), (s["s5"], 1.0),
        (e["iris"], 0.8), (e["logo"] + 0.6, 1.15), (dur - 1.2, 1.1), (dur, 0),
    ])
    mix.put_stereo(0, *pad(dur, [(0, DM), (s["s4"] - 0.1, DMAJ), (s["s5"], ROOM), (s["s6"], DMAJ), (e["iris"], END)], volume=volume), gain=0.03)

    # Puls: nachts tickt die Uhr und wird schneller, mit dem Tag kommt Bewegung
    t, k = 0.6, 0
    while t < e["swoosh"] - 0.7:
        u = t / e["swoosh"]
        put(t, click(1250 if k % 2 else 950, dur=0.035), 0.085 + 0.06 * u, pan=-0.25 if k % 2 else 0.25)
        if k % 4 == 0:
            put(t, pop(95, 55, dur=0.16), 0.1 + 0.1 * u)
        t += 0.52 - 0.3 * u
        k += 1
    ARP = [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 293.66, 220.0]
    t, k = s["s4"] + 0.5, 0
    while t < e["iris"]:
        soft = 0.55 if s["s5"] <= t < s["s6"] else 1.0
        put(t, blip(ARP[k % 8] * (2 if k % 16 >= 8 else 1), dur=0.3, tau=0.09), 0.075 * soft, pan=0.3 if k % 2 else -0.3)
        if k % 2 == 0:
            put(t, pop(110, 60, dur=0.16), 0.15 * soft)
        if k % 4 == 2:
            put(t, click(2400, dur=0.03), 0.06 * soft)
        t += 0.24
        k += 1

    # Szene 1: Lampe an, Titel
    put(0.5, click(900, dur=0.07), 0.3)
    put(e["title"], blip(293.66, dur=0.8, tau=0.3), 0.14)

    # Szene 2: Gegenüberstellung
    put(s["s2"], click(900, dur=0.07), 0.3)
    for i in range(3):
        put(s["s2"] + 0.45 + i * 0.16, pop(240 + i * 30, 150, dur=0.12), 0.16, pan=-0.3 + i * 0.3)
    put(e["quote"], whoosh(0.3, 500, 1600, peak=0.5), 0.08, pan=-0.3)
    put(e["stamp1"] + 0.14, pop(200, 90, dur=0.14), 0.34, pan=-0.3)
    put(e["stamp2"] + 0.14, pop(180, 80, dur=0.14), 0.34, pan=-0.2)
    hops(put, e["tueIn"], e["tueLook"], 4, 300, 0.2, -0.6, -0.3)
    hops(put, e["tueLeave"] + 0.5, e["tueGone"], 7, 300, 0.2, -0.3, 0.8, fade=True)
    hops(put, e["wedIn"], e["wedWait"], 5, 260, 0.2, -0.6, -0.15)
    for k in range(8):
        t = e["wedWait"] + 1.3 + k * 2.9
        if t < e["swoosh"]:
            put(t + 0.28, click(1400, dur=0.04), 0.1, pan=-0.15)
            put(t + 0.6, click(1400, dur=0.04), 0.1, pan=-0.15)

    # Szene 3: Befragung, Krümel, anderthalb Wochen
    for i, t in enumerate(e["ask"]):
        put(t, click(1000, dur=0.06), 0.26, pan=-0.3 + i * 0.3)
        put(t + 0.3, pop(250 + i * 25, 160, dur=0.12), 0.14, pan=-0.3 + i * 0.3)
    c0, c1 = e["crumbs"]
    for i in range(26):
        put(c0 + (c1 - c0) * i / 26, click(1900 + (i * 37) % 500, dur=0.03), 0.07, pan=-0.4 + (i % 3) * 0.4)
    put(e["gather"][0], whoosh(1.6, 300, 900, peak=0.6), 0.07)
    put(e["days"], blip(220.0, dur=0.9, tau=0.35), 0.14)
    put(e["tag"], click(1500, dur=0.05), 0.12, pan=0.3)
    for i in range(3):
        put(e["offers"] + i * 0.22, pop(420 + i * 40, 300, dur=0.1), 0.14, pan=0.5)

    # Szene 4: der Schweif, der Tag ist zurück
    put(e["swoosh"], whoosh(1.3, 300, 3600, peak=0.7), 0.3)
    put(s["s4"], chime(END_CHORD, dur=3.2, tau=1.1), 0.24)
    put(e["drop"] + 0.48, pop(180, 80, dur=0.2), 0.36, pan=-0.2)
    for i in range(4):
        put(e["drop"] + 0.95 + i * 0.09, pop(330 + i * 30, 220, dur=0.1), 0.12, pan=-0.3 + i * 0.25)
    for i, t in enumerate(e["cards"]):
        put(t, pop(NOTES[i], NOTES[i] * 0.75), 0.26, pan=-0.3 + i * 0.3)
        put(t + 0.06, blip(NOTES[i], dur=0.5, tau=0.14), 0.1)
    put(e["time"] + 0.2, chime([587.33, 880.0], dur=1.4, tau=0.5), 0.12, pan=-0.2)
    put(e["push"], whoosh(1.5, 400, 1400, peak=0.8), 0.1)

    # Szene 5: das Gespräch
    put(e["sheet"], scratch(0.5), 0.06)
    put(e["lean"] + 0.6, blip(392.0, dur=1.0, tau=0.4), 0.08)

    # Szene 6: die Woche wird zur Welt
    put(e["ring"], whoosh(1.4, 500, 1500, peak=0.5), 0.08)
    for i, t in enumerate(e["lines"]):
        put(t, blip(NOTES[i], dur=0.6, tau=0.2), 0.1)
    put(e["shrink"], whoosh(0.6, 2000, 500, peak=0.6), 0.1)
    put(e["logo"] + 0.3, chime(END_CHORD, dur=3.4, tau=1.2), 0.24)
