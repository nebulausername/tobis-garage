# Masterplan Performance · Kunden-App (alle Seiten außer Händlerbereich)

Stand: Dezember 2026 · gilt für `index.html` (Entdecken, Sortiment, Wand, Challenges, Ich, alle Dialoge).
Der Händlerbereich (`/biz.js`, `admin.html`) ist ausdrücklich nicht Teil dieses Plans.

## 1 · Wie gemessen wird

Alle Zahlen stammen aus Chromium (Playwright) mit **4-facher CPU-Drosselung** (entspricht einem langsamen
Android-Handy), Bildschirm 360 × 780, Demo-Modus, angemeldet. Die Skripte liegen nicht im Repo; die Methode:

| Messung | Was sie zeigt |
| --- | --- |
| Leerlauf-Trace (3 s je Seite) | Rechenarbeit des Browsers, wenn niemand etwas tut (Stil, Ebenen, Zeichnen) |
| Seitenwechsel-Trace | Stil-Neuberechnungen und lange Aufgaben nach einem Tipp in der Navigation |
| Scroll-Trace (echte Wischgeste) | Bildzeiten und Hauptthread-Arbeit beim Scrollen |
| Ebenen-Liste (`LayerTree`) | Anzahl und Grund der Compositor-Ebenen |
| Animations-Prüfung | Im Bild darf nichts pausiert hängen, außerhalb nichts Endloses laufen |

## 2 · Befund (vorher)

1. **Dauerlast im Leerlauf.** Der Browser war auf jeder Seite zu 50–80 % ausgelastet, obwohl nichts passierte.
   Ursachen:
   - `.page.idle *` pausierte keine Pseudo-Elemente (`::before`/`::after`) – deren Endlos-Animationen liefen auf
     allen vier unsichtbaren Seiten weiter.
   - Innerhalb der aktuellen Seite liefen Animationen auch weit außerhalb des Bildes.
   - Drei Animationen liefen im Hauptthread statt im Compositor: Glocken-Puls (`box-shadow`), Ameisenlinie der
     Route (`stroke-dashoffset`), und `rotate`/`scale` als Einzel-Eigenschaft **auf `<svg>`** (Glocke, Flamme).
     Eine einzige davon erzwingt in jedem Bild eine Stil-Neuberechnung.
2. **Laden-Kulisse hinter der Club-Tür.** Die Kamerafahrt las in jedem Bild `scrollTop` einer per
   `content-visibility` ausgeblendeten Seite und erzwang so ihr Layout (≈ 90 Warnungen je Start).
3. **Seitenwechsel.** `--acc` am Wurzelelement → Stil-Neuberechnung aller ≈ 7.700 Elemente; dazu zwei
   Seiten-weite Neuberechnungen durch das Umschalten von `.idle`.
4. **Klassen-Kollision `.pc`.** Die Zuschneide-Ansicht (Profilbild) benutzte denselben Klassennamen wie die
   Produktkarte: jede Karte bekam `gap: 14px`, eine Einblend-Animation und eine eigene Compositor-Ebene.
5. **Rail-Kacheln** der Startseite trugen dauerhaft eine 3D-Transformation → je Kachel eine Ebene.
6. **Neigungssensor** (Android): Sensorrauschen hielt Hero-Szene und Laden-Kulisse dauerhaft in Bewegung.
7. **Club-Karte (Ich):** `getBoundingClientRect()` in jedem `pointermove`.
8. **Späte Styles** wurden erst beim ersten Tippen geladen – der erste Wechsel zu Wand/Challenges/Ich wartete aufs Netz.

## 3 · Umgesetzt

| # | Maßnahme | Datei |
| --- | --- | --- |
| P1 | **Animations-Sperre `AnimGate`**: Jeder Abschnitt wird per IntersectionObserver beobachtet; außerhalb des Bildes `.aoff` (pausiert auch Pseudo-Elemente). Ersetzt `.page.idle`. Unter offenen Dialogen ruht auch das Sichtbare. | `js/07-app.js`, `app.css` |
| P2 | Glocken-Puls als Pseudo-Ring mit `transform` + `opacity` (Compositor) | `app.css` |
| P3 | `icNudge`/`icFlicker` auf `<svg>` mit `transform` statt `rotate`/`scale` | `app.css` |
| P4 | Ameisenlinie in Stufen (`steps()`), statt 60 nur noch 24 bzw. 12 Bilder/s | `app.css` |
| P5 | Laden-Kulisse: keine Layout-Abfragen hinter der Club-Tür; Kamerafahrt startet beim Öffnen | `js/04e-laden.js`, `js/03b-club.js` |
| P6 | `--acc` je Seite fest gesetzt statt am Wurzelelement | `js/03-shell.js` |
| P7 | Zuschneide-Ansicht umbenannt (`.crp…`), Produktkarten wieder ohne Zusatz-Animation/Ebene | `app.css`, `js/04-pages.js` |
| P8 | Rail-Kacheln: 3D-Transformation nur während des Neigens (`.tl`/`.tb`) | `app.css`, `js/04c-kk.js` |
| P9 | Neigungssensor: Änderungen unter ≈ 1° werden ignoriert | `js/04e-laden.js`, `js/04-pages.js` |
| P10 | Hero-Szene federt nach `pointercancel` (Scroll beginnt) in ≈ 10 statt ≈ 90 Bildern zurück | `js/04-pages.js` |
| P11 | Club-Karte: Maße einmal je Geste, Schreiben höchstens einmal pro Bild | `js/04-pages.js` |
| P12 | Laden-Kulisse nur auf starken Geräten bewegt (FX-Stufe „high“), sonst ruhend – wie die Hero-Szene | `js/04e-laden.js` |
| P13 | Dialog-Styles (Profil-Editor, Club-Pass, Profilmenü, Favoriten, SMS-Schritt) in die späten Styles; kritisches CSS 228 → 203 KB | `build.mjs` |
| P14 | Späte Styles werden 2 s nach dem Start im Leerlauf vorgeladen (nicht bei „Datensparen“); Dialoge warten, falls sie noch unterwegs sind | `js/07-app.js`, `js/03-shell.js` |
| P15 | Dateien mit Prüfsumme in der Adresse (`late.js?v=…`, `biz.js`, `spl-ui.js`, `scan-core.js`) sind ein Jahr unveränderlich zwischenspeicherbar | `vercel.json` |

## 4 · Ergebnis (4-fache CPU-Drosselung)

| Messgröße | Vorher | Nachher |
| --- | --- | --- |
| Erstes Bild (FCP = LCP) | 976 ms | ≈ 650 ms |
| Blockierzeit beim Start (TBT) | 293 ms | ≈ 190 ms |
| Leerlauf: Renderarbeit je 3 s (Stil + Ebenen + Zeichnen) | 1.100–1.900 ms | 0 ms (Startseite ≈ 100 ms) |
| Seitenwechsel: Stil-Neuberechnung | 470–935 ms | 220–425 ms |
| Größte einzelne Stil-Neuberechnung | 453 ms (4.656 Elemente) | ≈ 145 ms (2.562 Elemente) |
| Zurück zur Startseite: blockierender Anteil im Klick | 184–255 ms | 16–34 ms |
| Compositor-Ebenen Startseite | 158 | 121 |
| Kritisches CSS im HTML | 228 KB | 203 KB |
| `index.html` (gzip) | 251,5 KB | ≈ 248 KB |
| Scrollen Sortiment/Wand/Challenges/Ich (Median Bildzeit) | 17 ms | 17 ms (60 Bilder/s) |
| Ich-Seite: längstes Bild beim Scrollen über die Karte | 543 ms | 35 ms |

## 5 · Regeln für neuen Code

1. **Endlos-Animationen nur mit `transform` und `opacity`.** Kein `box-shadow`, `background-position`,
   `stroke-dashoffset`, `filter` in `infinite`-Keyframes. Wenn es nicht anders geht: `steps()` und nur in einem
   Abschnitt, den `AnimGate` beobachtet.
2. **Auf `<svg>` nie `rotate`/`scale`/`translate` als Einzel-Eigenschaft animieren** – dort läuft nur `transform`
   im Compositor.
3. **Keine Dauer-Transformationen** (`perspective()`, `translate3d(0,0,0)`, `will-change`) als Ruhezustand.
4. **Keine geerbten Custom Properties am Wurzelelement umschalten.** So nah wie möglich am Verbraucher setzen.
5. **Klassen nie auf großen Behältern umschalten**, wenn eine Regel mit `*` oder Nachfahren-Selektor daran hängt.
6. **Layout nur lesen, wenn nötig**, und nie in jedem `pointermove`/`scroll` – Maße zu Beginn der Geste merken.
7. **Neue Klassen-Präfixe prüfen** (`grep` über `app.css`, `components.css`, `biz.css`). Bekannte Fallen:
   `.pc` (Produktkarte), `.pm` (Mengenwähler), `.ib-n`, `.pe-*` in `biz.css`.
8. **Neue Abschnitte** in `#homeMore`, `#wandBody`, `#chBody`, `#meBody`, `#meCardZ` deckt `AnimGate` automatisch ab.
   Neue hohe Behälter in `DEEPC` eintragen, damit ihre Kinder einzeln pausieren.
9. **Dialog-Styles** gehören in die späten Styles: Präfix in `LATE` (`build.mjs`) aufnehmen.

## 6 · Offen (bewusst nicht umgesetzt)

| Thema | Warum offen | Nutzen |
| --- | --- | --- |
| Laden-Kulisse per Scroll-Timeline (CSS) statt JavaScript | Trägheit und Kippen der Kamera gingen verloren – Gestaltungsentscheidung | Startseite scrollt auch auf starken Geräten ohne Hauptthread |
| Glanz auf Münze und Abzeichen (`background-position`) als `transform` | braucht einen zusätzlichen Beschnitt-Behälter | kein Stil-Durchlauf, solange sie im Bild sind |
| `inert` auf Nachbarseiten | nötig für Tastatur und Screenreader | −2 Stil-Durchläufe je Wechsel |
| Einblend-Animationen auf Nachbarseiten halten Ebenen | gewollter Effekt „spielt beim Ankommen“ | ≈ 40 Ebenen weniger |
| JavaScript aufteilen (Wand/Challenges erst bei Bedarf) | großer Umbau der Build-Schnittstelle | ≈ 60–80 KB gzip weniger im Start |
| Stempel/Coins auf dem Server (Live-Buchung) | Funktions-, kein Performance-Thema | – |

## 7 · Fehlersuche und Layout-Prüfung (Runde 2)

Gesucht mit Klick-Durchlauf über alle Kundenseiten und Dialoge (360 und 320 px), Überlauf-Prüfung jedes Elements gegen seinen Rahmen und Code-Durchsicht der Kunden-Module. Behoben:

| Fehler | Auswirkung | Behebung |
|---|---|---|
| Gemerkte Produkte zeigten keinen Preis | Rest der alten Warenkorb-Ansicht | Regel `.pc.inbag .pc-price` entfernt |
| Preisregler erreichte das Maximum nie (Schritt 10, Preise auf 9) | teuerste Artikel verschwanden | Maximum auf Schrittweite aufgerundet |
| Doppeltipp-Like fehlte nach View Transition | Herz per Doppeltipp ging nicht | `pdDblLike` auch nach der Transition |
| Doppeltes Antippen von „Löschen“ in der Glocke | löschte zusätzlich die letzte Meldung | Index-Prüfung, zweiter Tipp ignoriert |
| `late.js` einmal nicht geladen | Styles und Hilfe bis zum Neuladen kaputt, Endlos-Warten möglich | Fehlschlag merken, Dialog trotzdem öffnen, beim nächsten Mal neu laden |
| Profilbild ging beim erneuten Anmelden verloren | Foto weg nach Ab- und Anmelden | Avatar und gespeicherte Ansicht übernommen |
| Abmelden wartete auf den Server | App wirkte bei schlechtem Netz eingefroren | sofort abmelden, Server im Hintergrund |
| Zweiter Tab | Tür, Kopf und Glocke blieben veraltet | Sync ruft Kopf, Glocke und Tür mit auf |
| Bildschirm-Sperre im Club-Pass | nach App-Wechsel dimmte der Bildschirm beim Vorzeigen | Wake Lock wird neu geholt |
| Sprachsuche | Mikrofon lief nach dem Schließen weiter | wird beim Schließen beendet |
| Zuschneiden in geschlossenem Dialog | Bildposition konnte NaN werden | Breite 0 abgefangen, halber Zuschnitt verworfen |
| „Einladen“ ohne Teilen/Zwischenablage | tat nichts | Text als Hinweis anzeigen |
| Stempelzahl fest „6“ | falsch, wenn der Laden 8 einstellt | aus den Einstellungen |
| Layout 320–360 px | Wegekarte, Wand-Arena, Adventskarte, Anmelde-Formular breiter als der Bildschirm; „Uns kontaktieren“ abgeschnitten; Glocken-Kopf überlappt; Filter-Zahlen ragten heraus; „Rekordbreche r“ | Grid-Spalten `minmax(0, 1fr)`, Knöpfe stapeln, Silbentrennung, `€` und `ab 16` mit geschütztem Leerzeichen |

Regel dazu: Jede Karte mit `display: grid` ohne eigene Spalten bekommt `grid-template-columns: minmax(0, 1fr)`. Sonst bestimmt das breiteste Kind (ein Knopf, ein SVG) die Breite und die Karte ragt auf kleinen Handys aus dem Bild.

## 8 · Seitenwechsel (Runde 3)

Messung: 360 × 780, CPU 4× gedrosselt, Tipp auf die Navigation (Touch), 7 Wechsel, Chrome-Trace `PipelineReporter`.

| | vorher | nachher |
|---|---|---|
| Bilder mit neuer Seitenposition je Wechsel (von ~54) | ~13 | ~53 |
| Wer bewegt die Seiten | JavaScript, jedes Bild im Hauptthread | Compositor (Web Animations), Hauptthread frei |
| Vorbereitung | erst beim Klick | schon beim Fingerdruck (`pointerdown`): Zielseite rendern, Late-CSS, Seite aufwärmen |

Was geändert wurde:

- **Feder als Keyframes:** Die Feder (ω 26, ζ .8) wird beim Start einmal in Bilder zu 1/60 s zerlegt und als `transform`/`opacity`-Animation an Seiten, Parallax-Ebenen, Nav-Anzeiger und Schatten gegeben. Läuft im Compositor und ruckelt nicht, auch wenn der Hauptthread arbeitet. Die alte JS-Feder bleibt als Rückfall ohne Web Animations.
- **Sprung über mehrere Tabs:** Nur Start- und Zielseite gleiten, als lägen sie nebeneinander. Es wird nichts über drei Seiten gemalt.
- **Unterbrechen:** Fingerdruck mitten in der Animation liest die echte Position (`waPos`), bricht ab und übernimmt die Geste. Gleicher Tab doppelt getippt startet nichts neu.
- **Nur die Zielseite wird neu gerendert,** nicht alle veralteten Seiten.
- **Nav-Leiste:** keine Übergänge mehr auf `color`, `fill`, `stroke-width`, `font-weight` (erzwang Layout in jedem Bild), `background-color`. Icon-Keyframes auf `transform` statt Einzel-`scale`/`rotate` an `<svg>` (die laufen im Hauptthread).
- `ic-pop` startet per `requestAnimationFrame` neu statt `offsetWidth` (kein erzwungenes Layout im Klick).

Regel: Bewegung beim Wechsel nur über `transform` und `opacity` an HTML-Elementen. Kein `stroke-dashoffset`, `fill`, `font-weight` oder Einzel-`scale` an SVG in Dingen, die beim Wechsel animieren.
