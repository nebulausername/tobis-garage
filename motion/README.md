# Die Wand ruft · Motion Graphic

Hochformat 1080×1920 · 30 fps · 75 Sek. · mit Sprecher · Ende läuft nahtlos in den Anfang.
Fertiges Video: `out/die-wand-ruft.mp4`

| Datei | Inhalt |
|---|---|
| `wand.html` | Die komplette Animation. Jedes Bild wird nur aus der Frame-Nummer gezeichnet. Im Browser öffnen = Vorschau mit Zeitleiste. |
| `timeline.js` | Die Zeitleiste: wo der Sprecher welchen Satz sagt und wie langsam die Szenen dazu laufen. |
| `vo/` | Sprecheraufnahmen (ElevenLabs, Stimme „Chris – Podcast“). |
| `audio.py` | Sprecher + Musik (120 BPM) + Soundeffekte, Musik wird unter der Stimme leiser. Ergibt `out/wand-audio.wav`. |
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

## Ablauf (Sekunden)

| Zeit | Szene · Sprecher |
|---|---|
| 0–9 | Hook: „Augen auf die Münze … Merk dir die Box. Welche ist es? Auflösung gibt's am Ende.“ |
| 9–16 | Die Wand: „Jeden Samstag ist Drehtag. Vier Challenges – und du kannst mitmachen.“ |
| 16–25 | 1/4 Die richtige Box: errate die Box mit dem 15-€-Gutschein |
| 25–40 | 2/4 Pokerface-Duell: einer isst einen Bonbon (sauer oder normal), der andere muss es erraten |
| 40–47 | 3/4 Der schärfste Chip: 2 Millionen Scoville, nur ab 18 |
| 47–54 | 4/4 Der Stinkefisch |
| 54–61 | Wen wir suchen |
| 61–67 | Gesicht zeigen = doppelte Belohnung |
| 67–75 | Aufruf + Auflösung: Box B |
