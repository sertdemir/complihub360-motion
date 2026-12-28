---
name: c360-ki-clip
description: Ablauf für Clips aus KI-Videomodellen (Kling, Muse Video, Seedance, Happy Wan über ElevenLabs, Higgsfield oder fal) in CompliHub360-Videos — Character Sheets, Blockout, Auftragsgerüst, Entwurf in 480p, Prüfung je Szene, Credit-Deckel, Kennzeichnung. Einsetzen, sobald eine Szene generativ entstehen soll: Figuren in Bewegung, Trickfilm, Kamerafahrt durch einen erzeugten Raum, Lipsync, Produktdrehung, auch scroll-gesteuertes Video für die Website.
---

# c360-ki-clip

`c360-director` entscheidet, **ob** eine Szene generativ entsteht (Regel dort: so wenig generativ wie möglich). Dieser Skill legt fest, **wie**. Der fertige Clip landet immer auf der Remotion-Timeline; CI, Captions und Endcard kommen von dort, nie aus dem Modell.

## Harte Grenzen (DNA, nicht abwägbar)

Ein Verstoß stoppt die Arbeit: Stelle benennen, Nutzer fragen, nie selbst für vertretbar erklären.

- Angst wird nie zur Conversion eingesetzt. Keine Alarm-Ästhetik, auch nicht „weil das Modell es so geliefert hat".
- We do not create needs. We identify them.
- Keine Figur, keine Stimme tritt als Anwalt, Steuerberater, Zollspezialist oder andere Fachperson auf.
- Keine Hype-Sprache.
- **KI-erzeugte realistische Menschen, Stimmen und Szenen werden im Bild gekennzeichnet.**
- **Nur eigene Figuren.** Keine bekannten Figuren, Marken oder Personen als Referenz oder im Prompt. Ein fremder Clip darf als Analyse dienen (Licht, Kamera, Tempo), nie als Vorlage zum Nachbauen.
- Keine Kundendaten und keine echten personenbezogenen Daten in Referenzbildern oder Prompts. Was an ein Modell geht, ist veröffentlicht.

Bei Copy, Dialog, Figuren: vorher `KN-BRAND-001` lesen (Repo `sertdemir/complihub360-alpha`).

## Ablauf (keine Stufe überspringen)

1. **Abgenommenes Storyboard** aus `c360-director`. Ohne Abnahme kein Credit.
2. **Referenzen bauen und ablegen** unter `videos/<id>/refs/`, in festen Ordnern `figuren/`, `orte/`, `objekte/`, `storyboard/`, `szenen/`:
   - zuerst die **Stil-Zeile**: der Look des Films in einem Absatz, abgelegt als `videos/<id>/refs/stil.txt`. Sie hängt wörtlich an jedem Prompt (Figuren, Orte, Objekte, Start- und Endbilder, Video) und wird nie umformuliert.
   - je Figur ein *Character Sheet*: ganze Figur von vorn, von hinten, Nahaufnahme Gesicht, auf **reinem Grau** (Weiß wirft hartes Licht auf die Figur), **Hände leer**. Farbrollen aus `c360-brand`. Die festen Merkmale der Figur stehen als Block oben im Prompt und gehen unverändert in jeden Szenen-Prompt.
   - je Requisit ein eigenes Blatt. Was die Figur im Sheet hält, verwächst mit der Hand.
   - Bilder in Stapeln von zwei bis vier erzeugen und auswählen.
   - je Ort ein Bild **ohne Figuren**; bei Räumen mehrere Blickwinkel.
   - Das Ortsbild trägt die Stimmung des ganzen Clips. Erst wenn es stimmt, weitergehen.
   - optional eine **Storyboard-Vorschau als Bild** aus den fertigen Referenzen, Einstellung für Einstellung, bevor Video-Credits fließen.
3. **Blockout per Code** mit `sims/` (oder Remotion): grobe Körper, echte Kamerapositionen, echtes Timing aus `timeline.json`. Zwei Verwendungen, je Szene wählen:
   - als Video-Referenz für das Modell;
   - nur als Vorlage, aus der der Prompt geschrieben wird.
   - Faustregel: Soll der Clip anders aussehen als das Blockout (flache Trickfiguren, realistischer Look), die Vorlage wählen. Als Video-Referenz färbt der Look des Blockouts auf das Ergebnis ab. Bei der Vorlage kommt die Idee der Einstellung an, das Timing nur ungefähr; Beats danach auf der Timeline nachziehen. (Aus einem Video, nicht selbst gemessen.)
4. **Sequenz teilen.** Je Generierung 15 bis 20 Sekunden, auch wenn das Modell mehr kann. An natürlichen Schnitten trennen. Je Generierung nur die Referenzen, die im Bild sind.
   - Wo das Modell es anbietet: je Szene ein erzeugtes **Start- und Endbild** (aus Sheet und Ortsbild) statt nur Prompt. Das Endbild einer Szene ist das Startbild der nächsten. Bei manchen Modellen schließen sich Start-/Endbild und Referenzbilder aus; vorher in der Modellbeschreibung nachlesen. (Aus einem Video, nicht selbst gemessen.)
5. **Kosten vorab** über die Vorschau des Connectors. Summe und Deckel dem Nutzer nennen und auf sein Ja warten, bevor der erste Video-Clip läuft. Eine Generierung nie zum Wiederholen doppelt abschicken.
6. **Entwurf in der kleinsten Auflösung** (480p, wo es sie gibt). Korrekturen dort.
7. **Prüfung je Szene** (Liste unten), bevor die nächste entsteht. Nur die kaputte Szene neu. Fehlversuche bleiben in `out/<id>/fails/` mit einer Zeile, was brach.
   - **Mängel benennen, nie „mach es besser".** Der Korrekturauftrag sagt, was falsch ist und wo: „Die Hand hat sechs Finger", „die Figur schaut an der Tür vorbei". Erst die eigene Liste, dann der Nutzer.
   - **Erst reparieren, dann neu erzeugen.** Stimmt alles bis auf eine Farbe, ein Stück Schrift oder einen kleinen Bildbereich, den Clip per Code nachziehen (ffmpeg oder Python: Bereich über die Frames verfolgen, nur ihn ändern, Helligkeit und Ton unverändert). Das kostet keine Credits. Eine andere Handlung, Richtung oder Figur braucht einen neuen Take.
8. **Final** in 1080p oder hochskalieren, wenn das Modell nur 720p kann.
9. **Auf die Timeline**, dann `review-loop` und `c360-review`.
10. **Bericht**: Modell, Credits je Szene, Fehlversuche und Ursache. Messwerte in die Tabelle unten nachtragen.

## Auftragsgerüst

Ein Auftrag je Generierung, in dieser Reihenfolge:

```
Modell, Länge, Format, Auflösung (Entwurf oder final), Ton ja/nein
Referenzen in fester Reihenfolge: 1 <Sheet Figur A>, 2 <Sheet Figur B>, 3 <Ort>, optional <Blockout-Video> oder <Startbild>/<Endbild>
Stil: die Stil-Zeile aus refs/stil.txt, wörtlich; „originale Figuren"
Figuren: Merkmalsblock je Figur, wörtlich aus dem Sheet-Prompt
Szene: was passiert, in der Reihenfolge der Timeline-Beats
Kamera: Einstellung, Bewegung, Tempo
Dialog: Zeile für Zeile mit Sprecher, wörtlich aus copy.ts
Nicht: Text im Bild, Logos, zusätzliche Personen
```

Sprechertext und Einblendungen nie vom Modell erfinden lassen und nie umformulieren. Musik getrennt halten; sie kommt aus `sound-design`. Clips ohne Musik erzeugen, sonst hört man die Schnitte zwischen den Szenen.

## Prüfliste je Szene

- [ ] Figur gleicht ihrem Sheet (Gesicht, Kleidung, Farbrolle, Proportion).
- [ ] Niemand ist doppelt im Bild, niemand zusätzlich.
- [ ] Bewegungsrichtung und Seite stimmen mit dem Blockout.
- [ ] Jede Dialogzeile ist da, vom richtigen Sprecher, auf dem richtigen Bild (Zeilen landen oft rund eine Sekunde zu früh).
- [ ] Ort gleicht dem Ortsbild; Anschluss an die Szene davor passt.
- [ ] Jede Person im Bild hat eine Aufgabe, und niemand schaut auf das Falsche.
- [ ] Mengen und Größen haben einen Maßstab im Bild (etwas Kleines neben dem Großen).
- [ ] Kein erzeugter Text, kein fremdes Logo, keine verformten Hände oder Gesichter.
- [ ] DNA-Liste oben.

Ansehen heißt Kontaktbogen (`scripts/sheet.mjs`), nicht die Statusmeldung des Modells.

## Lange Läufe

Render, Aufnahme (`sims/capture.mjs`) und Zusammenbau beobachten: Kommt fünf Minuten kein neues Bild oder keine neue Datei, hängt der Prozess. Beenden, Ursache nennen, neu starten. Nie stundenlang auf einen toten Browser warten.

## Erprobter Weg: Kling über den ElevenLabs-Connector

Gemessen am 2026-12-24 im Pilot zu „Chasing Tuesday" (zwei Einstellungen, je 5 s, 1080p, 24 fps):

1. Startbild mit Nano Banana 3 aus den Referenzknoten des Figuren-Sets erzeugen. Eigene Dateien lassen sich über den Connector nicht hochladen; Referenzen müssen als Knoten im selben Flow liegen (`creative_create_flow` zuerst, dieselbe `flow_id` für alle Aufrufe).
2. `creative_generate_video` mit `kling-3-pro` und `connect_from` = Bildknoten. Vorher `estimate_only: true`.
3. Status abfragen, bis fertig (rund 5 Minuten je Clip). Datei über `fallback_download_url` holen.

Kosten (1080p, Listenpreis): Kling 3 Pro mit Ton rund 1.018 Credits je Sekunde, stumm 679; Kling 4 rund 1.424; Kling 4.5 Preview rund 1.194. Der Pilot kostete mit zwei Startbildern rund 4.500 Credits zum halben Einführungspreis.

Befund: Figur bleibt innerhalb einer Einstellung stabil, kurze Schrift im Bild („TUE") bleibt lesbar. Der Look weicht vom flachen Figuren-Set ab (Konturlinien, mehr Detail); das ist eine Stilentscheidung des Nutzers, kein Fehler. Über mehrere Einstellungen hinweg ist die Treue noch nicht gemessen.

Sparregel: Das Modell nur für Einstellungen mit Figuren in Bewegung. Schrift, Untertitel, goldene Linien, Übergänge und Endcard entstehen im Eigenbau.

## Modelle

Erste Zeile gemessen, der Rest Stand 2026-12-24 **aus gesponserten YouTube-Videos, nicht selbst gemessen**. Vor jeder Wahl die Modellliste des Connectors lesen; nach jedem Pilot eigene Werte eintragen und die Zeile als gemessen markieren.

| Modell | Dafür | Grenze |
|---|---|---|
| Kling 3 Pro (ElevenLabs), **gemessen** | Trickfilm-Look mit Konturen, stabil je Einstellung, Ton und Dialog möglich | weicht vom flachen Set-Look ab; rund 5 Minuten Laufzeit je 5 s |
| Kling 4.5 Preview | Stiltreue über Shots, Trickfilm-Look, bis 10 Referenzbilder, bis 45 s, günstig in 1080p | Referenzbilder in der Preview nicht überall verfügbar |
| Muse Video 2 | billig und schnell, Figurentreue | nur 720p; braucht eigene Prompt-Art |
| Happy Wan | günstig in 1080p | Unstimmigkeiten von Szene zu Szene |
| Seedance 2.6 | — | deutlich teurer |

Kein Modell ist „das beste". Maßstab: Qualität, Kontrolle (folgt es Prompt und Referenzen?), Preis.

## Website: Video am Scrollrad

Drei Bauarten mit steigendem Aufwand; die einfachste nehmen, die die Aussage trägt:

1. Parallax aus Bildebenen mit transparentem Grund, kein Video.
2. Video-Loop nur für das Element, das sich ohne Scrollen bewegen soll.
3. Video ans Scrollrad gebunden; die Seite setzt das Tempo (in Übergängen schnell, sonst mindestens Originaltempo).

UI-Rollout folgt dem UI-Workflow in `complihub360-alpha/CLAUDE.md` (Canvas, Figma, lokal, Staging). `prefers-reduced-motion` bekommt ein Standbild.

## Quellen

Herleitung und Videos: Vault `05 Technik/Videowissen — KI-Video-Workflows aus YouTube (Dezember 2026)`.
