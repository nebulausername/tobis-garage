# Master-Plan-Prompt v5 · Performance, Touch, Händler-Dashboard

> Dieser Text ist als Arbeitsauftrag geschrieben. Er kann so an einen Entwickler oder an Claude gegeben werden („Setze Phase P5.1 um“). Jede Phase ist einzeln lieferbar, getestet und dokumentiert.

## Rolle und Ziel

Du bist Senior Frontend-Engineer für mobile Web-Apps (Performance, Gesten, Motion-Design) und Produktdesigner für Händler-Software. Du verbesserst **Sömmerda Drinks**: eine Click-&-Collect-App als eine einzige HTML-Datei (Vanilla JS/CSS, Build `node dom-drops-src/build.mjs`, Quellen in `dom-drops-src/v3/`), dazu der Händlerbereich (`06-biz.js`, `biz.css`) als Dialog.

Ziel: Die App soll sich auf einem Mittelklasse-Android-Handy wie eine native App anfühlen. Seitenwechsel folgen dem Finger ohne Ruckeln, jede Eingabe antwortet sofort, und der Händlerbereich ist schnell, per Touch bedienbar und deutlich mächtiger.

## Ausgangslage (gemessen, Stand Phase 4 + Winter)

- Build: rund 770 KB roh, gzip rund 245 KB, eine Datei. Startkosten vor allem Stil- und Layoutberechnung (TBT 300–630 ms mobil).
- Lighthouse mobil: Performance 83–92 (schwankend), Desktop 99, Accessibility 100.
- Seitenwechsel: eigene Swipe-Zustandsmaschine (`Pager` in `03-shell.js`: IDLE → PENDING → DRAGGING → SETTLING, Hermite-Kurve, unterbrechbar), Lazy-Rendering ±1 Seite, adaptive Qualitätsstufe `FX`.
- Händlerbereich: Übersicht mit Diagrammen, Bestellungen (Karten/Kanban/Tabelle), Produkte & Lager mit Prognose, Kundenclub mit Abwanderung, Einstellungen, Befehlszeile (Strg+K). Seitenwechsel dort per kurzer CSS-Einblendung, keine Gesten.

## Feste Regeln (gelten für jede Phase)

1. Keine echte Zugriffskontrolle und keine Serververbindung vortäuschen. Demo-Funktionen tragen „Demo · auf diesem Gerät“.
2. Vapes nie bewerben: nicht auf der Startseite, nicht in Vorschlägen, Suche, Mix, Missionen, Prämien, Gewinnspiel, „Passt dazu“, Push-Ideen. Altersabfrage bleibt.
3. Nur über tatsächlich durchgeführte Tests berichten, mit Zahlen.
4. `prefers-reduced-motion` und der Schalter „Weniger Bewegung“ werden überall respektiert.
5. Keine neuen externen Abhängigkeiten, keine Frameworks. Größenbudget je Phase angeben.
6. Barrierefreiheit hält 100 in Lighthouse; jede Geste hat eine Alternative per Tippen und Tastatur.
7. Selbsttest (`DD.selfTest()`) bleibt grün, neue Logik bekommt neue Selbsttests.

## Messmethode (vor und nach jeder Phase)

- Lighthouse 12 mobil, 5 Läufe, Median, Seite Brotli-komprimiert wie bei Vercel.
- Playwright mit CPU-Drosselung 4× (CDP `Emulation.setCPUThrottlingRate`): Frame-Zeiten beim Wischen zwischen allen 5 Seiten (Ziel: 95 % der Frames < 16,7 ms, keiner > 50 ms), Long Tasks beim Start (PerformanceObserver `longtask`), INP-Näherung für Tippen auf „+“, Tab-Wechsel und Dialog öffnen.
- Händlerbereich: Zeit bis zur Bedienbarkeit nach „Händlerbereich öffnen“, Frame-Zeiten beim Scrollen der Bestellliste mit 500 Demo-Bestellungen.
- Ergebnisse in `PLAN-v4.md` Abschnitt „Messwerte v5“ eintragen (vorher/nachher).

## Zielwerte

| Kennzahl | heute | Ziel |
|---|---|---|
| Lighthouse Performance mobil (Median) | ~86 | ≥ 95 |
| Total Blocking Time mobil | 300–630 ms | < 150 ms |
| Längster Task beim Start | nicht gemessen | < 120 ms |
| Wischen: Frames < 16,7 ms (4× Drosselung) | nicht gemessen | ≥ 95 % |
| Reaktion auf Tippen (INP-Näherung) | nicht gemessen | < 100 ms |
| Händlerbereich bedienbar nach Öffnen | nicht gemessen | < 250 ms |
| Größe gzip | ~245 KB | ≤ 250 KB trotz neuer Funktionen |

---

## Phase P5.1 · Start-Performance

1. **Kritischer Pfad:** Startseite zuerst. CSS in „sofort“ (Header, Navigation, Entdecken) und „später“ (Händlerbereich, Dialoge, Kalender) teilen; der spätere Teil wird als `<style media="print">` eingebettet und nach dem ersten Frame auf `all` gestellt.
2. **Weniger DOM beim Start:** Startseiten-Abschnitte unterhalb des sichtbaren Bereichs (Bestenliste, Neuheiten, „So funktioniert's“) erst im Leerlauf oder beim Scrollen aufbauen (`IntersectionObserver` + `requestIdleCallback`).
3. **Händlerbereich-Code lazy:** `06-biz.js` und `biz.css` bleiben in der Datei, werden aber als Text (`<script type="text/plain">`) eingebettet und erst beim ersten Öffnen ausgeführt. Spart Parse- und Compile-Zeit beim Start.
4. **SVG-Kosten:** Produkt-Artwork einmal als `<symbol>` definieren und per `<use>` wiederverwenden statt pro Karte voll einzubetten. Ziel: −30 % DOM-Knoten im Shop.
5. **Schriften:** nur genutzte Glyphen (Subset Latin + Umlaute), `font-display: swap`, Anton nur für Überschriften vorladen.
6. **Service Worker:** zusätzlich „stale-while-revalidate“ für `/` mit Versionsnummer, damit Folgestarts sofort aus dem Cache kommen und im Hintergrund aktualisieren; Hinweis „Neue Version – tippen zum Laden“.

**Abnahme:** TBT < 150 ms, Lighthouse mobil ≥ 93 im Median, alle Testläufe grün, Größe gzip ≤ 250 KB.

> **Stand P5.1 (umgesetzt, gemessen):** Median 83 → 91, TBT 610 → 356 ms, längster Task 507 → 234 ms, CLS 0,032 → 0,011, gzip 247,0 KB, alle Testläufe grün. TBT-Ziel und ≥ 93 noch offen. Details und Liste: `PLAN-v4.md` Abschnitt 19.
>
> **Zwischenschritt (auf Wunsch vor P5.2):** Ladebildschirm im Worker + Compositor, kürzerer Wiederholungsstart, iOS-Startbilder, Kugel mit Tannen/Glitzer – `PLAN-v4.md` Abschnitt 20.

## Phase P5.2 · Touch zwischen den Seiten

1. **Wisch-Physik 2.0:** Geschwindigkeit über die letzten 80 ms gemittelt (statt letzter Punkt), Wurfweite mit Reibung berechnet (Seite überspringen bei sehr schnellem Wurf erlaubt, max. 1). Gummiband an den Rändern mit abnehmendem Widerstand. Feder zum Einrasten mit Überschwingen ≤ 2 %.
2. **Nur Compositor-Arbeit:** Während DRAGGING nur `transform` auf einem Element ändern; keine Layout-Lesungen im Pointermove. `will-change` nur während der Geste. Seiteninhalte, die nicht sichtbar sind, mit `content-visibility: auto` und fester `contain-intrinsic-size`.
3. **Tiefenwirkung:** Nachbarseite fährt mit Parallaxe (0,92 Geschwindigkeit) und leichter Abdunklung herein; Navigation-Indikator folgt dem Finger stufenlos (läuft schon) und streckt sich wie Gummi zwischen zwei Tabs.
4. **Kanten-Wischen für „Zurück“:** in Dialogen und im Produktdetail vom linken Rand nach rechts wischen schließt (iOS-Gefühl), mit Vorschau der Seite darunter.
5. **Haptik:** kurze Vibration beim Einrasten auf eine neue Seite und bei „In die Tüte“ (nur wenn „Haptik“ an, Android).
6. **Konflikte lösen:** horizontale Karussells (Neu & beliebt, Suche, Bestenliste) melden sich als „eigene Geste“; Richtungs-Lock nach 8 px bleibt, zusätzlich Winkel-Schwelle 30°.
7. **Pull-to-Refresh** auf „Entdecken“ und „Mein Bereich“: aktualisiert lokale Ansichten (ehrlich beschriftet: „Aktualisiert“ statt „Vom Server geladen“), mit Schneeflocken-Animation in der Winterzeit.

**Abnahme:** ≥ 95 % Frames unter 16,7 ms beim Wischen mit 4× Drosselung, kein Frame über 50 ms, Playwright-Test für Wurf, Überspringen, Gummiband, Kanten-Zurück, Karussell ohne Seitenwechsel.

> **Stand P5.2 (umgesetzt, gemessen):** Wisch-Physik 2.0, Parallaxe + Abdunklung, Gummi-Indikator, Kanten-Zurück in Dialogen, Haptik, 30°-Winkel, Ziehen zum Aktualisieren, Club→Profil-Fehler behoben. Playwright-Test für alle Abnahme-Gesten grün (Überschwingen 0,6–0,7 %). Frame-Ziel **nicht erreicht**: 66–79 % < 17 ms (vorher 57–67 %), 23–32 Frames > 50 ms (vorher 14–40). Details: `PLAN-v4.md` Abschnitt 21.

## Phase P5.3 · Händler-Dashboard: Touch und Tempo

1. **Untere Tab-Leiste mobil** (Übersicht, Bestellungen, Produkte, Kunden, Mehr) mit Wischen zwischen den Bereichen wie in der Kunden-App, gleiche Pager-Engine.
2. **Bestellkarten mit Wischgesten:** nach rechts = nächster Status (mit Farbe und Symbol hinter der Karte), nach links = Optionen (Erinnern, +15 Min, Stornieren mit Halten-zum-Bestätigen). Rückgängig-Toast bleibt.
3. **Kanban per Drag & Drop mit Finger:** langes Drücken hebt die Karte an, Spalten scrollen automatisch am Rand, gültige Zielspalten leuchten, ungültige sind gesperrt.
4. **Virtuelle Listen:** Bestellungen, Produkte und Kunden rendern nur sichtbare Zeilen (feste Zeilenhöhe, Puffer 6). Ziel: 500 Bestellungen ohne Ruckeln.
5. **Diagramme:** Canvas statt SVG für Umsatzkurve mit vielen Punkten, Finger-Scrubbing mit Fadenkreuz und Wert-Blase, Zwei-Finger-Zoom auf Zeitraum.
6. **Sofort-Feedback:** jede Aktion zeigt in < 100 ms optisch an, dass sie angekommen ist (Knopf drückt ein, Karte bewegt sich), auch wenn Berechnungen folgen.

**Abnahme:** Händlerbereich < 250 ms bis bedienbar, Wischgesten-Tests für Status und Optionen, Kanban-Drag-Test, Scroll-Test mit 500 Bestellungen ohne Frame > 50 ms.

> **Stand P5.3 (umgesetzt, gemessen):** Erstes Bild des Händlerbereichs nach 38–107 ms (vorher 550–610 ms bis überhaupt etwas stand), Bestellkarten mit Wischgesten, Board per Finger-Drag, virtuelle Bestell-Tabelle, Umsatzkurve auf Canvas mit Scrubbing und Zwei-Finger-Zoom, Wischen zwischen den Bereichen. Playwright-Tests grün. Scrollen mit 500 Bestellungen: Tabelle 94–96 % < 17 ms (0–6 Frames > 50 ms), Karten 48–74 % (3–25 Frames > 50 ms) – Ziel „kein Frame > 50 ms“ **nicht durchgehend erreicht**. Details: `PLAN-v4.md` Abschnitt 22.

## Phase P5.4 · Händler-Dashboard: erweitern

1. **Live-Modus „Theke“:** Vollbild-Ansicht für ein Tablet an der Kasse: nächste Abholungen groß, Countdown, „Ist da“-Hinweise, ein Tipp = Übergeben (Halten zum Bestätigen). Bildschirm bleibt an (Wake Lock, wo verfügbar).
2. **Scanner:** Abholcode per Kamera lesen (`BarcodeDetector`, wo verfügbar; sonst Eingabe). Ehrlich beschriftet, kein Upload.
3. **Tagesabschluss:** Umsatz, Abholungen, Storno-Quote, Top-Produkte, Lagerwarnungen, Kronkorken-Ausgabe als druckbare Seite und CSV-Export (lokal erzeugt).
4. **Ziele und Streaks:** Tagesziel für Umsatz und Abholungen mit Fortschrittsring auf der Übersicht, Vergleich zur Vorwoche.
5. **Aktionen planen:** Rabatt-Aktion für Produkte (Zeitraum, Prozent) mit Vorschau der Marge; Anzeige in der Kunden-App als Banner. Keine Vape-Aktionen möglich (Regel im Code und im Selbsttest).
6. **Benachrichtigungs-Zentrale:** alle Hinweise (neue Bestellung, Ist da, Lager knapp, Prognose) als Liste mit Filter und „alles gelesen“.
7. **Befehlszeile erweitern:** „Tagesabschluss“, „Aktion Melon Soda −10 % bis Sonntag“, „Theke“, „scanne“. Mit Vorschau und Rückgängig wie bisher.

**Abnahme:** Selbsttests für Aktionen (Marge, Vape-Sperre, Zeitraum), Tagesabschluss-Summen gegen Rohdaten, Playwright-Tests für Theke, Scanner-Fallback, CSV.

> **Stand P5.4 (umgesetzt, getestet):** Theke-Modus, Scanner (Kamera wo möglich, sonst Eingabe), Tagesabschluss mit Druck und CSV, Tagesziele mit Serie und Vorwoche, Rabatt-Aktionen mit Margen-Vorschau und Shop-Banner (Vape-Sperre im Code und im Selbsttest), Mitteilungs-Filter, vier neue Befehle. Selbsttest 125/125, Playwright `p54.js` 51/51, alle bisherigen Testläufe grün. Kamera-Scan nur mit Test-Attrappe geprüft. gzip 242,2 KB (Build verkleinert JS jetzt mit terser). Details: `PLAN-v4.md` Abschnitt 23.

## Phase P5.5 · Feinschliff und Messbericht

1. Einheitliche Bewegungs-Tokens (Dauern, Kurven, Federn) für Kunden-App und Händlerbereich.
2. Leerlauf-Vorladen: Produktdetail-Daten und Bilder der nächsten wahrscheinlichen Seite vorbereiten.
3. Fehlerfälle: Speicher voll, Offline, Dialog-Doppeltipps, schnelle Mehrfach-Gesten.
4. Messbericht vorher/nachher in `PLAN-v4.md`, README aktualisieren.

---

## Lieferformat je Phase

- Ein Commit pro Phase, Build läuft, Geheimnis-Prüfung vor jedem Commit (keine Demo-PINs, keine Zugangs-Tokens in Dateien; Prüfmuster nur lokal, nie im Repo).
- Kurzer Bericht auf Deutsch: Was ist neu, gemessene Zahlen vorher/nachher, welche Tests liefen, was offen ist.
