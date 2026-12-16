# Sömmerda Drinks · Design-System (Phase H1)

Grundlage für die Startseite 2.0 (`MASTERPLAN-HOME.md`, Phasen H2–H7).
Alle Tokens stehen in **einem** `:root`-Block am Anfang von `v3/base.css`.
CSS-Reihenfolge im Build: `base.css` → `components.css` → `app.css` → `biz.css`.

## Regeln

1. **Markenfarben nur über Tokens.** Die 15 Paletten-Farben (`#FFF8EC`, `#D91E3A`, `#6236E8` …) dürfen nur im `:root`-Block stehen.
   `build.mjs` bricht mit „Design-System: Markenfarbe direkt im CSS statt Token – #X → var(--y)“ ab, wenn eine davon woanders auftaucht
   (Kommentare und `url(…)`-Inhalte werden dabei ignoriert). Außerdem muss es genau einen `:root`-Block mit `--cherry` geben.
2. **Bedeutung vor Marke.** Für neue Bauteile zuerst `--c-*` nehmen (`--c-bg`, `--c-fg`, `--c-brand`, `--c-accent`, `--c-hi`, `--c-ok`, `--c-err`, `--c-on-dark`);
   so lässt sich später ein Thema tauschen, ohne jede Regel anzufassen.
3. **Grüne Schrift immer `--c-ok-t`** (#177447). `--mint-d`/`--c-ok` (#1F8F55) ist nur für Flächen, Symbole und Ränder: als Schrift erreicht es auf Creme nur 3,89 : 1.
4. **Kontrast wird geprüft.** Der Selbsttest (`DD.selfTest()`, Abschnitt „Design-Tokens“) rechnet 19 Text/Fläche-Paare nach WCAG und verlangt ≥ 4,5 : 1.
   Wer ein neues Paar einführt, trägt es dort in `PAIRS` ein (`js/07-app.js`).
5. **Bewegung** nur mit den Dauer- und Kurven-Tokens; `prefers-reduced-motion` schaltet Animationen ab (Regeln in `app.css` und `biz.css`).

## Tokens

### Farben · Marke und Flächen
| Token | Wert | Einsatz |
|---|---|---|
| `--cream` / `--cream-2` | #FFF8EC / #FFEFD6 | Seitenfläche, ruhige Karten |
| `--cherry` / `--cherry-d` | #D91E3A / #A8122A | Marke, Hauptaktion / gedrückt, Fehler |
| `--pink` / `--pink-2` | #FFBDD5 / #FFD9E6 | Akzentflächen |
| `--purple` / `--purple-d` | #6236E8 / #4520B8 | Zweitakzent, Fokusring |
| `--violet-x` | #1B0B33 | dunkle Bühnen (Splash, Theke) |
| `--yellow` | #FFDC45 | Hervorhebung, Sticker |
| `--mint` / `--mint-d` | #BDF5D0 / #1F8F55 | Erfolg (Fläche / Symbol) |
| `--ink` / `--ink-2` | #220E18 / #3A1A2A | Text, dunkle Flächen |
| `--white`, `--nav-bg`, `--acc` | #FFFFFF, #2A0F1C, = cherry | Karten, Navigationsleiste, Akzent |

### Farben · Bedeutung
`--c-bg` (cream) · `--c-fg` (ink) · `--c-on-dark` (cream) · `--c-brand` (cherry) · `--c-accent` (purple) · `--c-hi` (yellow) ·
`--c-ok` (mint-d) · `--c-ok-t` (#177447, Schrift) · `--c-err` (cherry-d) ·
`--muted` (Ink 66 %) · `--line` / `--line-2` (Ink 12 % / 22 %) · `--line-d` / `--line-d2` (Creme 12 % / 20 %, Linien auf dunkel).

### Schrift
- Familien: `--f-d` (Anton, Überschriften), `--f-t` (Inter, Text).
- Stufen: `--fs-12` · `--fs-14` · `--fs-16` · `--fs-18` · `--fs-22` · `--fs-28` · `--fs-36` (ab 18 mit `clamp()`), dazu `--fs-h1`, `--fs-h2`, `--fs-b`.
- Gewichte: `--w-text` 500 · `--w-label` 700 · `--w-strong` 850.

### Abstände (4-px-Raster)
`--s-1` 4 · `--s-2` 8 · `--s-3` 12 · `--s-4` 16 · `--s-5` 20 · `--s-6` 24 · `--s-7` 32 · `--s-8` 40 · `--s-9` 48 · `--s-10` 64 px · Seitenrand `--pad` (clamp 16–40 px).

### Radien
`--r-sm` 10 · `--r-s` 12 · `--r-int` 16 · `--r-m` 20 · `--r-card` 24 · `--r-l` / `--r-box` 28 · `--r-xl` 36 · `--r-pill` 999 px.

### Schatten
`--sh-1` (fein) · `--sh-2` (schwebend) · `--sh-3` (Dialog) · `--sh-card` (Karte) · `--sh-lift` (Karte angehoben).

### Bewegung
- Kurven: `--ease` (= `--ease-out`), `--ease-x` (stärker abbremsend), `--ease-io` (= `--ease-in-out`), `--spring` (Überschwingen).
- Dauer: `--d-micro` 130 · `--d-btn` 170 · `--d-card` / `--d-ind` 300 · `--d-modal` 340 · `--d-page` 400 · `--d-fly` 480 · `--d-rev` 620 · `--d-hero` 820 ms.
- Kurznamen: `--d-xs` (micro) · `--d-s` (btn) · `--d-m` (card) · `--d-l` (fly).
- Gedrückt (H4): alle Karten `scale: .98` über `--d-press` 120 ms – die Einzel-Eigenschaft `scale`, damit Eingangs-Animationen auf `transform` nicht kollidieren.
- Einblenden unter dem Hero (H4): `animation-timeline: view()`, höchstens 8 px; ohne Scroll-Timeline `.io`/`.in` per IntersectionObserver, 240 ms.
- Vibration nur über `buzz()` (Haptik-Schalter + „Weniger Bewegung“). „Weniger Bewegung“ (`html.rm` oder System) schaltet Reveals, Scale und View Transitions ab.

### Ebenen und Layout
- `--z-nav` 50 · `--z-dlg` 100 · `--z-toast` 120 · `--z-skip` 200.
- `--hdr` 60 px · `--nav-h` 70 px (≤ 370 px Breite: 66, quer: 58) · `--nav-gap` · `--bnav` · `--max` 1180 px · `--safe-*` (Notch-Abstände).

## Bauteile und Zustände

Fokus gilt für alle Bauteile gemeinsam: `:focus-visible` zeichnet einen 3-px-Ring in `--purple` (base.css).
„Lädt“ hat bisher kein eigenes Bauteil-Styling; Ladezustände laufen über Skelette und den Splash. Das folgt in H2–H4.

| Bauteil | Klassen | normal | Hover | gedrückt | deaktiviert | weitere |
|---|---|---|---|---|---|---|
| Knopf | `.btn` + `.btn-p` / `.btn-g` / `.btn-k` | ✓ | ✓ | ✓ (`:active`, leicht kleiner) | ✓ (`:disabled`, `[disabled]`) | – |
| Händler-Knopf | `.bbtn` | ✓ | ✓ | ✓ | ✓ (`[disabled]`) | Fokus über `:focus` |
| Produktkachel | `.pc` | ✓ | ✓ | ✓ | – | gemerkt (`[aria-pressed]`) |
| Startseiten-Karte | `.hm-card`, `.hm-p` | ✓ | ✓ | ✓ | – | – |
| Karte | `.card` | ✓ | – | – | – | – |
| Chip | `.s-chip`, `.loc-chip` | ✓ | – | – | – | aktiv über Klasse |
| Eingabe | `.inp`, `.b-inp` | ✓ | – | – | – | Fokus (`:focus`) |
| Schalter | `.tgl` | ✓ | – | – | ✓ | an/aus |
| Statuszeile (H2) | `.hero-st` + `data-st="open|soon|closed"` | ✓ | ✓ | ✓ | – | Punkt pulsiert nur bei „offen“, pausiert außerhalb des Sichtbereichs |
| Startseiten-Karte (H3) | `.hm-tk` `.hm-rw` `.hm-again` `.hm-mix` `.hm-loc`, Kacheln `.hm-cats .s-cat` | ✓ | ✓ (`.hm-card`) | ✓ (Skalierung 0,98) | – | Prämie bereit: `.hm-rw.ready` (gelb) |
| Banner | `.promo-ban` | ✓ | – | – | – | – |
| Hinweis | `.toast`, `.bz-toast` | ✓ | – | – | – | ein/aus per Klasse |
| Blatt / Dialog | `.sheet`, `dialog` | ✓ | – | – | – | offen/zu, `--z-dlg` |

Bewegung im Hero (H2): Wörter der Überschrift `wIn` mit `--spring` (420 ms, Versatz 40 ms), Szenen-Ebenen über die Einzel-Eigenschaft `translate` mit `--px`/`--py`; `.home.zz` pausiert alles, `.q-std`/`.q-rm` schalten Ring und Schweben ab.

Lücken, die H3–H4 schließen sollen: Hover und gedrückt bei Chip und Karte, ein gemeinsamer „lädt“-Zustand für Knöpfe (`aria-busy`).

### Fokus und Barrierefreiheit (H6)
- Fokusring: `:focus-visible` 3 px, Abstand 3 px, Farbe `--focus` (Standard `--purple`). Für Elemente **in** dunklen Flächen (`.nav`, `.hm-tk`, `.hm-kk`, `.xm-card`, `.pwa-card`) wird `--focus` Gelb; in der Navigation sitzt der Ring innen (−3 px), weil er außen über den Rand der Leiste ragt. Ziel: ≥ 3 : 1 gegen den Untergrund, gemessen per Pixel in `ph6.js`.
- Name = sichtbarer Text (WCAG 2.5.3): kein `aria-label`, das vom sichtbaren Text abweicht. Zusätze nur als `<span class="sr">…</span>`. Produktbilder in Knöpfen mit eigenem Text über `artDeco()` (SVG `aria-hidden`), sonst wird der Name doppelt gelesen.
- Überschriften: eine `h1` je Ansicht; Abschnitte der Startseite `h2` (Klasse `.eb` bleibt); keine Ebene überspringen.
- Fehlermeldungen sagen, was zu tun ist („Wähl eins unter 15 MB.“), nicht nur, was schiefging.

### Glow-System (W1) · „Licht zeigt, was zählt“
Tokens in `:root`: Farbkanäle `--glow-r` (Rot: jetzt tun), `--glow-y` (Gelb: Code), `--glow-g` (Grün: abholbereit), `--glow-v` (Lila: kreativ), `--glow-gold` (Gold: Belohnung), genutzt als `rgb(var(--glow-x) / a)`; Deckkraft `--glow-o` .55, `--glow-o-hi` .9, `--glow-o-dn` .35; Dauer `--d-glow-in` 180 ms, `--d-glow-pulse` 2,4 s.

| Klasse | Wirkung |
|---|---|
| `.glow` | Stufe 2: Halo (weicher Schatten, vorgerendert in `::before`, `z-index: -1`) |
| `.glow.l1` | Stufe 1: Kante (3-px-Lichtsaum) |
| `.glow.l3` | Stufe 3: Hauptlicht (Lichtrand + starker Halo, Ruhe-Deckkraft .8). **Nie von Hand setzen** – `mainLight()` vergibt es nach der Wow-Karte an genau ein Element (`data-gl` = Grundstufe der Kandidaten). |
| `.g-y` `.g-g` `.g-v` `.g-gold` | Farbe (Standard Rot) |
| `.gl-s` (Kind-Element) | Glanzstreifen; läuft einmal bei `.sh` und bei Hover auf Stufe 3. Auch Behälter für die Touch-Welle, damit der Halo außen nicht abgeschnitten wird. |
| `.pulse` | einziger Dauerpuls, nur „Abholung bereit“; außerhalb des Bildes pausiert (`.gl-off`, IntersectionObserver) |
| `.done` | ein Puls nach Erfolg |

Zustände: Ruhe .55 (Stufe 3: .8) → Hover/Fokus .9 → gedrückt .35 + `scale(.97)` → lädt (`.busy`) .35 → deaktiviert ohne Glow. Bewegt werden nur `opacity`/`transform` des Pseudo-Elements, nie `box-shadow`/`filter`. Karten mit `overflow: hidden` (`.hm-card`) tragen den Halo als eigenen statischen Schatten; ihr Puls liegt innen (`::after`). „Weniger Bewegung“ und `.q-rm`: gleiche Stufe, statisch (Puls als feste Lichtkante .7).
Fokus: Der Ring bleibt getrennt vom Glow; auf den Hero-Knöpfen ist `--focus` dunkel (Lila auf rotem Halo maß 2,3 : 1, dunkel 6,4 : 1). Abnahme: `qa/pw1.js`.

## In H1 entfernt (nirgends mehr benutzt)

Geprüft gegen `body.html` und alle JS-Dateien (auch zusammengesetzte Klassennamen):
`.btn-v`, `.ib*`, `.chip*`, `.pc-add*`, `.s-received`, `.srch-res*`, `.srch-pop*` (components.css) sowie
`.ni-acc`, `.swipe-hint*`, `.rubber`, `.me-av`, `.badge`, `.me-links*`, `.hint-tx*`, `.hint-sub`, `.vc-id` (app.css),
dazu zwei überschriebene `:root`-Blöcke und unwirksame `--hdr`-Werte in zwei Media-Queries.

## Bewusst noch nicht vereinheitlicht

Die Werte unten sind noch Zahlen statt Tokens. Sie lassen sich nur mit sichtbarer Änderung auf das Raster bringen, und H1 durfte nichts sichtbar ändern:
- Radien 14, 18 und 22 px.
- Abstände außerhalb des 4-px-Rasters und Abstände, die direkt als Zahl im CSS stehen.
- Dauer-Werte, die keinem Token gleichen (z. B. 200 ms, 260 ms).
- Schatten, die nur einmal vorkommen.

Das wird in H2–H4 zusammen mit dem neuen Design umgestellt, jeweils mit eigenem Screenshot-Vergleich.

### Klarheit (W6)

- **Ein Hauptlicht je Bildschirm.** Liegt das Hauptlicht auf einem anderen Element im ersten Bild (Ticket-Leiste, Mini-Tüte), wird „Jetzt entdecken“ zum Umriss-Knopf (`.btn-p.sec`: weiß, Kirschrot-Text, Tintenrand).
- **Hinweise sind leise.** Der Wisch-Hinweis ist eine helle Pille (Tinte auf Weiß 78 %), seine Bewegung läuft 2–3× und hört dann auf. Dauerhaft pulsiert nur die abholbereite Abholung.
- **Textschrift-Stufen im Hero:** 12 / 14 / 16 / 18 px (`--fs-12` … `--fs-18`); dazu die Anzeigeschrift (Überschrift, Code, Wisch-Hinweis).
- **Fokus nie verdeckt:** `.page` hat `scroll-padding-bottom` (Navigation + Mini-Tüte); eine Karte mit Tastaturfokus ist sofort voll sichtbar.
- **Prüfung:** `qa/pw6.js` – Blur 8 px (Hauptlicht = auffälligster Fleck), Daumenzone, dunkle Flächen nur Stufe 1, Schriftstufen, leere Tüte mit Handlung.
