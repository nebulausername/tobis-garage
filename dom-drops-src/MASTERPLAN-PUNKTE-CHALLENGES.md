# Masterplan · Punkte-System & Challenge-Gebühren

Stand: Dezember 2026 · **umgesetzt (siehe Abschnitt 11)** · baut auf PLAN-v4 §39 (Challenges 2.0), §44 (Fair-Deal, Challenge-Topf) und der Wand (`04d-wand.js`) auf.

## 0 · Leitidee in einem Satz

**Jede Challenge kostet ein kleines, festes Startgeld (2,00 – 3,50 €), das die Materialkosten deckt. Wer die Freischalt-Bedingung noch nicht erfüllt hat, zahlt einen höheren Direkt-Preis, darf aber trotzdem sofort antreten.**

So bezahlt sich jede Challenge selbst, niemand ist mehr ausgesperrt, und wer Stammkunde ist, spielt günstiger.

> **Annahme zum Wunsch „wenn man nichts erfüllt hat, höher“:** Gemeint sind die Freischalt-Bedingungen (Stempel, Einkaufswert oder 2 Einladungen, „einer reicht“). Falls stattdessen „wer die Challenge nicht schafft, zahlt mehr“ gemeint ist, steht das als Schalter in Abschnitt 3.4 und lässt sich zusätzlich einschalten.

---

## 1 · Befund: Was heute gilt und warum es umgebaut werden sollte

| Heute (§44 „Fair-Deal“) | Problem |
|---|---|
| Nur wer verliert, zahlt den Einsatz (1 – 5 €). | Material wird auch beim Sieg verbraucht (Bonbons, Fisch, Chips), wird dann aber von niemandem bezahlt. |
| Sieg = Gewinn bis 25 € + Einsatz geschenkt. | Jeder Sieg kostet den Laden Geld. Deshalb braucht es den Monats-Topf als Bremse („Topf leer“). |
| Gesperrt, bis eine Bedingung erfüllt ist. | Neue Leute, die nur wegen einer Challenge reinkommen, dürfen nicht mitmachen. Genau die will man aber gewinnen. |
| Drei Währungen (Stempel, Coins, Punkte) ohne klare Rollen. | Kundschaft fragt: „Was bringt mir was?“ |

---

## 2 · Die drei Währungen, klar getrennt

| Währung | Wofür | Wie man sie bekommt | Was man damit macht | Einlösbar? |
|---|---|---|---|---|
| **Stempel** | Treue (Besuche) | 1 pro Tag ab Mindest-Einkauf | 6 Stempel = Gratis-Snack; zählt als Freischalt-Weg | ja |
| **Coins** | Geld zurück | 5 Coins pro Euro Einkauf | Prämien in der Wallet | ja |
| **Punkte** | Ruhm & Rang | Einkauf, Challenges, Rekorde, Einladungen | Platz an der Wand, Ligen, Abzeichen | **nein, nur Ehre** |

Regeln, die für alle drei gelten:
- **Vapes und Pfand zählen nie** (keine Stempel, Coins, Punkte, kein Freischalt-Weg). Bleibt wie bisher.
- **Challenge-Startgeld bringt keine Stempel und keine Coins.** Sonst würde das Startgeld zur Hälfte zurückfließen und Stempel ließen sich kaufen. Es bringt **Punkte** (siehe 4).
- Punkte sind **nie** in Geld oder Waren tauschbar. Damit bleibt die Wand ein Ehren-Ranking und kein Glücksspiel um Preise.

---

## 3 · Gebühren-Modell für Challenges

### 3.1 Zwei Preise pro Challenge

- **Club-Preis (Mindest-Gebühr):** 2,00 – 3,50 €, wenn mindestens ein Freischalt-Weg erfüllt ist (Stempel **oder** Einkaufswert **oder** 2 Einladungen).
- **Direkt-Preis:** Club-Preis + Aufschlag (2,00 – 3,00 €), wenn noch nichts erfüllt ist. Man darf sofort antreten.
- **Fünfkampf** bleibt die Königsklasse: nur mit erfüllter Bedingung, kein Direkt-Preis.
- Bezahlt wird **vor** dem Antreten an der Theke, einmal. **Kein Nachzahlen**, egal wie es ausgeht.

### 3.2 Preistabelle (Vorschlag, im Laden änderbar)

| # | Challenge | Stufe | Material (EK, Schätzung) | **Club-Preis** | **Direkt-Preis** | Gewinn bei Sieg |
|---|---|---|---|---|---|---|
| 1 | Kronkorken-Sniper | Aufwärmen | 0,10 € | **2,00 €** | 4,00 € | Snack nach Wahl (bis 3 €) |
| 2 | Blind-Sommelier | Aufwärmen | 0,60 € | **2,50 €** | 4,50 € | 3 Limos (bis 4 €) |
| 3 | Sauer-Hölle | Mutig | 0,80 € | **2,50 €** | 4,50 € | Sauer-Tüte XL (5 €) |
| 4 | Ekel-Bohnen-Roulette | Mutig | 1,00 € | **2,50 €** | 4,50 € | Süßigkeiten-Box (4 €) ↓ |
| 5 | Surströmming | Hart | 2,00 € | **3,50 €** | 6,00 € | 6-€-Gutschein ↓ |
| 6 | Dosen-Turm | Hart | 0,00 € | **2,00 €** | 4,00 € | 6 Softdrinks (bis 6 €) ↓ |
| 7 | Regal-Gedächtnis | Krass | 0,00 € | **2,50 €** | 5,50 € | 8-€-Gutschein ↓ |
| 8 | Schärfe-Leiter | Krass | 1,50 € | **3,50 €** | 6,50 € | Schärfe-Box (8 €) ↓ |
| 9 | Preis ist heiß | Extrem | 0,00 € | **3,00 €** | 6,00 € | 10-€-Gutschein ↓ |
| 10 | Sömmerdaer Fünfkampf | Königsklasse | 3,30 € | **3,50 €** | – | 15-€-Gutschein + Krone ↓ |

↓ = Gewinn kleiner als heute. Das ist nötig, weil der Sieg jetzt nicht mehr „Einsatz geschenkt + großer Preis“ ist, sondern das Startgeld die Kosten tragen muss. Bei Sieg kann man statt des Gewinns weiterhin **1 Stempel** wählen.

### 3.3 Rechnet sich das? (Deckungsbeitrag)

Annahmen (bitte mit echten Zahlen ersetzen):
- Preise sind brutto inkl. 19 % MwSt.
- Ein Gewinn kostet den Laden seinen Wareneinsatz (≈ 50 % des Verkaufswerts).
- Siegquoten: Sniper 30 %, Blind 35 %, Sauer 40 %, Bohnen 45 %, Fisch 35 %, Turm 25 %, Gedächtnis 20 %, Schärfe 25 %, Preis 10 %, Fünfkampf 15 %.
- Ein Drittel der Versuche läuft zum Direkt-Preis.

| Challenge | Ergebnis pro Versuch (Club-Preis) | Ergebnis pro Versuch (Direkt-Preis) |
|---|---|---|
| Kronkorken-Sniper | +1,13 € | +2,81 € |
| Blind-Sommelier | +0,80 € | +2,48 € |
| Sauer-Hölle | +0,30 € | +1,98 € |
| Ekel-Bohnen | +0,20 € | +1,88 € |
| Surströmming | −0,11 € | +1,99 € |
| Dosen-Turm | +0,93 € | +2,61 € |
| Regal-Gedächtnis | +1,30 € | +3,82 € |
| Schärfe-Leiter | +0,44 € | +2,96 € |
| Preis ist heiß | +2,02 € | +4,54 € |
| Fünfkampf | −1,48 € | – |

**Beispiel-Monat mit 60 Versuchen** (12 Sniper, je 8 Blind/Sauer/Bohnen, 5 Fisch, 6 Turm, 4 Gedächtnis, 5 Schärfe, 3 Preis, 1 Fünfkampf): **≈ +78 € Deckungsbeitrag** statt eines Minus wie im heutigen Modell. Nicht eingerechnet ist, was die Leute zusätzlich kaufen, wenn sie schon da sind.

Fisch und Fünfkampf bleiben knapp im Minus. Das ist gewollt: Es sind die Aushängeschilder, über die geredet und gefilmt wird. Dieses kleine Minus trägt der Challenge-Topf.

### 3.4 Optionaler Schalter: Aufschlag bei „Nicht geschafft“

Falls gewünscht (Theke → Einstellungen → Club):
- **Aus (Standard):** einmal zahlen, fertig.
- **An:** Wer es nicht schafft, zahlt **+1,00 €** (Stufe 1–3) bzw. **+1,50 €** (Stufe 4–6) nach.
- Der Höchstbetrag steht **vor** dem Antreten auf der Karte: „2,50 € · bei Nicht-Schaffen höchstens 3,50 €“.

Empfehlung: **aus lassen.** Ein fester Preis fühlt sich fairer an, ist leichter zu erklären („kein Nachzahlen“) und rechnet sich auch ohne Aufschlag (3.3). Der Aufschlag ist eher ein Hebel, falls die Siegquoten in der Praxis höher liegen als angenommen.

### 3.5 Challenge-Topf, neue Rolle

- Der Topf zahlt nicht mehr jeden Sieg, sondern nur noch das, was die Startgelder nicht decken.
- **Einnahmen:** Startgelder minus Material. **Ausgaben:** Wareneinsatz der Gewinne.
- Die Theke sieht pro Monat: Versuche, Einnahmen, Material, Gewinne, Bilanz.
- „Topf leer“ sperrt künftig nur noch **Gewinne mit Gutschein**. Antreten bleibt immer möglich, Sieger bekommen dann den Stempel. Niemand wird weggeschickt.

---

## 4 · Punkte-System 2.0 (Ruhm & Wand)

### 4.1 Punkte-Tabelle

| Aktion | Punkte | Grenze |
|---|---|---|
| Einkauf (ab Mindestwert) | +10 | 1× pro Tag |
| Stempelkarte voll | +50 | – |
| Challenge angetreten | +20 | max. 3× pro Woche |
| Challenge gewonnen, erstes Mal in der Saison | +100 / 100 / 200 / 200 / 400 / 400 (nach Stufe) | 1× pro Challenge und Saison |
| Challenge erneut gewonnen (gleiche Saison) | 25 % der Stufen-Punkte | – |
| Neuer Rekord | +150 | 1× pro Challenge und Saison |
| Vom Personal gefilmt (mit Einwilligung) | +25 | 1× pro Challenge |
| Verifizierte Einladung | +60 | max. 5 pro Saison |
| **Direkt-Preis bezahlt** | **gleiche Punkte** | – |

### 4.2 Warum diese Grenzen

- **Man kann sich keinen Platz kaufen.** Ohne Grenze ginge: 10× zahlen, 10× +20 Punkte. Mit max. 3× pro Woche und dem 25-%-Abschlag bei Wiederholungen schlagen Können und Treue das Geld.
- **Direkt-Spieler werden nicht bestraft.** Sie zahlen mehr, bekommen aber dieselben Punkte. Das macht den ersten Besuch attraktiv.
- **Saison-Reset (8 Wochen)** wie bisher: Wer neu einsteigt, hat jede Saison eine echte Chance.

### 4.3 Ligen bleiben

Starter 0 · Kämpfer 300 · Krieger 800 · Held 1.500 · Legende 3.000 Punkte (pro Saison). Mit der Tabelle aus 4.1 erreicht man Kämpfer typischerweise nach etwa 2 Siegen plus einigen Einkäufen, Legende nur mit mehreren Siegen in den oberen Stufen.

---

## 5 · Kundensicht (UX & UI)

- **Preis-Chip auf jeder Challenge-Karte:**
  - Bedingung erfüllt: grüner Chip „**2,50 €** · Club-Preis“.
  - Nichts erfüllt: Chip „**4,50 €** direkt“, darunter klein „Mit 1 Stempel nur 2,50 €“ samt Fortschritt. Das ist der Anreiz, zuerst einzukaufen.
- **Statt Schloss ein Weg:** Gesperrte Karten werden zu „Sofort antreten für 4,50 € oder mit 1 Stempel für 2,50 €“. Die 3-Wege-Leiste bleibt als Spar-Weg sichtbar.
- **Banner neu:** „Fairer Festpreis · Einmal zahlen, kein Nachzahlen. Mit Club-Bedingung günstiger.“ (ersetzt „Nur wer verliert, zahlt“).
- **Detailansicht, Abschnitt „Was kostet das?“:** Preis, was drin ist (Material), was man gewinnen kann, Punkte, Altersgrenze.
- **Spotlight „Deine nächste Mutprobe“:** zeigt die Ersparnis, z. B. „Noch 1 Stempel, dann sparst du 2 €“.
- **Nach dem Antreten:** Glow-Meldung mit Punkten. Bei Sieg Gewinn-Auswahl „Gewinn oder 1 Stempel“, bei Nicht-Schaffen „+20 Punkte · Revanche ab morgen“.
- **FAQ und „So funktioniert's“:** neue Fragen „Warum kostet eine Challenge etwas?“ und „Warum ist es mit Stempel billiger?“.

## 6 · Theke (Personal)

- Die Anfrage zeigt den fälligen Betrag groß: **„2,50 € kassieren · Club-Preis“** oder **„4,50 € · Direkt-Preis“**.
- Ablauf: 1) Startgeld kassiert ✓ → 2) Challenge läuft → 3) Ergebnis „Geschafft · Gewinn“, „Geschafft · Stempel“ oder „Nicht geschafft“.
- Optional mit Rekordwert und Häkchen „gefilmt“, wie heute.
- Einstellungen → Club: beide Preise pro Challenge, Gewinne, Topf-Budget, Schalter aus 3.4, Wochen-Grenze für Antreten-Punkte.
- Monatsübersicht: Versuche je Challenge, Siegquote (echte Werte statt Annahmen), Einnahmen, Material, Bilanz. Damit lassen sich die Preise nach 4 Wochen nachjustieren.

## 7 · Fair Play & Missbrauch

- 1 Versuch pro Challenge und Tag. Revanche ab dem nächsten Tag.
- Ergebnis trägt **nur das Personal** ein, nie die Kundschaft selbst.
- Startgeld wird an der Kasse mit Bon gebucht. In der App steht nur „bezahlt ✓“, die App wickelt keine Zahlung ab.
- Gutscheine aus Siegen: personengebunden, nicht auszahlbar, 3 Monate gültig.
- Ess-Challenges: Sicherheits-Check (Alter, Allergien) bleibt Pflicht. Schärfe nur ab 18, Fisch und Fünfkampf ab 16, Sauer ab 12, wie heute.
- **Vapes:** nie Teil einer Challenge, eines Gewinns oder eines Freischalt-Wegs.

## 8 · Rechtliches (Hinweise, keine Rechtsberatung, vor dem Start prüfen lassen)

- **Preisangabe:** Endpreis inkl. MwSt. muss vor dem Antreten sichtbar sein (Karte, Aushang an der Theke). Erfüllt der Festpreis, beim Schalter aus 3.4 inkl. Höchstbetrag.
- **Glücksspiel-Abgrenzung:** Bezahlter Einsatz plus Gewinn ist dann heikel, wenn der **Zufall** überwiegt. Geschicklichkeit, Mut und Wissen sind unkritischer. Prüfen lassen sollte man vor allem:
  - **Ekel-Bohnen-Roulette:** Gewinn hängt am Durchhalten, nicht daran, welche Bohne man zieht. So formulieren und so werten.
  - **Blind-Sommelier** und **Preis ist heiß:** Wissen und Schätzen, aber mit Zufallsanteil.
  - Feste Preise ohne Nachzahlen (3.4 aus) sind hier die sicherere Variante.
- **Steuer:** Startgeld ist Umsatz, Bon nötig (Belegausgabepflicht). Wahrscheinlich 19 % (Unterhaltungs-Dienstleistung), nicht 7 %. Mit Steuerberatung klären.
- **Jugendschutz:** Altersgrenzen je Challenge bleiben. Unter 16 filmen nur mit Einwilligung der Eltern (wie §44).

## 9 · Umsetzung in der App (Fahrplan)

| Schritt | Inhalt | Dateien |
|---|---|---|
| P1 | Datenmodell: `fee` (Club-Preis) und `feeD` (Direkt-Aufschlag) je Challenge in `WK_CH`, neue Gewinne in `WK_PZ`. Migration alter Einsätze. | `04d-wand.js`, `01-core.js` |
| P2 | Freischalten → Preisstufe: `wkUnlock()` entscheidet nur noch über den Preis, nicht über die Sperre (außer Fünfkampf). | `04d-wand.js` |
| P3 | Karten, Spotlight, Detail, Banner: Preis-Chips, „Sofort antreten“, Ersparnis-Hinweis. | `04d-wand.js`, `app.css` |
| P4 | Theke: Betrag kassieren, 3 Ergebnis-Knöpfe, Monatsbilanz mit echten Siegquoten. | `06-biz.js`, `06f-bizx.js` |
| P5 | Punkte: Wochen-Grenze für Antreten, 25-%-Abschlag bei Wiederholung, Einladungs-Grenze. | `04d-wand.js` |
| P6 | Topf neu rechnen (Einnahmen, Material, Gewinne). „Topf leer“ sperrt nur Gutschein-Gewinne. | `04d-wand.js` |
| P7 | FAQ, „So funktioniert's“, Erklärtexte. | `how.js`, `late`-Teile |
| P8 | Selbsttests: Club- vs. Direkt-Preis, kein Stempel/Coins aufs Startgeld, Punkte-Grenzen, leerer Topf blockt kein Antreten, Fünfkampf ohne Direkt-Preis, optionaler Aufschlag. | `selfTest` |

Messziele: selfTest grün, axe 0 Verstöße auf Challenges, Detail und Theke, kein Leistungsrückgang gegenüber PLAN-v4 §37.

## 10 · Offene Entscheidungen

1. Stimmt die Annahme in Abschnitt 0 (höherer Preis = Freischalt-Bedingung nicht erfüllt)? Oder soll zusätzlich der Aufschlag bei „Nicht geschafft“ an sein (3.4)?
2. Sind die Club-Preise pro Challenge so okay, oder lieber einfach nach Stufe (Stufe 1: 2 €, Stufe 2: 2,50 €, Stufe 3: 3 €, ab Stufe 4: 3,50 €)?
3. Sollen die kleineren Gewinne (↓ in 3.2) so kommen, oder lieber höhere Gewinne mit höherem Direkt-Preis?
4. Echte Materialkosten (vor allem Surströmming-Dose und Schärfe-Proben) liefern, dann rechne ich 3.3 neu.

## 11 · Entscheidung & Umsetzung (Dezember 2026)

**Entschieden:**
- **Nur Grundgebühren.** Kein Aufschlag bei „Nicht geschafft“ (3.4 entfällt). Einmal zahlen, kein Nachzahlen.
- **Club-Preis und Direkt-Preis** wie in 3.2. Ohne Freischaltung darf man zum Direkt-Preis antreten, der Fünfkampf bleibt nur mit Freischaltung.
- **Mit Video gratis:** Wer sich vom Personal mit dem Laden-Handy filmen lässt und dem Posten zustimmt, zahlt **0 €**.
  - Gilt nur, wenn wirklich gefilmt wird. Wird nicht gefilmt, gilt der normale Preis.
  - **1× pro Person und Woche** (dazu ein Laden-Limit `vidWeek`, Standard 10 pro Woche). Danach bringt Video weiter +25 Punkte, aber kostet den normalen Preis.
  - Warum das für den Inhaber lohnt: Ein Video kostet nur Material (0–2 €), bringt aber Reichweite auf Instagram und TikTok, die sonst Werbegeld kostet. Das Limit hält die Kosten planbar.
  - Unter 16 nur mit Einwilligung der Eltern. Widerruf jederzeit an der Theke, dann wird das Video gelöscht.

**Umgesetzt in der App:**
- `04d-wand.js`: `ein` = Grundgebühr, `dir` = Direkt-Aufschlag, neue Gewinne (3.2), `wkPrice()`, `wkVidLeft()`, `wkDue()`. Anfrage speichert Preis, Preisart und Gratis-Video. Ergebnis bucht Grundgebühr bzw. „gratis mit Video“.
- Grundgebühren füllen den Gewinn-Topf wieder auf. Ein leerer Topf sperrt kein Antreten mehr, ein Sieg wird dann ein Stempel.
- Antreten-Punkte höchstens 3× pro Woche.
- Karten: Preis-Zeile („Grundgebühr“ / „Direkt-Preis · freigeschaltet nur …“, immer „mit Video gratis“), Knopf „Sofort antreten · 6,50 €“.
- Banner „Einmal zahlen. Mit Video gratis.“, Detailansicht mit „Was kostet das?“ und „Das bekommst du“, Video-Dialog „Mit Video · 0 €“ / „Ohne Video · X €“.
- Theke: „Kassieren: X €“ mit Hinweis „0 €, wenn gefilmt“, Knöpfe „Gewonnen · Gewinn“, „Gewonnen · +1 Stempel“, „Nicht geschafft“. Topf-Karte zeigt Gebühren, Gratis-Videos und Bilanz.
- FAQ und „So funktioniert's“: neue Fragen „Warum ist es ohne Freischaltung teurer?“ und „Wie bekomme ich eine Challenge gratis?“.
- Selbsttest 169/169, neu: Preisspannen, Club- vs. Direkt-Preis, Fünfkampf nur freigeschaltet, Gratis-Video nur wenn gefilmt, 1 Gratis-Video pro Woche, Punkte-Grenze, leerer Topf sperrt kein Antreten.
