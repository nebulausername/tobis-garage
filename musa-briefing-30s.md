# Sömmerda Drinks – 30-Sekunden-Cinematic-Spot
**Briefing + Master-Prompts für Musa (Bild- & Video-Generierung)**

Format: 9:16 Hochformat · 30 s · 10 Shots · ca. 120 BPM (1 Takt = 2 s)
Referenzbilder: Ordner `musa-referenzen/` (echte Fassade, Tür, Innenraum)

---

## 1. Was am aktuellen Video verbessert wird

| Problem im aktuellen Video | Lösung im neuen Spot |
|---|---|
| **Tür falsch:** Griff links, Tür geht nach innen auf | Griff **rechts** (schwarzer Griff an der rechten Türkante), Scharniere **links**, Tür wird **nach außen zur Kamera/Straße** aufgezogen – genau wie im echten Laden (Ref. 06 + 07) |
| Kein Hook – startet mit langsamer Fassade | Sekunde 0: Makro-Slow-Mo-Hook, der sofort stoppt |
| Milchiger „Schaum-Ausbruch“ an der Dose wirkt künstlich/eklig | Feiner, kalter Sprühnebel + Kondenswasser in Gegenlicht, echte Slow-Mo |
| Schnitte matschig, Kamera schwimmt, alles gleich schnell | Klare Kamerasprache: Dolly → Türmoment → FPV-Flug → Slider → Orbit, Speed-Ramps auf den Beat |
| Kein Branding, kein Ende | Leuchtender „SÖMMERDA DRINKS“-Moment + Endcard mit App-Hinweis |
| Pastell-Boxen in der Theke im Fokus (wenn das Vapes sind: Werbeverbot!) | Fokus nur auf Süßigkeiten, Snacks, Drinks. Keine Vapes, kein „Candy & Vape“-Schild im Bild |

---

## 2. STORE BIBLE – an JEDEN Prompt anhängen (Konsistenz!)

```
STORE BIBLE: a real small candy & drinks shop in Sömmerda, a historic small town in Thuringia, Germany.
EXTERIOR: ground-floor corner shop in a white plastered building, large shop windows with slim light-grey aluminium frames, window decorated with a German flag banner and colourful candy posters, a round purple sign in the window, light beige stone plinth under the windows, grey cobblestone pedestrian street with a dark granite gutter line, pastel-coloured old townhouses (salmon pink, cream, white), bare winter trees, clear blue sky.
DOOR: single full-glass door with a slim light-grey aluminium frame, hinges on the LEFT side, a black pull handle mounted on the RIGHT edge of the door at waist height, the door swings OUTWARD towards the street / towards the camera, opening from right to left. A neon-purple poster reading "SÖMMERDA DRINKS" on the door glass, a small white paper sign with opening hours below it.
INTERIOR: warm wooden laminate floor, white drop ceiling with recessed round spotlights, warm 3000K light, light wood wall panels, dark anthracite base cabinets, long glass candy counter, a round light-wood bar table on a black base with two large brushed-steel hot-drink urns and black mugs, back wall with a German flag and a US flag hanging side by side, tall shelves packed with colourful candy bags, sour candy, chips and soda cans, two tall glass-door drink fridges glowing with LED light at the back right, filled with colourful cans.
LOOK: photorealistic, cinematic commercial, shot on ARRI Alexa Mini LF with anamorphic lenses, shallow depth of field, creamy bokeh, subtle film grain, rich saturated candy colours (hot pink, turquoise, lemon yellow) against warm amber light, high dynamic range, 9:16 vertical.
```

**Negative Prompt (überall):**
```
door handle on the left, door opening inwards, sliding door, revolving door, vape, e-cigarette, cigarettes, tobacco, smoke shop, "candy & vape" text, milky foam, cartoon, CGI look, plastic skin, warped hands, extra fingers, distorted text, gibberish letters, watermark, logo of real brands, blurry, low resolution, fisheye distortion
```

---

## 3. Shotlist mit Prompts

> **Workflow:** Pro Shot erst das **Startbild** generieren (Bild-Prompt + Referenzbild), dann daraus mit dem **Video-Prompt** animieren (Image-to-Video, 5 s, 3–4 Varianten pro Shot). Für den Türshot **Start- und Endbild** setzen. Texte/Logos später im Schnitt drüberlegen, nicht vom Modell schreiben lassen.

---

### SHOT 1 · 0:00–0:02 · HOOK „Der Drop“
**Bild-Prompt**
```
Extreme macro close-up at ground level on wet grey cobblestones in the morning light, a single glossy red sour gummy candy frozen mid-air just above a small puddle, tiny water droplets suspended, in the background out of focus the glowing shop window with a German flag banner and colourful candy posters as warm bokeh, golden backlight, anamorphic lens flare, ultra detailed sugar crystals on the candy. + STORE BIBLE
```
**Video-Prompt**
```
Extreme slow motion 240fps: the sour gummy candy drops into the puddle, a crown-shaped water splash with sparkling droplets, sugar crystals glitter in the backlight, camera static then a tiny push-in, rack focus from the splash to the shop window behind. Hyperreal commercial look.
```
🔊 Stille → ein tiefer Sub-Drop + Wasser-„Plopp“ auf dem ersten Beat.

---

### SHOT 2 · 0:02–0:04 · Die Straße
**Bild-Prompt** (Ref: `08-strasse.jpg`, `01-fassade.jpg`)
```
Low-angle wide shot 30 cm above the cobblestone pedestrian street of Sömmerda, leading lines of the dark granite gutter running towards the white corner building with the candy shop windows on the left side of frame, pastel townhouses, bare trees, crisp blue winter sky, early golden hour sun raking across the stones. + STORE BIBLE
```
**Video-Prompt**
```
Fast low gimbal dolly forward over the cobblestones towards the shop entrance, slight parallax on the houses, sunlight flickers through the bare branches, speed ramp: fast at the start, slowing down as the shop door comes into frame.
```
🔊 Whoosh + Beat setzt ein.

---

### SHOT 3 · 0:04–0:06 · DER TÜRMOMENT (wichtigster Shot!)
**Startbild-Prompt** (Ref: `06-tuer-griff-rechts.jpg`)
```
Close-up medium shot of the shop's full-glass door with slim light-grey aluminium frame, hinges on the LEFT, a black pull handle on the RIGHT edge of the door at waist height, a hand in a black hoodie sleeve reaching for the handle from the right side, neon-purple "SÖMMERDA DRINKS" poster on the glass, warm golden interior light glowing through the glass, cold blue street light outside. + STORE BIBLE
```
**Endbild-Prompt** (Ref: `07-tuer-geht-nach-aussen-auf.jpg`)
```
The same glass door now pulled wide OPEN OUTWARDS towards the camera, swung to the left on its left hinges, the door panel now on the left side of the frame, the bright warm interior of the candy shop fully revealed in the doorway: wooden floor, spotlights, colourful candy shelves, the round wood bar table with two steel urns. Warm light spills out onto the grey cobblestones. + STORE BIBLE
```
**Video-Prompt**
```
The hand grabs the black handle on the RIGHT edge and pulls the glass door OUTWARDS towards the camera; the door swings open from right to left on hinges on the left side. As it opens, a wave of warm golden light and a few floating sparkles pour out of the shop onto the cobblestones. Camera slowly pushes forward into the gap. Realistic door physics, no inward opening, handle stays on the right edge.
```
🔊 Türklicken (Foley) + warmes „Aaah“-Pad + Musik öffnet sich (Filter auf).

---

### SHOT 4 · 0:06–0:09 · FPV-Flug in den Laden
**Bild-Prompt** (Ref: `02-innen-theke.jpg`, `05-totale.jpg`)
```
Interior view from the open doorway at hip height: warm wooden floor leading the eye towards the round light-wood bar table with two brushed-steel hot-drink urns and black mugs, the long glass candy counter, colourful candy walls, German and US flags on the back wall, recessed spotlights, warm amber light, slight motion blur at the frame edges. + STORE BIBLE
```
**Video-Prompt**
```
Smooth cinematic FPV drone flight through the doorway into the shop, gliding low over the doormat and the wooden floor, curving elegantly past the steel urns on the round table, rising slightly towards the flags on the back wall, the candy shelves rushing by in the foreground with motion blur, continuous one-take feeling.
```
🔊 Swoosh-Durchflug, Beat voll.

---

### SHOT 5 · 0:09–0:12 · Candy-Wall-Slider
**Bild-Prompt**
```
Extreme close-up lateral view along a tall shelf packed with colourful candy: sour belts, gummy bears in clear bags, rainbow lollipops, sugar-dusted sour candy, shallow depth of field, hot pink, turquoise and lemon-yellow tones, warm spotlights creating glossy highlights on the packaging, no readable brand logos. + STORE BIBLE
```
**Video-Prompt**
```
Macro slider moving sideways along the candy shelf, rack focus jumping from product to product on the beat, sugar crystals sparkling, then a fast speed ramp whip to the right.
```
🔊 Rascheln, Knistern, Hi-Hats auf den Fokus-Sprüngen.

---

### SHOT 6 · 0:12–0:15 · Hero-Drink
**Bild-Prompt**
```
Hero product shot of an ice-cold slim aluminium soda can with a bold original tropical pattern in hot pink, turquoise and black palm leaves (no real brand), standing on the light-wood counter, heavy condensation droplets running down, crushed ice around the base, the colourful blurred candy shelves behind as bokeh, strong rim light from behind, cinematic contrast. + STORE BIBLE
```
**Video-Prompt**
```
Extreme slow motion: the can's pull tab snaps open by itself, a fine burst of cold sparkling mist and tiny carbonation droplets shoots upward and glitters in the backlight, a few droplets roll down the can, camera slowly orbits 30 degrees around the can. Clean, fresh, crisp, NO milky foam, NO overflowing liquid.
```
🔊 „Pssst-Klack“ der Dose sehr laut und knackig, Bass-Hit.

---

### SHOT 7 · 0:15–0:18 · Kühlschrank-Moment
**Bild-Prompt** (Ref: `04-kuehlschraenke.jpg`)
```
Low-angle wide shot at the back of the shop: two tall glass-door drink fridges glowing with cool white LED light, packed with rows of colourful cans and bottles, the candy shelves on the right side, wooden floor reflecting the fridge light, the rest of the shop in warm amber light, strong warm/cold colour contrast. + STORE BIBLE
```
**Video-Prompt**
```
Both fridge doors swing open at the same time, thick icy fog rolls out and flows across the wooden floor towards the camera; the camera pushes slowly forward at ground level into the cold fog, the LED light beams cut through the mist, slow motion.
```
🔊 Kühlschrank-Saugen, eisiges Zischen, tiefer Boom.

---

### SHOT 8 · 0:18–0:21 · Speed-Montage (3 × ca. 1 s)
**8a Bild/Video**
```
Macro: sour powder dusting onto a gummy worm in slow motion, sugar cloud glittering in backlight, black background with warm rim light. + STORE BIBLE LOOK
```
**8b Bild/Video**
```
Macro: a colourful soda poured over crystal-clear ice cubes in a glass on the wooden counter, bubbles rising, splash in slow motion, candy shelves as bokeh. + STORE BIBLE LOOK
```
**8c Bild/Video**
```
Macro: a hand tearing open a crinkly colourful chips bag, chips flying up in slow motion, crumbs sparkling in the spotlight. + STORE BIBLE LOOK
```
🔊 Jeder Cut exakt auf einen Snare-Schlag.

---

### SHOT 9 · 0:21–0:24 · App-Moment an der Theke
**Bild-Prompt** (Ref: `03-innen-weit.jpg`)
```
Over-the-shoulder close-up at the glass candy counter: a hand holds a smartphone towards a small QR code stand on the counter, the phone screen glows bright, warm shop light, German and US flags softly blurred in the background, colourful candy in the glass counter. Phone screen kept plain/glowing (UI added in post). + STORE BIBLE
```
**Video-Prompt**
```
The phone moves towards the QR code, a soft green glow pulses from the screen on scan, tiny golden coin-like sparkles float up from the phone, camera slowly arcs around the hand, shallow depth of field.
```
🔊 Scan-Piep + Münz-Klimpern. Im Schnitt: echter App-Screen (Coins +39 / Stempel) einsetzen.

---

### SHOT 10 · 0:24–0:30 · FINALE
**Bild-Prompt** (Ref: `05-totale.jpg`)
```
Wide shot of the whole shop interior from just inside the entrance: wooden floor, round bar table with the steel urns, glass candy counter, full candy walls, flags on the back wall, golden and pink confetti plus gummy candies raining down from the ceiling frozen mid-air, spotlights glowing, festive grand-opening atmosphere, warm cinematic light. + STORE BIBLE
```
**Video-Prompt**
```
Slow motion confetti and gummy-candy rain falling through the warm spotlights; the camera pulls back smoothly, backwards out through the open glass door (still open outwards, hinged left) onto the cobblestone street at blue hour, the illuminated shop window glows in the dusk, the purple "SÖMMERDA DRINKS" neon on the door shines. Final frame holds still for 2 seconds.
```
🔊 Musik-Höhepunkt → letzter Bass-Hit → Ausklingen.
✍️ Im Schnitt drüber: **SÖMMERDA DRINKS** · „Jetzt in der App: Coins sammeln & gewinnen“ · Adresse / @Account

---

## 4. Timing-Übersicht

| Zeit | Shot | Kamera | Beat |
|---|---|---|---|
| 0:00 | 1 Candy-Drop | Makro static | Sub-Drop |
| 0:02 | 2 Straße | Low Dolly | Beat startet |
| 0:04 | 3 **Tür (rechts, nach außen)** | Push-in | Klick + Musik öffnet |
| 0:06 | 4 FPV rein | Drohne | voller Beat |
| 0:09 | 5 Candy-Wall | Slider + Whip | Hi-Hats |
| 0:12 | 6 Dose | Orbit Slow-Mo | Bass-Hit |
| 0:15 | 7 Kühlschrank | Low Push | Boom |
| 0:18 | 8 Montage | 3 Makros | Snares |
| 0:21 | 9 App-Scan | Arc | Piep + Coins |
| 0:24 | 10 Finale | Pull-back raus | Höhepunkt + Endcard |

## 5. Profi-Tipps für Musa
1. **Referenzbilder immer mitgeben** (Ordner `musa-referenzen/`), damit Laden, Tür und Theke wie der echte Laden aussehen.
2. **Türshot mit Start- und Endbild** generieren. Im Prompt immer: *hinges LEFT, handle RIGHT, opens OUTWARD towards camera*.
3. **Pro Shot 5 s generieren**, im Schnitt auf 2–3 s kürzen und nur die stärkste Sekunde nehmen.
4. **Keine Texte vom Modell schreiben lassen**: Logo, Endcard und App-Screen kommen in der Nachbearbeitung drauf.
5. **Speed-Ramps und Cuts auf den Beat** (120 BPM, Cut alle 2 s, Montage auf jedem Schlag).
6. **Farbe vereinheitlichen:** alle Clips mit dem gleichen Grade (warm Amber + Candy-Pink/Türkis, leichte Körnung).
7. **Keine Vapes oder Tabak im Bild**: in der Werbung verboten, deshalb auch nicht das „Candy & Vape“-Plakat.
