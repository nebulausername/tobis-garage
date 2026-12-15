# Master-Plan · Startseite 2.0 („Entdecken“)

> Ein Arbeitsauftrag in einem Stück: Er kann ganz oder phasenweise an einen Entwickler oder an Claude gegeben werden („Setze Phase H2 um“). Unten steht derselbe Auftrag noch einmal als kompakter **All-in-one-Prompt** zum Kopieren.

## Rolle

Du arbeitest als Team in einer Person:
- **Senior Product Designer (UX/UI)**: Informationsarchitektur, Interaktion, visuelles System, Barrierefreiheit.
- **Creative Technologist**: Motion-Design, 3D-Anmutung mit CSS/SVG/Canvas, Mikrointeraktionen.
- **Performance-Engineer (Web)**: Startzeit, Bildrate, Speicher, Messung mit Zahlen.

Du verbesserst die Startseite **„Entdecken“** von **Sömmerda Drinks** (Click & Collect für Drinks und Snacks in Sömmerda). Technik: eine HTML-Datei, Vanilla JS/CSS ohne Frameworks, Quellen in `dom-drops-src/v3/`, Build `node dom-drops-src/build.mjs` (vorher einmal `npm install` in `dom-drops-src`).

## Ziel

Die Startseite soll in den ersten 3 Sekunden drei Fragen beantworten: **Was gibt es hier? Kann ich heute abholen? Was mache ich als Nächstes?** Sie soll sich wie eine hochwertige native App anfühlen: schnell, ruhig, mit wenigen, dafür starken Momenten. Sie soll auch nach dem 20. Besuch noch nützlich sein, weil sie sich am Kontext orientiert (aktive Abholung, Stempel, Aktionen).

## Ausgangslage (Stand P5.4, aus dem Code)

- Kopf: Logo, Händlerbereich, Suche, Tüte, Profil.
- Hero: Standort-Chip „Sömmerda · Thüringen“, Überschrift „Dein Mix. Dein Drink.“, Unterzeile, Szene (Tüte mit schwebenden Produkten, Parallax per Finger/Maus, Rabatt-Sticker), Knöpfe „Jetzt entdecken“ und „Eigenen Mix erstellen“, Aktions-Banner (seit P5.4), „Standort & Infos“, „Wisch mich“-Hinweis.
- Darunter (`#homeMore`, nach dem Start gerendert): Winter-Karte, App-installieren-Karte, aktive Abholung, Kronkorken-Stand, Bestenliste, „Neu & beliebt“ als Schiene, „So funktioniert Click & Collect“.
- Größe: index.html etwa 750 KB roh, gzip etwa 248 KB (Budget 250 KB). Ladebildschirm und Schnee laufen in Workern.
- Nicht belegt und deshalb nicht erfinden: genaue Adresse („folgt“), echte Fotos, echte Bewertungen, echte Lieferzeiten.

## Feste Regeln

1. **Vapes nie bewerben** – nicht im Hero, nicht in Schienen, Aktionen, Vorschlägen. Wiederbestellen der eigenen Bestellung übernimmt Vapes (Entscheidung Inhaber), aber nur nach Altersangabe und ohne Produktbild auf der Startseite. Altersabfrage bleibt.
2. **Ehrlich**: keine erfundenen Öffnungszeiten, Adressen, Bewertungen, Kundenzahlen oder Lieferversprechen. Öffnungszeiten nur aus `S.settings` (vom Händler gepflegt). Demo-Inhalte tragen „Demo“.
3. **Barrierefreiheit**: WCAG 2.2 AA; Lighthouse Accessibility bleibt 100; jede Geste hat eine Tipp- und Tastatur-Alternative; Ziele mindestens 44 × 44 px; `prefers-reduced-motion` und „Weniger Bewegung“ schalten alle Bewegung ab, die nicht nötig ist.
4. **Performance-Budget**: gzip ≤ 250 KB für index.html; kein neuer Long Task > 50 ms beim Start; Animationen nur über `transform`/`opacity`; nichts animiert, was nicht sichtbar ist.
5. **Keine neuen externen Abhängigkeiten zur Laufzeit** (CSP erlaubt nur Inline-Skripte und eigene Worker).
6. **Nur gemessene Ergebnisse berichten**, mit Zahlen; was nicht getestet wurde, heißt „nicht getestet“.
7. Selbsttest (`DD.selfTest()`) bleibt grün; neue Logik bekommt Selbsttests, neue Oberfläche Playwright-Tests.

## Erfolgskriterien (messbar)

| Kennzahl | Ziel | Messung |
|---|---|---|
| Erste sinnvolle Anzeige der Startseite (nach dem Ladebildschirm) | < 1,0 s auf Mittelklasse-Android | Playwright, 4× CPU-Drosselung, Median aus 5 |
| Lighthouse mobil Performance | ≥ 95 (Median aus 5) | Lighthouse 12 |
| Total Blocking Time mobil | < 150 ms | Lighthouse |
| Scrollen der Startseite | ≥ 95 % Frames < 16,7 ms, keiner > 50 ms | Playwright + `requestAnimationFrame`-Protokoll |
| Reaktion auf Tippen (INP-Näherung) | < 100 ms | Event Timing API |
| Aufgabe „Heute 1 Produkt reservieren“ | ≤ 4 Tipps ab Startseite | Klickpfad-Test |
| Usability (5 Personen, 5 Aufgaben) | ≥ 4 von 5 lösen jede Aufgabe ohne Hilfe | moderierter Test, Protokoll |

## Design-Grundsätze

1. **Eine Hauptaktion pro Bildschirm.** „Jetzt entdecken“ ist die Hauptaktion; alles andere ist sekundär.
2. **Kontext vor Werbung.** Wer eine aktive Abholung hat, sieht zuerst die Abholung; wer kurz vor der Prämie steht, sieht den Fortschritt.
3. **Ruhe mit Höhepunkten.** Wenige große Bewegungen (Hero-Einstieg, Stempel, Belohnung), sonst kurze, präzise Rückmeldungen.
4. **Ehrliche Signale.** „Heute geöffnet bis 20:00“ nur aus den Einstellungen; „noch 3 verfügbar“ nur aus dem Bestand.
5. **Daumenzone.** Wichtige Aktionen im unteren Drittel erreichbar; nichts Wichtiges nur oben rechts.

## Design-System (Phase H1, Grundlage für alles Weitere)

- **Farben als Tokens** (`--c-*`): Marke (Kirsch-Rot `#D91E3A`, Violett `#6236E8`, Gelb `#FFDC45`), Neutrale (Tinte, Creme), Zustände (ok, warn, fehler). Kontrast jedes Text-/Hintergrund-Paars ≥ 4,5:1 (große Schrift ≥ 3:1), automatisch im Selbsttest geprüft.
- **Typo-Skala** fließend mit `clamp()`: Display (Anton) 4 Stufen, Text (Inter) 5 Stufen; Zeilenlängen 45–75 Zeichen; `text-wrap: balance` für Überschriften.
- **Abstände** im 4-px-Raster (`--s-1` … `--s-10`), **Radien** 3 Stufen, **Schatten/Elevation** 4 Stufen.
- **Bewegungs-Tokens**: Dauer `--d-xs 120ms`, `--d-s 200ms`, `--d-m 320ms`, `--d-l 520ms`; Kurven `--ease-out` (Eintritt), `--ease-in-out` (Wechsel), `--spring` (Rückmeldung). Jede Animation nutzt Tokens.
- **Komponenten-Inventar** mit Zuständen (normal, hover, gedrückt, Fokus, deaktiviert, lädt): Knopf, Chip, Karte, Produktkachel, Schiene, Banner, Fortschrittsring, Toast, Bottom-Sheet.
- Abnahme H1: keine sichtbare Änderung (Screenshot-Vergleich 390/768/1440 px, Abweichung < 0,5 % Pixel), CSS danach kleiner oder gleich groß.

## Phasen

### H1 · Design-System und Aufräumen
Tokens wie oben einführen, harte Werte in `app.css`/`components.css` ersetzen, doppelte Regeln entfernen. Selbsttest: Kontrast-Prüfung aller Token-Paare. **Abnahme:** Screenshot-Vergleich ohne sichtbare Änderung, CSS-Größe gemessen vorher/nachher.

**Stand (erledigt):** Ein `:root`-Block statt vier, 225 feste Werte durch Tokens ersetzt, 35 tote Regeln entfernt, Build-Wächter gegen Markenfarben außerhalb der Tokens, Kontrast-Selbsttest (19 Paare, kleinster Wert 4,73 : 1). Screenshot-Vergleich 45 Bilder (15 Ansichten × 390/768/1440 px): größte Abweichung 0,001 %. Eingebettetes CSS 294 891 → 293 220 Bytes. Einzige gewollte Änderung: grüne Schrift auf `--c-ok-t` (#177447) für ausreichenden Kontrast. Doku: `DESIGN-SYSTEM.md`.

### H2 · Hero 2.0 „Heute bei uns“
- **Live-Status** aus `S.settings`: „Geöffnet · bis 20:00“ / „Öffnet morgen 12:00“ / „Heute Ruhetag“, dazu „Nächste Abholung ab 18:40“ (aus den echten Slots). Kein erfundener Wert.
- **Persönliche Begrüßung**, wenn angemeldet („Hey Darius – noch 2 Stempel bis zum Gratis-Snack“), sonst die Markenzeile.
- **Szene**: Tüte und Produkte als Ebenen mit Tiefe (CSS `perspective`, Parallax per Finger/Neigung mit Erlaubnis), sanftes Schweben; Szene pausiert per `IntersectionObserver`, sobald sie nicht sichtbar ist; auf schwachen Geräten (`FX.tier()`) statisch.
- **Kinetische Überschrift**: Wörter fallen einmal beim Start ein (≤ 600 ms), danach Ruhe.
- **Hauptaktion** „Jetzt entdecken“ groß in der Daumenzone; „Eigenen Mix“ als Zweitknopf.
- **Abnahme:** Playwright prüft Statuszeile gegen `S.settings` zu 4 Uhrzeiten (vor Öffnung, offen, 10 Min vor Schluss, Ruhetag); keine Bewegung mit „Weniger Bewegung“; LCP-Element ist die Überschrift.

**Stand (erledigt):** Statuszeile mit Punkt (offen / schließt bald / zu), nächster Abholung und dem Hinweis „Zeiten vorläufig“ (die Öffnungszeiten sind noch nicht bestätigt); sie wird jede Minute und bei geänderten Einstellungen neu berechnet und öffnet beim Antippen „Standort & Infos“. Begrüßung mit Vorname und echtem Stempel-Stand. Szene mit Tiefe (5 Ebenen, Maus/Finger/Neigung), Pause außerhalb des Sichtbereichs, still auf schwachen Geräten und bei „Weniger Bewegung“. Überschrift: 4 Wörter fallen einmal ein (fertig nach 580 ms) und füllen auf dem Handy die Breite. Abnahme `ph2.js` 20/20, LCP = Überschrift bei 320–768 und 1280 px gemessen. Details: `PLAN-v4.md` Abschnitt 26.

### H3 · Kontext-Karten und Inhalte
Reihenfolge nach Nutzen, regelbasiert und im Selbsttest geprüft:
1. Aktive Abholung (Code groß, „Ist da“-Knopf, Countdown).
2. Prämie verfügbar / Stempel-Fortschritt (Ring „4 von 6“).
3. Laufende Aktionen (aus P5.4, ohne Vapes).
4. **Kategorien-Kacheln** (Drinks, Süßes, Salziges, Japan, Neu …) mit Anzahl verfügbarer Produkte.
5. **„Nochmal wie letztes Mal“**: letzte Bestellung mit einem Tipp in die Tüte (nur verfügbare, keine Vapes).
6. „Neu & beliebt“-Schiene mit Scroll-Snap, „noch X da“ nur bei echtem Bestand ≤ 5.
7. Mix-Teaser, Kronkorken/Bestenliste, „So funktioniert’s“, Standort & Infos.
**Abnahme:** Selbsttests für die Reihenfolge-Regeln (5 Zustände), keine Vapes in irgendeiner Karte (Test über alle Karten), Klickpfad „reservieren“ ≤ 4 Tipps.

**Stand (erledigt):** Reihenfolge als reine Regel `homeOrder()` (Abholung → bereite Prämie/1 Stempel fehlt → Aktionen → Saison → Kategorien → Nochmal → Stempel-Fortschritt → Neu & beliebt → App → Mix, Kronkorken, So geht’s, Standort), Selbsttest mit 5 Zuständen. Aktionsbanner vom Hero in die Karten verschoben. Kategorien mit Anzahl verfügbarer Produkte, „Nochmal wie letztes Mal“ (Vapes nur nach Altersangabe, ohne Bild), „noch X da“ nur bei Bestand ≤ 5. Reservieren in 4 Tipps (früheste Abholzeit vorausgewählt). Abnahme `ph3.js` 16/16 (inkl. Gegenprobe ohne Altersangabe). Details: `PLAN-v4.md` Abschnitt 27.

### H4 · Bewegung und Mikrointeraktionen
- **Scroll-gesteuerte Einblendungen** mit `animation-timeline: view()` (Fallback: einmaliges Einblenden per `IntersectionObserver`), höchstens 8 px Weg, 240 ms.
- **View Transitions** (`document.startViewTransition`, wo vorhanden) von Produktkachel zu Produktdetail; sonst die bestehende Animation.
- **Gedrückt-Zustände** für alle Karten (Skalierung 0,98, 120 ms), optionale Vibration (Schalter vorhanden).
- **Skelett-Platzhalter** statt Leerstellen für `#homeMore`, in exakt der späteren Größe (kein Layout-Springen, CLS < 0,02).
- **Abnahme:** Frame-Messung beim Scrollen (Ziel oben), CLS gemessen, alles aus bei „Weniger Bewegung“ (Test).

**Stand (erledigt):** CLS beim Laden war 0,0325 (390 px) bzw. 0,0843 (1440 px) – Ursache: das erste Bild zeigte die App vor dem Start (leeres Logo, fehlende Icons, Ersatzschrift). Jetzt bleibt `#app` bis „bereit“ unsichtbar (nach Schriften, max. 400 ms; Notbremse 2 s) → CLS 0,0000 bei Laden und Scrollen, LCP weiter die Überschrift (~200 ms lokal). Skelett-Platzhalter waren damit nicht nötig: `#homeMore` wird synchron gerendert, es gibt keinen Ladezustand. Reveals per Scroll-Timeline, Fallback IntersectionObserver (240 ms, 8 px); Gedrückt-Zustand überall `scale .98` in 120 ms; View Transition auch von den Rail-Kacheln; Vibration überall über den Haptik-Schalter. Ruckler 50 ms bei 1440 px kam vom Wisch-Hinweis mitten im Scrollen – der wartet jetzt, bis man oben ist. Abnahme `ph4.js` 26/26. Details: `PLAN-v4.md` Abschnitt 28.

### H5 · Performance-Feinschliff
- `content-visibility: auto` mit `contain-intrinsic-size` für Abschnitte unterhalb des Hero.
- Render-Arbeit nach dem ersten Bild in Leerlauf-Zeit (`requestIdleCallback` mit Zeitlimit), große SVG-Produktbilder einmal erzeugen und wiederverwenden.
- Schriften: Untermengen prüfen, `font-display: swap` bleibt; keine Layout-Verschiebung durch Schriftwechsel.
- **Abnahme:** Lighthouse 5×, Long Tasks beim Start, Speicher nach 2 Min Scrollen, alles mit Zahlen vorher/nachher.

**Stand (erledigt):** Gemessen statt vermutet: Start-Arbeit ist vor allem Stil/Layout/Paint, JS nur ~¼; Produktbilder kosten ~15 ms (4× CPU) – Zwischenspeichern lohnt nicht (und eindeutige Verlaufs-IDs verbieten das Wiederverwenden). Gefunden: die Nachbarseite (Shop) wurde trotz P5.1-Verzögerung schon nach ~150 ms gemalt, weil `measure()` bei `fonts.ready` die „warm“-Menge zu früh las – behoben. Lighthouse mobil (5×, Median): Score 62 → 69, TBT 401 → 187 ms, LCP 4,82 → 4,71 s, TTI 5,23 → 4,87 s, CLS 0. Long Tasks im Start (4× CPU, je 5 Läufe, 2 Serien): TBT 502–509 → 308–437 ms, FCP 984–1064 → 776–892 ms. Speicher nach 2 Min Scrollen: Heap 1,54 → 1,60 MB, Knoten/Listener gleich. Verworfen nach Messung: die unteren Karten erst nach dem ersten Bild rendern (Lighthouse schlechter: Score 64, TBT 299, LCP 5,18 s). Schrift-Untermengen decken alle sichtbaren Zeichen bis auf „≈“ und „❄“ (Systemschrift). Abnahme `ph5.js`. Details: `PLAN-v4.md` Abschnitt 29.

### H6 · Barrierefreiheit und Inhalte
- Überschriften-Hierarchie (eine `h1`), Landmarken, sinnvolle Lesereihenfolge für Screenreader, Live-Regionen nur für echte Änderungen.
- Fokus sichtbar (3 px, Kontrast ≥ 3:1), Tastaturpfad durch die ganze Startseite ohne Falle.
- Texte: kurz, aktiv, ohne Fachwörter; Fehlermeldungen sagen, was zu tun ist.
- **Abnahme:** Lighthouse A11y 100, axe-core ohne Befunde (lokal als Test-Abhängigkeit, nicht in der App), Tastatur-Test in Playwright.

**Stand (erledigt):** axe-core 4 (WCAG 2.0–2.2 A/AA + Best Practice) in 9 Ansichten × 2 Breiten: vorher 4 Regeln (Label-in-Name an Logo, Statuszeile, Wisch-Hinweis, Punkte-Knopf, Mitgliedskarte, Produktbild-Knöpfen; Kronkorken-Hinweis 1,1 : 1; Favorit im Dreh-Regler verschachtelt; Überschrift h2 → h4 in der Tüte; Standort-Text per Tastatur nicht scrollbar) → 0. Lighthouse A11y 100 (vorher auch 100, aber mit offener Label-in-Name-Prüfung). Startseite mit `h2` je Abschnitt. Fokusring auf dunklen Flächen gelb (vorher 1,4–2,7 : 1, gemessen per Pixel), Fokus folgt beim Seitenwechsel auf die neue Überschrift. Fehlermeldungen mit nächstem Schritt. Tastatur-Abnahme `ph6.js` 29/29 (Stand vor H6: 23/29). Details: `PLAN-v4.md` Abschnitt 30.

### H7 · Abnahme und Bericht
- Screenshot-Set 390 × 844, 768 × 1024, 1440 × 900, hell, „Weniger Bewegung“.
- Usability-Test mit 5 Personen und 5 Aufgaben (Produkt finden, reservieren, Abholcode zeigen, Stempel-Stand ablesen, Öffnungszeit ablesen), Protokoll mit Zeiten und Problemen.
- Bericht in `PLAN-v4.md`: was umgesetzt, was gemessen, was offen.

**Stand (Abnahme erledigt, Usability-Test offen):** Screenshot-Set 390/768/1440 px, hell, „Weniger Bewegung“ in `abnahme/h7/`. Automatischer Pfad-Check der 5 Aufgaben 22/22: Produkt finden 2 Tipps und Eingabe, Reservieren 5 Tipps ab Detailseite, Abholcode 1 Tipp, Öffnungszeit und Stempel ohne Tipp. Ohne Anmeldung liegt der Stempel-Stand aber 926–1141 px tief. Der Usability-Test mit 5 Personen ist vorbereitet (`abnahme/USABILITY-TEST.md`), aber noch nicht durchgeführt. Nicht erreicht: Lighthouse mobil 69 statt ≥ 95, TBT 187 statt < 150 ms. Bilanz und offene Punkte: `PLAN-v4.md` Abschnitt 31.

## Lieferformat je Phase

1. Kurzplan (was, warum, Risiken) – max. 10 Zeilen.
2. Umsetzung in kleinen Commits auf dem Arbeitszweig.
3. Tests: Selbsttest, Playwright, Messungen – mit Zahlen.
4. Bericht: umgesetzt / gemessen / offen. Keine Behauptung ohne Test.

---

## All-in-one-Prompt (zum Kopieren)

```
Du bist Senior Product Designer (UX/UI), Creative Technologist und Web-Performance-Engineer in einer Person.
Projekt: „Sömmerda Drinks“ – Click & Collect für Drinks und Snacks in Sömmerda. Eine HTML-Datei, Vanilla JS/CSS,
Quellen in dom-drops-src/v3/, Build: einmal `npm install` in dom-drops-src, dann `node dom-drops-src/build.mjs`.

Aufgabe: Gestalte und baue die Startseite „Entdecken“ neu (Startseite 2.0), in den Phasen H1–H7 aus
dom-drops-src/MASTERPLAN-HOME.md. Ziel: In 3 Sekunden klar machen, was es gibt, ob man heute abholen kann
und was der nächste Schritt ist – schnell, ruhig, mit wenigen starken Momenten, wie eine native App.

Regeln (immer):
- Vapes nie bewerben (keine Karte, Schiene, Aktion, Empfehlung); Wiederbestellen der eigenen Bestellung übernimmt sie nach Altersangabe. Altersabfrage bleibt.
- Nichts erfinden: Öffnungszeiten nur aus S.settings, Bestand nur aus echten Daten, keine Fake-Bewertungen/Adressen.
  Demo-Funktionen tragen „Demo · auf diesem Gerät“.
- WCAG 2.2 AA, Lighthouse A11y 100, Ziele ≥ 44 px, jede Geste mit Tipp-/Tastatur-Alternative,
  prefers-reduced-motion und „Weniger Bewegung“ respektieren.
- Budget: index.html gzip ≤ 250 KB, keine neuen Laufzeit-Abhängigkeiten (CSP: nur Inline-Skripte und eigene Worker),
  Animationen nur transform/opacity, nichts Unsichtbares animieren.
- Selbsttest DD.selfTest() bleibt grün; neue Logik → neue Selbsttests; neue Oberfläche → Playwright-Tests.
- Nur über tatsächlich durchgeführte Tests und Messungen berichten, mit Zahlen.

Phasen:
H1 Design-System: Tokens für Farbe, Typo (clamp), Abstand (4 px), Radius, Schatten, Bewegung (Dauer/Kurven);
   Komponenten mit allen Zuständen; keine sichtbare Änderung (Screenshot-Vergleich), Kontrast-Selbsttest.
H2 Hero 2.0: Live-Status aus S.settings („Geöffnet bis 20:00“, „Nächste Abholung ab 18:40“), persönliche
   Begrüßung mit Stempel-Fortschritt, 3D-Szene mit Tiefe (pausiert außerhalb des Bildes, statisch auf schwachen
   Geräten), kinetische Überschrift einmal ≤ 600 ms, Hauptaktion in der Daumenzone.
H3 Kontext-Karten in fester, getesteter Reihenfolge: aktive Abholung → Prämie/Stempel → Aktionen →
   Kategorien-Kacheln → „Nochmal wie letztes Mal“ → Neu & beliebt → Mix → Club → So geht’s → Standort.
H4 Bewegung: Scroll-Einblendungen (animation-timeline: view(), Fallback IntersectionObserver), View Transitions
   Kachel → Detail, Gedrückt-Zustände, Skelette ohne Layout-Springen (CLS < 0,02).
H5 Performance: content-visibility, Arbeit in Leerlaufzeit, SVG-Wiederverwendung; Ziele: Lighthouse mobil ≥ 95,
   TBT < 150 ms, Scrollen ≥ 95 % Frames < 16,7 ms (4× CPU-Drosselung), INP < 100 ms.
H6 Barrierefreiheit & Texte: eine h1, Landmarken, Lesereihenfolge, sichtbarer Fokus, kurze aktive Texte; axe ohne Befund.
H7 Abnahme: Screenshots 390/768/1440, Usability-Test (5 Personen, 5 Aufgaben), Bericht in PLAN-v4.md.

Lieferformat je Phase: Kurzplan (≤ 10 Zeilen) → Umsetzung → Tests mit Zahlen → Bericht (umgesetzt / gemessen / offen).
Beginne mit H1. Frage nur nach, wenn eine Entscheidung wirklich beim Inhaber liegt (z. B. Markenfarben, Texte).
```
