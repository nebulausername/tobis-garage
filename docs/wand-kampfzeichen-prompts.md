# Kampfzeichen der Wand: Bild-Prompts

Die App hat 6 Kampfzeichen als animierte Vektor-Icons (SVG, `dom-drops-src/v3/js/04d-wand.js`, `WK_SIG`).
Diese Prompts sind für gerenderte Versionen gedacht, z. B. für Instagram, Aufkleber, Plakate im Laden
oder als Ersatz für die SVGs. Pro Zeichen gibt es zwei Stile zur Auswahl:

- **A · 3D-Spielzeug**: glänzend, weich, wie ein Sammel-Pin aus einem Mobile-Game
- **B · Sticker**: flach, dicke Kontur, wie ein Aufkleber auf der Theke

Funktioniert mit Grok Imagine, Midjourney, Flux, Ideogram, GPT-Image usw. Die Prompts sind auf Englisch,
weil die meisten Bild-Modelle Englisch am genauesten umsetzen.

## Gemeinsamer Stil (an jeden Prompt anhängen)

**Stil A, 3D-Spielzeug:**
```
circular game badge medallion, thick colored rim, soft 3D clay render, glossy highlights, subtle rim light,
centered, front view, plain dark plum background (#220E18), no text, no letters, no watermark,
mobile game achievement icon, Pixar-like toy material, crisp silhouette readable at 48 px
```

**Stil B, Sticker:**
```
circular sticker badge, bold flat vector illustration, thick dark outline (#220E18), two-tone cel shading,
white sticker border, centered, front view, plain dark plum background, no text, no letters, no watermark,
playful street-snack-shop vibe, crisp silhouette readable at 48 px
```

**Negativ-Prompt (falls das Tool einen hat):**
```
text, letters, logo, watermark, realistic photo, gore, blood, weapons pointed at viewer, cluttered background, cropped edges, multiple badges
```

**Format:** 1:1, 1024 × 1024 px, PNG (wenn möglich mit transparentem Hintergrund).

---

## 1 · Brause-Blitz (Tempo)
Rand Orange (#E0861B), Fläche Gelb (#FFE27A)
```
a white lightning bolt bursting out of fizzy soda bubbles, sparkling carbonation, energetic motion, yellow medallion with orange rim
```
Variante „frech“:
```
a cartoon soda can with a lightning bolt crack, fizz exploding from the top, determined face, yellow medallion with orange rim
```

## 2 · Kronkorken-Schild (Abwehr)
Rand Blau (#1F4FB2), Fläche Eisblau (#B9F0FF)
```
a shiny silver bottle cap used as a knight's shield, crimped edges, small red heraldic shield with white cross in the center, metallic glint, ice-blue medallion with deep blue rim
```
Variante „frech“:
```
a bottle cap with a tiny knight helmet visor and a red cross emblem, ready to defend, ice-blue medallion with deep blue rim
```

## 3 · Gummi-Berserker (Ausdauer)
Rand Kirschrot (#B3122D), Fläche Rosa (#FFD1E3)
```
a translucent red gummy bear wearing a small viking helmet with two horns, gelatin texture with light shining through, cheerful but tough, pink medallion with cherry-red rim
```
Variante „frech“:
```
a gummy bear flexing its arms like a bodybuilder, viking horns, wobbly jelly shine, pink medallion with cherry-red rim
```

## 4 · Sauer-Schädel (Mut)
Rand Grün (#2E9E6A), Fläche Zitronengelb (#FFF07A)
```
a cute cartoon skull squinting from extreme sourness, a lemon slice on its head like a hat with a small green leaf, not scary, sour-candy vibe, lemon-yellow medallion with green rim
```
Variante „frech“:
```
a skull made of a lemon, puckered sour face, sugar crystals sparkling, lemon-yellow medallion with green rim
```

## 5 · Chili-Drache (Feuer)
Rand Rot (#C8261B), Fläche Orange (#FFC36B)
```
a red chili pepper shaped like a small dragon, green stem as horns, angry eyebrow, breathing a small yellow-orange flame, glossy pepper skin, orange medallion with red rim
```
Variante „frech“:
```
a tiny dragon curled around a red chili pepper, puffing a fire breath, hot-snack energy, orange medallion with red rim
```

## 6 · Fizz-Phönix (Comeback)
Rand Lila (#6236E8), Fläche Flieder (#D9CCFF)
```
a phoenix rising with wings spread wide, feathers made of orange and yellow flames mixed with fizzy soda bubbles, triumphant pose, lavender medallion with violet rim
```
Variante „frech“:
```
a phoenix bursting out of an opened soda bottle, flame-and-bubble wings, lavender medallion with violet rim
```

---

## Einbau in die App

Am saubersten bleiben die SVGs in der App: Sie sind gestochen scharf, wiegen fast nichts und sind animiert.
Gerenderte Bilder passen gut auf Social Media und Plakate. Sollen sie trotzdem in die App, dann ein
Bild pro Zeichen als 512 × 512 WebP schicken, Dateinamen wie die IDs: `blitz`, `schild`, `baer`,
`schaedel`, `drache`, `phoenix`.
