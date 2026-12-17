# Masterplan „Arena & Ausweis“: Wand und Kunden-Dashboard auf Design-Niveau

> **Auftrag:** „Master plan UX und UI, Experten-Niveau, Design-Niveau, Wand und Kunden-Dashboard geiler.“
> **Grundlage:** Stand nach Commit `dbcacb0`, ausgelesen aus Code und Bildschirmfotos bei 390 × 844 (lokal, Demo-Profil „Darius“).
> **Regeln bleiben:**
> - Vapes bekommen nie Glow, Karte, Empfehlung, Punkte oder Ruhm.
> - Demo-Funktionen tragen den Hinweis „Demo · auf diesem Gerät“.
> - Es wird keine Serververbindung oder echte Anmeldung vorgetäuscht.
> - Die Grundlinie aus PLAN-v4 Abschnitt 37 darf nicht schlechter werden.

---

## 0 · Leitidee

Die zwei Seiten bekommen zwei klare Rollen:

| Seite | Rolle | Gefühl | Eine Frage, die sie sofort beantwortet |
|---|---|---|---|
| **Wand** | **Arena**: die Bühne der Stadt | dunkel, laut, Flutlicht | „Wo stehe ich, und wen kann ich als Nächstes überholen?“ |
| **Ich** | **Ausweis**: mein Platz im Laden | hell, ruhig, persönlich | „Was kann ich jetzt tun, und was habe ich schon?“ |

Heute versuchen beide Seiten, alles zu zeigen. Das Ziel ist **eine Aufgabe pro Seite, ein Hauptlicht pro Bildschirm** (Regel aus dem Glow-System W1).

---

## 1 · Befund: was heute stört (gemessen oder abgelesen)

### Wand (`#pg-punkte`)

| # | Befund | Beleg | Wirkung |
|---|---|---|---|
| W-1 | **Zwei Systeme auf einer Seite.** Unter der Wand (Ruhm) folgt die komplette alte Kronkorken-Seite mit Guthaben-Ring, Stufe Bronze, 4 Reitern (Prämien, Missionen, **Bestenliste**, Verlauf). | Seitentext nach dem Rendern | Zwei Ringe, zwei Heldenkarten, **zwei Bestenlisten**. Niemand weiß, welche zählt. |
| W-2 | **Seite ist 3501 px hoch** (rund 4,5 Bildschirme). | `scrollHeight` 3501 | Rekorde und Crew sind weit unten, das Mitmachen-Formular steht mitten in der Liste. |
| W-3 | Der **eigene Platz fehlt in der Liste**: Demo-Profil mit 10 Ruhm steht nicht drin, es gibt kein „Du bist hier“. | Liste Platz 1–16 | Der wichtigste Wert einer Bestenliste fehlt: der Abstand zum Nächsten. |
| W-4 | Die Reiterleiste klebt oben und überdeckt beim Scrollen Inhalt (halb sichtbare Zeile „So funktioniert's“). | Foto `mq-wand-3` | Wirkt unruhig, nimmt etwa 90 px Höhe. |
| W-5 | Der **Turnierweg steht doppelt**, auf der Wand und im Ich. | Seitentext beider Seiten | Wiederholung ohne Zusatznutzen. |
| W-6 | Die Liga steht nur als kleine Pille in der Zeile. Ligen sind keine sichtbaren Zonen. | Liste | Kein Gefühl von „Aufstieg“. |
| W-7 | Schneefall, Lichterkette, Kronkorken-Knopf (287) und Navigation überlagern Podium und Text. | Fotos `mp-wand`, `mq-wand-3` | Optisches Rauschen genau über den Namen. |

### Ich (`#pg-profil`)

| # | Befund | Beleg | Wirkung |
|---|---|---|---|
| I-1 | **Widerspruch:** Die Karte zeigt „Mitglied Darius · 4711 0827“ und 4/6 Stempel. Darunter steht „Jetzt dran: Hol dir deine Club-Karte – Jetzt anmelden“. | Seitentext, Foto `mq-ich-1` | Wirkt kaputt. Das Demo-Profil ist nicht angemeldet, das muss die Oberfläche ehrlich und einheitlich sagen. |
| I-2 | **Reihenfolge:** Karte → Hinweis zum Umdrehen → Stempel-Satz → Begrüßung „Guten Abend, Darius“ mit zweitem Ring. Die Begrüßung kommt nach der Karte. | Foto `mp-ich` | Die Identität ist zweigeteilt; zwei große Flächen konkurrieren. |
| I-3 | **Seite ist 4151 px hoch** (über 5 Bildschirme). Einstellungen und Händlerbereich hängen am Ende derselben Seite. | `scrollHeight` 4151 | Kunde und Händler mischen sich, das Wichtige geht unter. |
| I-4 | Die Vitrine zeigt 9 von 10 Feldern als „??? “. | Foto `mq-ich-3` | Viel Fläche für „nichts“. Neugier ja, aber kompakter. |
| I-5 | ~~Das Beleg-Symbol bei „Deine Einkäufe“ war 225 × 225 px groß.~~ | Foto `mq-ich-3` | **Behoben in diesem Commit** (20 × 20 px). |
| I-6 | Drei Zahlen nebeneinander (Ruhm 10, Stempel 4/6, Kronkorken 287) haben gleiches Gewicht. | Kachelreihe | Unklar, was davon „Geld“ ist. |

### Übergreifend

- **Drei Währungen** (Stempel, Kronkorken, Ruhm) ohne gemeinsame Bildsprache. Jede hat ihren eigenen Ring.
- Überschriften-Stile wechseln zwischen Großschrift-Display, Augenbraue (`eb`) und Karten-`h2`.

---

## 2 · Design-Prinzipien (verbindlich für alle Phasen)

1. **Eine Währung, ein Zeichen.** Jede Währung bekommt eine feste Form und Farbe, überall gleich:

   | Währung | Form | Farbe | Bedeutung |
   |---|---|---|---|
   | Stempel | Stern im Kreis | Gelb auf Lila | „Treue im Laden“, führt zum Gratis-Snack |
   | Kronkorken | gezackter Deckel | Kirsche, Rand Gelb | „Guthaben“, eintauschbar |
   | Ruhm | Flamme oder Schild | Ligafarbe | „Rang“, nicht eintauschbar, nur Ehre und Turnier |

   Ein Ring pro Seite, nicht drei.
2. **Abstand statt Absolutwert.** Zahlen erzählen immer „bis wohin“: „Noch 14 Ruhm bis Platz 15“ schlägt „10 Ruhm“.
3. **Ein Hauptlicht.** Pro Bildschirm leuchtet genau ein Element (gelber Glow). Alles andere ist ruhig.
4. **Dunkel = Wettkampf, Hell = Besitz.** Die Wand bleibt im Arena-Dunkel (`--nav-bg`, `--violet-x`). Das Ich bleibt hell (`--cream`), mit genau einer dunklen Karte, dem Ausweis.
5. **Fortschritt ist körperlich.** Jede Zunahme hat eine kurze Bewegung (≤ 600 ms), einen Ton nur wenn gewünscht, und Haptik nur wenn erlaubt. Bei „Weniger Bewegung“ gibt es keine Bewegung und nur die Zahl.
6. **Ehrlich leer.** Leere Zustände sagen, was fehlt und was der nächste Schritt ist. Keine Fake-Fülle.
7. **Kein Wort zu viel.** Überschrift höchstens 3 Wörter, Unterzeile höchstens 1 Satz.

---

## 3 · Informationsarchitektur neu

### 3.1 Wohin gehört was

| Inhalt | heute | neu |
|---|---|---|
| Ruhm, Liga, Bestenliste (Saison, Woche), Rekorde, Neu dabei, Crew | Wand | **Wand** |
| Kronkorken-Guthaben, Prämien, Verlauf | Wand (unten) | **Ich → Wallet** |
| Missionen (Kronkorken) | Wand (unten) | **Challenges** (als Reiter „Kleine Missionen“), damit alle Aufgaben an einem Ort stehen |
| Kronkorken-„Bestenliste“ | Wand (unten) | **entfällt**; es gibt nur noch die Ruhm-Bestenliste |
| Turnierweg | Wand + Ich | **Challenges** (Kopf). Im Ich nur eine Zeile „Runde 1 · 0/3 →“ |
| Club-Karte, Scannen, Begrüßung | Ich (zweigeteilt) | **Ich → Ausweis** (eine Fläche) |
| Einstellungen, Händlerbereich, Demo zurücksetzen | Ich (unten) | **Ich → „Einstellungen“-Sheet** (Zahnrad oben rechts im Ausweis) |

**Ergebnis-Ziel:** Wand ≤ 2,5 Bildschirme, Ich ≤ 3 Bildschirme bei 390 × 844. Das ist ein Ziel, kein Messwert.

### 3.2 Neue Reihenfolge Ich

1. **Ausweis** (Karte + Name + Avatar + Liga), mit Primär-Aktion „QR-Code jetzt scannen“ direkt am Ausweis
2. **Jetzt dran** (genau eine Karte, Logik siehe 5.3)
3. **Wallet** (Kronkorken, Gutscheine, Prämien; einlösbar)
4. **Fortschritt** (Turnierweg-Zeile, Vitrine kompakt)
5. **Einkäufe** (Zeitachse, 3 sichtbar, „Alle“)
6. **Mehr** (Avatar, Merkliste, Mix Studio, So funktioniert's, Standort)

### 3.3 Neue Reihenfolge Wand

1. **Arena-Kopf** (Saison, Countdown, „Dein Platz“)
2. **Podium** (Top 3)
3. **Rangliste in Liga-Zonen** mit klebender „Du“-Zeile
4. **Rekorde** (Trophäenwand)
5. **Neu dabei** und **Crew** (Reiter)
6. **So kommst du an die Wand** (eingeklappt, 3 Zeilen)

---

## 4 · Wand „Arena“: Komponenten im Detail

### 4.1 Arena-Kopf (ersetzt `wk-hero` + Kronkorken-Hero)

- **Links:** großer Rang **„#17“** in der Display-Schrift (`--f-d`, clamp 3,6–5 rem, Gelb). Darunter die Liga-Pille.
- **Rechts:** „Noch **14 Ruhm** bis **#16 Cola Kalle**“, mit Mini-Avatar des Gegners.
- **Unten:** Saison-Leiste als dünner Balken (Tage vergangen / Tage gesamt) plus „Endet in 11 Tagen“.
- **Ein** Ring statt zwei: der Ruhm-Ring um den Avatar, in Ligafarbe.
- **Nicht angemeldet:** Statt „#17“ steht „Noch nicht an der Wand“ und ein Knopf „Spitznamen wählen“. Das ist der Ersatz für das heutige Formular mitten in der Liste.

### 4.2 Podium 2.0

- Die drei Sockel sind unterschiedlich hoch (1 > 2 > 3) und zeigen die Ruhm-Zahl auf dem Sockel, nicht unter dem Namen.
- Platz 1 bekommt Krone und gelben Halo, und zwar **nur** Platz 1 (Hauptlicht).
- Avatare mit Rahmen aus dem Avatar-System (Rahmen = Ligafarbe).
- Name einzeilig, mit Auslassungspunkten. Darunter eine kleine Zeile, zum Beispiel „Wochensieger“ oder „Rekord Sürströmming“.
- Beim ersten Öffnen pro Sitzung steigen die Sockel nacheinander auf (3 → 2 → 1, je 120 ms). Bei „Weniger Bewegung“: statisch.

### 4.3 Rangliste in Liga-Zonen

- Die Liste ist in **Zonen** geteilt: Krieger, Held, Kämpfer, Rookie. Jede Zone hat einen dünnen Kopfstreifen in Ligafarbe mit Schwellenwert (zum Beispiel „Held ab 400“).
- **Klebende „Du“-Zeile:** Ist die eigene Zeile nicht sichtbar, klebt sie unten über der Navigation, mit Pfeil „zu mir springen“.
- **Abstand-Spalte:** Statt nur Ruhm steht rechts „+12“ als Abstand zum Vordermann. Das ist nur sichtbar in der „Du“-Zeile und in den beiden Zeilen um dich herum.
- **Bewegung seit gestern:** kleiner Pfeil ▲2 / ▼1, rein aus lokalen Demodaten, ohne Erfindung echter Verläufe. In der Demo gilt die Kennzeichnung „Demodaten“.
- Zeilenhöhe mindestens 52 px, Platz-Ziffer in `--f-d`, Liga-Pille ab 380 px Breite.

### 4.4 Rekorde als Trophäenwand

- 2-spaltiges Raster mit Trophäen-Kacheln: Symbol oben, Wert groß, Halter mit Mini-Avatar.
- „Dein Rekord“ ist golden umrandet.
- Leere Rekorde: Umriss-Trophäe plus „Noch frei – sei der Erste“, mit Sprung zur passenden Challenge.

### 4.5 Neu dabei, Crew

- **Neu dabei:** horizontale Avatar-Reihe (Karussell, Scroll-Snap), je Avatar plus Spitzname. Ehrliche Leerzeile, wenn niemand neu ist.
- **Crew:** eigene Einladungen mit Status (eingeladen → bestätigt). Knopf „Einladen“ ist ein Teilen-Sheet. Demo: der Link funktioniert nur auf diesem Gerät, und das steht so dabei.

### 4.6 Reiterleiste

- Kompakter: Höhe 44 px, ohne Symbole. Sie klebt erst, nachdem der Arena-Kopf gescrollt ist, und bekommt dann einen Hintergrund-Blur und einen 1-px-Rand.
- Reiter: **Saison · Woche · Rekorde · Neu · Crew**.

### 4.7 Saisonende-Moment

- In den letzten 48 h: Countdown wird Kirsche, Text „Letzte Chance auf Aufstieg“.
- Nach Saisonende: einmalige Vollbild-Szene „Saison 1 vorbei – du bist #17, Liga Kämpfer“. Die Szene nutzt das bestehende `rwfx`-System (Karte, Lichtwelle) und den Knopf „Saison 2 starten“.

### 4.8 Wand-Bildschirm im Laden (Händler, `wl-*`)

- Gleiche Bildsprache wie die App-Wand (Podium, Zonen), aber für 1920 × 1080 mit 3 Spalten: Podium | Woche | Rekorde.
- Laufband unten mit „Neu dabei“.
- Theke-QR bleibt rechts unten.
- Lesbar aus 4 m: Namen mindestens 40 px, Ruhm mindestens 56 px.

---

## 5 · Ich „Ausweis“: Komponenten im Detail

### 5.1 Ausweis (verschmilzt Club-Karte + `me-hero`)

- **Eine** dunkle Karte im Kreditkartenformat 1,586:1, die volle Breite minus Seitenrand.
  - **Vorderseite:** Avatar mit Liga-Rahmen oben links, Name groß, darunter „Nr. 4711 0827 · Liga Rookie“; die Stempelreihe (6 Plätze) unten; Fortschrittstext „Noch 2 bis Gratis-Snack“ direkt auf der Karte.
  - **Rückseite** (Tippen zum Umdrehen, bleibt wie heute): QR-Club-Code groß, mit Helligkeitshinweis „Bildschirm hell stellen“.
- **Bewegung:** sanftes Neigen bei Bewegung des Geräts (nur mit Erlaubnis, sonst statisch); Glanzstreifen höchstens alle 6 s; bei „Weniger Bewegung“ aus.
- **Primär-Aktion** direkt unter der Karte, volle Breite, gelb: „QR-Code jetzt scannen“, dazu eine kleine zweite Aktion „Karte zeigen“, die zur Rückseite dreht.
- **Begrüßung** („Guten Abend, Darius“) wird eine Zeile über der Karte. Kein zweiter Ring.

### 5.2 Drei Zahlen richtig gewichtet

- Direkt unter den Aktionen steht eine Zeile mit drei Chips im Währungs-Zeichen aus Prinzip 1: **★ 4/6**, **Kronkorken 287**, **Flamme 10**.
- Jeder Chip ist ein Sprungziel: Stempel → Karte, Kronkorken → Wallet, Ruhm → Wand.
- Kein Chip ist größer als die anderen. Das eine Hauptlicht bleibt der Scannen-Knopf.

### 5.3 „Jetzt dran“: Logik ohne Widerspruch

Es wird immer genau **eine** Karte gezeigt, nach dieser Rangfolge:

| Rang | Bedingung | Karte |
|---|---|---|
| 1 | Prämie oder Gutschein einlösbar | „Dein Gratis-Snack wartet – an der Theke zeigen“ |
| 2 | Challenge freigeschaltet, noch nicht angetreten | „Sürströmming wartet auf dich“ (ohne Druck, Fair-Play-Satz) |
| 3 | Challenge-Anfrage offen | „Wartet auf Bestätigung an der Theke“ |
| 4 | Fehlen nur 1–2 Stempel | „Noch 1 Einkauf bis Gratis-Snack“ |
| 5 | **Nicht angemeldet, Demo-Profil aktiv** | „Das ist ein Demo-Profil. Eigenes Konto anlegen, damit deine Stempel zählen – Demo · auf diesem Gerät“ |
| 6 | sonst | „Nächste Challenge: …“ |

Der heutige Fall (Karte mit Namen + „Hol dir deine Club-Karte“) entfällt. Der Text sagt ehrlich, dass es ein Demo-Profil ist (Befund I-1).

### 5.4 Wallet

- Liste mit Kronkorken-Saldo oben, darunter einlösbare **Prämien als Karten** (heute auf der Wand). Je Karte: Preis in Kronkorken, Fortschrittsbalken, Knopf „Einlösen“ nur wenn möglich.
- Eingelöste Gutscheine stehen als **Ticket** mit Code und Ablaufdatum; Tippen öffnet die Vollbild-Ansicht für die Theke.
- „Verlauf“ ist ein einklappbarer Bereich mit den letzten 5 Buchungen und „Alle“.
- Vape- und Pfand-Hinweis bleibt als kleine Fußzeile: „Vape-Artikel und Pfand bringen keine Kronkorken.“

### 5.5 Fortschritt kompakt

- **Turnierweg** wird eine Zeile mit 3 Punkten (●○○) und „Runde 1 · 0/3“. Tippen führt zu Challenges.
- **Vitrine:** Errungene Abzeichen groß; verschlossene als **eine** Reihe kleiner Schlösser mit „+9 geheime“. Kein Raster aus „???“-Kacheln mehr.

### 5.6 Einkäufe als Zeitachse

- Je Einkauf: Datum links (Tag groß, Monat klein), Produkt-Miniaturen (höchstens 4, dann „+3“), Betrag rechts, darunter Belohnungs-Chips „+1 ★ · +157 Kronkorken“.
- Leer: „Noch keine Einkäufe. Zeig deine Club-Karte beim nächsten Einkauf.“ (bleibt).

### 5.7 Einstellungen und Händler raus aus dem Fluss

- Ein Zahnrad oben rechts im Ausweis öffnet ein Sheet „Einstellungen“: App installieren, Winterzauber, Weniger Bewegung, Haptik, Hinweise, Konto.
- „Für Händler“ bleibt erreichbar über das Sheet und über `/#admin`, aber nicht mehr als Block auf der Kundenseite.
- Die Fußzeile „Demo · auf diesem Gerät · keine echte Anmeldung, kein Server“ bleibt auf der Seite.

---

## 6 · Visuelles System

### 6.1 Farben (nur bestehende Tokens, Wächter in `build.mjs` bleibt)

| Fläche | Token |
|---|---|
| Arena-Hintergrund | `--nav-bg` → Kirsche-Verlauf (wie `.p-kk` heute) |
| Arena-Karten | `rgba(255,248,236,.06)` mit 1 px `--line-d` |
| Hauptlicht | `--yellow` mit Glow-Stufe l1 |
| Ausweis | `--ink` mit Lila/Kirsche-Radialen (wie `.me-hero` heute) |
| Ich-Hintergrund | `--cream` → `--cream-2` |
| Ligen | die vorhandenen `--lc`-Werte; je Liga ein Ton, kein neuer Hex-Wert außerhalb `:root` |

### 6.2 Typografie

| Stufe | Schrift | Größe | Verwendung |
|---|---|---|---|
| Display XL | `--f-d` | clamp(3.6rem…5rem) | Rang „#17“, Guthaben |
| Display L | `--f-d` | clamp(2rem…3rem) | Seitentitel, Name im Ausweis |
| Display M | `--f-d` | 1.45–1.6rem | Karten-Titel (Challenge, Rekord) |
| Augenbraue | `--f-t` 800, Versalien, +.14em | .7rem | Abschnittsmarke |
| Text | `--f-t` 600 | .86–.95rem | Fließtext |
| Zahl klein | `--f-t` 850, `tabular-nums` | .8–1rem | Abstände, Listenwerte |

Regel: pro Karte höchstens **eine** Display-Größe.

### 6.3 Abstände und Formen

- 8-px-Raster: Kartenabstand 12 oder 16 px, Innenabstand 16 oder 20 px.
- Radien: Karte `--r-l`, Kachel 18 px, Chip `--r-pill`.
- Tiefe: Arena-Karten flach mit Rand, Ich-Karten mit weichem Schatten, der Ausweis mit tiefem Schatten (eine Ebene höher als alles andere).

### 6.4 Bewegung

| Moment | Dauer | Kurve | Bei „Weniger Bewegung“ |
|---|---|---|---|
| Zahl zählt hoch (Ruhm, Kronkorken) | 600 ms | `--ease-x` | sofort Endwert |
| Podium steigt auf | 3 × 360 ms, 120 ms Versatz | `--ease-x` | statisch |
| Rangwechsel ▲ | Zeile gleitet 1 Platz, 420 ms | `--ease` | Pfeil ohne Gleiten |
| Karte drehen | 520 ms | `--ease-x` | Überblenden 150 ms |
| Stempel neu | bestehendes `rwfx` | wie heute | Zustand ohne Animation |

Dauer-Animationen (Glanz, Puls) gibt es höchstens an **einem** Element pro Bildschirm.

### 6.5 Winterzauber ohne Rauschen

- Schnee und Lichterkette bleiben, aber die Schneeflocken weichen den Inhaltsflächen aus: niedrigere Deckkraft über Karten (die Ebene liegt hinter den Karten), keine Flocken über Navigation und Podium-Namen (Befund W-7).
- Das „Winterzauber“-Ausschalten bleibt im Einstellungen-Sheet.

---

## 7 · Mikrotexte (Auswahl, Du-Form, kurz)

| Stelle | heute | neu |
|---|---|---|
| Wand-Titel | „Sammeln. Aufsteigen. Siegen.“ | bleibt (stark) |
| Rang-Zeile | „Noch 290 bis Kämpfer“ | „Noch **14** bis **#16**. Noch **290** bis **Kämpfer**.“ |
| Nicht an der Wand | Formular „Spitzname / Mitmachen“ mitten in der Liste | „Noch nicht an der Wand. Spitznamen wählen →“ |
| Ich, Demo | „Hol dir deine Club-Karte“ | „Demo-Profil. Eigenes Konto anlegen, damit es zählt.“ |
| Vitrine | 9 × „???“ | „1 von 10 · +9 geheime“ |
| Wallet leer | „Gutscheine und eingelöste Prämien erscheinen hier.“ | „Noch nichts eingelöst. Ab 150 Kronkorken gibt's den ersten Snack.“ |

---

## 8 · Barrierefreiheit

- axe muss 0 Verstöße zeigen in allen neuen Zuständen bei 390 und 1440 px (Skripte `qa/a11y.js`, `wk/ax2.js` erweitern).
- Die Rangliste ist eine `ol`. Die „Du“-Zeile trägt `aria-current="true"`. Die klebende Kopie ist `aria-hidden` und nur ein Sprungknopf mit eigenem Namen.
- Rangwechsel werden **nicht** live angesagt (zu laut). Ausnahme: der eigene Aufstieg, einmal über `#live`.
- Kontrast mindestens 4,5:1 für Text, 3:1 für Liga-Pillen auf Dunkel; Ligafarben gegen beide Hintergründe prüfen.
- Ausweis drehen ist auch per Taste möglich (Enter/Leertaste). Der QR auf der Rückseite hat eine Textalternative mit der Nummer.

---

## 9 · Leistungsbudget (Grundlinie halten)

- Alle neuen Wand- und Ich-Stile gehören zu den späten Styles (`LATE`-Muster in `build.mjs`). **Budget `late.js`: ≤ 12 KB gzip** (heute 9,6 KB).
- Kein neues CSS im kritischen Block außer Tokens.
- Keine neuen Aufgaben vor LCP. Rendern der Seiten weiterhin erst nach der ersten Eingabe.
- **Abnahme je Phase:** Lighthouse mobil, 7 abwechselnde Läufe gegen `bc36bd9`. Score, LCP und TBT müssen innerhalb von ±2 % / ±50 ms bleiben.
- Bilder nur als SVG oder Emoji; keine Rastergrafiken.

---

## 10 · Phasen mit Abnahme

| Phase | Inhalt | Abnahme |
|---|---|---|
| **AD0** | Grundlinie: Bildschirmfotos Wand und Ich (390/768/1440, normal und „Weniger Bewegung“), Messwerte, Sicherung | Fotos in `abnahme/ad0`, Lighthouse-Werte notiert |
| **AD1** | **Aufräumen IA:** Kronkorken-Block aus der Wand ins Ich-Wallet, Missionen zu Challenges, Kronkorken-Bestenliste entfernt, Turnierweg nur in Challenges | Wand ≤ 2,5 Bildschirme gemessen; selfTest grün; keine Funktion verloren (Prämie einlösen, Mission abschließen, Verlauf) |
| **AD2** | **Ausweis:** Karte und Begrüßung verschmolzen, Scannen-Knopf am Ausweis, Währungs-Chips, Zahnrad-Sheet | Flow „Karte zeigen“ und „Scannen“ grün; axe 0 |
| **AD3** | **„Jetzt dran“-Logik** nach Rangfolge 5.3, Demo-Ehrlichkeit | Testfälle für alle 6 Bedingungen im selfTest |
| **AD4** | **Arena-Kopf + Podium 2.0** | Rang und Abstand korrekt für Profil auf Platz 1, mittendrin, Letzter, nicht an der Wand |
| **AD5** | **Liga-Zonen + klebende Du-Zeile + Abstand** | Sprung zu mir funktioniert; Tastatur; Screenreader-Lesung geprüft |
| **AD6** | **Rekorde als Trophäenwand, Neu dabei, Crew** | leere und volle Zustände fotografiert |
| **AD7** | **Wallet, Vitrine, Einkäufe** neu | Einlösen-Flow grün, Vapes nirgends sichtbar (grep + Bildschirmprüfung) |
| **AD8** | **Bewegung und Winterzauber-Feinschliff**, Saisonende-Szene | „Weniger Bewegung“ geprüft; keine Flocke über Namen |
| **AD9** | **Abnahme:** axe, selfTest, Flows, Lighthouse 7×, Fotos, Doku (PLAN-v4) | Bericht nur mit tatsächlich gemessenen Zahlen |

Jede Phase ist einzeln auslieferbar. Nach jeder Phase wird committet und gepusht (Produktion).

---

## 11 · Zielwerte (Vorschläge, noch nicht gemessen)

| Größe | heute (gemessen) | Ziel |
|---|---|---|
| Höhe Wand bei 390 px | 3501 px | ≤ 2100 px |
| Höhe Ich bei 390 px | 4151 px | ≤ 2500 px |
| Bestenlisten auf der Wand | 2 | 1 |
| Ringe auf der Wand | 2 | 1 |
| Widersprüchliche Status-Karten im Ich | 1 | 0 |
| `late.js` gzip | 9,6 KB | ≤ 12 KB |
| axe-Verstöße | 0 | 0 |

Ob die Seiten danach wirklich „besser verstanden“ werden, zeigt erst ein kleiner Usability-Test (5 Personen, Aufgaben: „Wo stehst du?“, „Was kannst du einlösen?“, „Zeig deine Karte an der Theke“). Der Fragebogen aus H7 lässt sich dafür erweitern.

---

## 12 · Was gleich bleibt (bewusst)

- Altersabfrage, Vape-Regeln, Fair-Play-Satz („Niemand muss etwas essen – Antreten zählt schon“).
- Spitznamen-Pflicht an der Wand und „Austreten jederzeit“.
- Alle Demo-Kennzeichnungen; keine erfundenen Server, Links oder Öffnungszeiten.
- 10 Start-Challenges + 20 „Demnächst“.

---

## 13 · Offene Entscheidungen

1. **Missionen:** ziehen sie zu Challenges um (Empfehlung), oder bleiben sie im Wallet?
2. **Rangbewegung ▲▼:** gewünscht? Sie braucht einen gespeicherten Vortageswert, in der Demo nur lokal.
3. **Gerät neigen** am Ausweis: gewünscht? Auf iOS braucht das eine Erlaubnis-Abfrage.
4. **Saisonende-Szene:** jetzt oder erst, wenn Saison 1 wirklich endet?

## Stand

- **AD0–AD9 umgesetzt.** Bericht mit Messwerten: PLAN-v4, Abschnitt 38.
- Abweichungen vom Plan:
  - Missionen liegen in der Wallet, nicht bei den Challenges (Wunsch: Challenges unverändert lassen).
  - Der Scannen-Knopf bleibt über der Karte (Wunsch aus K0).
  - Die Zonen der Rangliste richten sich nach dem Platz, nicht nach der Liga.
- Befund I-5 (übergroßes Beleg-Symbol) ist behoben.

**Nachtrag CH:**
- Die Challenges-Seite hat Spotlight, Mut-Leiter, Filter und kompakte Sperr-Zeilen bekommen.
- Die Wand hat Liga-Pfad, Duell-Balken und eine einzeilige Turnier-Zeile bekommen.
- Details und Messwerte stehen in PLAN-v4.md §39.
