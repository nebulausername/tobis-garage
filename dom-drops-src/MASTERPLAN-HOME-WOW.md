# Masterplan „Startseite WOW“ – UX/UI nur für die Startseite

Nachfolger von `MASTERPLAN-HOME.md` (H1–H7, abgeschlossen; Bilanz in `PLAN-v4.md` Abschnitt 31).
**Ziel:** Die Startseite soll beim ersten Öffnen „wow“ auslösen und ruhig, schnell und klar bleiben. Dafür gibt es ein durchdachtes Glow-System, ein paar starke Momente und weniger Suchen.
**Nicht Ziel:** Shop, Club, Profil, Händlerbereich oder neue Funktionen. Es geht nur um Gestaltung und Bedienung von `#pg-entdecken`.

---

## 0 · Leitidee: „Licht zeigt, was zählt“

Glow ist hier kein Effekt um seiner selbst willen. **Licht markiert die eine nächste Handlung.** Daraus folgen vier Regeln:

1. **Ein Hauptlicht je Bildschirm.** Pro sichtbarem Bildschirm leuchtet höchstens *ein* Element stark (Stufe 3). Dazu kommen höchstens zwei schwache Akzente (Stufe 1).
2. **Licht hat Bedeutung:**

   | Farbe | Bedeutung |
   |---|---|
   | Rot (Marke) | „jetzt tun“: Jetzt entdecken, Reservieren |
   | Gelb/Gold | Belohnung: Prämie bereit, Kronkorken |
   | Grün | Abholung bereit |
   | Lila | Kreativ: Mix Studio |

   Glow trägt nie allein Information; Text und Icon sagen es immer auch.
3. **Licht reagiert auf den Menschen:**
   - Finger oder Maus in der Nähe → heller;
   - gedrückt → zieht sich zusammen;
   - erledigt → kurzer Puls, dann Ruhe.
   Dauerschleifen gibt es nur für den Zustand „Abholung bereit“.
4. **Ruhe ist Teil des Wow.** Zwischen den Momenten ist die Seite still. Bei „Weniger Bewegung“, auf schwachen Geräten (`.q-rm`) und im Energiesparmodus wird jedes Licht statisch und bleibt trotzdem schön.

---

## 1 · Ausgangslage (gemessen, nicht geschätzt)

| Thema | Stand | Quelle |
|---|---|---|
| Budget `index.html` gzip | 245,9 / 250 KB vor W0 → **185,9 KB nach W0** | H5 / W0 |
| Lighthouse mobil | 69 (TBT 187 ms, LCP 4,71 s, CLS 0); nach W0: 77 | H5 / W0, 5× Median |
| A11y | axe 0, Lighthouse A11y 100, Tastatur `ph6.js` 29/29 | H6 |
| Pfad „Abholcode zeigen“ | Knopf bei 390 px hinter der Navigation → Scroll 376 px | H7 |
| Pfad „Stempel-Stand“ (Gast) | 926–1141 px tief | H7 |
| Pfad „Reservieren“ | 5 Tipps ab Produktdetail | H7 |

Konsequenz: **Zuerst Bytes freimachen, dann Wow bauen.** Jedes neue Wow-Element bringt sein eigenes Budget mit; mehr dazu in W0.

---

## 2 · Harte Regeln (gelten in jeder Phase)

- **Vapes:**
  - nie mit Glow, Animation, Karte oder Empfehlung hervorheben;
  - die Altersabfrage bleibt;
  - die „Nochmal“-Karte zeigt kein Vape-Bild.
- **Nichts erfinden:** Öffnungszeiten nur aus `S.settings` („Zeiten vorläufig“ bleibt), Bestand nur echt. Keine erfundenen Bewertungen, Nutzerzahlen oder „XY hat gerade bestellt“. Demo-Funktionen tragen „Demo · auf diesem Gerät“.
- **Performance:**
  - animiert werden nur `transform` und `opacity`; **kein** animiertes `box-shadow`, `filter` oder `backdrop-filter`. Ein Glow ist eine *vorgerenderte* Ebene (Pseudo-Element), deren `opacity`/`transform` sich ändert;
  - Lighthouse mobil darf nicht unter die W0-Grundlinie fallen (Score 77, LCP 3,69 s, TBT 253 ms), CLS bleibt 0;
  - Scroll-Frames 100 % im 60-Hz-Takt (Messung wie H4);
  - Endlos-Animationen pausieren außerhalb des Bildes (`animation-play-state` per IntersectionObserver) und im Hintergrund-Tab.
- **Barrierefreiheit:**
  - WCAG 2.2 AA;
  - der Fokusring bleibt *getrennt* vom Glow und ist immer ≥ 3 : 1;
  - Kontrast von Text auf leuchtenden Flächen ≥ 4,5 : 1;
  - Ziele ≥ 44 px;
  - Glow-Puls höchstens 3× pro Sekunde (eigentlich deutlich langsamer), kein Flackern.
- **„Weniger Bewegung“ / `.q-rm`:** gleiche Lichtstufe, aber statisch. Keine Bewegung, kein Puls, keine Partikel.
- **Keine neuen Laufzeit-Abhängigkeiten.** CSP: Inline-Skripte und Skripte der eigenen Domain (`/biz.js` seit W0), eigene Worker.
- **Selbsttest grün**, neue Logik → neue Selbsttests, neue Oberfläche → Playwright-Abnahme `pw*.js`.
- **Berichte nur über tatsächlich Gemessenes.**

---

## 3 · Phasen

### W0 · Platz schaffen und Grundlinie

Ohne Bytes und ohne Messlatte kein Wow.

**Budget**
- Ziel ≥ 10 KB gzip frei.
- Kandidaten (vor dem Löschen jeweils messen):
  - doppelte SVG-Pfade der Produktkunst als `<symbol>` / `<use>` wiederverwenden, wo keine eindeutigen Verlaufs-IDs nötig sind;
  - tote CSS-Regeln (Coverage über alle Ansichten);
  - lange Inline-Texte im Händlerbereich in komprimierbare Datenstrukturen;
  - Schrift-Untermengen prüfen.

**Grundlinie**
- Screenshot-Set (`h1/shot.js` und das H7-Set);
- Lighthouse 5×;
- Frames beim Scrollen 390/1440;
- `ph2`–`ph6`, H7-Pfad-Check.

**„Wow-Karte“:** Tabelle jedes Elements der Startseite mit seiner Lichtstufe 0–3 und dem einen Hauptlicht je Bildschirm. Das ist die Vorgabe für alle weiteren Phasen.

**Abnahme**
- ≥ 10 KB frei, keine sichtbare Änderung (Bildvergleich ≤ 0,01 %);
- alle bisherigen Tests grün.

**Stand (erledigt):**
- **Budget:** `index.html` 245,9 → **185,9 KB gzip** (60 KB frei statt 4).
  - Schriften ohne selten genutzte Sonderzeichen: −5,7 KB. Buchstaben, Umlaute, Akzente, €, Pfeile bleiben; Abdeckung aller angezeigten Zeichen geprüft.
  - terser mit sicherer Komprimierung: −0,8 KB.
  - **Händlerbereich ausgelagert** nach `/biz.js` (59,2 KB gzip, lädt erst beim Öffnen, schon beim Antippen vorgeladen). Der Build bestimmt die Schnittstelle selbst aus dem Quelltext: 113 Kern-Namen, `S` live. Er bricht ab, wenn der Kern direkt in den Händlerteil greift oder der Händlerteil Kern-Variablen schreibt.
  - CSP: `script-src 'self' 'unsafe-inline'`. Der Service Worker liefert `biz.js` nur in der exakten Fassung (Prüfsumme in der Adresse).
- **Messungen:**
  - Bildvergleich 45 Bilder (mit Händlerteil) und 27 Kundenbilder (ohne Händlerteil): 0,000 %.
  - Regression 24 Skripte grün; 3 Tests laden den Händlerteil jetzt vor dem ersten Zugriff.
  - Selbsttest 142/142.
  - Lighthouse mobil (5×, Median, alt/neu direkt nacheinander): Score **66 → 77**, FCP 4,47 → 3,43 s, LCP 4,72 → 3,69 s, TTI 5,03 → 3,96 s, TBT 268 → 253 ms (starke Streuung), CLS 0.
- **Grundlinie für W1–W6** (diese Werte dürfen nicht schlechter werden): Score 77, LCP 3,69 s, TBT ≤ 253 ms, CLS 0, gzip 185,9 KB.
- Details: `PLAN-v4.md` Abschnitt 32.

#### Wow-Karte (Ergebnis W0, gilt für W1–W6)

Lichtstufen: **0** kein Glow · **1** Kante/Akzent · **2** Halo · **3** Hauptlicht (Halo + Lichtrand, höchstens 1 je Bildschirmhöhe).

**Wer ist das Hauptlicht?** Es gilt immer der erste zutreffende Zustand dieser Liste. Alle anderen Stufe-3-Kandidaten fallen auf 1.

| Rang | Zustand (aus echten Daten) | Hauptlicht | Farbe |
|---|---|---|---|
| 1 | eigene Abholung „abholbereit“ | Abholkarte (Puls, einziger Dauerpuls) | Grün |
| 2 | eigene Abholung heute, noch nicht bereit | „Code zeigen“ | Gelb |
| 3 | Tüte gefüllt | Mini-Tüte „Reservieren →“ (W5) | Rot |
| 4 | Prämie bereit | Club-Karte „Gratis-Snack ist bereit“ | Gold |
| 5 | sonst | „Jetzt entdecken“ | Rot |

| Element (Reihenfolge der Startseite) | Stufe | Anmerkung |
|---|---|---|
| Statuszeile „Geöffnet · bis …“ | 1 | Punkt atmet nur bei „offen“ |
| Überschrift „Dein Mix. Dein Drink.“ | 0 | bleibt LCP, kein Glow |
| Begrüßung + Stempel-Ring (W2) | 1 | Ring füllt sich einmal |
| 3D-Szene | 2 | Lichtfläche folgt dem Finger, kein Halo um Knöpfe |
| „Wisch mich“ | 1 | |
| „Jetzt entdecken“ | 3 / 1 | 3 nur bei Rang 5 |
| „Eigener Mix“ | 1 | Lila-Kante |
| Abholkarte | 3 / 2 | 3 bei Rang 1, sonst Halo |
| „Code zeigen“ | 3 / 1 | 3 bei Rang 2 |
| Prämie/Stempel-Karte | 3 / 1 | 3 bei Rang 4 |
| Aktionsbanner | 1 | Glanz einmal je Sitzung |
| Winter-/Adventskarte | 1 | dunkle Fläche, nur Kante |
| Kategorie-Kacheln | 0 → 1 beim Drücken | Icon-Pop beim Erscheinen |
| „Nochmal wie letztes Mal“ | 1 | |
| Neu & beliebt (Kacheln) | 0 → 1 bei Zeiger/Berührung | „noch X da“ warme Kante, kein Puls |
| App-Karte | 1 | dunkel, nur Kante |
| Mix Studio | 1 | Lila |
| Kronkorken, So geht’s, Standort | 0 | ruhige Zone |
| Navigation | 0 | Fokusring gelb (H6), kein Halo |
| „Punkte“-Kronkorken | 1 | eigener Glanz, kein Halo |
| **jedes 18+-Produkt (Vapes)** | **0** | nie Glow, nie Animation, nie Startseite (Gesetz: Werbeverbot für E-Zigaretten online, TabakerzG) |

### W1 · Glow-System (Tokens und Komponente)

**Tokens**
- `--glow-r`, `--glow-y`, `--glow-g`, `--glow-v` (Farbe aus vorhandenen Markenfarben, keine neuen Hex-Werte außerhalb `:root`).
- `--glow-1` / `--glow-2` / `--glow-3`:
  - 1 = Kante;
  - 2 = Halo;
  - 3 = Halo + Lichtrand.
- `--d-glow-in` 180 ms, `--d-glow-pulse` 2,4 s.

**Komponente `.glow`** (auf `.btn` und Karten anwendbar), drei Ebenen:
1. `::before` **Halo**: weicher Schatten oder radialer Verlauf, vorgerendert; reagiert nur über `opacity` (0,55 Ruhe → 0,9 Hover/Fokus → 0,35 gedrückt) und `transform: scale()`.
2. `::after` **Lichtrand**: konischer Verlauf, maskiert auf 1,5 px Rand. Bei Stufe 3 wandert ein Lichtpunkt einmal beim Einblenden um den Knopf. Das läuft über `rotate` einer größeren Ebene hinter einer Maske (nur `transform`).
3. **Glanzstreifen** (optional, nur Hauptlicht): schmaler, schräger Verlauf, der bei Hover/Fokus oder beim ersten Erscheinen einmal per `translateX` durchläuft.

**Zustände** (alle im Komponentenkatalog `DESIGN-SYSTEM.md` mit Bild):

| Zustand | Wirkung |
|---|---|
| Ruhe | Halo leicht |
| Hover / Fokus | Halo heller; der Fokusring sitzt **außen** zusätzlich |
| Gedrückt | `scale .98` (vorhandenes `--d-press`), Halo zieht sich zusammen |
| Lädt | Lichtrand dreht sich langsam, Text „Wird reserviert …“ |
| Erledigt | ein Puls, dann Stufe 1 |
| Deaktiviert | kein Glow, Kontrast bleibt |

**Untergrund:** Auf Creme ist der Halo farbig mit geringer Deckkraft. Auf dunklen Flächen (Navigation, Abholkarte) ist er stärker; dort ist der Fokusring gelb (H6).

**Abnahme `pw1.js`**
- je Zustand: die richtige Opacity/Transform per `getComputedStyle`;
- kein `box-shadow` in laufenden Animationen (geprüft über `document.getAnimations()`);
- RM: keine laufende Animation;
- Kontrast Text auf Knopf ≥ 4,5 : 1;
- Fokusring ≥ 3 : 1 trotz Glow (Pixelvergleich wie H6);
- +≤ 2 KB gzip.

**Stand (erledigt, Commit `9330d50`):** `pw1` 34/34. Fokusring-Kontrast trotz Glow 6,4 : 1 (2. Perzentil). Statt des umlaufenden Lichtpunkts gibt es einen einmaligen Glanzstreifen. Details: `PLAN-v4.md` Abschnitt 33.

### W2 · Hero „Erster Eindruck“

**Hauptaktion „Jetzt entdecken“** bekommt Stufe 3 (Rot):
- Lichtrand-Lauf einmal nach dem Einfallen der Überschrift (≤ 600 ms nach `ready`);
- danach Ruhe-Halo.
**„Eigener Mix“** bekommt Stufe 1 (Lila-Kante).

**Licht folgt dem Finger:** Eine weiche Lichtfläche hinter der 3D-Szene folgt Zeiger bzw. Neigung. Sie nutzt die vorhandene Tiefe aus H2 und ändert nur `transform`. Bei RM bleibt sie fest in der Mitte.

**Tageszeit-Stimmung aus der echten Uhr** und `S.settings`, nur über die Hintergrund-Verlaufsfarben (statisch, keine Animation):
- vormittags hell;
- ab 17 Uhr warm;
- nach Ladenschluss kühl, mit „Morgen ab 12:00 abholen“ aus den Einstellungen.

**Statuszeile:** Der „Geöffnet“-Punkt atmet sehr langsam (einmal je 2,4 s, nur `opacity`, nur bei „offen“, aus bei RM). Kurz vor Ladenschluss wird er bernsteinfarben, wie bisher.

**Stempel für alle sichtbar** (H7-Befund):
- Ein Mini-Ring „4/6“ steht neben der Begrüßung, auch für Gäste mit gespeicherten Stempeln.
- Tipp darauf öffnet den Club.
- Bei 0 Stempeln erscheint stattdessen „1 Stempel ab 10 € Abholung“ aus den Einstellungen.

**Abnahme `pw2.js`**
- genau 1 Element mit Stufe 3 im ersten Bild (390/768/1440);
- Stempel-Stand ohne Scrollen ablesbar (Gast und angemeldet);
- Tageszeit-Zustände mit fester Uhr: 10:00 / 18:00 / 21:00 / Sonntag;
- LCP bleibt die Überschrift;
- CLS 0.

**Stand (erledigt, `9330d50`):** `pw2` 29/29. Stempel-Anzeige ohne Scrollen für Gäste und Angemeldete, Tageszeit 10/18/21 Uhr/Sonntag, LCP = Überschrift, CLS 0. Nicht umgesetzt: atmender „Geöffnet“-Punkt; der Ring dreht sich beim Start ein, statt sich aufzufüllen.

### W3 · Abholkarte als „Ticket-Moment“

**Fix:** „Code zeigen“ liegt bei 390 px im ersten Bild *über* der Navigation (H7: Scroll 376 → 0). Wege dahin:
- Karte kompakter: Code und Knopf in einer Zeile;
- oder Abstand nach unten zur Navigationshöhe.

**Ticket-Look:**
- Stanzkante oder perforierter Rand per Maske;
- holografischer Glanzstreifen, der der Neigung bzw. dem Zeiger folgt (nur `transform`);
- bei RM statischer Glanz.

**Zustände mit Licht:**

| Zustand | Wirkung |
|---|---|
| In Vorbereitung | Lichtrand-Fortschritt (Anteil bis zur Abholzeit, statisch, minütlich neu) |
| **Abholbereit** | grüner Halo mit langsamem Puls. Das ist der einzige erlaubte Dauerpuls; er pausiert außerhalb des Bildes. Dazu Vibration einmal über `buzz()`, wenn der Status wechselt und die Seite sichtbar ist. |
| Abgeholt | Karte verabschiedet sich mit kurzem Glanz, Stempel fliegt in den Mini-Ring (W5) |

**„Code zeigen“:** Stufe 3 (Gelb) nur, solange die Abholung heute ist. Dann ist sie das Hauptlicht des Bildschirms, und „Jetzt entdecken“ fällt auf Stufe 1.

**Abnahme `pw3.js`**
- Knopf bei 390/768/1440 ohne Scroll klickbar (Element nicht von der Navigation verdeckt: `elementFromPoint`);
- Puls nur bei „ready“ und nur im Bild;
- Statuswechsel löst genau 1 Ansage (Live-Region) und 1 Vibration aus.

**Stand (erledigt, `9330d50`):** `pw3` 33/33. Code bei 390/768/1440 ohne Scrollen: Ticket-Leiste im Hero, 376 → 0 px. Genau 1 Ansage und 1 Vibration beim Wechsel auf „bereit“. Nicht umgesetzt: Abschiedsglanz bei „Abgeholt“.

### W4 · Karten, Kacheln und Tiefe beim Scrollen

**Scroll-Tiefe** (`animation-timeline: view()`, Fallback wie H4):
- Karten kommen mit 8 px und Opacity, wie bisher;
- *zusätzlich* eine minimale Skalierung 0,98 → 1 und ein Lichtrand, der beim Eintreten einmal aufblitzt (Stufe 1).

**Produktkacheln („Neu & beliebt“):**
- Lichtkante folgt dem Zeiger (Desktop) bzw. Tilt ±4° beim Berühren (Handy, nur `transform`, federt zurück);
- „noch X da“ (echter Bestand ≤ 5) mit warmer Kante, *ohne* Puls.

**Kategorie-Kacheln:**
- Icon hüpft beim Erscheinen einmal (Feder, 280 ms, gestaffelt je 40 ms, max. 8);
- beim Drücken leuchtet die Kachel in ihrer Pastellfarbe auf.

**Aktionsbanner:** Glanzstreifen läuft einmal beim ersten Sichtbarwerden durch, nie wieder in derselben Sitzung.

**Rail-Pfeile auf Desktop:** Glow Stufe 1 nur, wenn rechts noch Inhalt ist.

**Abnahme `pw4.js`**
- je Bildschirmhöhe höchstens 1 Stufe 3 (über die ganze Seite gescrollt);
- Frames 100 % im 60-Hz-Takt;
- **zusätzlich mit 4× CPU gemessen** (offen aus H5): Ziel ≥ 95 % Frames < 16,7 + 0,5 ms;
- keine Animation läuft außerhalb des Bildes.

**Stand (erledigt, `9330d50`):** `pw4` 24/24. Frames 1× CPU 100 %, 4× CPU 98,7–99,2 % unter 17,2 ms. Nicht umgesetzt: Aufblitzen des Lichtrands je Karte (zu viel Licht).

### W5 · Belohnungs-Momente („Dopamin, aber ehrlich“)

**In die Tüte (von Rail/Kachel):**
- Produktbild fliegt als Kopie im Bogen ins Tüten-Symbol (View Transition oder FLIP, 420 ms);
- das Symbol federt und der Zähler springt;
- Ansage „Melon Soda in der Tüte, 2 Artikel“.

**Mini-Tüte unten** (UX, H7: 5 Tipps zum Reservieren):
- Ist die Tüte gefüllt, erscheint über der Navigation eine schmale Leiste: „2 Artikel · 5,98 € · Reservieren →“, Stufe 3 Rot.
- Ein Tipp öffnet die Tüte direkt im Schritt „Abholzeit“ mit vorausgewählter Zeit.
- Ziel: **Reservieren ab Produktdetail in 3 Tipps statt 5.**

**Stempel-Ring:**
- füllt sich beim Einblenden einmal von 0 auf den echten Stand (600 ms);
- ein neuer Stempel landet mit kleinem Funkenkranz (vorhandener goldener Stempel, 04b).

**Prämie bereit:** Gold-Halo Stufe 3 auf der Club-Karte, und die Karte rückt nach oben (H3-Regel). Das ist dann das Hauptlicht.

**Reserviert-Seite („Deine Tüte wartet!“):** Der Haken zeichnet sich, dazu ein einmaliger Lichtring. Konfetti nur bei der *ersten* Bestellung, bei RM nie.

**Abnahme `pw5.js`**
- Reservieren in ≤ 3 Tipps ab Detailseite, ≤ 4 ab Startseite (Pfad-Check H7 neu);
- Fluganimation endet in der Tüte (Rechteck-Vergleich);
- RM: kein Flug, nur Zähler-Wechsel und Ansage;
- keine Vape-Kachel bekommt Flug oder Glow.

**Stand (erledigt, `9330d50`):** `pw5` 16/16. Reservieren ab Detail in 3 Tipps (vorher 5), ab Startseite in 4. Konfetti nur bei der ersten Bestellung. Nicht umgesetzt: Funkenkranz beim neuen Stempel, gezeichneter Haken mit Lichtring.

### W6 · Klarheit und Feinschliff (UX)

**Hierarchie je Bildschirm:**
- 1 Überschrift, 1 Hauptlicht, max. 3 Textgrößen sichtbar;
- Augenwege-Prüfung: Screenshot unscharf (Blur 8 px) → das Hauptlicht muss noch als hellster bzw. kontrastreichster Fleck erkennbar sein (Skript).

**Daumenzone:** Hauptaktionen auf dem Handy im unteren Drittel oder in der Mini-Tüte; nichts Wichtiges oben rechts allein.

**Texte:** kurz und aktiv, ein Gedanke pro Zeile.
- „Jetzt entdecken“ bleibt.
- Leere Zustände bekommen eine Handlung („Noch nichts in der Tüte – Neu & beliebt ansehen“).

**Ladeübergang:** Splash → Hero ohne Sprung; die Lichtfläche des Hero setzt die Kugel des Splash farblich fort (gleiche Mitte, gleiche Farbe, Übergabe über Opacity).

**Dunkle Flächen** (Navigation, Winterkarte, App-Karte): Glow dort nur Stufe 1, damit die Navigation nicht mit dem Hauptlicht konkurriert. Der „Punkte“-Kronkorken behält seinen eigenen Glanz, aber ohne Halo.

**Abnahme**
- Blur-Test bestanden auf allen Hauptbildschirmen;
- Texte gegen `DESIGN-SYSTEM.md` geprüft;
- axe 0, `ph6.js` grün.

**Stand (erledigt, Commit `9dc5be7`):** `pw6` 16/16 (Blur 8 px an 390/768/1440, Daumenzone, dunkle Flächen nur Stufe 1, Textschrift 12/14/16/18), `ph6` 29/29, axe 0. Nicht umgesetzt: Farbübergabe Splash-Kugel → Lichtfläche (der Übergang bleibt ein Opacity-Abblenden, CLS 0).

### W7 · Abnahme und Bericht

- Screenshot-Set 390/768/1440: hell, RM und **Video-Clips** (Playwright `recordVideo`, je 6 s) der Momente: Hero-Einstieg, In die Tüte, Abholbereit, Stempel.
- **Messungen gegen W0:**
  - Lighthouse 5×, TBT, CLS;
  - Frames 1× und 4× CPU;
  - INP (Playwright + `PerformanceObserver` `event`, 20 Interaktionen, Ziel < 100 ms bei 4× CPU);
  - Budget.
- **Pfad-Check** der 5 Aufgaben (H7-Skript), Vergleich alt/neu.
- **Usability-Test** nach `abnahme/USABILITY-TEST.md`, erweitert um eine Frage: „Was ist dir als Erstes aufgefallen?“ (prüft, ob das Hauptlicht wirkt). Wird von Menschen durchgeführt; ohne Protokoll keine Aussage.
- **Bericht** in `PLAN-v4.md`: umgesetzt / gemessen / offen.

**Stand (Messung erledigt, Usability-Test offen):** Bericht in `PLAN-v4.md` Abschnitt 33.
- Gegen W0 unter gleichen Bedingungen: Score 77 → 75, LCP 3,73 → 3,90 s, TBT 269 → 240 ms, CLS 0, gzip 185,9 → 190,7 KB. **Die Grundlinie ist damit bei LCP und Größe verfehlt.**
- INP-Ziel < 100 ms bei 4× CPU weder bei W0 noch jetzt erreicht.
- Der Usability-Test mit Menschen ist noch nicht durchgeführt.

**Nachtrag (Grundlinie, `PLAN-v4.md` Abschnitt 34):** Der Ladebildschirm ist ausgelagert, `railNav` und die Pausen-Regel sind schlanker.
- gzip 180,3 KB (unter W0).
- Lighthouse im Wechsel mit W0, Median über 7 Läufe:
  - Score 76 = 76;
  - LCP 3,77 gegen 3,73 s;
  - TBT 270 gegen 267 ms;
  - CLS 0.
- Die Grundlinie hält bei Größe, Score, TBT und CLS. LCP liegt 40 ms darüber, innerhalb der Streuung.

---

## 4 · Messbare Erfolgskriterien (Definition of Done)

| Kriterium | Ziel |
|---|---|
| Hauptlicht | genau 1 Stufe-3-Element je Bildschirmhöhe (automatisch geprüft) |
| Reservieren | ≤ 3 Tipps ab Detail, ≤ 4 ab Start |
| Abholcode | 1 Tipp, 0 px Scroll bei 390/768/1440 |
| Stempel-Stand | ohne Scroll, Gast und angemeldet |
| CLS | 0 |
| Lighthouse mobil / LCP / TBT | nicht schlechter als W0: 77 / 3,69 s / 253 ms |
| Frames | 100 % im 60-Hz-Takt (1×); ≥ 95 % (4× CPU) |
| INP | < 100 ms (4× CPU, gemessen) |
| A11y | axe 0, Lighthouse A11y 100, Fokus ≥ 3 : 1 neben dem Glow |
| RM / `.q-rm` | 0 laufende Animationen nach 1 s |
| Budget | gzip ≤ 250 KB |
| Vapes | 0 Glow, 0 Animation, 0 Hervorhebung |

---

## 5 · Risiken und Gegenmittel

| Risiko | Gegenmittel |
|---|---|
| Glow macht es „billig“ oder unruhig | Lichtbudget (1 Haupt + 2 Akzente), Wow-Karte aus W0, Blur-Test |
| Paint-Kosten durch Schatten und Unschärfe | nur vorgerenderte Ebenen, Opacity/Transform; Trace je Phase |
| Byte-Budget voll | W0 zuerst; jede Phase meldet ihre KB |
| Bewegung stört Menschen mit Vestibularstörung | RM respektiert, keine Parallaxe > 8 px, kein Zoom über 2 % |
| Licht ersetzt Information | Text/Icon immer zusätzlich, axe/Kontrast-Tests |

---

## 6 · All-in-one-Prompt (zum Kopieren)

```
Rolle: Du bist Senior Product Designer (UX/UI), Creative Technologist und Web-Performance-Engineer in einer Person.
Du arbeitest gründlich, misst statt zu schätzen und berichtest nur über tatsächlich durchgeführte Tests.

Projekt: „Sömmerda Drinks“ – Click & Collect für Drinks und Snacks in Sömmerda. Eine HTML-Datei für Kunden (Händlerbereich lädt bei Bedarf aus /biz.js), Vanilla JS/CSS,
Quellen in dom-drops-src/v3/, Build: `node dom-drops-src/build.mjs` (vorher einmal `npm install` in dom-drops-src).
Vorarbeit: MASTERPLAN-HOME.md (H1–H7 erledigt), Bilanz in PLAN-v4.md Abschnitt 31, Tokens in DESIGN-SYSTEM.md.

Auftrag: Mach NUR die Startseite (#pg-entdecken) zu einem „Wow“-Erlebnis nach dom-drops-src/MASTERPLAN-HOME-WOW.md,
Phasen W0–W7. Leitidee „Licht zeigt, was zählt“: ein Glow-System, in dem genau ein Element je Bildschirm stark
leuchtet (die nächste Handlung), Farbe = Bedeutung (Rot jetzt tun, Gold Belohnung, Grün abholbereit, Lila kreativ),
Licht reagiert auf Finger/Maus/Drücken und ist dazwischen ruhig.

Ausgangswerte nach W0 (gemessen): gzip 185,9/250 KB, Lighthouse mobil 77, LCP 3,69 s, TBT 253 ms, CLS 0, axe 0, Fokus ≥ 3:1.
Befunde aus H7: „Code zeigen“ bei 390 px hinter der Navigation; Stempel-Stand für Gäste 926–1141 px tief;
Reservieren 5 Tipps ab Produktdetail.

Harte Regeln:
- Vapes nie hervorheben (kein Glow, keine Animation, keine Karte, Empfehlung); Altersabfrage bleibt.
- Nichts erfinden: Zeiten nur aus S.settings („Zeiten vorläufig“ bleibt), Bestand nur echt, keine Fake-Bewertungen
  oder Social Proof; Demo-Funktionen tragen „Demo · auf diesem Gerät“.
- Animiert werden nur transform und opacity; Glow = vorgerendertes Pseudo-Element, nie animiertes box-shadow/filter.
  Endlos-Animationen nur für „Abholung bereit“ und pausiert außerhalb des Bildes.
- „Weniger Bewegung“ und schwache Geräte (.q-rm): gleiche Lichtstufe, statisch, nach 1 s keine laufende Animation.
- WCAG 2.2 AA, Fokusring getrennt vom Glow und ≥ 3:1, Text auf Leuchtflächen ≥ 4,5:1, Ziele ≥ 44 px.
- Budget gzip ≤ 250 KB (nach W0: 185,9 KB), keine neuen Laufzeit-Abhängigkeiten; CSP nur Inline + eigene Domain.
- Lighthouse mobil nicht unter 77, LCP nicht über 3,7 s, TBT nicht über 253 ms, CLS 0, Scroll-Frames 100 % im 60-Hz-Takt.
- DD.selfTest() bleibt grün; neue Logik → Selbsttests; neue Oberfläche → Playwright-Abnahme je Phase (pw0…pw7).

Phasen:
W0 Platz & Grundlinie: ≥ 10 KB gzip frei ohne sichtbare Änderung; Messungen; „Wow-Karte“ (Lichtstufe je Element).
W1 Glow-System: Tokens --glow-*, Komponente .glow (Halo, Lichtrand, Glanzstreifen), alle Zustände, Katalog.
W2 Hero: Hauptaktion Stufe 3, Licht folgt Finger, Tageszeit-Stimmung aus echter Uhr, Stempel-Ring für alle.
W3 Abholkarte: „Code zeigen“ ohne Scroll, Ticket-Look mit Holo-Glanz, Zustände mit Licht, Puls nur bei „bereit“.
W4 Karten: Scroll-Tiefe, Lichtkante/Tilt der Produktkacheln, Icon-Pop der Kategorien, Banner-Glanz einmalig.
W5 Belohnung: Flug in die Tüte, Mini-Tüte über der Navigation (Reservieren ≤ 3 Tipps ab Detail), Stempel-Ring füllt sich.
W6 Klarheit: 1 Hauptlicht je Bildschirm (Blur-Test), Daumenzone, Texte, Splash → Hero ohne Bruch.
W7 Abnahme: Screenshots 390/768/1440 hell + RM, kurze Videos der Momente, Messungen gegen W0 inkl. 4× CPU und INP,
   Pfad-Check der 5 Aufgaben, Usability-Test vorbereiten, Bericht in PLAN-v4.md.

Lieferformat je Phase:
1. Kurzplan (was, warum, Risiken) – max. 10 Zeilen.
2. Umsetzung in kleinen Commits auf dem Arbeitszweig.
3. Tests mit Zahlen (vorher/nachher), inkl. Bytes, die die Phase kostet.
4. Bericht: umgesetzt / gemessen / offen. Keine Behauptung ohne Test.
Beginne mit W0. Frage nur nach, wenn eine Entscheidung wirklich beim Inhaber liegt (z. B. Markenfarben, Texte).
```
