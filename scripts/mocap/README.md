# Bewegungsdaten für die Zeichentrick-Figuren

Quelle: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, frei nutzbar),
als BVH aus dem GitHub-Spiegel `una-dinosauria/cmu-mocap`.

Genutzte Clips: 09_01 Lauf (Schleife), 16_08 Lauf bis Stand, 13_40 Sprung, 127_03 Stand bis Lauf.

`export.py` rechnet die Gelenke in eine Seitenansicht um (x relativ zur Hüfte,
Höhe ab Boden, Einheit Körperhöhe, 60 Bilder je Sekunde) und schreibt
`sims/chase/mocap.json`. Die BVH-Dateien liegen nicht im Repo; Pfade im Skript anpassen.
