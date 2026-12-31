# Masterplan · UX, UI und Konversion (§91, Dezember 2026)

Ziel: Mehr Besucher werden Mitglied und kommen wieder. Der Ladebildschirm fühlt sich schneller und hochwertiger an.
Jede Änderung wird vorher und nachher gemessen. Alle Zahlen unten sind gemessen: lokal mit Playwright im
Demo-Modus (nur Gerätespeicher, keine Server-Konten), 390 × 844 und 1280 × 800.

## 1 · Ist-Analyse (vor §91, Stand 253038e)

### Weg eines Neukunden

| Schritt | 390 px | 1280 px | Beleg |
|---|---|---|---|
| Ladebildschirm bis zum tippbaren Knopf „Jetzt Mitglied werden“ (erster Besuch) | **5,35 s** | **5,12 s** | ist91.js `firstVisit.ctaUsable` |
| Ladebildschirm in einem neuen Tab (wiederholter Besuch) | **3,77 s** | **3,83 s** | `repeatNewTab.splashGone` |
| Neuladen im selben Tab | kein Ladebildschirm | kein Ladebildschirm | `reloadSameTab` |
| Club-Tür: Knopf | 346 × 60 px, unten bei y = 628 | 516 × 60 px, y = 659 | über dem Rand |
| Club-Tür: Vertrauenszeile (kostenlos …) | y = 847 (Bildschirm 844) | y = 861 (800) | **unter dem Rand** |
| Club-Tür: Text über dem Rand | 267 Zeichen | 229 Zeichen | |
| Registrierung öffnen | 1,0 s | 1,0 s | |
| Registrierung: Felder | 4 Pflichtfelder (vorausgefüllt), 1 Häkchen | gleich | |
| Registrierung: erstes Feld | **y = 708** | y = 520 | Kopfgrafik und Kartenvorschau davor |
| Registrierung: Absende-Knopf | **y = 1256** (Bildschirm 844) | y = 1067 (800) | **scrollen nötig** |
| Absenden → SMS-Vorschau → Erfolgsmoment | 2,9 s | 2,9 s | |
| Tour danach | 5 Schritte | 5 Schritte | Schritt 1 zeigt dieselbe Karte wie der Erfolgsmoment |
| Taps bis zur Stempelkarte | 9 (4 mit „Überspringen“) | 9 | |
| Konsolenfehler | 0 | 0 | |

### Ladebildschirm (Code)
- Feste Mindestdauer: erster Besuch 4,0 s, installierte App 4,6 s, danach 2,6 s, dazu 0,98 s Flug in die Kugel.
- Die Prozentanzeige läuft nach der Zeit, gedeckelt vom echten Stand. Die Meldungen („Drinks werden kaltgestellt …“) sind Show, kein Ladeschritt.
- `spl-ui.js` (51,8 KB) wird synchron per `document.write` geladen und hält beim ersten Besuch den Seitenaufbau an.
- In jeder neuen Browser-Sitzung (neuer Tab) läuft er wieder.

### Lighthouse (mobil, 5 Läufe, Median, lokaler Prüfserver)
Performance 70 · LCP 8,0 s · FCP 2,8 s · TBT 94 ms · CLS 0 · Barrierefreiheit 100.
Hinweis: Lighthouse sieht den Ladebildschirm nicht (er ist für Prüf-Bots aus). Der Prüfserver liefert nur die
Startseite aus, Schriften fehlen dort. Die Werte dienen nur als Vergleich vorher/nachher, nicht als echte Ladezeit.

### Die 10 größten Reibungspunkte

| # | Reibung | Wirkung | Aufwand | Beleg |
|---|---|---|---|---|
| 1 | Erst nach 5,1–5,4 s kann man „Mitglied werden“ tippen | 5 | 3 | ist91 |
| 2 | Ladebildschirm in jeder neuen Sitzung erneut 3,8 s | 4 | 1 | ist91 |
| 3 | Fortschritt und Meldungen nur gespielt, nicht echt | 3 | 2 | splash.html |
| 4 | Registrierung mobil: erstes Feld bei y = 708, Absenden bei y = 1256 | 5 | 2 | tr.js, Screenshot pre-2-reg-390 |
| 5 | Kein „Schritt 1 von 2“ im Formular (die SMS sagt „Schritt 2 von 2“) | 2 | 1 | Screenshot |
| 6 | Vertrauenszeile an der Tür unter dem Rand | 3 | 1 | tr.js |
| 7 | Tour mit 5 Schritten, Schritt 1 doppelt zum Erfolgsmoment | 3 | 2 | ist91 |
| 8 | Keine Messpunkte für den Trichter | 4 | 2 | Code |
| 9 | `spl-ui.js` blockiert beim ersten Besuch den Seitenaufbau | 3 | 2 | build.mjs |
| 10 | Ohne Konto kein Blick ins Sortiment (Tür sperrt alles) | ? | 3 | Entscheidung des Inhabers, nur als Test vorschlagen |

## 2 · Masterplan

Jede Zeile: Problem → Hypothese → Änderung → Messgröße → Erfolgskriterium.

### Phase 1 (dieses Paket)

| | Hypothese | Änderung | Messgröße | Ziel |
|---|---|---|---|---|
| A1 | Wer schneller den Knopf sieht, springt seltener ab | Ladebildschirm 2.0: kurzer Marken-Moment, endet, sobald die App bereit ist | Zeit bis Knopf tippbar | ≤ 1,5 s (erster Besuch) |
| A2 | Wiederkehrer wollen sofort zur Karte | Wiederkehrer und App: nur kurzer Logo-Moment | Dauer Ladebildschirm im neuen Tab | ≤ 0,8 s |
| A3 | Ehrliche Anzeige schafft Vertrauen | Fortschritt nur aus echten Schritten; Balken nur, wenn es wirklich dauert | Code-Prüfung, kein Zeitfortschritt | erfüllt |
| A4 | Der Nutzen bleibt hängen | Eine Nutzen-Zeile („6 Stempel = 1 Snack gratis“ oder persönlicher Stand) | sichtbar | erfüllt |
| A5 | Kleiner = schneller Start | Ladebildschirm-Datei schlanker (keine Schnee-Engine) | Größe `spl-ui.js` | ≤ 15 KB |
| B1 | Absenden ohne Scrollen hebt den Abschluss | Registrierung mobil: Kartenvorschau und Kopf kleiner, „Schritt 1 von 2“ | y Absende-Knopf | ≤ Bildschirmhöhe bei 390 px |
| B2 | Vertrauen direkt am Knopf | Vertrauenszeile unter den Knopf; „jederzeit löschbar“ (Funktion existiert) | y Vertrauenszeile | über dem Rand |
| M1 | Ohne Messung kein Fortschritt | Trichter-Ereignisse lokal zählen (ohne personenbezogene Daten) | Ereignisse vorhanden | alle 9 Ereignisse |

### Phase 2
- Tour auf 3 Schritte, ohne Wiederholung der Karte (Ziel: Taps bis zur Karte 9 → 7).
- Erfolgsmoment: Knopf „Karte an der Theke zeigen“ öffnet direkt den QR-Code.
- Einheitliche Abstände und Knopfgrößen prüfen (Tippflächen ≥ 44 px, Kontrast AA) mit axe auf allen Seiten.
- Leere, Lade- und Fehlerzustände je Seite nachziehen.

### Phase 3
- Trichter-Ereignisse datenschutzfreundlich an den Server senden (eigene Tabelle, nur Zähler, kein Personenbezug), dann echte Abschlussraten.
- Test mit dem Inhaber abstimmen: Sortiment ohne Konto ansehen, Tür erst beim Stempel (Reibung 10).
- Rückkehr-Gründe sichtbar machen (nächster Stempel, Comeback-Bonus, Challenge-Termin), ohne Druck.

### Phase 4 (§95, ergänzt nach Phase 3)
- Wochenblick für den Inhaber: diese Woche gegen Vorwoche, 30-Tage-Verlauf, Vorschlag zur größten Absprungstelle – nur Hinweise, keine Automatik.
- Lade-, Leer- und Fehlerzustände gezielt erzwingen (langsames Netz, Ladefehler, leere Listen, offline) und Lücken schließen.
- „App installieren“ erst nach einem echten Erlebnis anbieten (erster Einkauf oder Stempel) und Angebot → Tipp → Installation anonym zählen.
- Nachmessung des ganzen Neukunden-Wegs gegen die Ist-Analyse.

## 3 · Ladebildschirm-Varianten

Alle drei: gleiche Logik (endet, sobald die App bereit ist, Mindestdauer kurz), Überspringen, ruhige Variante bei
„Bewegung reduzieren“, ausgeblendet ohne Layoutsprung. Vorschau: `?splash=puls`, `?splash=lolli`, `?splash=karte`.

- **Puls**: Rundlogo erscheint und pulsiert einmal, Name darunter.
- **Lolli**: Der Lolli-Wirbel dreht sich auf und zieht sich zu einer Spirale, dann der Name.
- **Karte**: Die Club-Karte fliegt ein, die Stempel füllen sich bis zum eigenen Stand.

## 4 · Messpunkte (lokal, ohne personenbezogene Daten)

`spl_seen`, `spl_skip`, `gate_seen`, `gate_cta`, `reg_open`, `reg_submit`, `sms_ok`, `reg_done`, `first_stamp`.
Gespeichert nur im Gerät (`sd.fn`: Zähler und erster Zeitpunkt), lesbar mit `DD.fn()`. Das ist kein Analytics-Ersatz.
Echte Raten über alle Kunden gibt es erst mit Phase 3.
Zusätzlich gezählt: `spl_done` (Ladebildschirm regulär beendet, mit Dauer in ms) und `gate_login` (Tür → Anmelden).

## 5 · Phase 1 umgesetzt · Vorher/Nachher (gemessen, lokal, Playwright)

Empfehlung aus dem Variantenvergleich: **neue Gäste sehen „Lolli“** (Marke, kein Versprechen), **Mitglieder „Karte“**
mit ihrem echten Stand. „Puls“ bleibt als Vorschau. Alle drei: Knopf tippbar nach 1,31–1,33 s (390 und 1280 px),
0 Konsolenfehler, 0 axe-Verstöße. Im Vorführmodus heißt die Karte „Demo-Karte“, die Zeile trägt „(Vorführmodus)“.

| Messgröße | Vorher | Nachher | Ziel | |
|---|---|---|---|---|
| A1 · Knopf tippbar, erster Besuch (390 / 1280) | 5,35 s / 5,12 s | 1,29 s / 1,27 s | ≤ 1,5 s | erfüllt |
| A2 · Ladebildschirm im neuen Tab (390 / 1280) | 3,77 s / 3,83 s | 0,71 s / 0,77 s | ≤ 0,8 s | erfüllt |
| A2 · Mitglied mit Karte, neuer Tab | – | 0,41 s | – | |
| A3 · Fortschritt | zeitbasiert (Mischwert) | nur echte Schritte, Balken erst nach 0,6 s | kein Zeitfortschritt | erfüllt |
| A4 · Nutzen-Zeile | Gruß/Stand | Gruß/Stand bzw. „6 Stempel sammeln = 1 Snack gratis“ | sichtbar | erfüllt |
| A5 · Größe `spl-ui.js` | 51,8 KB | 13,4 KB | ≤ 15 KB | erfüllt |
| Überspringen | – | Knopf 133 × 44 px, weg nach 0,27 s | ≥ 44 px | erfüllt |
| Bewegung reduzieren | 1,2 s + Abflug | 0,31 s | kurz | erfüllt |
| B1 · Absende-Knopf unten, Vorführmodus (390 × 844 / 1280 × 800) | 1256 / 1067 | 784 / 707 | ≤ sichtbare Fläche | erfüllt |
| B1 · Absende-Knopf unten, echter Modus (390 × 844 / 1280 × 800) | – | 823 / 725 (Dialogrand 778) | ≤ sichtbare Fläche | erfüllt |
| B1 · Kleines Handy 360 × 740, echter Modus | – | 827 | ≤ 740 | **offen** |
| B1 · Erstes Feld (390) | y 708 | y 315 | höher | erfüllt |
| B2 · Vertrauenszeile (390 / 1280) | y 847 / 861 (unter dem Rand) | y 706–750 / 737–756 | über dem Rand | erfüllt |
| M1 · Messpunkte | 0 | 9 von 9 ausgelöst (+ `spl_done`, `gate_login`) | alle 9 | erfüllt |
| Taps Tür → Karte | 9 | 9 | Phase 2: 7 | Phase 2: 7 ✔ |
| Absenden → Erfolgsmoment | 2,9 s | 2,9 s | – | unverändert |
| Lighthouse mobil, Median aus 5 (Score / LCP simuliert) | 70 / 8,0 s | 90 / 2,8 s | – | s. Hinweis |
| Lighthouse Barrierefreiheit / CLS | 100 / 0 | 100 / 0 | – | gehalten |

Hinweis Lighthouse: Prüfserver ohne Webfonts; der Ladebildschirm wird für Lighthouse nicht gezeigt. Das LCP-Element ist
vorher wie nachher `#gate > div.gt-in`; ungedrosselt gemessen 0,41 s → 0,28 s. Den großen Sprung im simulierten Wert
kann ich keiner einzelnen Änderung sicher zuordnen.

Nebenbei gefundener Fehler (behoben): Die Feld-Hüllen im Anmelde-Dialog heißen `.fl` wie die Geschmacks-Chips in
`app.css` und bekamen deren Polster und Rahmen (+23 px je Feld, Augen-Symbol verschoben). Rücksetzung `.auth-pane .fl`.
Fehlermeldungen der Registrierung stehen jetzt direkt unter dem betroffenen Feld (`aria-describedby`, Fokus, sichtbar).

Rücktests: Selbsttest 252/252, Händlerbereich, Mobil-Ansicht, späte Styles (1440), Admin §88/§89 – je 0 Fehler.

## 6 · §92 · Feinschliff mobil (nach Screenshot-Feedback)

Geprüft auf niedrigen Handy-Höhen (390 × 664 und 375 × 667, Safari mit Leisten) sowie 390 × 844.

- **Glocke 3.0**: eigene Glocke (Körper schwingt gedämpft, Klöppel schwingt verzögert nach, zwei Schallbögen,
  Lichthof, Zähler ploppt federnd auf). Läutet bei neuer Nachricht und einmal je Sitzung beim Öffnen, wenn etwas
  ungelesen ist; danach Ruhe (vorher: Dauer-Puls am Zähler und 5 × kreisender Ring). Beim Lesen schrumpft der Zähler
  weg. „Bewegung reduzieren“: keine Animation. Gemessen: Läuten 1,8 s nach Start, kein zweites Läuten nach Neuladen.
- **Kopfzeile**: gleichmäßige Abstände (6 px, unter 390 px 4 px bei 40-px-Knöpfen), kein Überlappen mit dem Logo
  (360/375/390 px), einheitliche Zähler (Kirsche, cremefarbener Ring), Druck-Feedback.
- **SMS-Schritt**: lesbarer Push-Hinweis (App-Symbol, „Nachrichten · jetzt“, Code groß) statt Mini-Handy mit 8-px-Schrift.
- **Erfolgsmoment**: Abstand Haken ↔ Überschrift, Zeilenhöhe .94, ausbalancierte Zeilen, kleinere Größen bei
  niedriger Höhe; Text deckend (Konfetti schien durch den 75-%-Text).
- **Tür bei niedriger Höhe**: beide Knöpfe und die Vertrauenszeile sichtbar (390 × 664, 375 × 667), Karte skaliert als Ganzes.
- **Schrift**: ausbalancierte Zeilen für Fortschritts- und Hinweistexte (kein einzelnes Wort in der letzten Zeile).

Rücktests: Selbsttest 252/252, Händlerbereich, Mobil-Ansicht, späte Styles, Admin §88/§89 – je 0 Fehler; axe 0 Verstöße
(Tür 360/390/1440, Ladebildschirm, Registrierung).

## 7 · §93 · Phase 2 umgesetzt

| Punkt | vorher | nachher | gemessen |
|---|---|---|---|
| Taps Tür → Karte (Tour komplett) | 9 | **7** | 390 und 1280 px, je 7; Tour 3 Schritte |
| Tür → Club-Pass mit QR-Code | über „Ich“ → Knopf | **3 Taps**: Mitglied werden → Absenden → „QR-Code zeigen“ | 0,81–0,93 s vom Tipp bis zum offenen Pass |
| Knöpfe unter 44 px (sichtbare, alle 5 Seiten) | 390 px: 23 / 35 / 5 / 26 / 17 | **0** auf allen Seiten | 390 und 1440 px; Messung mit Treffertest ±21 px |
| axe (WCAG 2.2 AA + Best Practice), 5 Seiten eingeloggt | 0 | 0 | 390 und 1440 px |
| Offline-Zustand | kein Hinweis | Hinweis oben, „Wieder online“ nach Rückkehr | Pass mit QR-Code öffnet offline |

- **Tour 3 Schritte**: „So sammelst du“ (Stempel), „Freitags bis 25 €“ bzw. Coins, „Startklar“ mit Hilfe-Wegweiser.
  Die Karte entfällt, weil sie direkt davor im Erfolgsmoment groß zu sehen ist. Die Tour bleibt unter „Ich“ → „Kurze Tour“.
- **Erfolgsmoment**: zweiter Knopf „QR-Code zeigen“ öffnet sofort den Club-Pass (ohne Tour) – für alle, die schon an der
  Theke stehen. Ereignis `cele_qr` (lokal).
- **Tippflächen**: Kopfzeile 44 px ab 390 px Breite (darunter 40 px, sonst stößt sie ans Logo), Story-Pfeile, Hinweis-
  Schließen, Challenge-Glocken, „Bedingungen“, Hilfe-Chips, „Alle Benachrichtigungen“, Laufband-Produkte, Logo.
  Kleine Kreise (Story-Pause, Schalter) behalten ihre Optik und bekommen eine unsichtbare 44-px-Fläche.
  Produktkarte: der ganze Textbereich öffnet die Details (vorher nur die 18 px hohe Namenszeile).
- **Gefundener Fehler**: In der unsichtbaren Überschrift „Geheime Challenges“ steckte ein „?“-Knopf, der per Tastatur
  erreichbar, aber nicht zu sehen war – entfernt.
- **Leere Zustände** waren schon vorhanden und wurden geprüft: Suche („Nichts gefunden“ + Vorschlag), Sortiment-Filter
  (Zurücksetzen), Favoriten (Vorschläge), Einkäufe, Wallet, Postfach, Challenges. Neu ist nur der Offline-Zustand.
- Hinweis Kopfzeile unter 390 px: bewusst 40 px (WCAG-AA-Mindestmaß 24 px ist erfüllt).

Rücktests: Selbsttest 252/252, Händlerbereich, Mobil, späte Styles, Admin §88/§89 – je 0 Fehler; axe 0 (Tür, Ladebildschirm,
Registrierung, Anmeldung, SMS, Erfolgsmoment, Tour 3/3, Beispielvorschau).

## 8 · §94 · Phase 3 umgesetzt

**P3-1 · Anonyme Zähler auf dem Server**
- Tabelle `sd_fn` (Tag, Ereignis, Anzahl). Keine Nutzer-ID, keine IP, kein Gerät, kein Zeitstempel unter Tagesebene.
  Schreiben nur über `sd_fn_hit(ereignis)`, mit fester Liste erlaubter Ereignisse; Lesen nur über `sd_fn_admin()` mit
  Inhaber-Konto (`is_admin()`). Direkter Tabellenzugriff ist für `anon` und `authenticated` gesperrt (SQL: `supabase/sd_fn.sql`).
- Die App sendet nur im echten Modus, nicht auf localhost, je Ereignis höchstens einmal pro Seitenaufruf, und gar nicht bei
  „Nicht verfolgen“ bzw. Global Privacy Control. Im FAQ steht, was gezählt wird.
- Händlerbereich → Kundenclub → **Neukunden-Weg**: Tür gesehen → „Mitglied werden“ → Formular → abgeschickt → Code → Konto
  fertig → erster Stempel, je mit Anteil vom Start und vom Schritt davor; größter Absprung markiert; 7/30 Tage.
  Im Vorführmodus: nur die Zähler dieses Geräts, deutlich als Demo gekennzeichnet.
- **Grenze, ehrlich:** Die Zähler sind anonym aufrufbar und lassen sich daher künstlich erhöhen (Deckel 100.000 je Ereignis
  und Tag). Sie zeigen Größenordnungen und Absprungstellen, keine geprüften Zahlen. Wer die Seite mehrfach öffnet, zählt mehrfach.

**P3-2 · Test „Sortiment ohne Konto“ (Inhaber entscheidet, Standard aus)**
- Einstellungen → Pakete → „Test: Sortiment ohne Konto“. Echt: gespeichert in `settings.guest_browse` auf dem Server
  (lesen alle, schreiben nur das Inhaber-Konto, per RLS geprüft); Vorführung: nur auf diesem Gerät.
- An: Auf der Club-Tür erscheint „Sortiment ansehen“. Gäste sehen das Sortiment ohne Vapes, nur zum Ansehen; Stempel, Karte und
  Gutscheine bleiben hinter der Tür. Unten führt „Club-Karte holen“ direkt zur Registrierung.
- Wie oft das genutzt wird, zählt `guest_browse` und steht im Neukunden-Weg. Ob der Test bleibt, entscheidet der Inhaber
  nach den echten Zahlen. Die Tür selbst wurde nicht abgeschafft.

**P3-3 · Rückkehr-Gründe, ohne Druck**
- Startseite, Stempelkarte: „Beim nächsten Besuch“ mit höchstens drei ruhigen Zeilen aus echten Werten: heutiger Stempel schon
  drin, Comeback-Gutschein (nur wenn er nicht schon oben als Ticket steht), zugesagter oder angefragter Freitagstermin,
  Öffnungszeit mit Adresse aus den Einstellungen. Kein Countdown, keine Alarmfarbe, kein „nur heute“, nichts antippbar.

Gemessen (Playwright, lokal): Neukunden-Weg-Seite axe 0 bei 390/1280; Sendetest mit abgefangener Anfrage: localhost 0 Anfragen,
mit Erzwingen je Ereignis 1 Anfrage (`gate_seen`, `gate_cta`, `reg_open`), mit Global Privacy Control 0; Gast-Ansicht 24 Produkte
in 3 Kategorien, 0 Vapes, axe 0, Weiter zur Registrierung funktioniert; „Beim nächsten Besuch“ axe 0, kein Überlauf.
SQL (zurückgerollt): anonyme Zähler zählen, unbekannte Ereignisse werden ignoriert, `sd_fn_admin` ohne Inhaber = verboten;
Schalter schreiben als `anon` bzw. als Konto ohne Inhaber-Recht = abgewiesen (RLS).

## 9 · §95 · Phase 4 umgesetzt

**P4-1 · Wochenblick im Neukunden-Weg** (nur mit echten Serverzahlen, Inhaber-Konto)
- Tabelle „Diese Woche“: Tür gesehen, „Mitglied werden“, neue Konten, erste Stempel – letzte 7 Tage gegen die 7 davor,
  dazu Tür → Konto in Prozent und die Änderung in Prozentpunkten. Unter 20 Türaufrufen pro Woche steht der Hinweis, dass
  Änderungen meist Zufall sind.
- „Türaufrufe pro Tag“ über 30 Tage: eine Balkenreihe, Wert beim Darüberfahren, dieselben Zahlen als Tabelle aufklappbar.
- „Was tun?“: zur größten Absprungstelle ein kurzer Vorschlag, der auf vorhandene Schalter zeigt (z. B. Willkommens-Gutschein,
  Test „Sortiment ohne Konto“). Die App ändert dafür nichts von selbst.

**P4-2 · Lade-, Leer- und Fehlerzustände** (erzwungen mit Playwright)

| Zustand | Vorher | Nachher |
|---|---|---|
| Händlerbereich lädt langsam (3 s verzögert) | 3,4 s ohne sichtbare Rückmeldung | ab 200 ms Startbild „Dashboard wird geöffnet“ |
| Dialog wartet auf nachgeladene Stile (3 s) | 3,0 s ohne Rückmeldung | ab 200 ms Anzeige „Lädt …“, danach weg |
| Stile laden gar nicht | Meldung im Code vorhanden (vorher nicht getestet) | getestet: Meldung „FAQ konnte nicht geladen werden“, Anzeige verschwindet vorher |
| Händlerbereich nicht ladbar | Meldung + erneuter Versuch klappt | unverändert |
| Gast-Ansicht ohne aktive Produkte | leere Fläche | „Das Sortiment wird gerade gepflegt …“ |
| Suche ohne Treffer, offline | getestet, vorhanden | unverändert |
| Leere Favoriten, keine Einkäufe | im Code vorhanden (nicht erzwungen, Demo-Konto hat Beispiel-Einkauf) | unverändert |

**P4-3 · „App installieren“ zum richtigen Moment**
- Die Startseiten-Karte erscheint erst nach dem ersten Einkauf oder Stempel, dann direkt unter der Stempelkarte, mit dem Nutzen
  „Ein Tipp aufs Logo – auch offline“. Ohne Einkauf nur die Zeile im Profil. Ausblenden bleibt möglich.
- Neue anonyme Zähler `pwa_offer` (einmal je Gerät), `pwa_tap`, `pwa_ok`, `pwa_hide`; erlaubt auf dem Server per Migration
  `sd_fn_pwa_events`, sichtbar unter „Daneben“ im Neukunden-Weg.

**P4-4 · Nachmessung** (ist91.js, Demo-Weg, lokaler Prüfserver – keine echte Ladezeit, aber derselbe Aufbau wie in Abschnitt 1)

| Messgröße | Ist-Analyse 390 / 1280 | Jetzt 390 / 1280 |
|---|---|---|
| „Mitglied werden“ tippbar (erster Besuch) | 5,35 s / 5,12 s | **1,29 s / 1,28 s** |
| Ladebildschirm im neuen Tab | 3,77 s / 3,83 s | **0,71 s / 0,74 s** |
| Absende-Knopf Registrierung (Unterkante / Bildschirm) | 1256 / 844 · 1067 / 800 (scrollen) | **784 / 844 · 707 / 800** (ohne Scrollen) |
| Taps Tür → Stempelkarte | 9 | **7** |
| Tour-Schritte | 5 | **3** |
| Absenden → Erfolgsmoment | 2,9 s | 2,9 s |
| Konsolenfehler | 0 | 0 |

Rücktests: Selbsttest 253/253; axe 0 und keine Tippfläche unter 44 px auf allen 5 Seiten (390/1440); Tür, Ladebildschirm,
Registrierung, Tour, Händlerbereich, Gast-Ansicht, Neukunden-Weg, „Beim nächsten Besuch“ – je 0 Fehler.
Echte Zählung läuft: am 25.12. standen 2 Türaufrufe auf dem Server (echte Besuche, nicht aus Tests).

## 10 · §96 · Ladebildschirm, Tempo und Verständlichkeit

**Gemessen wie ein Handy unterwegs** (Playwright, 4× langsamere CPU, ≈ 1,6 Mbit/s, 150 ms Latenz, erster Besuch, Median aus 7 Läufen je Stand, lokaler Prüfserver mit Brotli):

| Messgröße | vorher | jetzt |
|---|---|---|
| Ladebildschirm sichtbar | 0,99 s | **0,79 s** |
| Lolli/Karte zu sehen | 1,11 s | **0,91 s** |
| Tür antippbar (Ladebildschirm geht) | 2,18 s | **1,97 s** |
| Ladebildschirm ganz weg | 2,39 s | **2,24 s** |
| Extra-Anfrage für den Ladebildschirm | 1 | **0** |
| Verschiebung im Ladebildschirm (CLS, 360/390/412 px) | bis 0,028 | **0,0001** |

Was geändert wurde:
- **Ladebildschirm direkt im Dokument** statt als eigene Datei – eine Netzrunde weniger (+4 KB gzip im Dokument).
- **Abgang in zwei Takten**: erst zieht sich der Inhalt zurück (0,13 s), dann blendet der Hintergrund aus. Vorher lagen
  Ladebildschirm-Text und Tür-Text für einen Moment übereinander.
- **Tür-Animationen warten**, solange der Ladebildschirm liegt, und laufen erst, wenn man sie sieht; der Tür-Inhalt baut
  sich gestaffelt auf. „Bewegung reduzieren“ bekommt keine Animation.
- **Keine Vorarbeit hinter der Tür**: Neue Gäste sehen nur die Tür – die Seiten dahinter werden nicht mehr während des
  Ladebildschirms vorgezeichnet (eine Rechenaufgabe von ≈ 0,22 s fällt weg), sondern beim ersten Antippen oder nach 4 s Ruhe.
- **Kein Springen**: feste Breiten im Ladebildschirm und reservierter Platz für die Fortschrittszeile.
- Mindestdauer beim ersten Besuch 1,0 s → 0,9 s, weil der neue Abgang 0,29 s dauert. Ungedrosselt bleibt
  „Mitglied werden tippbar“ damit bei 1,24–1,34 s (vorher 1,29 s).

**Verständlichkeit an der Tür**
- Statt „… auf die Wand der Krieger kommen – rein nur mit Konto“ steht jetzt der Ablauf: „**So geht’s:** Karte beim
  Bezahlen zeigen – ab 10 € Einkauf gibt’s einen Stempel (einer pro Tag). Volle Karte = Gratis-Snack.“ Betrag und Belohnung
  kommen aus den Einstellungen; die Regel „einer pro Tag“ entspricht der Buchungslogik.
- Kachel „3× Willkommen · je 2 €“ → „**3× 2 € · Startbonus**“.
- Registrierung, Schritt 3 versprach „Stempel, Coins, Punkte“, obwohl Coins im Einfach-Modus aus sind → jetzt
  „Stempel sammeln – volle Karte = Gratis-Snack, dazu dein Startbonus“; Schritt 2 heißt „An der Kasse zeigen“.

**Lighthouse** (mobil, Median aus 5, lokaler Prüfserver): Der alte Stand konnte auf dem Prüfserver die ausgelagerte
Ladebildschirm-Datei nicht laden – das blockierte das erste Bild. Fair verglichen (beide ohne Ladebildschirm):
Score 71 → 71, **erster Inhalt 2,8 s → 2,0 s**, LCP simuliert ≈ 6,5 s in beiden (beobachtet = erster Inhalt, ≈ 0,3 s).
Die Gesamtblockierzeit steigt rechnerisch von 135 auf 295 ms, weil dieselben Start-Aufgaben (gleiche Dauer) jetzt
nach dem früheren ersten Bild liegen. Mit Ladebildschirm: Score 68, CLS 0.

**Nächster großer Hebel (nicht umgesetzt):** Beim Start sind ≈ 80 % der Rechenzeit native Arbeit (HTML/CSS lesen, Stil,
Layout), JavaScript ≈ 0,15 s. Vom kritischen CSS (≈ 300 KB) trifft die Hälfte beim Start (Tür + Startseite) nichts.
Weitere Bereiche in die späten Styles zu verschieben, spart Lese- und Stilzeit – braucht aber pro Bereich einen Test,
dass er nie vor dem Nachladen sichtbar wird.

Rücktests: Selbsttest 253/253; axe 0 (Tür 360/390/1440, Ladebildschirm alle Varianten, Registrierung, Onboarding,
alle 5 Seiten); keine Tippfläche unter 44 px; Händlerbereich, Neukunden-Weg, Gast-Ansicht, App-Hinweis, Lade-/Fehler-
zustände – je 0 Fehler. „Bewegung reduzieren“, Suchmaschinen und Händler-Link (#admin) bekommen weiterhin keinen
Ladebildschirm bzw. ihn ohne Animation.

## 11 · §97 · Ladebildschirm mit „Wow“

Choreografie (≈ 1 s, nur `transform`/`opacity`, läuft auf der Grafikkarte):
- **Lolli** fällt von oben herein, staucht beim Aufprall und federt nach, schwebt danach leicht; der Wirbel zeichnet sich
  und dreht dann langsam weiter, ein Glanzstreifen huscht über das Bonbon.
- **Wortmarke**: Buchstaben springen einzeln auf (vorlesbar bleibt „DEIN CANDYSHOP“ über `aria-label`).
- **Höhepunkt** bei 0,52 s: Licht dahinter, gelbe Druckwelle, 24 Zuckerstreusel (Stäbchen, Kugeln, Sterne) fliegen
  heraus – feste Muster statt Zufall, damit jeder Start gleich aussieht.
- **Karte**: Glanzstreifen über die Karte, Druckwelle und Streusel nach dem letzten Stempel.
- **Hintergrund**: vier weiche Farbflecken (Rosa, Violett, Gelb, Mint) treiben langsam.
- **Abgang**: Grafik fliegt auf einen zu, Text gleitet nach oben weg (0,12 s), dann blendet der Hintergrund aus.
- „Bewegung reduzieren“: nichts davon – ruhige Grafik, kein Streusel, keine Flecken.
- Fehler aus §96 behoben: zwei Animationen hießen gleich, die App blieb nach dem Ladebildschirm kurz bei 80 % Deckkraft.

Gemessen (gedrosselt wie in Abschnitt 10, Median aus 7): Tür antippbar 1,98 s (vorher 1,97 s), Ladebildschirm ganz weg
2,25 s (2,24 s), keine Extra-Anfrage, Verschiebung ≤ 0,0002. Der Lolli ist 0,2 s später voll da, weil er hereinfällt.
Mindestdauer beim ersten Besuch 0,9 → 0,95 s; ungedrosselt ist „Mitglied werden“ nach 1,31–1,38 s tippbar.
+1,7 KB gzip im Dokument. Rücktests: Selbsttest 253/253, axe 0 (alle Ladebildschirm-Varianten, Tür 360/390/1440,
Registrierung), „Bewegung reduzieren“, Suchmaschine, Händler-Link – je ohne Fehler.

## 12 · §98 · Die Tür geht sichtbar auf

**Befund:** Nach Registrierung oder Anmeldung liegt das Erfolgsfenster (Konfetti) über allem. Die Tür öffnete sich bisher
dahinter – ungesehen. Der Moment, auf den die Tür („Hinter dieser Tür wartet dein Club“) hinarbeitet, fehlte.

**Jetzt:** Hinter dem Erfolgsfenster schließt sich die Tür (zwei Flügel mit Rahmen und Griffen, goldenes Siegel mit
Schloss, „Willkommen, ‹Vorname›!“). Sobald das Fenster zugeht:
- 0 s: Siegel entriegelt (Schloss → offenes Schloss, Leuchten), kurzer Haptik-Impuls
- 0,3 s: Lichtspalt in der Mitte blitzt auf
- 0,45 s: Flügel schwingen in 3D nach hinten auf, Licht und 30 Zuckerstreusel fallen durch den Spalt, die „Kamera“ fährt hinein
- dahinter liegt schon die eigene Karte unter „Ich“; die Tour bzw. der Club-Pass („QR-Code zeigen“) erscheint erst,
  wenn die Tür offen ist (≈ 1,25 s), nicht mehr darüber
- „Bewegung reduzieren“: Tür verschwindet ohne Animation, wie bisher

**Eingang:** „wartet dein Club.“ glänzt einmal auf (Lichtkante läuft durch die Verlaufsschrift).

Geprüft (Playwright, Demo-Modus): Registrierung und Anmeldung bis zur offenen Tür, Tour danach, App nicht mehr gesperrt,
keine Fehler; „Bewegung reduzieren“; Club-Pass erst nach der Tür (390/1280). Selbsttest 253/253, axe 0 (Tür 360/390/1440,
Ladebildschirm, Registrierung, Onboarding, App-Hinweis), Neukunden-Weg, Gast-Ansicht, Wochenblick – je 0 Fehler.
+1,5 KB gzip.

## 13 · §99 · Vom Ladebildschirm in die Tür – ein durchgehender Moment

**Geteiltes Element statt Schnitt:** Am Ende des Ladebildschirms fliegt der Lolli im Bogen (kurzes Ausholen, Drehung,
schrumpfen) genau in das „O“ der Wortmarke oben auf der Tür; dort poppt das Logo kurz auf und der Stern funkelt.
Der Hintergrund des Ladebildschirms blendet währenddessen aus, die Tür baut sich darunter auf. Mitglieder (Karten-
Variante, keine Tür) sehen ihre Karte in den Reiter „Ich“ schrumpfen – dort liegt sie. Ohne Tür fliegt der Lolli in die
Wortmarke der Kopfzeile. „Bewegung reduzieren“, „Überspringen“ oder fehlendes Ziel: Abgang wie bisher.
- Die Tür ist während des Flugs schon bedienbar (Ladebildschirm lässt Berührungen durch; geprüft: Klick auf „Jetzt
  Mitglied werden“ mitten im Flug öffnet die Registrierung, 3/3).
- Fortschrittsbalken (nur wenn es länger dauert) als laufende Zuckerstange.

**Tür-Details:** Karte ist antippbar und öffnet die Registrierung (zählt im Trichter wie der Knopf als `gate_cta`);
mit Maus/Trackpad neigt sich die Karte zum Zeiger, ein Lichtfleck wandert mit (am Handy nicht – Scrollen bleibt frei);
nach den drei Beispiel-Stempeln stupst das Schloss „Mit Konto freischalten“ einmal an (kein Dauerblinken).

**Gemessen** (Treffertest: liegt „Jetzt Mitglied werden“ obenauf und ist sichtbar):
| | vorher (§98) | jetzt |
|---|---|---|
| ungedrosselt, antippbar (3 Läufe) | 1,01–1,10 s | 1,00–1,02 s |
| gedrosselt (4× CPU, 1,6 Mbit/s), Tür frei, Median aus 7 | 2,06 s | 2,07 s |
| gedrosselt, Ladebildschirm-Element entfernt | 2,31 s | 2,73 s (Flug läuft noch, blockiert nichts) |
| Extra-Anfragen | 0 | 0 |
Hinweis: Die älteren Messungen „ctaUsable“/„ctaFree“ warten aufs Entfernen des Ladebildschirms und zeigen deshalb jetzt
+0,4 s, obwohl die Tür gleich früh bedienbar ist. +1,6 KB gzip.

Rücktests: Selbsttest 253/253; axe 0 (Ladebildschirm alle Varianten, Tür 360/390/1440, Registrierung, Onboarding,
App-Hinweis, Neukunden-Weg, Gast-Ansicht, Wochenblick); Verschiebung ≤ 0,0002; Tür-Öffnen nach Registrierung/Anmeldung
und „Bewegung reduzieren“ ohne Fehler.

## 14 · §100 · Freunde schalten frei, Onboarding zum Anfassen, ruhige Tür

### Ziel und Leitlinien
Ein Besucher soll in den ersten zwei Minuten drei Dinge verstehen: Was bekomme ich, was muss ich tun, wen nehme ich mit.
- Pro Bildschirm eine Aussage und eine Hauptaktion.
- Zeigen und ausprobieren lassen statt erklären.
- Bewegung nur mit Zweck (Rückmeldung, Herkunft/Ziel, Erklärung, einmalige Freude), nur `transform`/`opacity`, danach Ruhe.
- Keine künstliche Verknappung, kein Zeitdruck; Beispiele sind als Beispiel beschriftet.

### Befund vor dem Umbau
| Befund | Folge | Maßnahme |
|---|---|---|
| Einladungslink zeigte neuen Besuchern im echten Betrieb nichts an (Code nur auf dem Gerät des Freundes bekannt) | Einladung verpufft genau beim Neukunden | Einladung steht oben auf der Tür, der Server prüft den Code |
| Challenges nur über eigene Stempel/Einkäufe frei | kein Grund, Freunde mitzubringen | Freunde-Regel als dritter Weg |
| Tour Schritt 2: Beträge cremefarben auf Pastell, kaum lesbar | Hauptargument unsichtbar | dunkle Schrift, große Kacheln |
| Tour Schritt 3: fünf gleichrangige Knöpfe | keine klare nächste Handlung | „Freunde einladen“ vorn, Hilfe als kleine Zeile |
| Tour-Wechsel per Knopf mit Weichzeichner | Wischen folgt dem Finger nicht | native Wischleiste mit Einrasten |
| Punkt „Nur für Mitglieder“ an der Tür blinkte endlos | 60 Stil-Neuberechnungen pro Sekunde, obwohl nichts passiert | blinkt dreimal, dann Ruhe |
| Titel nannte „Click & Collect“ | Funktion gibt es nicht mehr | Titel und Beschreibung berichtigt |
| „Willkommen, Krieger …“ | passt nicht zu einem Süßwarenladen | „Willkommen, ‹Vorname›!“ |

### Freunde-Regel
- Challenges sind frei ab **1 Stempel** oder ab 5 € Einkauf oder über **2 Freunde mit mindestens 1 Stempel** oder **5 angemeldete Freunde**.
- Der Inhaber stellt beide Zahlen unter Einstellungen ein (0 = aus).
- Fortschritt sichtbar unter „Ich“, auf der Challenges-Seite, in „So funktioniert’s“ und am Ende der Tour.
- Server: `supabase/sd_ref.sql` – ein Code pro Konto, eigener Code gesperrt, nur in den ersten 14 Tagen, mehrdeutige Codes zählen nicht.
  Zurück kommt nur eine Zahl, keine Namen.

### Ladebildschirm
- Gleicher Raum wie die Tür (dieselben Lichter), auch beim iPhone-Startbild: kein Farbsprung mehr zwischen den drei Bildern.
- Lolli aus HTML-Ebenen mit Bodenschatten und Glanz, beim Landen im „O“ ein Ring mit neun Streuseln.
- Alle Bewegungen des Ladebildschirms laufen auf der Grafikkarte (vorher sechs auf dem Hauptthread, jetzt keine).

### Onboarding
1. **Stempelkarte zum Ausprobieren:** zwei Stempel setzen sich selbst, den Rest tippt man; volle Karte dreht sich zum Gratis-Snack.
2. **Freitags-Challenges:** vier große Kacheln mit lesbaren Beträgen und der Regel, ab wann man mitmacht.
3. **Startklar:** zwei 2-€-Münzen stoßen an, Freunde-Fortschritt, „Freunde einladen“; FAQ, Support und „Zeig mir, wo“ darunter.
Wischen, Knöpfe und Pfeiltasten; „Überspringen“ jederzeit; „Bewegung reduzieren“ ohne Wege und Drehungen.

### Gemessen (lokal, Playwright, 4× gedrosselte CPU, alter und neuer Stand im Wechsel)
| | vorher (§99) | jetzt |
|---|---|---|
| Rechenlast an der Tür in Ruhe (4 Messungen) | 250–322 ms/s | 6–9 ms/s |
| Stil-Neuberechnungen in Ruhe | 60/s | 0/s |
| Stil-Arbeit beim Start (3,5 s, 2 Runden je 3) | 554 / 628 ms | 489 / 566 ms |
| Blockierzeit beim Start, Median aus 6 | 176 ms | 178 ms |
| Erstes Bild, Median aus 7 (1,6 Mbit/s) | 0,99 s | 1,00 s |
| index.html | 1022,1 KB (344,2 gzip) | 1021,3 KB (344,8 gzip) |

Ehrlich: Der **Start ist nicht schneller** geworden, der Unterschied liegt im Messrauschen. Der Gewinn ist die Ruhe danach
(Akku, Wärme, flüssiges Scrollen). 101 Animationsdefinitionen laden jetzt erst mit den späten Styles.

### Offen, bewusst nicht behauptet
- Anmeldungen lassen sich ohne E-Mail-Bestätigung leichter fälschen als Stempel. Schwelle anheben oder abschalten, falls das auffällt.
- Stempel und Einkäufe liegen weiter auf dem Gerät; der Server zählt nur Anmeldungen.
- Versand von E-Mail/SMS und Online-Bestellung sind nicht angeschlossen.
- Schon installierte iPhone-Apps zeigen das neue Startbild erst nach erneutem Hinzufügen.

### Nächste Phasen
| Phase | Inhalt | Messpunkt |
|---|---|---|
| A | E-Mail-Bestätigung bei der Anmeldung | Anteil bestätigter Konten |
| B | Stempel und Einkäufe auf den Server, Theken-Zugänge für Mitarbeiter | gleiche Zahl auf zwei Geräten |
| C | E-Mail-/SMS-Angebote nur mit Einwilligung und Abmeldelink | Einlösungen je Aktion |
| D | Startzeit: Skript aufteilen (Tür zuerst, Rest danach) | Blockierzeit, erstes Bild |
| E | Trichter um „Einladung gesehen → Konto“ erweitern | Quote geworbener Konten |

## 15 · §101 Übersicht im Händlerbereich: richtig rechnen, live, immer neueste Fassung

**Gefundene Fehler und Behebung**

| Fehler | Behebung |
|---|---|
| Nach einem Update luden Wiederkehrer die alte Fassung erneut: Die App legte die neue Seite in `sd-v3`, der Service Worker las aus `sd-v5` | Alle Speicher mit Startseite werden erneuert. Der Service Worker (`sd-v6`) fragt zuerst das Netz (höchstens 1,2 s), sonst gespeicherte Seite |
| Händlerbereich bekam nie ein Update, solange er offen war | Lädt in Ruhe neu (nichts angefangen, 6 s keine Berührung) und bleibt auf derselben Seite |
| Umsatz „heute“ blieb auf dem Stand vom Laden der Seite | Tag wächst mit der Uhr; Übersicht prüft alle 10 s und ersetzt nur Geändertes |
| „Heute“ wurde mit dem ganzen Vortag verglichen (auch mit dem Ruhetag: +1.155 %) | Gleicher Wochentag der Vorwoche, bis zur selben Uhrzeit |
| Kopfkarte +13 %, Auswertung −3,2 % für denselben Tag | Beide nutzen denselben Vergleich |
| Anteile als Prozent von Prozent (+316,7 %) | Prozentpunkte |
| Einkäufe außerhalb 12–20 Uhr fehlten in den Balken; andere Öffnungszeiten wurden ignoriert | Stundenachse folgt den Einstellungen und den Daten |
| Heutige Kurve stürzte für kommende Stunden auf 0 € ab | Linie endet jetzt, der Vergleichstag läuft weiter |
| Vergleichskurve verrutschte an Ruhetagen | Ausrichtung nach Tag bzw. Stunde |
| Eigener Zeitraum tauschte Von/Bis beim Eingeben | Das andere Datum rückt nach |
| 180 Tage: überall „neu“ | „kein Vergleich“ |
| Sommerzeit: Beispiel-Uhrzeiten 1 Stunde falsch | Versatz je Tag |

Grenze: Buchungen liegen weiter auf dem Gerät. Live heißt gleiche Uhr, gleiche Buchungen in allen Tabs dieses Geräts, nicht zwischen zwei Geräten.

## 16 · §102 Ladebildschirm, Warteliste mit Ansage, Onboarding, „Ich“ und Tempo

**Ziel:** Die ersten 30 Sekunden zeigen das Prinzip, statt es zu erklären. Die Seite „Ich“ beantwortet drei Fragen: Was zeige ich an der Theke? Wie weit bin ich? Was mache ich als Nächstes?

| Teil | Umsetzung |
|---|---|
| Ladebildschirm | Größerer Lolli mit Lichtstrahlen, neue Gäste sehen die Stempelreihe mit Geschenk. Mitglieder sehen ihre Karte. Mindestdauer unverändert (950/400/300 ms). Ersatzschrift schiebt das Bild nicht mehr zur Seite. |
| Warteliste | „Deine Ansage: Warum schaffst du das?“ (80 Zeichen) und „Warum willst du dabei sein?“ (140 Zeichen), mit Vorschlägen und Live-Karte. Händlerliste und CSV zeigen beides. Server-Spalten `say` und `why` (`supabase/sd_wait.sql`). |
| Onboarding | Schritt 2: Spruch durchtippen und direkt auf die Warteliste. Schritt 3: Checkliste mit den nächsten drei Schritten. |
| „Ich“ | Reihenfolge: QR-Code, Karte, Dein Stand, Jetzt dran, Gutscheine, Freunde, Einkäufe, Hilfe. Ein Willkommens-Gutschein wird nicht mehr als „Gratis-Snack bereit“ angezeigt (`cardVoucher()`). |
| Tempo | 368 CSS-Regeln ohne Treffer entfernt, weitere Bereiche in die späten Styles verschoben. Sortiment wird im Leerlauf in Portionen vorgezeichnet. Der Beispielverlauf wird für „Ich“ nur noch berechnet, wenn er gebraucht wird. |

**Gemessen** (Testrechner, 4× gedrosselte CPU, Demo-Modus, je 3 Läufe × 3, alte und neue Fassung im Wechsel):

| Wert | vorher | nachher |
|---|---|---|
| Blockierte Zeit beim Start (TBT, Median) | 445 ms | 234 ms |
| Ladebild sichtbar (gedrosseltes Netz) | 1070 ms | 940 ms |
| Tür bedienbar (gedrosseltes Netz) | 2609 ms | 2634 ms (gleich, Messrauschen) |
| LCP | 2204 ms | 2204 ms (gleich) |
| Kritisches CSS | 289 KB | 239 KB |
| Höhe „Ich“ bei 390 / 1280 px | 3697 / 2380 px | 2801 / 1918 px |

**Geprüft:** Selbsttest 265/265, axe ohne Befund auf Tür, Tour, „Ich“, Warteliste und Händlerübersicht. Dazu ein Vergleich aller berechneten Styles vor und nach dem Aufräumen auf fünf Seiten und in den wichtigsten Dialogen.

**Grenzen:** Im Demo-Modus bleiben Wartelisten-Einträge auf dem Gerät. Bei echten Konten liegen sie auf dem Server und sind nur für das Inhaberkonto lesbar.

## 17 · §103 Gewinn-Regeln und Gewinn-Rechner

**Ziel:** Der Laden verdient am Club, ohne dass Kunden etwas verlieren.

| Teil | Umsetzung |
|---|---|
| Punkte | 5 pro Euro, ab 25 € doppelt, mindestens 20 je Einkaufstag (`ptsFor`). Vorher fest 20/200/400. Kein Einkauf bringt weniger als vorher. |
| Budgets | Startwerte 100 € Gutscheine und 60 € Challenges im Monat (vorher 300/250). Umstellung nur, wenn die alten Vorgaben nie geändert wurden. |
| Doppel-Tag | Ein fester Wochentag mit 2 Stempeln, Standard aus. Weiter höchstens einmal Stempel am Tag. |
| Gewinn-Rechner | Händlerbereich, erreichbar über Einstellungen und „Rechnet sich der Club?“ (`06k-gewinn.js`). Vergleicht aktuelle Regeln mit einer Empfehlung, übernehmbar mit Bestätigung und Rückgängig. |
| Regeltexte | Hilfe nannte falsche Werte für Willkommen, Geburtstag, Freunde und Gratis-Snack. Berichtigt, dazu der Hinweis auf das Monatsbudget. |

**Grenzen:** Der Rechner schätzt. Budgets zählen voll, Punkte gelten als vollständig eingelöst. Ob mehr Kunden kommen, zeigt nur der Betrieb. Stempel und Punkte liegen weiter nur auf dem Gerät.

## 18 · §104 Händler-Übersicht fällt nicht mehr aus

**Ursachen:** (1) Ein unvollständiger Einkauf oder Kunde im Gerätespeicher ließ jede Auswertung abstürzen. (2) Eine noch offene ältere Seite bekam nach einem Update den neuen Händlerteil.

**Lösung:** `healState` repariert den Speicherstand beim Laden und bei einem Fehler, danach wird der Bereich neu gezeichnet. Seite und Händlerteil tragen dieselbe Build-Kennung (`BIZ_SIG`), bei Abweichung lädt die Seite einmal neu. Netz-Aussetzer beim Nachladen werden einmal wiederholt. Falls doch etwas fehlt, erscheint höchstens ein Hinweis mit Grund.

**Gewinn-Rechner** steht jetzt im Menü und oben in der Übersicht.

## 19 · §105 Willkommensseite, Onboarding und Produktfotos

**Ist:** Die Tür zeigte kein einziges Produkt, erklärte den Ablauf im Fließtext und war am PC eine schmale Spalte zwischen leeren Rändern. Der Lichtspalt lief durch Logo und Text.

| Schritt | Ziel | Umsetzung |
|---|---|---|
| 1 Nutzen zuerst | In drei Sekunden klar, was es gibt | Überschrift „Naschen, stempeln, gratis snacken.“, ein Satz mit Stempelzahl und Startbonus, Knopf „Club-Karte holen – gratis“ |
| 2 Appetit | Produkte statt Technik zeigen | 7 Fotos: Fächer hinter der Club-Karte, Regal zum Blättern, unscharfer Laden als Hintergrund |
| 3 Mitmachen vor dem Konto | Erste Handlung ohne Formular | Lieblinge an der Tür antippen (`gatePick`), nach dem Anmelden liegen sie bei den Favoriten |
| 4 So geht’s | Ablauf in drei Kacheln | Karte zeigen, 1 Stempel, Gratis-Snack |
| 5 Onboarding persönlich | Tour bringt ein eigenes Ergebnis | Neuer Schritt „Was magst du?“, der letzte Schritt nennt den eigenen Liebling |
| 6 Sortiment | Fotos wirken überall gleich | Karten, Detailseite, Suche, Favoriten, Startseite, Händlerbereich; Produkte mit Foto zuerst |
| 7 PC und Handy quer | Platz nutzen | Zwei Spalten: links Text und Knöpfe, rechts Bühne |

**Technik:** `PHOTOS` in `data.js`, `photo()` in `svg.js`, Dateien `/app-icons/p/<id>-s|m|l.webp` (256/512/860 px, `srcset`, verzögert geladen). Ein eigenes Foto des Ladens gewinnt immer. Fehlt eine Datei, zeichnet die App das Produkt. Ein neues Foto unter gleichem Namen braucht einen neuen Dateinamen, weil der Service Worker `/app-icons/` dauerhaft speichert.

**Grenzen:** Die 7 Fotos sind erzeugte Beispielbilder, keine Aufnahmen echter Ware, und in der App so beschriftet. Vor dem echten Betrieb ersetzt der Laden sie durch eigene Fotos. Dosen mit Foto lassen sich nicht mehr drehen. Ob mehr Besucher ein Konto anlegen, zeigt erst der Neukunden-Weg im Betrieb.

## 20 · §106 Startseite, Registrierung und Onboarding aufgeräumt

Durchgang als neuer Kunde auf 390 × 844 und 375 × 667, dann behoben:

| Befund | Umsetzung |
|---|---|
| Mitglieder sahen „Rein in den Club – Karte holen“ und eine selbstlaufende Story | Für Angemeldete nur noch zwei Knöpfe „Film ab“ und „So geht’s“ (`hmShort`) |
| Startseite sagte „Du bist dabei! Jetzt mitspielen“, Challenges-Seite „Startet bald“ | Läuft die Warteliste, sagt die Startseite dasselbe; „Mutprobe der Woche“ kommt erst nach dem Start |
| Sprungleiste verdeckte viel Inhalt | Auf der Startseite immer die schlanke Form |
| „Wisch mich“ lag auf dem Bild | Steht neben „Standort & Infos“, am PC und im Querformat ausgeblendet |
| Produktfotos steckten als Rechtecke in der Tüte (seit §105) | Tüte zeigt gezeichnete Packungen |
| Sticker „Wand der Krieger“, Feld „Krieger-Name“ | „Freitags-Challenge“ und „Spitzname“ |
| Filter im Sortiment lagen beim Scrollen auf den Produkten | Ruhiger Verlauf dahinter |
| Meldung „+15 Coins“ im Onboarding, obwohl Coins aus sind | Meldung nur noch bei eingeschalteten Coins |
| Registrierung: Knopf unter dem Bildrand | Doppelte Überschrift entfernt (für Screenreader noch da), Texte gekürzt |
| Onboarding Schritt 3 auf niedrigen Handys abgeschnitten | Text gekürzt, Preis-Kacheln dort ausgeblendet |

## 21. §107 Challenges: niedrigere Gutscheine, klare Freischaltung, „?“ an den Einladungen

**Ziel:** Auf einen Blick sehen, was man gewinnt, was fehlt und was als Einladung zählt.

| Challenge | Stempel | oder gültige Einladungen | oder angemeldet | Gutschein mit Video | ohne Video |
|---|---|---|---|---|---|
| Sauer oder normal? | 1 | 1 | 5 | 2 / 3 / 5 € | 1 / 2 / 3 € |
| Die richtige Box | 2 | 1 | 5 | 3 / 4 / 6 € | 1 / 2 / 3 € |
| Schärfster Chip | 3 | 2 | 10 | 3 / 5 / 8 € | 1 / 2 / 3 € |
| Stinkendster Fisch | 5 | 3 | 10 | 4 / 7 / 10 € | 1 / 2 / 3 € |

- **Regel:** Ein Weg reicht. „Gültig“ ist eine Einladung erst, wenn der Freund mit dem Code bezahlt hat. Der Weg über angemeldete Freunde kommt ohne Einkauf aus. Der reine Einkaufswert (5 €) schaltet nichts mehr frei.
- **Karte:** Stufe, Name, Stand (Frei / noch …), Gewinn; darunter beide Wege mit Fortschritt. Das „?“ ist ein eigener Knopf (44 × 44 px) neben den Einladungen.
- **Fenster „Wann zählt eine Einladung?“:** 4 Schritte, der Weg ohne Einkauf, Tabelle aller Challenges mit eigenem Stand, Knopf „Freund einladen“.
- **Nächstes Ziel:** Unter den Karten steht nur die nächste gesperrte Challenge. Neu Freigeschaltetes wird einmal kurz gefeiert (nicht bei reduzierter Bewegung).
- **Anfrage:** 1 bis 3 freigeschaltete Challenges statt genau 3, weil am Anfang erst eine frei ist.
- **Inhaber:** Einstellungen → Club: drei Zahlen je Challenge, 0 = Weg aus.
- **Server:** Werte und Hürden stehen in `sd_dreh_cfg`, die Prüfung in `sd_dreh_freicheck` (Datei `supabase/sd_dreh_107.sql`). Geänderte Hürden in den Einstellungen gelten auf diesem Gerät; für alle Geräte muss `sd_dreh_cfg` mitgeändert werden.

**Offene Grenzen:** Stempel und bezahlte Einladungen meldet die App, das Personal prüft an der Theke. Bucht die Theke den Einkauf auf einem anderen Gerät, sieht der Einladende die gültige Einladung noch nicht auf seinem Handy. Dafür müssten Einkäufe auf den Server. Anmeldungen zählt der Server.
**Rechtlich offen:** Box und Bonbon sind überwiegend Zufall. Ein Einkauf als Voraussetzung sollte vor dem Start fachlich geprüft werden; der Weg ohne Einkauf (angemeldete Freunde) bleibt deshalb bestehen.
**Sprüche:** „Ich habe nur vor Gott Angst.“ ist ersetzt durch „Ich bin nicht mutig. Ich hab nur Hunger.“
