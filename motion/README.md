# Die Wand ruft · Motion Graphic

Hochformat 1080×1920 · 30 fps · 44 Sek. · Ende läuft nahtlos in den Anfang.
Fertiges Video: `out/die-wand-ruft.mp4`

| Datei | Inhalt |
|---|---|
| `wand.html` | Die komplette Animation. Jedes Bild wird nur aus der Frame-Nummer gezeichnet. Im Browser öffnen = Vorschau mit Zeitleiste. |
| `audio.py` | Musik (120 BPM) und alle Soundeffekte, frame-genau, synthetisch erzeugt. Ergibt `out/wand-audio.wav`. |
| `render.mjs` | Rendert Bild für Bild und baut mit ffmpeg das MP4 (H.264, AAC, −14 LUFS). |

## Neu erzeugen

```bash
pip install numpy          # einmalig
python3 motion/audio.py    # Ton
node motion/render.mjs     # Video → motion/out/die-wand-ruft.mp4 (ca. 2 Min.)
```

**Datum in der Endkarte ändern** (Standard: „SAMSTAG · 14 UHR“):

```bash
node motion/render.mjs --datum "SA 9.1. · 14 UHR" --out wand-9-1.mp4
```

**Einzelbilder prüfen:** `node motion/render.mjs --frames 0,450,1080` legt JPGs in `out/test/` ab.
**Vorschau mit Sperrzonen** (Insta-/TikTok-Bedienelemente): `wand.html?safe=1`, an Stelle springen mit `wand.html?f=450`.

## Ablauf (Frames)

| Frames | Szene |
|---|---|
| 0–111 | Hook: Münze in Box A, 8× mischen, landet auf **B** |
| 112–179 | Rückflug zur Wand · „Samstag ist Drehtag. 4 Challenges.“ |
| 180–359 | 1/4 Die richtige Box |
| 360–599 | 2/4 Pokerface-Duell (Augenzucken auf Frame 510–511) |
| 600–779 | 3/4 Der schärfste Chip |
| 780–959 | 4/4 Der stinkendste Fisch |
| 960–1079 | Wen wir suchen |
| 1080–1199 | Drop: Gesicht zeigen = 2× Belohnung |
| 1200–1319 | Aufruf + Auflösung (B), Boxen springen raus, Schleife |
