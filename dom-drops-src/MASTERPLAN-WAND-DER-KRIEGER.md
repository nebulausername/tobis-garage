# Masterplan „Die Wand der Sömmerdaer Krieger“

**Worum es geht:** Sömmerda Drinks bleibt. Das Abholsystem (Click & Collect) wird gesichert und danach **vollständig entfernt**. An seine Stelle kommen:
- die **Wand der Sömmerdaer Krieger**: Bestenliste, Punktesystem, Challenges, Turnier;
- ein stark erweitertes **Kunden-Cockpit**;
- **neue Avatare**;
- eine **genauere Erklärung der Anmeldung**;
- eine eigene Seite **„So funktioniert’s“**.

Ersetzt den offenen Teil von `MASTERPLAN-KUNDE.md`. K0 bis K2 sind erledigt. K1 und K3 bis K7 gehen hier in WK6 auf, weil es keine Abholcodes mehr gibt.

**Regeln, die bleiben:**
- Die App ist eine Demo auf diesem Gerät. Alles, was einen echten Server bräuchte, ist als „Demo · auf diesem Gerät“ beschriftet. Es gibt keine vorgetäuschte Serververbindung und keine vorgetäuschte Zugriffskontrolle.
- Vapes bleiben im Sortiment hinter der Altersabfrage. Sie bringen **0** Punkte, 0 Ruhm und 0 Fortschritt. Sie sind nie Challenge, Preis, Mission oder Empfehlung, und sie bekommen kein Glow und keine Animation.
- Getestet wird nur echt. Zahlen im Bericht sind gemessen, nicht geschätzt.

---

## 0 · Leitidee: „Mut zählt mehr als Geld“

Eine Bestenliste, die nur Umsatz zählt, gewinnt immer der mit dem meisten Geld. Das ist langweilig und unfair. Die Wand belohnt deshalb drei Dinge gleich stark:

| Säule | Was zählt | Beispiel |
|---|---|---|
| **Treue** | Regelmäßig kommen, Stempelkarten füllen | 1 Einkauf am Tag zählt, nicht 10 |
| **Mut** | Challenges antreten und gewinnen, Rekorde brechen | Surströmming-Happen geschafft |
| **Crew** | Freunde mitbringen, die wirklich einkaufen | Einladung zählt erst nach deren erstem Stempel |

**Fair-Play-Deckel:** Höchstens 40 % des Ruhms einer Saison dürfen aus Einkäufen stammen. Den Rest holt man sich mit Mut und Crew. Damit hat auch jemand mit wenig Geld eine echte Chance auf Platz 1.

---

## 1 · Ausgangslage (aus dem Code gelesen, Stand Commit `e9d46b4`)

| Bereich | Heute | Abhängigkeit vom Abholsystem |
|---|---|---|
| Warenkorb, Reservieren, Abholzeit, Ticket | `05-cart.js` (`openCart`, `renderCart`, `doReserve`, `ticketHTML`, `customerCancel`), Dialog `#dlgCart` | ist das Abholsystem |
| Bestell-Zustandsautomat | `01-core.js` (`placeOrder`, `setStatus`, `complete`, `NEXT`, `STATUS`, `newCode`) | Kern |
| Stempel und Gutschein | entstehen in `complete(o)` beim Status „Abgeschlossen“ | **hängt daran** |
| Kronkorken, Missionen, Bestenliste, Monats-Ziehung | `04c-kk.js`: `kkOrder`, `kkMine()` zählt erledigte Bestellungen, Missionen „Erste Abholung“, „3 Abholungen im Monat“ | **hängt daran** |
| Startseite | `heroTicket`, `tkProg`, `pickToday`, `mainLight`, Mini-Tüte (`renderMiniBag`) | hängt daran |
| Profil | Abhol-Karte, „Nochmal“, Bestell-Liste, Scan-Knopf bei offener Abholung | hängt daran |
| Nachrichten | `05b-msg.js`: Erinnerung, Abholbereit, Nicht abgeholt | ist das Abholsystem |
| Händler | `06-biz.js`: Bestellungen (Kanban, Karten, Tabelle), `06f-bizx.js`: Theke-Modus, `06g-scan.js`: Abholcode scannen | großteils Abholsystem |
| Auswertung und Prognose | `02-analytics.js`, `02b-ai.js` rechnen auf erzeugtem Verlauf (`genHistory`) und `S.orders` | Datenquelle wechselt |
| Selbst-Scan | `05e-custscan.js`: `checkIn(o)` setzt „ist da“ an einer Bestellung | wird umgebaut |
| Avatare | `AVP`: 8 Emoji-Sticker mit Verlauf, Foto (320 px, nur lokal), Initiale | wird ersetzt |
| Anmeldung | `auth.html`: E-Mail und Passwort, Passwort-Hash **nur im Browser**, Knöpfe Demo-Kunde und Demo-Admin | wird erklärt und verbessert |

Wörter wie „Abhol“ kommen in 13 JS-Dateien vor (z. B. `06-biz` 45×, `07-app` 42×, `05-cart` 28×, `04c-kk` 23×). Das Entfernen ist deshalb ein Umbau, kein Löschen einer Datei.

---

## 2 · Was an die Stelle des Abholsystems tritt

### 2.1 Neue Punkte-Quelle: „Einkauf an der Theke“

Bisher entstanden Stempel und Kronkorken nur aus abgeholten Bestellungen. Künftig gilt:

1. Die Kundin zeigt an der Theke ihren **Club-Code** (`SD CLUB <Nr>`, gibt es schon).
2. Das Personal scannt ihn mit dem vorhandenen Scanner (`06g-scan.js` auf `scan-core.js`).
3. Ein Blatt „Einkauf buchen“ öffnet sich: Betrag eintippen, optional Warengruppen antippen (Snacks, Drinks, Süßes, International). Vapes und Pfand werden nie mitgerechnet.
4. Die Engine bucht einen Eintrag in `S.buys`. Daraus folgen: 1 Stempel (ab Mindestbetrag, höchstens 1 je Tag), Kronkorken (10 je €), Ruhm (Abschnitt 3) und gegebenenfalls ein Gutschein.

**Demo-Weg für Vorführungen:** Im Cockpit gibt es den Knopf „Demo: Einkauf an der Theke simulieren“. Er ist sichtbar als Demo beschriftet und läuft über dieselbe Engine wie das Personal.

### 2.2 Was vom Laden-Teil bleibt

- Der **Shop wird zum „Sortiment“**: stöbern, filtern, suchen, Favoriten, Mix Studio, Verfügbarkeit „im Laden“.
- Entfällt: Warenkorb, Reservieren, Abholzeiten, Abholrabatt, Stornieren, Tickets, „Nochmal bestellen“.
- Der Produkt-Knopf heißt nicht mehr „In die Tüte“. Er bietet „Merken“ und „Im Laden holen“ (zeigt Regal oder Bereich, falls der Laden es pflegt, sonst nur „Frag an der Theke“).

### 2.3 Navigation neu

```
Entdecken · Sortiment · [ WAND ] · Challenges · Ich
```

- Der mittlere Knopf (heute Kronkorken) wird der **Krieger-Helm**. Er öffnet die Wand mit Bestenliste, Kronkorken und Missionen.
- Die heutige Seite „Club“ geht in **Ich** (Stempelkarte, Club-Code) und **Challenges** auf.

### 2.4 Händler-Bereich neu

| Heute | Künftig |
|---|---|
| Bestellungen (Kanban, Karten, Tabelle) | **Theke**: Einkauf buchen · Challenge-Anfragen · Ergebnis eintragen · Gutschein einlösen |
| Theke-Modus (Vollbild mit Abholungen) | **Wand-Bildschirm** (Vollbild für den Fernseher im Laden, Abschnitt 5) |
| Abholcode scannen | Club-Code scannen → Einkauf, Challenge oder Gutschein |
| Nachrichten zur Abholung | entfällt; stattdessen „Rekord verloren“, „Challenge frei“, „Runde geschafft“ |
| Auswertung Bestellungen | Auswertung Einkäufe, Teilnahmen, Ruhm, Einladungen |

---

## 3 · Punktesystem: Kronkorken + Ruhm

Es gibt zwei Währungen mit klar getrennten Aufgaben:

| | **Kronkorken** (gibt es schon) | **Ruhm** (neu) |
|---|---|---|
| Wofür | Ausgeben: Prämien (Snack, Drink, Mystery-Tüte, 5 € auf Mix) | Rang an der Wand; wird nie ausgegeben |
| Gilt | dauerhaft | je **Saison** (8 Wochen); danach Archiv („Hall of Fame“) |
| Vapes, Pfand | 0 | 0 |

**Ruhm-Tabelle** (alle Werte einstellbar im Händlerbereich):

| Aktion | Ruhm | Grenze |
|---|---|---|
| Einkauf ab Mindestbetrag | +10 | 1 je Tag |
| Volle Stempelkarte | +50 | – |
| Challenge angetreten (auch verloren) | +20 | 1 je Challenge und Tag. Mut zählt. |
| Challenge gewonnen | Runde 1: +100 · Runde 2: +200 · Finale: +400 | – |
| Neuer Rekord | +150 | – |
| Rekord am Saisonende noch gehalten | +100 | – |
| Verifizierte Einladung | +60 | 5 je Monat |
| Mission | +10 bis +30 | wie bisher je Woche oder Monat |
| Karte in der Story geteilt (vom Personal bestätigt) | +25 | 1 je Woche |
| **Fair-Play-Deckel** | Ruhm aus Einkäufen ≤ 40 % des Saison-Ruhms | |

**Ligen** nach Saison-Ruhm. Jede Liga hat einen eigenen Avatar-Rahmen und eine eigene Kartenfarbe:

| Liga | ab Ruhm | Material |
|---|---|---|
| Rookie | 0 | Holz/Kupfer |
| Kämpfer | 300 | Bronze |
| Krieger | 800 | Silber |
| Held | 1.500 | Gold |
| Legende | 3.000 | Diamant (dunkel, irisierend) |

**Bestenliste:**
- **Ansichten:** Saison · Diese Woche · Rekorde je Challenge · Neu dabei (nur Rookies) · Meine Crew (ich und meine Eingeladenen).
- **Gleichstand:** Wer den Wert zuerst erreicht hat, steht vorn.
- **Sichtbarkeit:** Auf die Wand kommt nur, wer zustimmt (Schalter, wie heute `S.kk.opt`). Gezeigt werden der Krieger-Name (Spitzname) und der Avatar, nie der echte Name.
- **Demo-Krieger:** Die 12 Demo-Mitspieler (heute `KK_NICKS`) werden Demo-Krieger mit erzeugten Avataren. Ihre Werte sind deterministisch aus Saison und Name. Sie sind als „Demo-Krieger“ beschriftet.

**Monats-Ziehung:** Sie bleibt technisch unverändert, ist aber getrennt von der Wand. Die Wand ist reines Können, ohne Los.

---

## 4 · Challenges

### 4.1 Freischalten: drei Wege, klar erklärt

Jede Challenge hat eine Voraussetzung. Mehrere Wege sind mit **ODER** verbunden. So kommt jede Kundin rein, egal ob sie viel kauft oder viele mitbringt.

| Baustein | Anzeige (Chip) | Wird gezählt aus |
|---|---|---|
| Stempel | „1 Stempel“ | aktuelle Stempelkarte |
| Volle Stempelkarten | „2 volle Karten“ | Zahl der vollen Karten |
| Verifizierte Einladungen | „3 Freunde (bestätigt)“ | Einladungen, deren Gast seinen ersten Einkauf an der Theke hatte |
| Einkaufswert | „25 € Einkauf“ | Summe ohne Vapes und Pfand, in der laufenden Saison |
| Liga | „ab Liga Krieger“ | Saison-Ruhm |

**Verifiziert in der Demo, ehrlich:**
- Die Einladung ist ein Link mit Code. „Verifiziert“ wird sie erst, wenn ein **anderes** Demo-Konto mit diesem Code einen Einkauf an der Theke gebucht bekommt.
- Das passiert in der Demo im selben Browser. Echte Prüfung (zwei Geräte, zwei Personen) bräuchte einen Server. So steht es auch in der Erklärung.

### 4.2 Die Challenge-Karte: Eye-Catcher

```
┌───────────────────────────────────────────┐
│  RUNDE 1 · QUALIFIKATION           [ ? ]  │  ← „?“ öffnet die Erklärung
│                                           │
│   🐟  DER STINKENDSTE FISCH DER WELT       │  großes Motiv (SVG, animiert: Dunstwolken)
│       Surströmming-Happen                 │
│                                           │
│   EKEL ■■■■■  SCHÄRFE □□□□□  MUT ■■■■□    │  Skalen 1–5
│                                           │
│   🔓 Ab 1 Stempel        ▓▓▓▓▓▓▓▓▓▓ 1/1     │  Fortschritt je Weg
│   🏆 10 € Gutschein + Abzeichen           │
│   👥 23 haben’s versucht · 9 geschafft    │  echte Zahl aus der Demo, beschriftet
│                                           │
│        [ JETZT ANTRETEN ]                 │  Anfrage an die Theke
└───────────────────────────────────────────┘
```

**Zustände der Karte:**

| Zustand | Aussehen |
|---|---|
| **Geheim** (Runde noch nicht erreicht) | Nur ein großes „?“, der Preis und „Schalte Runde 1 frei, dann siehst du sie“. Der Name steht nicht im HTML. |
| **Gesperrt** | Name, Motiv und Preis sichtbar. Die Wege mit Fortschrittsbalken. Der Knopf heißt „So kommst du rein“. |
| **Frei** | Leuchtender Rand in der Liga-Farbe, Knopf „Jetzt antreten“. Einmaliger Effekt „Freigeschaltet!“ (Kette springt auf). |
| **Angefragt** | „Zeig an der Theke deinen Club-Code“. Ist die Kundin schon im Laden, scannt sie den Theke-QR. |
| **Gewonnen / verloren** | Stempel „GESCHAFFT“ oder „Mutig! +20 Ruhm“. Verlieren ist nie peinlich. |

**Das „?“-Blatt** erklärt jede Challenge vollständig:
- Ablauf in 3 Schritten;
- Regeln, Wertung und Zeit;
- Voraussetzung mit allen Wegen;
- Preis;
- Mindestalter;
- **Sicherheitskarte** (wann man nicht mitmachen soll, Abbruch jederzeit);
- „Was passiert mit Fotos?“ (nichts ohne Zustimmung).

### 4.3 Der Katalog: eklig, aber fair und sicher

**Für alle Challenges gilt:**
- kein Alkohol, keine Vapes, kein Tabak, keine Energydrinks für Minderjährige;
- jederzeit abbrechen; Abbrechen zählt als „angetreten“;
- das Personal entscheidet, nicht die Uhr;
- Produkte nur, wenn der Laden sie wirklich führt. Sonst steht die Challenge als „Idee · noch nicht im Laden“ im Händlerbereich und nicht bei Kunden.

| # | Challenge | Idee | Voraussetzung | Preis | Alter | Ekel/Schärfe |
|---|---|---|---|---|---|---|
| 1 | **Der stinkendste Fisch der Welt** (Surströmming) | Ein Happen auf Knäckebrot mit Zwiebel, 60 s im Mund behalten und schlucken. Dose wird **draußen** vom Personal geöffnet. | **1 Stempel** | **10 € Gutschein** + Abzeichen „Eiserner Magen“ + Avatar-Helm „Fischkopf“ | 16+ | 5/0 |
| 2 | **Sauer-Hölle** | Sauerste Süßigkeit 60 s lutschen, ohne auszuspucken; ein Versuch pro Tag | 2 Stempel ODER 1 Einladung | Sour-Box (Wert 5 €) | 12+ | 2/0 |
| 3 | **Schärfe-Leiter** | 5 Stufen scharfer Snacks; man steigt so weit, wie man will. Wertung = erreichte Stufe. **Keine** Ein-Chip-Extrem-Produkte. | 1 volle Karte ODER 15 € Einkauf | ab Stufe 4: 10 € Gutschein; Stufe 5: Abzeichen „Feuerfest“ | 18+ | 0/1–4 |
| 4 | **Blind-Sommelier** | 5 Limos aus aller Welt blind erraten, je 30 ml, alkoholfrei, unter 18 koffeinfrei | 2 Stempel | Gratis-Drink nach Wahl | alle | 0/0 |
| 5 | **Salmiak-Pokerface** | 3 Salmiak-Pastillen, dabei keine Miene verziehen. 2 Personen vom Personal werten. | 1 verifizierte Einladung | Abzeichen „Pokerface“ + 50 Kronkorken | 12+ | 3/0 |
| 6 | **Ekel-Bohnen-Roulette** | 6 Jelly Beans, gleich aussehend, halb lecker, halb eklig (Sorten wie „Stinkesocke“). Ehrlich sagen, welche eklig war. | 3 Stempel ODER 1 Einladung | Mystery-Tüte | alle | 4/0 |
| 7 | **Stinkfrucht-Bonbon** | Durian-Bonbon komplett lutschen | 1 volle Karte | 5 € Gutschein | alle | 4/0 |
| 8 | **Dosen-Turm** (ohne Essen) | 10 Dosen in 30 s stapeln, Turm muss 3 s stehen | 1 Stempel | Rekord-Abzeichen + Platz in „Rekorde“ | alle | 0/0 |
| 9 | **Kronkorken-Schnippen** (ohne Essen) | 10 Kronkorken in einen Eimer schnippen, 2 m Abstand | 1 Stempel | 30 Kronkorken je Treffer über 5 | alle | 0/0 |
| 10 | **Preis ist heiß** (ohne Essen) | Gesamtpreis eines Korbs mit 5 Snacks auf ±0,50 € schätzen | 25 € Einkauf ODER 2 Einladungen | Den Korb gewinnen | alle | 0/0 |
| 11 | **Blind-Griff** | 5 Snacks nur durch Tasten und Riechen erkennen | Liga Kämpfer | 10 € Gutschein | alle | 1/0 |
| F | **Finale: Die Krieger-Kiste** | geheim („???“) bis zum Halbfinale | Runde 2 bestanden | 50 € Gutschein + goldene Krieger-Karte + **eigener Mix im Sortiment** | 16+ | ? |

**Bewusst abgelehnt (Begründung steht im Händlerbereich):**

| Challenge | Grund |
|---|---|
| Zimt-Löffel | Gefahr, Zimt einzuatmen |
| Trockene Cracker ohne Trinken, Marshmallows stopfen | Erstickungsgefahr |
| Wetttrinken jeder Art, Energydrink-Mengen | Gesundheitsrisiko |
| Ein-Chip-Extrem-Schärfe | Behörden warnen davor, besonders bei Kindern und Jugendlichen |

**Preis-Ideen, die mehr hermachen als nur Gutscheine:**
- **Eigener Mix im Sortiment:** Der Champion stellt im Mix Studio seinen Mix zusammen. Der steht eine Saison lang als „Kevins Krieger-Mix“ im Sortiment.
- **Regal-Pate:** Ein Krieger-Schild mit Name und Avatar am Lieblingsregal, einen Monat lang.
- **Vorkosten:** Neue Sorten vor allen anderen probieren.
- **Avatar-Teile**, die man nur durch Mut bekommt: Fischkopf-Helm, Flammen-Rahmen, Pokerface-Maske, Krone für den Champion.
- **Goldene Kronkorken-Karte:** doppelte Kronkorken für eine Woche.

### 4.4 Turnier (eine Saison = 8 Wochen)

| Runde | Inhalt | Weiter mit | Preis |
|---|---|---|---|
| 1 · Qualifikation | 5 Challenges aus dem Katalog | ≥ 3 Siege | 10 € Gutschein oder Drink + Snack |
| 2 · Halbfinale | 5 härtere, bis dahin geheim | ≥ 2 Siege | 25 € oder Mystery-Tüte |
| 3 · Finale | Die Krieger-Kiste, bis dahin „???“ | 1 Sieg | Champion der Saison (Preise siehe oben) |

**Weitere Elemente:**
- **Sömmerda-OG:** Wer in den ersten 4 Wochen der ersten Saison eine Challenge schafft, bekommt das OG-Abzeichen. Es bleibt für immer. 
- **Duelle (ab Saison 2):** Zwei Krieger treten in derselben Challenge an. Der Sieger bekommt +50 Ruhm; dem Verlierer wird nichts abgezogen.

---

## 5 · Die Wand (Seite in der App + Bildschirm im Laden)

### 5.1 In der App (mittlerer Knopf)

```
┌─ WAND DER SÖMMERDAER KRIEGER ── Saison 1 · noch 23 Tage ─┐
│   🥈            🥇              🥉                         │  Podest: 3 große Avatare mit Liga-Rahmen
│  Sour Queen   Wasabi Willi    Chip Chef                  │
│   1.840         2.310           1.620  Ruhm               │
├──────────────────────────────────────────────────────────┤
│  [Saison] [Woche] [Rekorde] [Neu dabei] [Meine Crew]     │
│  4  ◉ Mango Max      Held      1.512  ▲2                  │
│  …                                                        │
│  17 ◉ DU (Darius)    Krieger     904  ▲5   → noch 96 bis Platz 16
├──────────────────────────────────────────────────────────┤
│  🐟 Heißeste Challenge: Surströmming · 9 von 23 geschafft │
│  ⏱ Rekorde: Dosen-Turm 11,4 s (Taki Tom) …               │
│  Kronkorken · Missionen · Prämien  (heutige Punkte-Seite) │
└──────────────────────────────────────────────────────────┘
```

**Die eigene Zeile:**
- Sie klebt unten am Rand, solange man nicht in der Liste ist (sticky).
- Sie zeigt immer „noch X Ruhm bis Platz Y“. Das ist das stärkste Motiv zurückzukommen.

### 5.2 Wand-Bildschirm im Laden

Er ersetzt den heutigen Theke-Modus in `06f-bizx.js`. Vollbild für 1920×1080, lesbar aus 3 bis 5 m.

**Inhalt:**
- Podest der Saison und Countdown;
- „Du bist der Nächste?“ mit drei leeren „?“-Karten und den Preisen;
- Challenge der Woche (z. B. Surströmming);
- großer Theke-QR: Anmelden oder „Ich bin da“;
- Laufband mit frischen Rekorden.

**Technik:**
- Aktualisierung im selben Browser über das vorhandene `commit`/Storage-Ereignis. Eine echte Live-Verbindung zu anderen Geräten bräuchte einen Server. So ist es auch beschriftet.
- Burn-in-Schutz: alle 60 s um 2 px verschieben.

---

## 6 · Kunden-Cockpit „Ich“ (Dashboard 2.0)

Reihenfolge von oben nach unten. Es gibt **genau eine** Jetzt-Karte.

1. **Krieger-Kopf:**
   - großer Avatar mit Liga-Rahmen;
   - Krieger-Name, Liga, Rang;
   - Ruhm-Balken zur nächsten Liga mit „noch 96“;
   - Knöpfe „Mein Club-Code“ und „Theke scannen“.
2. **Jetzt-Karte** (Rangfolge, nie zwei gleichzeitig):
   1. Challenge frisch freigeschaltet
   2. Rekord verloren („Hol ihn dir zurück“)
   3. Gutschein bereit
   4. Noch 1 Stempel bis zur vollen Karte
   5. Runde fast geschafft („1 Sieg fehlt“)
   6. Vorschlag: Challenge, die am nächsten an „frei“ ist
3. **Mein Turnierweg:** 3 Podest-Stufen als Mini-Leiste. Antippen öffnet „Challenges“.
4. **Stempelkarte:** 10 Felder mit „Thump“-Effekt beim neuen Stempel und Zähler „volle Karten: 2“.
5. **Wallet:** Club-Code (hell, groß, ein Tipp), Gutscheine, Kronkorken-Stand.
6. **Vitrine:** Abzeichen (gesammelt farbig, offen als Silhouette mit „?“ und einem Satz, wie man es bekommt).
7. **Meine Crew:** Einladungs-Link teilen; Liste der Eingeladenen mit Status „eingeladen“ oder „verifiziert ✓“.
8. **Verlauf:** Einkäufe, Challenges, Rekorde als Zeitachse (ersetzt „Bestellungen“).
9. **Einstellungen:** Krieger-Name, Sichtbarkeit auf der Wand, Avatar, Fotos ja/nein, Daten löschen. „Für Händler“ bleibt unverändert, wie vom Inhaber gewünscht.

### 6.1 „Juice“: Rückmeldung, die sich gut anfühlt

| Moment | Effekt | Grenze |
|---|---|---|
| Stempel | Stempel fällt mit Federung (Spring), Karte wackelt kurz, Vibration 12 ms | 600 ms |
| Ruhm bekommen | „+100“ fliegt zum Balken, Balken füllt sich, Funken am Ende | 900 ms |
| Liga-Aufstieg | Vollbild: alter Rahmen bricht, neuer schmilzt ein, Konfetti (vorhandenes `FX`/Canvas) | 1,8 s, überspringbar |
| Challenge frei | Kette springt auf, Karte leuchtet einmal | 700 ms |
| Rang verbessert | Zeile gleitet nach oben (FLIP), „▲5“ pulsiert einmal | 500 ms |
| Rekord verloren | Banner „Dein Rekord ist weg!“ mit Knopf „Zurückholen“ | statisch |

**Regeln:**
- Nur `transform` und `opacity`.
- Die vorhandene Qualitätsstufe `FX` (high, standard, reduced) gilt.
- Bei reduzierter Bewegung gibt es nur Farbwechsel und Text.
- Ton ist aus, bis man ihn einschaltet.

---

## 7 · Krieger-Avatare (ersetzen die 8 Emoji-Sticker)

**Aufbau:** Baukasten aus SVG-Teilen. Keine Bilddateien, keine externen Dienste, alles bleibt im Browser.

| Ebene | Auswahl |
|---|---|
| Gesichtsform | 6 |
| Hautton | 8 (inklusiv) |
| Augen | 10, mit Zwinkern im Leerlauf |
| Mund | 10 |
| Haare | 12 |
| Kopfbedeckung | 8 frei (Cap, Bandana, Mütze …) + **verdiente**: Fischkopf-Helm, Wikingerhelm, Krone, Flammen-Haar |
| Hintergrund | Liga-Farbe oder Muster |
| Rahmen | automatisch nach Liga (Holz → Diamant) |

**Verhalten und Grenzen:**
- **Foto bleibt möglich.** Neu: runder Zuschnitt mit Verschieben und Zoomen, Liga-Rahmen darum, optional Filter „Comic“ (Canvas, lokal).
- **Demo-Krieger** bekommen ihren Avatar deterministisch aus dem Namen. So sehen sie immer gleich aus.
- **Größe:** Der Baukasten lädt erst, wenn man den Editor öffnet (wie `scan-core.js`). Ziel ≤ 8 KB gzip. Anzeige-Avatare sind fertige kleine SVG-Strings.
- **Zugänglichkeit:** Jeder Avatar hat einen Alt-Text („Avatar von Mango Max, Liga Held“).

---

## 8 · Anmelden besser erklärt + Seite „So funktioniert’s“

### 8.1 Anmeldung (Dialog `#dlgAuth`)

**Heute:** E-Mail und Passwort, Daten nur im Browser, Demo-Knöpfe. Die Oberfläche erklärt nicht, was ein Konto bringt und wo die Daten liegen.

**Neu:**

1. **Oben drei Vorteile mit Symbol:** Stempel sammeln · auf die Wand kommen · Challenges freischalten.
2. **Drei Schritte mit Fortschrittspunkten:**
   1. „E-Mail und Passwort“, mit Hinweis direkt am Feld: „Das Passwort wird nur in diesem Browser gespeichert (Demo). Es gibt keinen Server und keine Bestätigungs-Mail.“
   2. „Dein Krieger-Name“: Spitzname mit Vorschlägen. Der echte Name bleibt privat.
   3. „Dein Avatar“: Schnellwahl aus 6 fertigen oder „Später“.
3. **Danach Onboarding in 3 Karten:**
   - „Zeig an der Theke deinen Club-Code“;
   - „Schalte deine erste Challenge frei: 1 Stempel reicht für den Fisch 🐟“;
   - „Willst du auf die Wand? (Ja/Nein)“.
4. **Hilfe:**
   - „Passwort vergessen?“ erklärt ehrlich: „In der Demo nicht wiederherstellbar. Lege ein neues Konto an oder nutze ‚Demo-Kunde‘.“
   - Link „So funktioniert’s“ unten im Dialog.

### 8.2 Seite „So funktioniert’s“ (komplett eigene Seite)

Eigene Route `#so-gehts`, nicht in der unteren Leiste. Erreichbar über:
- „?“ in der Kopfzeile;
- jeden „?“-Knopf (springt zum passenden Abschnitt);
- den Anmelde-Dialog;
- den Wand-Bildschirm (QR).

**Aufbau:**
- Oben großer Titel mit animierter Wand-Szene (SVG).
- Darunter eine Kapitel-Leiste, die beim Scrollen mitläuft.
- Jedes Kapitel hat eine Mini-Vorschau des echten Bauteils und einen Knopf „Zeig’s mir“, der direkt dorthin springt.

| Kapitel | Inhalt |
|---|---|
| 1 · Anmelden | Die 3 Schritte. Was gespeichert wird und wo (nur dieser Browser). Demo-Kunde. Abmelden. Daten löschen. |
| 2 · Stempel sammeln | Club-Code an der Theke zeigen; 1 Stempel je Tag ab Mindestbetrag; volle Karte = Prämie |
| 3 · Kronkorken & Ruhm | Der Unterschied: ausgeben oder Rang. Die Ruhm-Tabelle. Der Fair-Play-Deckel. |
| 4 · Challenges freischalten | Die 5 Bausteine und „ODER“. Beispiel Surströmming: 1 Stempel. Was „verifizierte Einladung“ heißt. |
| 5 · Antreten | Anfragen → an der Theke Code zeigen → Personal wertet. Abbrechen ist okay. |
| 6 · Turnier & Saison | 3 Runden, geheime Runden, Preise, OG |
| 7 · Die Wand | Ligen, Bestenliste, Sichtbarkeit an/aus, Krieger-Name |
| 8 · Avatare | Baukasten, verdiente Teile, Foto bleibt im Browser |
| 9 · Fair Play & Sicherheit | Alter, Sicherheitskarten, keine Vapes und kein Alkohol in Challenges, Fotos nur mit Ja |
| 10 · Fragen & Antworten | 10 kurze Fragen, aufklappbar |

**Text:** kurze Sätze, aktive Verben, „du“, keine Fachwörter. Jede Zahl im Text kommt aus denselben Konstanten wie die Engine, damit Erklärung und Verhalten nie auseinanderlaufen. Ein Test vergleicht beide.

---

## 9 · Design-Richtung „Arena“

- **Marke bleibt:** Sömmerda-Rot, Schrift und Token aus `DESIGN-SYSTEM.md`.
- **Wand und Challenges** bekommen einen dunklen „Arena“-Raum:
  - tiefes Nachtblau bis Schwarz;
  - Spotlight-Verlauf von oben;
  - feines Rauschen als CSS-Textur (keine Bilddatei).
- **Neue Token**, nur in `:root`, der Token-Wächter im Build prüft das:
  - `--arena-bg`, `--arena-spot`;
  - Liga-Materialien `--lg-holz`, `--lg-bronze`, `--lg-silber`, `--lg-gold`, `--lg-diamant`;
  - Skalen `--ekel-1…5` (grün → giftgrün), `--scharf-1…5` (gelb → rot).
- **Material:** Liga-Rahmen als `conic-gradient` mit Schimmer, der der Neigung folgt (vorhandenes `tileTilt`). Bei reduzierter Bewegung statisch.
- **Typo:** Ränge, Ruhm und Zeiten in tabellarischen Ziffern. Challenge-Titel in Versalien, schmal und groß.
- **Kontrast:** Text ≥ 4,5:1 auch auf der Arena-Fläche. Giftgrün nur als Fläche, nie als Fließtext.

---

## 10 · Phasen mit Abnahme

| Phase | Inhalt | Abnahme (messbar) |
|---|---|---|
| **WK0 · Sicherung & Grundlinie** | Git-Tag `abholsystem-final` auf den letzten Stand vor dem Umbau. Ordnerkopie `dom-drops-src/archiv/abholsystem-v3/` (Quellen + gebaute Dateien). Die letzte Vercel-Bereitstellung mit Abholsystem bleibt über ihre eigene URL erreichbar. Abhängigkeitskarte aus Abschnitt 1 vervollständigen. Grundlinie messen: gzip, Lighthouse (Median aus 5), axe, Selbsttests, Regression. | Tag und Archiv vorhanden; Archiv baut für sich und startet. Messwerte stehen in `PLAN-v4.md`. Push des Tags nur nach Freigabe. |
| **WK1 · Abholsystem entfernen** | Warenkorb, Reservieren, Abholzeit, Ticket, Abholrabatt, Storno, Abhol-Nachrichten, Bestell-Ansichten und Theke-Modus raus. `S.orders` (erledigt) → `S.buys` per Migration. „Einkauf an der Theke“ als neue Punkte-Quelle. Shop → Sortiment. Selbst-Scan an der Theke → „Ich bin da“ für Challenges. | Kein „Abhol“, „Tüte“, „Reservier“ mehr in der Oberfläche (Grep-Test). Alter Speicherstand wird ohne Verlust von Stempeln, Kronkorken und Gutscheinen übernommen (Test mit gesichertem Stand). Selbsttests angepasst und grün. gzip von `index.html` ≤ Grundlinie. |
| **WK2 · Ruhm & Bestenliste** | Ruhm-Buch, Ligen, Fair-Play-Deckel, Saisons, 5 Ansichten, Demo-Krieger | Einheitentests für jede Zeile der Ruhm-Tabelle. Deckel greift (Test). Vapes und Pfand: 0 Ruhm (Test). |
| **WK3 · Challenges & Freischalten** | Katalog als Daten, ODER-Wege, 5 Zustände der Karte, „?“-Blatt, Sicherheitskarten, Anfrage, Ergebnis im Händlerbereich, Einladungen mit „verifiziert“ | Geheime Challenge-Namen stehen nicht im DOM (Test). Jeder Weg einzeln freischaltbar (Test). Ergebnis eintragen ≤ 3 Tipps. |
| **WK4 · Turnier, Rekorde, Abzeichen** | 3 Runden, geheimes Finale, Preise als Gutschein, Rekorde, Abzeichen, OG | Alle Übergänge der Zustandsmaschine getestet. Ein Gutschein je Gewinn (idempotent wie heute `issueVoucher`). |
| **WK5 · Die Wand** | App-Seite (mittlerer Knopf) und Wand-Bildschirm im Händlerbereich | 1920×1080 ohne Überlauf. QR aus 2 m mit 3 Handys gelesen. Eigene Zeile klebt. Kein echter Name sichtbar. |
| **WK6 · Kunden-Cockpit** | Aufbau aus Abschnitt 6, Juice aus 6.1 | Genau eine Jetzt-Karte in allen 6 Zuständen (Test). Animationen nur transform/opacity (vorhandener pw-Test). Bei reduzierter Bewegung keine Animation. |
| **WK7 · Krieger-Avatare** | Baukasten, verdiente Teile, Foto mit Zuschnitt, Demo-Avatare | Editor lädt erst beim Öffnen; ≤ 8 KB gzip. Alt-Texte vorhanden. Alter Avatar (Sticker oder Foto) wird übernommen. |
| **WK8 · Anmeldung & „So funktioniert’s“** | Neuer Anmelde-Ablauf, Onboarding, eigene Erklärseite, „?“-Sprünge | Zahlen-Abgleich Erklärung ↔ Engine 100 % (Test). Jeder „?“-Knopf springt zum richtigen Kapitel. Tastatur komplett. |
| **WK9 · Gesamtabnahme & Start** | Volle Regression, Lighthouse, axe, Vape-Wächter, Doku, Bereitstellung | axe 0 auf allen Seiten. Lighthouse nicht schlechter als WK0 (Ziel: LCP besser, weil Warenkorb und Abholung wegfallen). CLS 0. Bericht nur mit gemessenen Werten. |

**Reihenfolge:**
- WK0 → WK1 sind Pflicht vor allem anderen, weil WK1 die Datenquelle wechselt.
- Danach: WK2 → WK3 → WK4 → WK5.
- WK6, WK7 und WK8 können parallel laufen, sobald WK2 steht.

**Größe:** Neuer Code für Wand und Challenges kommt in eine eigene, nachgeladene Datei `wand.js` (wie `biz.js`), Ziel ≤ 25 KB gzip. Die Startseite wird dadurch nicht schwerer.

---

## 11 · Ehrlichkeit, Jugendschutz, Recht (Kurzfassung)

| Thema | Umsetzung |
|---|---|
| **Demo** | Konten, Einladungen, Wand-Live-Stand und Gutscheine leben in diesem Browser. Überall, wo ein Server nötig wäre, steht „Demo · auf diesem Gerät“. |
| **Vapes** | 0 Kronkorken, 0 Ruhm, 0 Stempel-Fortschritt. Nie in Challenges, Preisen, Missionen, auf der Wand oder in der Erklärung als Werbung. Altersabfrage bleibt. |
| **Alter** | Jede Challenge hat ein Mindestalter. Schärfe-Leiter 18+, Surströmming 16+. Das Personal prüft vor Ort. In der Demo ist das ein Häkchen, beschriftet. |
| **Sicherheit** | Sicherheitskarte vor jeder Challenge, Abbruch jederzeit, abgelehnte Ideen mit Begründung (Abschnitt 4.3) |
| **Wettbewerb statt Glücksspiel** | Die Wand ist Können. Teilnahmebedingungen je Saison als eigener Abschnitt in „So funktioniert’s“. Echte Preise im echten Betrieb erst nach Prüfung durch einen Anwalt. |
| **Fotos und Namen** | Wand nur mit Ja. Krieger-Name statt echtem Namen. Fotos verlassen den Browser nicht. |
| **Rabatte** | Gutscheine nicht für Vapes und Pfand, wie heute |

---

## 12 · Offene Entscheidungen (vor WK1 klären)

1. **Name:** „Wand der Sömmerdaer Krieger“ (Vorschlag) oder kürzer „Sömmerda Warriors“?
2. **Saisonlänge:** 8 Wochen (Vorschlag) oder 4?
3. **Surströmming:** Führt der Laden ihn wirklich? Sonst bleibt die Challenge in der Demo als „Idee“ beschriftet.
4. **Backup-Tag:** Darf der Git-Tag `abholsystem-final` gepusht werden? Er ist eine zusätzliche Referenz neben dem Arbeits-Branch.
5. **Monats-Ziehung:** behalten (Vorschlag) oder zugunsten der Wand entfernen?

---

## Stand

- Plan erstellt. **Noch keine Code-Änderung.** Das Abholsystem ist unverändert live.
- Nächster Schritt nach Freigabe: **WK0** (Sicherung und Grundlinie).
