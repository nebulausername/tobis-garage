# Masterplan „Schaufenster & Regal“: Entdecken und Sortiment auf Design-Niveau

> **Auftrag:** „Masterplan für UX und UI, bessere, hochwertigere und detailliertere Icons, Entdecken und Sortiment geiler machen“, danach: „verbessern, optimieren, erweitern“.
> **Grundlage:** Stand nach Commit `779ab05`. Ausgelesen aus Code und Bildschirmfotos bei 390 × 844 (lokal, `?demo=1`, Demo-Profil „Darius“).
> **Regeln bleiben:**
> - Vapes bekommen nie Glow, Karte, Empfehlung, Punkte oder Ruhm. Ihr Icon bleibt bewusst grau und schlicht.
> - Demo-Funktionen tragen den Hinweis „Demo · auf diesem Gerät“.
> - Es wird keine Serververbindung und keine echte Anmeldung vorgetäuscht.
> - Die Grundlinie aus PLAN-v4 Abschnitt 37 darf nicht schlechter werden (LCP, TBT, CLS).
> - Gekauft wird im Laden. Das Sortiment ist ein Schaufenster, kein Online-Shop.

---

## 0 · Leitidee

| Seite | Rolle | Gefühl | Eine Frage, die sie sofort beantwortet |
|---|---|---|---|
| **Entdecken** | **Schaufenster**: der Laden von außen | warm, verspielt, „heute neu“ | „Was ist heute los, und was lohnt sich jetzt?“ |
| **Sortiment** | **Regal**: der Laden von innen | aufgeräumt, griffig, appetitlich | „Haben die das, was kostet es, und wo finde ich es?“ |

Entdecken **macht neugierig**, Sortiment **bringt zum Produkt**. Jeder Weg auf Entdecken endet nach höchstens zwei Tipps im Regal oder an der Theke.

---

## 1 · Befund: was heute stört

### Entdecken (`#pg-entdecken`)

| # | Befund | Beleg | Wirkung |
|---|---|---|---|
| E-1 | **Die Seite ist 3466 px hoch**, rund 4,1 Bildschirme, mit 11 Karten untereinander. | `scrollHeight`, `#homeMore` | Die untere Hälfte (Mix, Coins, Anleitung, Standort) sieht kaum jemand. |
| E-2 | **Drei dunkle Heldenkarten hintereinander** (Mutprobe 309 px, Wand 141 px, Advent 166 px), bevor ein einziges Produkt kommt. | Foto `entdecken-2` | Entdecken wirkt wie eine zweite Wand-Seite. Das Schaufenster zeigt keine Ware. |
| E-3 | „Neu & beliebt“ steht erst an **6. Stelle**. | Reihenfolge `homeOrder()` in `04c-kk.js` | Das stärkste Kaufsignal liegt unter dem Falz. |
| E-4 | Der Hero hat **zwei gleich laute Knöpfe** („Jetzt entdecken“ und „Eigenen Mix“) plus „Wisch mich“ plus „Standort & Infos“. | Foto `entdecken-1` | Vier Wege auf einem Bildschirm, keiner klar der erste. |
| E-5 | Die „Stöbern“-Kacheln hatten **flache Mini-Motive** (Erdbeere für Candy, Rechteck-Flagge). | `CATS3` alt | Sah nach Platzhalter aus, nicht nach Marke. **Erledigt in Stufe 1.** |
| E-6 | Schnee, Lichterkette und Funkeln liegen auch über Text und Kacheln. | Fotos | Optisches Rauschen über Lesestellen. |

### Sortiment (`#pg-shop`)

| # | Befund | Beleg | Wirkung |
|---|---|---|---|
| S-1 | **Das erste Produkt beginnt erst bei 453 px.** Kopf, Untertitel, Suche, Chips und Sortierzeile belegen über die Hälfte des Bildschirms. | `#grid` top = 453 | Beim Öffnen sieht man nur eine Reihe angeschnittener Karten. |
| S-2 | **Die Seite ist 5263 px hoch** bei 30 Produkten, ohne Gliederung. | `scrollHeight` | Endlos-Scrollen ohne Orientierung („wo war die Sauer-Ecke?“). |
| S-3 | Die Kategorie-Chips scrollen seitlich, **ohne Hinweis, dass es weitergeht** (der Chip „Snacks“ wird hart abgeschnitten). | Foto `cats` | „Japan“, „USA“, „Sauer“ und „Neu“ werden kaum gefunden. |
| S-4 | Sortierung als natives `<select>` neben der Trefferzahl. | `#fSort` | Fremdkörper im Bonbon-Design, schwer zu treffen. |
| S-5 | Karten zeigen Land, Gewicht, Preis, Pfand und Coins mit **gleichem Gewicht**. | Karte `card()` | Der Preis geht unter, und Coins konkurrieren mit dem Preis. |
| S-6 | Kein Bezug zum Laden: **wo im Regal** und ob es **heute da** ist, steht nur als „Nur noch N“. | Karte | Die Kernfrage „haben die das gerade?“ bleibt halb offen. |

### Navigation

| # | Befund | Wirkung |
|---|---|---|
| N-1 | Entdecken und Sortiment hatten **generische Systemicons** (Kompass-Kreis und 4 Quadrate). | Sah aus wie eine beliebige App. „4 Quadrate“ heißt eher „Apps“ als „Regal“. **Erledigt in Stufe 1.** |
| N-2 | Aktiver Reiter nur durch hellere Linie und Pille erkennbar, das Icon selbst änderte sich kaum. | Wenig Rückmeldung beim Wechsel. **Erledigt in Stufe 1.** |

---

## 2 · Icon-System 2.0 (Stufe 1, **umgesetzt**)

### 2.1 Navigation: Duoton-Familie

Vier eigene Nav-Icons (`ICON.navFind`, `navShelf`, `navFire`, `navMe` in `v3/js/01-core.js`). Gebaut aus **Kontur und Füllflächen**:

| Klasse | Inaktiv | Aktiv |
|---|---|---|
| `.ic-f` | Kontur-Farbe mit 14 % Deckkraft | Seiten-Akzent `--acc` |
| `.ic-f2` | Kontur-Farbe mit 14 % Deckkraft | Gold `--yellow` |
| `.ic-g` (Funkeln) | angedeutet | Gold gefüllt mit Kontur |

| Reiter | Motiv | Geste beim Aktivieren (CSS, keine Zeile JS) |
|---|---|---|
| Entdecken | Kompass mit Skalenstrichen, zweifarbiger Nadel und Funkeln | Nadel schwingt ein (−120° → 22° → 0°), Funkeln dreht auf |
| Sortiment | Ladenregal: Dose und Flasche oben, Chipstüte und Bonbon unten | Waren „fallen“ nacheinander ins Regal (90 ms versetzt) |
| Challenges | Flamme mit Kern | Flamme flackert hoch, der Kern gegenläufig |
| Ich | Person mit Funkeln | Funkeln dreht auf, Kopf in Gold |

Regeln:
- **Ein Bildraster**: 24 × 24, Strich 2 außen und 1,5 bis 1,6 innen, runde Enden.
- Gesten laufen **einmal**, nur beim Aktivieren, unter 0,9 s. Bei `prefers-reduced-motion` sowie `html.rm`/`.q-rm` gibt es keine Animation.
- Die Wand (Mitte) behält ihren eigenen 3D-Schild. Er ist bewusst das einzige vollfarbige Element der Leiste.

### 2.2 Kategorie-Sticker

Alle Kategorien außer Vape haben neue 32 × 32-Sticker (`CATART` in `v3/js/04-pages.js`). Sie gelten überall, wo `CATS3` gezeigt wird: Chips im Sortiment, „Stöbern“ auf Entdecken und Kacheln in der Suche.

| Kategorie | Alt | Neu |
|---|---|---|
| Alle | Stern | 4 bunte Kacheln (Candy-Rosa, Grün, Blau, Gold mit Stern) |
| Candy | Erdbeere | Gewickeltes Bonbon mit Streifen und Wickelenden |
| Drinks | flache Dose | Leicht gekippte Dose mit Lasche, Frucht-Etikett und Kondenstropfen |
| Snacks | Maiskolben | Chipstüte mit Zackenrand und herausfliegendem Chip |
| Japan / USA | Rechteck-Flagge | Wehende Flagge an Stange mit Goldknauf |
| Sauer | Zitrone | Zitronenscheibe mit 8 Segmenten und saurem Tropfen |
| Scharf | Chili | Chili mit Stiel, Glanz und kleiner Flamme |
| Neu | Stern | Zacken-Badge mit „NEU“ |
| Vape 18+ | unverändert | **bleibt grau und schlicht** (Regel: kein Glow für Vapes) |

Stilregeln: Tinte `#220E18` mit Strich 1,5, ein weißes Glanzlicht, ein weicher Bodenschatten. **Keine Verläufe und keine IDs**: Die Sticker stehen bis zu dreimal pro Seite, und doppelte `id`/`clipPath` würden in versteckten Dialogen brechen.

Dazu: Der aktive Chip bekommt einen Ring und ein kurzes Aufploppen. Bei Hover (nur Maus) wackelt der Sticker kurz.

**Kosten:** +2,7 KB gzip im `index.html`. Es gibt keine neue Datei und keine neue Anfrage.

### 2.3 Verfügbarkeit & Wow-Bewegung (Stufe 1b, **umgesetzt**)

| Wo | Was |
|---|---|
| Produktkarte | Neue Zeile mit Live-Punkt: **grün „Im Laden verfügbar“** (Puls 2,2 s), **gelb „Nur noch N da“** (schnellerer Puls 1,2 s), **grau „Gerade weg“** (ohne Puls). Die alte Marke „Nur noch N“ oben im Bild entfällt, damit es keine Doppelung gibt. |
| Stöbern-Kacheln | Sticker 38 px, Anzahl als Pille oben rechts, **grünes „● verfügbar“**, neunte Kachel „Alle · ganzes Regal“ mit Pfeil füllt die Lücke. |
| Stöbern-Auftritt | Beim ersten Sichtbarwerden springen die Kacheln gestaffelt auf (Feder, 55 ms versetzt), ein Glanzstreif läuft drüber und der Sticker hüpft hinterher. Bei Hover hüpft der Sticker erneut. |
| Kategorie-Chips | Anzahl als Pille im Chip, Verlauf am Rand zeigt „es geht weiter“, der aktive Chip rückt in die Mitte (z. B. nach Tipp auf „Scharf“ in Stöbern) und bekommt einen Glanzstreif. |
| Produktraster | Produktbilder wippen beim Einblenden gestaffelt ein. |

Alle Bewegungen laufen nur über `transform` und `opacity` und sind bei „Weniger Bewegung“ (`html.rm`, `.q-rm`, `prefers-reduced-motion`) aus. Puls-Punkte sind dekorativ, der Text sagt den Zustand.

---

## 3 · Entdecken: Schaufenster (Stufe 2)

### 3.0 Laden-Kulisse (**umgesetzt**, `v3/js/04e-laden.js`)

Hinter Entdecken steht jetzt der Laden als 3D-Bühne aus Ebenen. Beim Scrollen läuft jede Ebene anders schnell, so entsteht echte Tiefe:

| Ebene | Inhalt | Bewegung beim Scrollen |
|---|---|---|
| Rückwand | warmer Verlauf mit zwei Lichtflecken | 0,04 × (fast fest) |
| Regale | wiederholte Kachel mit 2 Böden: Dosen, Chipstüten, Bonbongläser, Flaschen (fester Zufall, immer gleich) | 0,3 ×, dazu fährt die Kamera bis +10 % hinein |
| Schleier | Creme-Verlauf für Lesbarkeit, Lichthof hinter der Headline | fest |
| Hängelampen | 3 rote Pendellampen mit Lichtkegel, schwingen sanft | 0,75 × |
| Theke | Theke mit Bonbonglas und Kasse, „Theke · hier gibt’s Stempel“ | fährt in den letzten 30 % der Seite von unten herein |

**Ausbau 2b (Experten-Feinschliff, umgesetzt):**

| Baustein | Wirkung | Technik |
|---|---|---|
| Hintere Regalreihe | echte Tiefenschärfe: kleiner (74 %), unscharf, im Dunst, läuft mit 0,14 × | Unschärfe ist **ins SVG eingebacken** (`feGaussianBlur`) und wird einmal gerastert, kein CSS-Filter beim Scrollen |
| Kamera mit Trägheit | die Kulisse folgt dem Scrollen weich, maximal 60 px je Bild | kritisch gedämpft, Faktor 0,2; die Schleife stoppt, sobald sie eingeholt hat |
| Tempo-Kippen | bei schnellem Scrollen kippen die Regale bis ±7° in die Tiefe und federn zurück | `rotateX` auf einer Hülle in Bildschirmgröße (Drehpunkt Bildmitte), `perspective: 1100px` |
| Auftritt | beim ersten Aufbau fährt die Kamera 1,4 s in den Laden (Zoom −14 %, 46 px) | Ease-out (4. Potenz), entfällt bei „Weniger Bewegung“ |
| Licht | schwebende Staubteilchen in den drei Lichtkegeln, warme Vignette am Rand | 12 Punkte, nur `transform` und `opacity` |
| Handy-Neigung | auf Android kippen die Ebenen mit dem Handy (wie die Maus am Computer) | `deviceorientation`, Ausgangslage = erste Messung; iOS bleibt ohne, weil dort eine Erlaubnis-Abfrage nötig wäre |

Gemessen wie oben (kein echtes Handy): Median 16,7 ms, p95 16,8 ms, kein Bild über 34 ms.

- **Wischen:** Beim Seitenwechsel bleibt die Kulisse 110 px zurück (Pager-Parallax `laden`). Der Laden wirkt dadurch wie ein Raum hinter der Seite.
- **Maus und Stift:** Die Zeigerposition kippt die Ebenen gegeneinander (−6 bis −34 px), weich nachgezogen.
- **Technik:** Eine `position: sticky`-Bühne in der Seite, nur `transform` mit `will-change` und eine rAF-Schleife, die nur bei Scrollen oder Zeigerbewegung läuft. Aufbau erst im Leerlauf nach dem ersten Bild, deshalb kein Einfluss auf LCP.
- **Gemessen** (Headless-Chromium, 390 × 844, 3 s durchscrollen; kein echtes Handy): Median und p95 bei 16,7 ms je Bild, kein Bild über 34 ms. Bei „Weniger Bewegung“ steht alles still.
- **Gewicht:** +3,0 KB gzip.
- **Verworfen:** Leuchtschilder in der mittleren Ebene. Sie schimmerten durch die halbtransparenten Karten und wirkten unruhig.

### 3.0b Route zum Laden (**umgesetzt**, `v3/js/04f-route.js`)

Die Karte „Standort & Infos“ ganz unten ist jetzt die Karte **„Dein Weg zum Laden“**:

- **Adresse:** Lange Straße 64, 99610 Sömmerda. Gilt überall (Ich, Hilfe, Tüte). Alte gespeicherte Platzhalter „genaue Adresse folgt“ werden beim Laden ersetzt.
- **Kopf:** Live-Status als Pille (grün „Geöffnet · bis 20:00“, gelb „Schließt in N Min“, grau „Öffnet …“) aus `shopStatus()`.
- **Schematische Karte nach echter Lage:** Lange Straße (Nord–Süd), Mühlstraße, Kurze Gasse, Am Bürgergarten, Rossmann als Orientierung. Der Laden-Pin sitzt an der Ecke Lange Straße / Mühlstraße, genau gegenüber vom **Eiscafé Venezia** (eigenes Eis-Symbol). Der Pin trägt das Etikett „Sömmerda Drinks · Lange Str. 64“. Die Route kommt von Süden ins Bild, ohne erfundenen Startpunkt. Unter der Adresse steht der Hinweis „Genau gegenüber vom Eiscafé Venezia · Ecke Mühlstraße“.
- **Ablauf beim Sichtbarwerden:** Die Route zeichnet sich (1,4 s), eine Ameisenstraße läuft darauf, und das gewählte Verkehrsmittel fährt sie ab (SMIL `animateMotion`, skaliert mit der Karte). Bei Ankunft hüpft der Pin, ein Ring geht auf und das Etikett federt.
- **Verkehrsmittel:** Zu Fuß, Rad, Auto, Bus & Bahn. Die Wahl tauscht das Fahrzeug, fährt die Route neu und setzt `travelmode` im Link.
- **„Route starten in Google Maps“:** `https://www.google.com/maps/dir/?api=1&destination=…&travelmode=…`. Am Handy öffnet das die Maps-App mit Navigation vom eigenen Standort.
- Dazu „Adresse kopieren“ und „Öffnungszeiten & Infos“ (bisheriger Standort-Dialog).

**Warum keine eingebettete Google-Karte:** Die CSP der Seite erlaubt keine fremden Frames (`default-src 'none'`), und Standortabfragen sind per Permissions-Policy aus (`geolocation=()`). Eine eingebettete Karte würde beides aufweichen. In Deutschland bräuchte sie außerdem eine Einwilligung vor dem Laden (Google setzt Cookies). Die eigene Karte lädt nichts von außen. Erst der Knopf übergibt das Ziel an Google, und das steht auch unter dem Knopf.

**Weniger Bewegung:** Die Route steht fertig da, ohne Fahrzeug und ohne Puls.

### 3.1 Hero: ein Hauptweg
- **„Jetzt entdecken“ bleibt der einzige volle Knopf.** „Eigenen Mix“ wird zum Text-Link mit Swirl-Icon unter dem Knopf.
- „Wisch mich“ erscheint nur beim **ersten Besuch** (heute bei jedem Besuch ohne Wischen), danach nie wieder.
- Der Status „Geöffnet bis 20:00“ wandert in die Kopfzeile, wenn nach oben gescrollt wird (spart 52 px).

### 3.2 Reihenfolge: erst Ware, dann Spiele
Neue Kartenfolge in `homeOrder()` (der Selbsttest in `07-app.js` wird angepasst):

```
rw (nur wenn Prämie bereit) → Neu & beliebt → Stöbern → Mutprobe → promo → xmas → Wand → Stempel → Mix → pwa → how → loc
```

- **„Neu & beliebt“ als waagerechte Karussell-Reihe** mit großen Produktbildern direkt unter dem Hero (Schaufenster-Gefühl).
- Mutprobe und Wand werden **eine gemeinsame Karte „Arena heute“** mit zwei Reitern (spart rund 150 px und eine dunkle Fläche).
- Coins, Mix und Anleitung klappen zu **einer Zeile „Mehr vom Club“** mit drei Kacheln zusammen.
- **Ziel: höchstens 2400 px Seitenhöhe**, heute 3466 px.

### 3.3 „Heute im Laden“ (neu, erweitert)
Eine schmale Zeile unter dem Hero, ausschließlich aus lokalen Daten:
- „3 neue Sorten diese Woche“ → öffnet Sortiment mit Filter **Neu**.
- „Fast weg: Honey Butter Chips (6)“ → öffnet das Produkt.
- „Aktion: −20 % auf Sauer“ → nur wenn eine Aktion läuft.

Ohne Vapes, mit dem Schild „Beispieldaten“, solange es Demo ist.

### 3.4 Stöbern-Kacheln
- Kacheln mit großem Sticker (36 px) und **Zahl als Pille** oben rechts statt Fließtext „8 verfügbar“.
- 2 Spalten auf 320 bis 389 px, 3 Spalten ab 390 px, 4 ab 768 px. Die leere neunte Stelle (heute Lücke unten rechts) füllt die Kachel **„Alle ansehen →“**.

### 3.5 Ruhe über Text
- Schneeflocken bekommen eine Maske: Über `.hm-card`, `.s-cat` und Überschriften fällt kein Schnee (Engine: Ausschlussrechtecke aus `getBoundingClientRect`, alle 500 ms).

---

## 4 · Sortiment: Regal (Stufe 3)

### 4.1 Platz für Ware
- **Kopf schrumpft beim Scrollen.** Der Seitentitel „Finde deinen Geschmack.“ steht nur ganz oben. Ab 40 px Scroll bleibt eine klebende Leiste mit Suche, Filter und Chips (64 px statt 260 px).
- **Ziel: das erste Produkt bei höchstens 300 px** (heute 453 px). Man sieht beim Öffnen anderthalb Kartenreihen.

### 4.2 Chips, die zeigen, dass es weitergeht
- Rechts ein Verlauf und ein Pfeil-Knopf „weitere Sorten“. Der aktive Chip scrollt automatisch in die Mitte.
- Am Handy beim ersten Besuch ein einmaliges Anstupsen: Die Chips gleiten 24 px nach links und zurück.

### 4.3 Sortierung als Bonbon-Schalter
- Das native `<select>` wird zu einem **Segment-Knopf** („Empfohlen · Neu · Preis ↑ · Preis ↓“) im Filter-Sheet. Neben der Trefferzahl steht nur eine Pille mit der aktuellen Sortierung.

### 4.4 Regal-Abschnitte statt Endlos-Liste
- Bei „Alle“ gliedert sich das Raster in **Abschnitte mit Sticker-Überschrift**: Drinks, Candy, Snacks und „Aus Japan“. Jeder Abschnitt hat einen Sprung-Anker. Die Chips werden dabei zum Inhaltsverzeichnis (Scroll-Spy hebt den aktuellen Abschnitt hervor).
- Bei einem Filter bleibt es ein flaches Raster.

### 4.5 Karte 2.0
- **Preis als Hauptinformation** (größer, Anton), Pfand klein darunter.
- Coins als kleiner Kronkorken **im Bild unten rechts**, nicht in der Preiszeile.
- Neue Zeile **„Regal 3 · oben“** (Platz im Laden; Feld `shelf` im Händlerbereich, optional).
- Bestandsampel als Punkt: grün „da“, gelb „nur noch N“, grau „ausverkauft · wir sagen Bescheid“ (Merkliste mit Hinweis, nur in der App auf diesem Gerät).
- Doppeltipp auf das Bild = merken (Herz fliegt in den Merkliste-Knopf oben).

### 4.6 Leere Zustände
- Kein Treffer: Der Sticker der Kategorie schaut traurig, dazu „Nichts gefunden für ‚xyz‘“ und drei Vorschläge aus `findProds` (Tippfehler-tolerant) sowie „Im Laden fragen“.

---

## 5 · Barrierefreiheit (für alle Stufen)

- Nav-Icons sind dekorativ (`aria-hidden`), die Beschriftung bleibt sichtbar. Der aktive Zustand hängt **nicht nur an Farbe**: Füllung, Pille und fetter Text.
- Kontrast der inaktiven Nav-Beschriftung (62 % Creme auf `#2A0F1C`) ≈ 7,0 : 1 (gerechnet), passt.
- Chips: `aria-pressed` bleibt. Der neue Pfeil-Knopf bekommt `aria-label="Weitere Sorten zeigen"`.
- Alle neuen Bewegungen laufen über `RM()` und `prefers-reduced-motion`.
- Tippflächen ≥ 44 × 44 px (Chips 44, Nav 48).

---

## 6 · Messziele

| Wert | Heute | Ziel |
|---|---|---|
| Entdecken Seitenhöhe | 3466 px | ≤ 2400 px |
| Erstes Produkt auf Entdecken | Karte 6 | Karte 1 bis 2 (über dem Falz bei 844 px) |
| Sortiment: erstes Produkt | 453 px | ≤ 300 px |
| Sortiment: Kategorien ohne Wischen sichtbar | 3,5 von 10 | Hinweis plus Auto-Scroll (**erledigt**), Abschnitte bei „Alle“ |
| Zusatzgewicht | +6,8 KB gzip (Stufe 1, 1b und 2a) | gesamt ≤ +8 KB gzip |
| LCP, TBT, CLS | Grundlinie PLAN-v4 §37 | nicht schlechter |

---

## 7 · Fahrplan

| Stufe | Inhalt | Status |
|---|---|---|
| **1 · Icons** | Nav-Duoton-Familie mit Gesten, 9 Kategorie-Sticker, Chip-Pop | **umgesetzt** |
| **2a · Laden-Kulisse** | 3D-Ebenen hinter Entdecken, Kamerafahrt, Theke am Ende, Zeiger-Tiefe | **umgesetzt** |
| **2c · Route zum Laden** | echte Adresse, animierte Routenkarte, Verkehrsmittel, Google-Maps-Route, Live-Status | **umgesetzt** |
| **2b · Kulisse Feinschliff** | hintere Regalreihe mit Unschärfe, Kamera-Trägheit, Tempo-Kippen, Auftritt, Staub im Licht, Handy-Neigung | **umgesetzt** |
| **1b · Verfügbar & Wow** | Grüne Live-Verfügbarkeit, Stöbern 2.0 mit Auftritt, Chips mit Anzahl, Rand-Verlauf und Auto-Mitte | **umgesetzt** |
| **2 · Schaufenster** | Hero mit einem Hauptweg, neue Kartenfolge, „Heute im Laden“, Arena-Karte, Stöbern-Raster, Schnee-Maske | offen |
| **3 · Regal** | Schrumpfkopf, Chip-Hinweis, Sortier-Segment, Regal-Abschnitte mit Scroll-Spy, Karte 2.0, leere Zustände | offen |
| **4 · Abnahme** | Fotos bei 320, 390, 768 und 1440 px in `abnahme/`, Selbsttest erweitert, Messwerte aus §6 eingetragen | offen |

Jede Stufe ist einzeln auslieferbar und lässt sich einzeln zurücknehmen.
