# Masterplan · Scannen → Betrag → Feier

Ziel: An der Theke dauert eine Buchung **unter 5 Sekunden** (scannen, Betrag tippen, buchen). Danach bekommt die Kundschaft auf dem Tablet und auf dem eigenen Handy eine Feier, die mit dem Einkauf **größer wird**: ab 10 €, ab 20 € und ab 40 €.

Klickbare Vorschau: **`/vorschau-stempel`** (Datei `vorschau-stempel.html`). Sie zeigt Theke und Handy nebeneinander, alle Stufen lassen sich abspielen.

---

## 1 · Was heute stört

| Heute | Problem |
|---|---|
| Scan → Ergebnis → „Einkauf buchen“ → Wechsel zur Seite „Einkäufe“ → Betrag ins Formular | 3 Bildschirme, Tastatur geht auf, Kamera wird geschlossen |
| Eine Feier für jeden Einkauf | 4 € und 45 € fühlen sich gleich an, kein Anreiz für mehr |
| Kunde merkt den Stempel erst, wenn er die Karte öffnet | Der schönste Moment passiert ohne ihn |

## 2 · Neuer Ablauf an der Theke (Tablet)

```
[Scanner]  ──QR erkannt──▶  [Betrag-Sheet]  ──Buchen──▶  [Feier zur Kundschaft]  ──▶  [Scanner bereit]
  Rahmen rastet grün          bleibt im Scanner            Stufe nach Betrag          automatisch nach 6–9 s
```

### 2.1 · Treffer
- Rahmen zieht sich zusammen (scale .92 → 1, 180 ms), Ecken werden grün, kurze Vibration (18 ms), leises „Klick“-Signal (nur wenn Ton an).
- Das Kamerabild friert ein und wird unscharf (blur 8px). Von unten fährt das **Betrag-Sheet** hoch (Feder, 420 ms). Wir bleiben im Scanner.

### 2.2 · Betrag-Sheet
```
┌─────────────────────────────────────────┐
│ (AV) Lena K. · Nr. 1042      ●●●○○○ 3/6 │  ← Kunden-Chip: Stempel und Coins
│                                         │
│              24,50 €                    │  ← große Zahl (Anton, 64px), Ziffern rollen
│   ━━━━━━━━━━━━━━━━━━━●━━━━━━━━━━━━━━    │  ← Stufen-Leiste: 10 · 20 · 40 €
│   SILBER-EINKAUF · +122 Coins · +1 ★    │  ← Vorschau live
│                                         │
│  [ 5 € ] [ 10 € ] [ 20 € ] [ 40 € ]      │  ← Schnellwahl
│  ┌───┬───┬───┐                          │
│  │ 1 │ 2 │ 3 │   ← eigene Zifferntasten, │
│  │ 4 │ 5 │ 6 │     keine System-Tastatur │
│  │ 7 │ 8 │ 9 │     (Cent-Eingabe wie     │
│  │00 │ 0 │ ⌫ │      an der Kasse)        │
│  └───┴───┴───┘                          │
│  ▢ davon 18+ / Pfand: 0,00 €             │  ← klappt auf, zählt nicht
│  [        Buchen · 24,50 €        ]     │  ← 64px hoch, färbt sich nach Stufe
└─────────────────────────────────────────┘
```
- **Eingabe wie an der Kasse:** Ziffern laufen von rechts ein (`2` → 0,02, `24` → 0,24, `2450` → 24,50). Taste `00` für glatte Beträge (`12` `00` → 12,00). Am Tablet geht das schneller als mit der System-Tastatur.
- **Stufen-Leiste:** Der Punkt gleitet (transform), Schwellen bei 10/20/40 €. Beim Überschreiten einer Schwelle springt das Abzeichen kurz an (scale 1 → 1.15 → 1), kurzes Vibrieren, die Farbe des Buchen-Knopfs wechselt: Kirsche → Lila → Gold.
- **Vorschau-Zeile** wie im Code: Stempel ja/nein (ab Mindestwert, max. 1 pro Tag), Coins = Betrag × `KK_PER_EURO`, Stufe.
- **Kein Stempel heute?** Die Zeile sagt es ehrlich („heute schon gestempelt“). Coins gibt es trotzdem, die Feier läuft ohne Stempel-Stoß.
- **Fehlbuchung:** Nach „Buchen“ erscheint 6 s lang „Rückgängig“ unten am Rand der Feier. Nur die Theke sieht das, nicht die Kundschaft.
- Barrierefreiheit: Tasten sind echte `<button>` mit 64 × 64 px, auch Hardware-Tastatur geht (Ziffern, Backspace, Enter), Betrag in `aria-live`.

### 2.3 · Feier-Stufen (Tablet, zur Kundschaft gedreht)

| Stufe | Betrag | Farbe | Bühne | Konfetti | Extras | Dauer |
|---|---|---|---|---|---|---|
| **Basis** | < 10 € | Kirsche | Creme | kleiner Funkenkranz (24 Teilchen) | nur Coins: Stempel gibt es erst ab `stampMin` (10 €). Die Feier sagt ehrlich „diesmal fehlten nur 5,50 €“, ein kleiner Anreiz | 4 s |
| **10er · Kirsch-Kick** | ab 10 € | Kirsche/Pink | Creme mit Pink-Glow | 1 Kanone aus der Mitte, 90 Teilchen | Stempel-Stoß + Tinte spritzt, Coins zählen hoch | 5 s |
| **20er · Lila-Welle** | ab 20 € | Lila | dunkles Violett, Lichtstrahlen drehen sich | 2 Seitenkanonen, 160 Teilchen, Sterne | Coins regnen in den Zähler, Bildschirm ruckt leicht | 6 s |
| **40er · Gold-Krone** | ab 40 € | Gold | fast schwarz, Scheinwerfer schwenkt | 3 Wellen: Kanonen, Funkel-Regen von oben, Sternen-Ring, 260 Teilchen | Krone landet auf der Karte, Goldglanz zieht darüber, Goldring-Schockwelle, Coins zählen hoch, Vibrations-Muster | 7,5 s |

Dramaturgie (alle Stufen gleich aufgebaut, nur größer):
1. **0–300 ms Auftakt:** Bühne blendet ein, Karte fliegt von unten ins Bild (Feder).
2. **300–1000 ms Stempel:** Stempel kommt von oben, „Stoß“ bei 1000 ms: Karte duckt sich (scale .96), Tinte breitet sich aus, Vibration.
3. **1000–1400 ms Ausbruch:** Konfetti je Stufe, Schockwelle (Ring scale 0 → 3, opacity 1 → 0).
4. **1400 ms+ Belohnung:** Coins zählen hoch (Zähler mit Ease-out), Nachricht erscheint Wort für Wort, Stufen-Abzeichen landet.
5. **Ende:** Fortschrittsbalken unten läuft ab, dann zurück zum Scanner. Tippen schließt sofort.

**Karte voll (6/6)** ist immer mindestens die Gold-Feier, mit Geschenk-Abzeichen statt Stufe.

### 2.4 · Texte
- Kirsch-Kick: „Zack, {n}! Stempel drauf.“
- Lila-Welle: „Starker Einkauf, {n}! +{c} Coins.“
- Gold-Krone: „Danke für deinen großen Einkauf, {n}!“
- Basis: „Danke, {n}! +{c} Coins.“ + „Stempel gibt’s ab 10 € – diesmal fehlten nur {x} €.“
- Mit Stempel unter den Stufen-Texten weiter die Sprüche aus `Scan.MSG` (Nachrichten-Beutel bleibt, damit sich nichts wiederholt).

## 3 · Kunden-Handy

Sobald der Einkauf ankommt (Sync oder beim nächsten Öffnen):
1. **Hinweis oben** (Dynamic-Island-Stil): schwarze Kapsel wächst aus der Mitte, „+1 Stempel · 24,50 €“, mit Stufen-Farbe.
2. Tippen (oder automatisch, wenn die Karte offen ist): **Club-Karte fliegt ein**, der neue Slot wird gestempelt (wie heute `sparks`, plus Tinte).
3. **Gleiche Stufe wie an der Theke**, auf Handy-Größe: 10er = 60, 20er = 110, 40er = 180 Teilchen.
4. **Coins fliegen** als 5–12 kleine Kronkorken in einem Bogen zum Coin-Zähler im Kopf, der Zähler pulsiert und zählt hoch.
5. Postfach-Eintrag: „Gold-Einkauf · +1 Stempel · +245 Coins“, mit Stufen-Abzeichen.
6. Bei 6/6 folgt danach die bestehende `Reward.play()`-Feier.

## 4 · Technik

- **Neue Einstellung** `S.settings.fxTiers = [1000, 2000, 4000]` (Cent), im Admin unter Einstellungen änderbar. `fxTier(cents)` gibt 0 bis 3 zurück.
- `bookBuy()` speichert `o.tier`. `Scan.fx(o)` und `stampPending()` lesen die Stufe. `S.pending` wird zu `{ n, tier, coins }`.
- **Betrag-Sheet** als neuer Teil in `06g-scan.js` (`sheet(cust)`). `data-scan-buy` öffnet es direkt im Scanner, ohne Seitenwechsel. Buchen ruft `bookBuy({ custId, amount, ex })` und dann `handed()`.
- **Konfetti:** `confetti(cv, opts)` erweitern um `{ n, waves, shapes: ['rect','star','coin','ribbon'], from: 'center'|'sides'|'top' }`. Ein Canvas, ein rAF, Teilchen-Pool, `devicePixelRatio` höchstens 2. Hört auf, sobald alle Teilchen weg sind.
- **Bewegung nur über transform/opacity** an HTML-Elementen (Regel aus Masterplan Performance §8). Lichtstrahlen als rotierendes `conic-gradient`-Element (transform: rotate), kein SVG-Animieren.
- **Leistungs-Budget:** 40er-Feier auf Mittelklasse-Handy ≥ 55 fps, Konfetti höchstens 4 ms pro Bild. Bei `navigator.hardwareConcurrency <= 4` halbe Teilchenzahl.
- **Weniger Bewegung** (`prefers-reduced-motion` / `html.rm`): kein Konfetti, keine Schockwelle. Stempel erscheint per Einblenden, Abzeichen und Text bleiben, damit die Stufe trotzdem sichtbar ist.
- **Ton** (optional, Admin-Schalter, Standard aus): ein kurzer WebAudio-Klang je Stufe, keine Audiodateien.
- **Vibration:** Basis `[12]`, 10er `[10,40,26]`, 20er `[10,40,26,60,30]`, 40er `[14,30,14,30,60,90,120]`.

## 5 · Umsetzung in Schritten

| # | Schritt | Aufwand |
|---|---|---|
| 1 | `fxTiers`-Einstellung, `fxTier()`, Stufe in Einkauf und `pending` speichern | klein |
| 2 | Betrag-Sheet im Scanner (Tastenfeld, Schnellwahl, Stufen-Leiste, Vorschau, Rückgängig) | mittel |
| 3 | `confetti()` mit Formen, Wellen und Startpunkten | klein |
| 4 | Theken-Feier in 4 Stufen (Bühne, Strahlen, Scheinwerfer, Gold-Krone, Coin-Zähler) | mittel |
| 5 | Handy: Kapsel-Hinweis, Stufen-Feier, fliegende Coins, Postfach-Abzeichen | mittel |
| 6 | Tests: Buchen 4,99 / 10 / 19,99 / 20 / 40 / 120 €, Kein-Stempel-Fall, 6/6, Rückgängig, weniger Bewegung, 320 px, Tablet quer | klein |
| 7 | Messen (Trace wie §8), Masterplan Performance ergänzen | klein |

## 6 · Offene Entscheidungen für den Laden

1. **Bringt eine höhere Stufe auch mehr?** Zum Beispiel ab 20 € +10 % Coins, ab 40 € +25 %. Oder bleibt es nur die Feier? Die Vorschau zeigt nur die Feier.
2. **Schwellen** 10/20/40 € so lassen, oder an den Durchschnittsbon anpassen?
3. **Ton** an der Theke: an oder aus?
4. Noch offen von vorher: **5 oder 10 Coins pro Euro?** Die App rechnet mit 5, die Vorschau auch.

---

## Umgesetzt in der echten App

**Theke (Admin → Scanner):**
- Kunden-QR scannen → Betrags-Panel öffnet sich (Kassen-Tastatur: Ziffern, `00`, Löschen; am Tablet auch per Tastatur, Enter = Buchen, Esc = zurück).
- Feld „davon ausgenommen“ (z. B. Pfand/Tabak) wird abgezogen; Stufenleiste 10 / 20 / 40 € zeigt live die Stufe, Stempel-Status und Coins.
- „Buchen“ → Feier nach Stufe: Basis · Kirsch-Kick · Lila-Welle · Gold-Krone (volle Karte immer Gold), Konfetti-Kanonen, Coins-Zähler, Vibration, optional Ton.
- „Rückgängig“ direkt in der Feier (6 s), danach „Nächster Code“ zurück zum Scanner.

**Kunden-Handy:**
- Nach der Buchung erscheint oben eine Kapsel mit Stufe, Stempel und Coins, Konfetti in Stufenstärke, Coins fliegen in die Coin-Anzeige; Tippen öffnet die Stempelkarte.

**Einstellungen → „Feier an der Theke“:** Schwellen (Standard 10/20/40 €) und Ton an/aus (Standard aus).

**Getroffene Standards (änderbar):** Höhere Stufe = größere Feier, keine Extra-Coins · 5 Coins pro Euro · max. 1 Stempel pro Tag ab Mindestbetrag.

**Barrierefreiheit/Leistung:** reduzierte Bewegung → keine Partikel/Wackeln, Feier bleibt lesbar; schwache Geräte bekommen halbe Partikelzahl.

## Update: Punkte-Treppe & Ziel-Hinweis

- **Eine Treppe für alles:** 10 € = Stempel + Kirsch-Kick · **25 € = Lila-Welle + 200 Punkte** · 40 € = Gold-Krone + 400 Punkte. Darunter 20 Punkte pro Einkaufstag.
- **Fair:** Pro Tag zählt der beste Einkauf. Wer später am Tag mehr kauft, bekommt die Differenz aufgestockt – nie doppelt.
- **„Noch X € fehlen“:** an der Theke live beim Tippen (zum Weitersagen), in der Feier („Diesmal fehlten nur 0,50 € bis 25 € – dann 200 statt 20 Punkte“) und für Kund:innen im Snack-Mix.
- **Eingabe:** Belohnungs-Kacheln (Feier · Stempel · Coins · Punkte), Ziffern rollen wie ein Zählwerk ein, Leiste mit Symbolen je Schwelle.
- **Konfetti:** zweiseitiges Papier mit Flattern und Pendeln, Tiefe; auf dem Kunden-Handy zusätzlich ein Konfetti-Regen je Stufe.
