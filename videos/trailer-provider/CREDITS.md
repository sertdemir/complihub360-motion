# Herkunft der Bildteile

| Teil | Datei | Herkunft |
|---|---|---|
| Schreibende Hand | `src/c360/art/hand-writing.ts` | Am 2026-12-19 mit einem Vektor-Bildmodell erzeugt (Recraft V4.1 Pro Vector, über ElevenLabs). Hintergrundfläche entfernt, sonst unverändert. |
| Rückenfigur | `src/c360/art/figure-back.ts` | Wie oben, am 2026-12-19 erzeugt. Noch nicht abgenommen und in keiner Szene verbaut. |
| Tippende Hände | `src/c360/art/hands-typing.ts` | Wie oben, am 2026-12-19 erzeugt. Noch nicht abgenommen und in keiner Szene verbaut. |
| Zeigende Hand | `src/c360/art/hand-pointing.ts` | Wie oben, am 2026-12-19 erzeugt. Noch nicht abgenommen und in keiner Szene verbaut. |
| Profil Anbieter | `src/c360/art/profile-listening.ts` | Wie oben, am 2026-12-19 erzeugt (zweite Fassung nach Rückmeldung). Noch nicht abgenommen und in keiner Szene verbaut. |
| Profil Kunde | `src/c360/art/profile-client.ts` | Wie oben, am 2026-12-19 erzeugt. Noch nicht abgenommen und in keiner Szene verbaut. |
| Partner am Tisch | `src/c360/art/figure-consultant.ts` | Wie oben, am 2026-12-19 erzeugt. Noch nicht abgenommen und in keiner Szene verbaut. |
| Unternehmer am Tisch | `src/c360/art/figure-owner.ts` | Wie oben, am 2026-12-19 erzeugt (zweite Fassung nach Rückmeldung). Noch nicht abgenommen und in keiner Szene verbaut. |

Die Figuren sind stilisierte Linienzeichnungen und keine realistischen Menschen. Eine Kennzeichnung nach den Regeln für KI-erzeugte realistische Inhalte ist deshalb nicht ausgelöst. Kommt eine KI-Sprecherstimme dazu, wird sie gekennzeichnet.

Die Figuren gelten für beide Trailer (Provider und Partner). Gezeichnet werden sie über `src/c360/art/Art.tsx`.

## 3D-Probe P4 (`sims/trailer-p4/`, 2026-12-20)

- Szene, Figur und Schweif sind im Code gebaut (three.js), nichts generiert.
- Sprecherstimme zur Probe: ElevenLabs `eleven_v4`, zwei Bibliotheksstimmen zur
  Wahl („Carolyn – Warm Grounded Narrator“ und „Steven – Warm Explainer &
  Narrator“), Text wörtlich aus dem Briefing. Im Bild gekennzeichnet als
  „AI-generated voice“. Die Audiodateien liegen nicht im Repo.
