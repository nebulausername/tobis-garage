# Sömmerda Drinks v4 · Master-Plan

Stand: Dezember 2026, Basis: v3.8 (`85017f9`). **Phase 1 umgesetzt** (F1–F3, F6, Typo-Tokens, Candy-Buttons im Händlerbereich, Halten-zum-Bestätigen, Rückgängig). **Phase 2 umgesetzt** (Kronkorken-Punkte mit Prämien, Missionen und Rangstufen; Mitte-Button „Punkte“; Mix-Studio als Vollbild-Dialog über Entdecken und Profil; Bestenliste mit Opt-in und Spitzname; Monats-Ziehung mit Fingerabdruck (SHA-256, vorher veröffentlicht) und Prüfen-Knopf; Startseiten-Kacheln Abholung, Kronkorken, Bestenliste, „Neu & beliebt“, Ablauf in 3 Schritten). Alles Demo auf diesem Gerät, Vapes bringen keine Punkte und tauchen in keiner Prämie oder Werbung auf. **Phase 3 umgesetzt** (Händler Pro: Status-Leiste je Bestellung; nach „Abholbereit“ Banner „Kunde wurde benachrichtigt“ und geplante Erinnerung 15 Min vor Abholzeit mit Countdown; „Erinnerung jetzt“, „Abholzeit +15 Min“, „Nicht abgeholt“ als Vorschlag ab +30 Min; lokale Benachrichtigungs-Engine mit Zeitplan je Bestellung; „Nächste Benachrichtigung“, Verlauf und Hinweis-Schalter beim Kunden; Produktfoto-Upload, Farbe/Motiv mit Live-Vorschau, Inline-Preis, Bestand −/+ mit Zehnerschritten, Mehrfachauswahl, Änderungsprotokoll, Margen-Warnung unter 15 %). Kein echter Versand: Hinweise erscheinen nur in der App auf diesem Gerät. **Phase 4 umgesetzt** (Absatzprognose Holt + Wochentagsfaktor mit Spalte „Reicht ca.“, Prognose-Karte und „Wareneingang +N buchen“; Abwanderungs-Risiko mit Filter, Badge und Rückhol-Bonus; Umsatz-Auffälligkeit Median ± 3 MAD im Assistenten; Befehlszeile Strg+K oder / mit Vorschau, Alternativen und Rückgängig; Kronkorken-Wert im Produktdetail, Kronkorken-Vorschau und regelbasiertes „Passt dazu“ im Warenkorb; Countdown und „Ich bin da“ auf der Abholkarte; Seitenwechsel-Animation im Händlerbereich). Smart-Picks v2 (Co-Kauf-Matrix) bewusst nicht gebaut: die Demo-Historie ist zufällig erzeugt und enthält kein echtes Geschmackssignal, eine Co-Kauf-Ähnlichkeit würde nur Rauschen lernen. „Passt dazu“ nutzt deshalb feste, erklärbare Regeln. Erweitert um Bestenliste, Monats-Gewinnspiel, Homepage v4 und Button-System v2 (Abschnitte 10–13).
Rolle: Senior Product Designer + Frontend Engineer + AI Engineer. Lokal laufende, erklärbare Intelligenz statt Blackbox.

---

## 0. Master-Prompt (zum Wiederverwenden)

> Baue Sömmerda Drinks (Single-File-Build aus `dom-drops-src/v3`, `node dom-drops-src/build.mjs`) zu v4 aus.
> Ziel: ein Produkt auf Experten-Niveau für Kundschaft und Händler, einheitlich, schnell, voll funktionsfähig.
>
> **Pflicht-Regeln:**
> - Keine echte Serververbindung, keinen echten Versand und keine echte KI vortäuschen. Alles, was nur im Browser passiert, wird als „Demo · auf diesem Gerät“ gekennzeichnet.
> - Vapes nie bewerben: keine Punkte, keine Empfehlungen, kein Platz auf der Startseite. Altersabfrage bleibt.
> - Bestehende Tests bleiben grün (`DD.selfTest()` 51/51, `sd/test.mjs` 88/88). Neue Logik bekommt eigene Selbsttests.
> - Arbeit in Phasen (Abschnitt 8). Jede Phase wird gebaut, mit Playwright bei 320/390/1440 px getestet und erst dann deployed.
> - Berichte nur über Tests, die wirklich gelaufen sind.
> - Leistung: Build ≤ 780 KB roh (ab Suche v2; Schneekugel + Winterzauber 760 KB, App-Installation 720 KB, Phase 4: 700 KB, davor 650 KB; ausgeliefert wird komprimiert, gzip ≈ 247 KB, der Build gibt beides aus), Interaktion < 100 ms, Animationen nur über `transform`/`opacity`, `prefers-reduced-motion` respektieren.

---

## 1. Sofort-Fehler (Phase 1)

| # | Fehler | Ursache | Fix |
|---|---|---|---|
| F1 | Glocke: „1 neu“ bricht um („1“ oben, „neu“ unten) | `h4` mit Badge ohne `white-space:nowrap`; zu wenig Platz neben „Alle gelesen“ + × | Badge `nowrap`. Kopf zweizeilig ab < 400 px: Titel + Badge oben, Aktionen rechts als Icon-Buttons. Titel „Mitteilungen“ (kürzer) |
| F2 | Assistent-Button „Im Lager prüfen“ beim Bestseller springt nur zu „niedriger Bestand“ | falsches Ziel | Öffnet direkt den Produkt-Drawer des Bestsellers |
| F3 | Sidebar: violetter Fokusrahmen sofort nach dem Öffnen (Desktop) | Fokus wird per Code gesetzt, `:focus-visible` greift | Fokus nur bei Tastaturnutzung zeigen; Rahmen in Markenfarbe |
| F4 | Typografie uneinheitlich (Gewichte 600/700/750/800/850 gemischt, Größen frei) | keine Typo-Tokens | Typo-System, siehe Abschnitt 2 |
| F5 | Lange Produktnamen/Preise brechen in Karten unschön | kein `text-wrap`/Ellipsis-Konzept | `text-wrap: balance` für Titel, `pretty` für Fließtext, Ellipsis mit `title` |
| F6 | Bestätigungs-Dialoge (Status ändern) ohne Rückgängig | – | 5-Sekunden-Undo-Toast für jeden Statuswechsel |

Prüfen und beheben: alle Dialoge auf Fokusfalle, Esc und Zurück-Geste (Android) und Scroll-Lock testen.

---

## 2. Designsystem v4 (Phase 1)

**Typografie-Tokens**
- Display: **Anton** (Überschriften, Kennzahlen, Preise groß). Text: **Inter** mit Variable-Weights.
- Skala (Major Third): `--fs-12, 14, 16, 18, 22, 28, 36, 48, 64` als `clamp()`.
- Nur 3 Gewichte: 500 Text, 700 Label, 850 Betonung. Zahlen immer `tabular-nums`.
- Eyebrows: `.eb` 12 px, 800, `letter-spacing .16em`, überall gleich.
- Zeilenhöhe: Display .92, Titel 1.15, Text 1.5.

**Flächen und Formen**
- Radien: 12 (Chips) / 18 (Buttons, Kacheln) / 24 (Karten) / 32 (Hero, Sheets).
- Drei Schatten-Stufen (`--sh-1/2/3`) statt freier Werte.
- Farb-Rollen statt Hex im Code: `--acc` pro Seite, `--ok`, `--warn`, `--danger`, `--info`.

**Buttons** (ein Komponentenset für App und Händlerbereich)
- Varianten: `primary` (Kirsche), `dark` (Ink), `ghost`, `soft` (Akzent 12 %), `icon`.
- Größen: S 36 / M 44 / L 56 px.
- Zustände: hover-lift, press-scale .96, Ripple, `loading` (Spinner im Button, Breite bleibt), `success` (Häkchen-Morph 600 ms), `disabled`.
- **Hold-to-confirm** für folgenreiche Aktionen (Übergeben, Stornieren): Ring füllt sich 700 ms, Haptik.

**Bewegung (Motion-Tokens bleiben, neu)**
- Gemeinsame Element-Übergänge per View Transitions API (Produktkarte → Detail, Bestellkarte → Drawer), Fallback: Fade.
- Zahlen zählen hoch (Punkte, Umsatz) mit `requestAnimationFrame`, max. 600 ms.
- Listen staffeln 40 ms pro Element, max. 8 Elemente.
- Alles aus bei `prefers-reduced-motion`.

---

## 3. Punkte-System „Kronkorken“ (Phase 2): der neue Mitte-Button

**Idee:** Drinks haben Kronkorken. Man sammelt Kronkorken statt Stempel. Der runde Button in der Mitte der unteren Navigation wird zur **Kronkorken-Münze**: Er zeigt den Punktestand und einen Fortschrittsring zur nächsten Prämie und öffnet den **Punkte-Hub**. Das Mix Studio verlässt die Navigation und bleibt nur über den bestehenden Einstieg auf „Entdecken“ erreichbar.

**Regeln (transparent, ohne Glücksspiel)**
- 1 € Warenwert = 10 Kronkorken, gutgeschrieben **erst nach bestätigter Abholung** (wie bisher bei Stempeln).
- Vape-Artikel und Pfand bringen **0** Kronkorken.
- Bonus-Aufgaben („Missionen“), feste Werte, kein Zufall:
  - Neue Sorte probieren +30
  - 3 Abholungen in 30 Tagen +50
  - Pünktlich abgeholt +10
  - Profil vervollständigt +20 (einmalig)
- Stufen: **Bronze 0 · Silber 500 · Gold 1500 · Platin 4000** (Jahressumme). Je Stufe ein Vorteil, z. B. Gold: Abholung 10 Min früher reservieren.
- Prämien-Regal (einlösbar an der Kasse per Code):

  | Kronkorken | Prämie |
  |---|---|
  | 150 | Gratis-Snack |
  | 300 | Gratis-Drink |
  | 600 | Mystery-Tüte (Inhalt fest, nur Überraschung beim Öffnen) |
  | 1000 | Eigener Mix −5 € |

- Migration: vorhandene Stempel × 50 = Kronkorken (Darius 4 Stempel → 200). Keine Daten gehen verloren.

**Punkte-Hub (Sheet von unten, Vollbild auf dem Handy)**
1. Münze in 3D-Optik mit aktuellem Stand (Count-up) und Stufe. Animation: Kronkorken „ploppt“ beim Öffnen.
2. Fortschritt zur nächsten Prämie: Ring plus Text „Noch 40 bis Gratis-Drink“.
3. Missionen als Karten mit Fortschrittsbalken und „So geht’s“.
4. Prämien-Regal: horizontal scrollen; einlösbar = leuchtend, sonst gesperrt mit Restbetrag.
5. Verlauf: jede Gutschrift mit Grund und Bestellcode. Erklärbar, nichts versteckt.
6. Hinweis „Demo · Punkte werden nur auf diesem Gerät gespeichert“.

**Händlerbereich:**
- Punkte-Einstellungen: Faktor, Prämien, Missionen an/aus.
- Pro Kunde: Stand, Stufe, Verlauf, manuelle Korrektur mit Grund (protokolliert).

**Akzeptanzkriterien**
- Gutschrift nur bei Status `done`.
- Einlösen erzeugt einen Code, der den Stand verringert, und ist rückgängig machbar, solange die Bestellung nicht abgeholt ist.
- Selbsttests für Rechnung, Rundung, Vape = 0 und Migration.

---

## 4. Händlerbereich: Produkte voll bearbeitbar (Phase 3)

Heute schon vorhanden: Preis, Bestand (mit Grund) und Neuanlage im Produkt-Drawer.

**Neu**
- **Produktbild ändern:**
  - Foto hochladen (gleicher Weg wie beim Profilbild: zuschneiden auf 640 px, JPEG ~0,82, als data-URL lokal speichern; die CSP erlaubt `img-src data:`).
  - Alternativ Illustration und Farben wählen.
  - Vorschau als Shop-Karte live daneben.
- **Schnellbearbeitung in der Liste:**
  - Preis antippen → Inline-Feld.
  - Bestand mit −/+ und Langdruck für Schritte von 10.
  - Sofort gespeichert, Undo-Toast.
- **Mehrfachauswahl:** Preise ±x % oder ±x €, aktiv/inaktiv, Kategorie setzen.
- **Änderungsprotokoll** pro Produkt: wer, wann, alt → neu, Grund.
- **Validierung:** Preis > Einkauf (Warnung bei Marge < 15 %), Bestand 0–9999, Pflichtfelder, Duplikat-SKU.
- **Kunden-App** übernimmt Änderungen sofort, auch in offenen Tabs (`storage`-Event).

---

## 5. Bestellungen: Ablauf nach „Abholbereit“ und Benachrichtigungen (Phase 3)

**Status-Leiste statt einzelner Buttons:** Neu → Angenommen → In Vorbereitung → **Abholbereit** → Übergeben. Ein großer Primär-Button für den nächsten Schritt, daneben Nebenaktionen.

**Nach „Abholbereit“:**
1. Button morpht zu ✓.
2. Banner: „**Kunde wurde benachrichtigt**: App-Hinweis an Leon · 17:02 (Demo · auf diesem Gerät)“.
3. Darunter: „**Erinnerung geplant**: 15 Min vor Abholzeit · 17:15“, mit Countdown.
4. Aktionen:
   - **Code prüfen** (Eingabe oder QR)
   - **Übergeben & kassieren** (Hold-to-confirm, zeigt Betrag groß)
   - **Erinnerung jetzt senden**
   - **Abholzeit verschieben**
   - **Nicht abgeholt** (ab Abholzeit + 30 Min: Bestand freigeben, Kunde informieren)

**Benachrichtigungs-Engine (lokal, ehrlich)**
- Ereignisse:
  - `accepted` → „Bestellung angenommen“
  - `ready` → „Abholbereit“
  - Abholzeit −15 Min → Erinnerung
  - Abholzeit +20 Min → „Wir warten noch auf dich“
- Gespeichert als Zeitplan pro Bestellung: `{type, dueAt, status: geplant|gesendet|übersprungen}`.
- Die Kunden-App auf demselben Gerät zeigt sie als Toast bzw. Glocke.
- Echter Versand (SMS/Push/E-Mail) ist **nicht** Teil der Demo und wird klar beschriftet: „Für echten Versand: Anbindung an SMS- oder Push-Dienst nötig“.

**Kunden-Ansicht im Händlerbereich**
- „**Nächste Benachrichtigung**: Erinnerung zu SD-4829 · heute 17:15 · in 13 Min.“
- Dazu Verlauf aller Mitteilungen und Kanal-Einstellung des Kunden (an/aus).

**Glocke (Händler)**
- Gruppen: Jetzt / Heute / Früher.
- Filter: Bestellungen, Lager, Kunden.
- Wischen zum Erledigen, Badge-Animation bei neuer Meldung.

---

## 6. AI-Engineering: lokale, erklärbare Intelligenz (Phasen 2–4)

Grundsatz: deterministische Modelle mit offenen Formeln, jede Empfehlung zeigt ihr „Warum“, Evaluation per Backtest. Kein externer KI-Dienst, keine personenbezogenen Daten verlassen das Gerät.

| Modul | Methode | Einsatz | Evaluation |
|---|---|---|---|
| **Smart-Picks v2** | Item-Item-Ähnlichkeit (Co-Kauf-Matrix aus Historie, Cosine) + Tag-Affinität + Neuheits-Bonus, Diversität über MMR | Profil, Warenkorb („passt dazu“), Punkte-Hub-Missionen | Hit-Rate@3 auf letzter Bestellung je Demo-Kunde (Leave-one-out) |
| **Absatzprognose** | Exponentielle Glättung (Holt) + Wochentags-Saisonfaktor je Produkt | „Reicht noch X Tage“, Nachbestell-Menge = Prognose × Lieferzeit + Sicherheitsbestand | Backtest auf 90 Tagen Demohistorie, MAPE pro Produkt im Selbsttest |
| **Abwanderungs-Risiko** | Tage seit letztem Besuch ÷ persönlicher Median-Abstand; Risiko ab 1,8× | Kunden-Liste: „Leon war 3 Wochen nicht da: 50 Kronkorken Bonus anbieten?“ | Regel transparent und testbar mit Fixtures |
| **Anomalie-Erkennung** | Tagesumsatz vs. Median ± 3 MAD (gleicher Wochentag) | Assistent: „Heute 40 % unter normal (Dienstag)“ | Fixtures mit eingebauten Ausreißern |
| **Bester Erinnerungszeitpunkt** | Pro Kunde Median der Abholverspätung → Erinnerung früher oder später | Benachrichtigungs-Engine | Vergleich verspätete Abholungen vorher/nachher in Demo-Simulation |
| **Befehlszeile** (Händler) | Regel-Parser für Absichten (Preis/Bestand/Status/Suche), Bestätigung vor Ausführung | „Preis Peach Soda 3,49“, „Bestand Sour Cubes +24“, „SD-4829 bereit“ | Parser-Tests mit 30 Beispielsätzen |

Optional später (nicht in v4): ein echtes Sprachmodell nur über eigenes Backend, mit Einwilligung und klarer Kennzeichnung.

---

## 7. Kunden-App: weitere Verbesserungen (Phase 4)

- **Entdecken:**
  - Abholstatus-Karte oben, sobald eine Bestellung offen ist (Live-Fortschritt).
  - „Deine Kronkorken“-Mini-Widget.
- **Shop:**
  - Sticky Filterleiste und Sortierung mit Zählern.
  - Schnellansicht per Langdruck.
  - Skeletons statt Leerräumen.
- **Produktdetail:** Kronkorken-Wert anzeigen („+40“), außer bei Vapes.
- **Warenkorb:**
  - Fortschritt zum Abholrabatt.
  - „Passt dazu“ aus Smart-Picks v2.
  - Kronkorken-Vorschau.
- **Profil:** Kronkorken statt Stempel, Verlauf, Benachrichtigungs-Einstellungen pro Ereignis.
- **Ticket:**
  - Countdown zur Abholzeit.
  - Großer QR-Code mit Helligkeitshinweis.
  - „Ich bin da“-Button (Demo: setzt Hinweis im Händlerbereich).

---

## 8. Phasen, Umfang, Abnahme

| Phase | Inhalt | Abnahme |
|---|---|---|
| **1 · Fundament** | Fehler F1–F6, Typo- und Button-System, Hold-to-confirm, Undo | Screenshots 320/390/1440 ohne Umbrüche oder Überlappung; Tests grün |
| **2 · Kronkorken** | Mitte-Button, Punkte-Hub, Missionen, Prämien, Migration, Händler-Einstellungen, Smart-Picks v2 | Rechen-Selbsttests; Ablauf: bestellen → abholen → Punkte → einlösen |
| **3 · Händler Pro** | Produktbild-Upload, Inline-Bearbeitung, Mehrfachauswahl, Protokoll; Status-Leiste; Benachrichtigungs-Engine; „Nächste Benachrichtigung“ beim Kunden | E2E: Preis ändern → Shop zeigt neuen Preis; Bestellung bereit → Banner + geplante Erinnerung sichtbar |
| **2b · Bestenliste & Gewinnspiel** | Abschnitt 10: Bestenliste, Opt-in, Spitznamen, Monats-Ziehung mit prüfbarem Zufall, Gewinner-Ansicht, Händler-Verwaltung | Selbsttests für Ranking, Ziehung (gleicher Seed → gleiches Ergebnis), Ausschluss ohne Opt-in |
| **2c · Homepage & Buttons** | Abschnitte 11–12 | Screenshots 320/390/1440; Lighthouse lokal; Klickpfade Startseite → Shop/Punkte/Ticket |
| **4 · Intelligenz & Feinschliff** | Prognose, Abwanderung, Anomalien, Befehlszeile, Kunden-App-Verbesserungen, View Transitions | Backtests im Selbsttest; Lighthouse ≥ 90 (Performance/Accessibility) lokal |

Jede Phase wird einzeln committet, gepusht (Production-Deploy) und über den Vercel-Status geprüft.

---

## 9. Entscheidungen (festgelegt Dezember 2026)

1. Name: **Kronkorken**.
2. **Mix Studio fliegt aus der unteren Navigation.** Es bleibt nur über den bestehenden Einstieg auf „Entdecken“ erreichbar (Button „Eigenen Mix erstellen“ und Mix-Teaser). Kein Tab im Shop. Die Mitte der Navigation wird die Kronkorken-Münze.
3. 10 Kronkorken pro € Warenwert; Prämien 150 / 300 / 600 / 1000.
4. „Nicht abgeholt“ erscheint ab Abholzeit + 30 Min **als Vorschlag**, nicht automatisch.
5. Monatspreis: Mystery-Tüte im Wert von 25 € (ohne Vape, ohne Alkohol).
6. Bestenliste nach **Kronkorken des Monats**.
7. Gratis-Teilnahme ohne Kauf: **ja**.

---

## 10. Bestenliste und Monats-Gewinnspiel „Kronkorken-Krone“ (Phase 2b)

### 10.1 Bestenliste
- **Wertung:** Kronkorken, die im **laufenden Monat** gesammelt wurden. Am 1. um 00:00 (Europe/Berlin) startet eine neue Runde. Die Gesamtstufe bleibt davon unberührt.
- **Nur mit Einwilligung (Opt-in).** Angezeigt wird ein **Spitzname** plus Avatar-Sticker, nie der echte Name oder die Kundennummer. Austreten ist jederzeit mit einem Tipp möglich.
- **Ansicht im Punkte-Hub, Tab „Bestenliste“:**
  - Podest Top 3 mit Kronen-Animation (Gold, Silber, Bronze).
  - Darunter die Plätze 4–20.
  - Die eigene Zeile ist angepinnt: „Du: Platz 7 · 40 bis Platz 6“.
  - Countdown „Runde endet in 12 T 4 Std“.
- **Fairness:**
  - Es zählen nur abgeholte Bestellungen.
  - Pro Tag höchstens 1 Missionsbonus in der Wertung.
  - Stornos ziehen Punkte wieder ab.
  - Vape-Käufe zählen nicht.
- **Händlerbereich:**
  - Live-Rangliste.
  - Verdächtige Muster markieren (z. B. viele Kleinstbestellungen).
  - Teilnehmende sperren oder verwarnen, mit Grund.
  - Den Monatspreis festlegen.

### 10.2 Automatische Monats-Ziehung
- **Ablauf:**
  - Alle, die eingewilligt haben und im Monat mindestens 1 Abholung hatten, nehmen **automatisch** teil.
  - **Lose:** 1 Grundlos + 1 Los je 100 Kronkorken, **gedeckelt bei 5 Losen**. So bleibt die Chance fair und es entsteht kein Kaufdruck.
  - **Zusätzlich fester Preis** für Platz 1 der Bestenliste. Das ist eine Leistungswertung, kein Zufall.
- **Nachprüfbarer Zufall** (Commit-Reveal, der Teil für den AI- und Security-Engineer):
  1. Zu Monatsbeginn wird `hash = SHA-256(seed)` veröffentlicht und im Hub angezeigt. Das Geheimnis `seed` selbst bleibt verborgen.
  2. Am Monatsende wird der `seed` offengelegt. Der Gewinner ergibt sich deterministisch aus `seed` + sortierter Losliste (Fisher-Yates mit seeded PRNG).
  3. Im Hub „Ziehung prüfen“: der Browser rechnet nach (`crypto.subtle.digest`), ob Hash und Ergebnis passen.
- **Gewinner-Moment:**
  - Konfetti-Sheet beim nächsten Öffnen.
  - Gewinn-Code fürs Ticket, einlösbar 30 Tage.
  - Im Händlerbereich eine Gewinner-Liste mit „Gewinn ausgegeben“.
- **Demo-Ehrlichkeit:** Die Ziehung läuft lokal mit Demo-Teilnehmenden und ist als „Demo · keine echte Verlosung“ beschriftet. Für eine echte Verlosung braucht es Server, Datenbank und echte Teilnahmebedingungen.

### 10.3 Rechtlicher Rahmen (vor dem Echtbetrieb anwaltlich prüfen lassen)
- Teilnahmebedingungen und Datenschutzhinweis sind 1 Tipp entfernt: Veranstalter, Zeitraum, Preis, Ermittlung, Benachrichtigung, Ausschlüsse.
- **Gratis-Teilnahme ohne Kauf** anbieten (z. B. 1 Los über ein Formular). Das senkt das Risiko, dass das Gewinnspiel als kaufgekoppelt oder glücksspielähnlich gilt.
- Mindestalter für das Gewinnspiel festlegen. Preise sind **nie** Tabak-, Nikotin- oder Alkoholprodukte.
- Keine Ranglisten-Benachrichtigungen, die zum Mehrkauf drängen („Kauf noch 3 € für Platz 2“). Gezeigt wird nur Fortschritt in Kronkorken.

---

## 11. Homepage v4 „Entdecken“ (Phase 2c)

Reihenfolge von oben nach unten. Jeder Block ist ein eigener Baustein und klickbar.

1. **Live-Hero:**
   - Großer Anton-Claim plus Tüten-Illustration wie bisher.
   - Neu ist eine Status-Pille: „Geöffnet · bis 20 Uhr“ oder „Öffnet morgen 12 Uhr“, aus den Einstellungen.
   - Solange die echten Öffnungszeiten nicht bestätigt sind, steht dort „Zeiten folgen“.
2. **Kontext-Karte** (nur wenn relevant):
   - Offene Bestellung: Live-Fortschritt + „Code zeigen“.
   - Sonst eingeloggt: Kronkorken-Widget „380 · noch 70 bis Gratis-Drink“.
   - Sonst Gast: „Konto anlegen = 50 Start-Kronkorken“.
3. **Bestenliste-Teaser:**
   - Mini-Podest Top 3 und der eigene Platz.
   - Countdown zur Monats-Ziehung.
   - CTA „Zur Bestenliste“.
4. **„Neu diese Woche“:** horizontales Karussell mit Snap. Nur Nicht-Vape-Produkte, mit Kronkorken-Wert.
5. **„Beliebt in Sömmerda“:** Top-Seller aus den Daten, gekennzeichnet als „Demodaten“.
6. **Mix-Teaser:** „Dein Mix. Dein Drink.“, 3 Schnellstart-Kacheln (Kinoabend, Sauer-Attacke, Party-Box) → Mix Studio.
7. **So funktioniert’s:** 3 Schritte (Auswählen → Abholzeit → Code zeigen) mit kleiner Animation je Schritt.
8. **Missionen der Woche:** 2–3 Karten aus dem Punkte-System.
9. **Standort und FAQ:** als Akkordeon. Adresse und Zeiten bleiben „folgt“, bis sie bestätigt sind.
10. **Footer:** Impressum, Datenschutz, Teilnahmebedingungen, Altershinweis.

**Technik:**
- Blöcke werden erst gerendert, wenn sie sichtbar werden (`IntersectionObserver`). Skeletons beim ersten Laden.
- Scroll-Animationen nur mit `transform`/`opacity`, Parallax im Hero bleibt.
- Personalisierung lokal: Blockreihenfolge nach Kontext (offene Bestellung zuerst, Gast sieht Anmelde-Vorteil).

---

## 12. Buttons v2 „Candy-Buttons“ (Phase 1 + 2c)

- **Form:**
  - Pillen mit **3D-Tiefe**: 3 px dunklere Unterkante, beim Drücken sinkt der Button um 2 px ein.
  - Primär: Kirsch-Verlauf mit Glanz-Sweep beim Hover (Desktop).
- **Rückmeldung:**
  - Ripple (gibt es schon) + Press-Scale .96.
  - Kurze Vibration auf Android, wo unterstützt und nicht deaktiviert.
  - Ton bleibt aus.
- **Zustände:** `loading` (Spinner, Breite stabil), `success` (Häkchen-Morph, 900 ms, dann zurück), `error` (kurzes Schütteln, 2 Ausschläge, Text darunter).
- **Hold-to-confirm** für Übergeben und Stornieren (Ring füllt sich in 700 ms, Loslassen bricht ab).
- **Icon-Bewegung:**
  - Pfeil gleitet 3 px nach rechts.
  - Plus dreht sich 90°.
  - Herz pocht beim Favorisieren.
  - Tüte wackelt beim Hinzufügen; die Flug-Animation zur Tüte gibt es schon.
- **Magnet-Effekt** (nur Desktop, nur große CTAs): folgt dem Zeiger maximal 6 px.
- **Barrierefreiheit:**
  - Mindestens 44 × 44 px.
  - Fokusring in Markenfarbe, Kontrast ≥ 4,5:1.
  - `aria-busy` bei Laden, `aria-live` für Erfolgsmeldungen.
  - Alles abschaltbar über „Weniger Bewegung“.
- **Eine Quelle:** `btn()`-Helper in JS + CSS-Klassen. Gilt für App **und** Händlerbereich (`.bbtn` geht in `.btn` auf).

---

## 13. Vapes: was geht und was nicht

**Nicht umsetzbar: Werbung mit Vapes.** In Deutschland ist Werbung für E-Zigaretten und Liquids im Internet gesetzlich verboten (Tabakerzeugnisgesetz, Umsetzung der EU-Tabakrichtlinie). Das gilt auch für Verkaufsförderung wie Gewinnspiele, Punkte-Boni oder Startseiten-Banner. Dazu kommt, dass die App mit Süßigkeiten und Bestenliste auch Jugendliche anspricht. Vapes werden deshalb **nicht** beworben, nicht verlost, bringen keine Kronkorken und erscheinen nicht auf der Startseite, in Empfehlungen, Missionen oder Bestenliste.

**Was erlaubt bleibt und besser gemacht wird:**
- Vapes bleiben im Shop **sichtbar** (Kategorie „Vape 18+“ und „Alle“), mit sachlicher Produktinfo (Inhalt, Nikotingehalt, Pflicht-Warnhinweis) und Altersabfrage vor dem Hinzufügen.
- Bei der Abholung: Hinweis „Ausweis bereithalten“ im Ticket.
- Im Händlerbereich: Alterskontrolle als Pflicht-Häkchen beim Übergeben von Bestellungen mit Vape-Artikeln.
- Vor dem Echtbetrieb: rechtliche Prüfung des Online-Verkaufs (Altersverifikation beim Versand bzw. bei der Abholung).


---

## 14. Phase 4 · Umsetzung und Messwerte

**Absatzprognose** (`v3/js/02b-ai.js`): Holt-Glättung (α 0,12, β 0,02) auf wochentagsbereinigten Tagesmengen der letzten 90 Tage. Bestellvorschlag = erwarteter Bedarf für 3 Tage Lieferzeit + 7 Tage Reichweite + Sicherheitsbestand (1,65 × Restfehler × √10) − verfügbar. Sonntag zählt 0 (geschlossen).
- Backtest im Selbsttest (90 Tage lernen, 28 Tage vorhersagen, 24 Produkte): Fehler je Tag 1,93 gegenüber 2,71 beim 28-Tage-Schnitt, Wochenabweichung im Mittel 23 %.
- Händlerbereich: Spalte „Reicht ca.“ (rot bis 3 Tage, orange bis 7), Prognose-Karte im Produkt mit 14-Tage-Balken, Formel im Klartext und „Wareneingang +N buchen“ (mit Rückgängig und Protokoll).

**Abwanderung:** Risiko, wenn seit dem letzten Besuch mindestens 1,8 × der persönliche Median-Abstand und mindestens 7 Tage vergangen sind, erst ab 3 Besuchen. Filter „Abwanderungs-Risiko“ im Kundenclub, Badge auf der Karte, Erklärung im Kunden-Drawer. „Rückhol-Bonus anbieten“: beim Demo-Profil +50 Kronkorken, sonst nur Protokoll (Demo, nichts wird gesendet).

**Auffälligkeiten:** Umsatz heute bis jetzt (vor Öffnung + 60 Min oder sonntags: letzter Öffnungstag) gegen denselben Wochentag der letzten 8 Wochen, Median ± 3 MAD. Der Assistent nennt den üblichen Bereich.

**Befehlszeile:** Strg+K, Cmd+K oder „/“ im Händlerbereich, dazu ein Knopf in der Kopfzeile. Erkennt Preis (absolut, %), Bestand (relativ, absolut), Status per SD-Nummer, Erinnern, +15 Min, Aktivieren/Ausblenden, Seiten und Suche. Unscharfe Produktsuche mit bis zu 3 Alternativen. Jede Änderung zeigt vorher eine Vorschau, prüft erlaubte Statuswechsel und Ladenschluss, fragt bei Marge unter 15 % ein zweites Mal und lässt sich rückgängig machen. 31 Sätze im Selbsttest.

**Kunden-App:** „≈ +N Kronkorken“ im Produktdetail (nicht bei Vapes), Kronkorken-Vorschau und „Passt dazu“ im Warenkorb (Getränk ↔ Snack/Süßes, sonst gleicher Geschmack; nie Vapes, nur verfügbare), Countdown zur Abholzeit und „Ich bin da“ auf der Abholkarte (ab 2 Std. vorher; Demo: Hinweis erscheint nur im Händlerbereich dieses Geräts, Badge „Ist da“ auf der Bestellkarte).

**Seitenwechsel:** Der Händlerbereich ist ein Dialog in der obersten Ebene. Die View Transitions API greift dort nicht zuverlässig, deshalb eine kurze CSS-Einblendung beim Seitenwechsel (nur bei echtem Wechsel, aus bei reduzierter Bewegung). Das Produktdetail im Shop nutzt weiter View Transitions.

**Lighthouse lokal** (Lighthouse 12, Chromium headless, Seite Brotli-komprimiert ausgeliefert wie bei Vercel):
- Mobil (Standard-Drosselung), 3 Läufe: Performance 86 / 92 / 83, Accessibility 100, Best Practices 100. Der Build vor Phase 4 lag im selben Aufbau bei 86 / 84. Hauptkosten sind Stil- und Layoutberechnung beim Start (TBT 300–630 ms), nicht das neue Phase-4-Skript.
- Desktop: Performance 99, Accessibility 100, Best Practices 100.
- SEO 63, weil die Demo absichtlich `noindex` setzt.
- Ziel „≥ 90 Performance“ damit auf Desktop erreicht, auf Mobil nicht stabil. Nächster Hebel: weniger DOM beim Start (Karten unterhalb des sichtbaren Bereichs später aufbauen).

## 15. Als App installieren (PWA) · Winter-Ladebildschirm

- `manifest.webmanifest`: Name „Sömmerda Drinks“, eigenständiges Vollbild, Hochformat, Navy `#0F2242`, Kurzbefehle Shop / Kronkorken / Mein Bereich.
- Icons in `/app-icons/` aus dem Logo (Instagram-Story, Sticker entfernt, Goldring ergänzt): 192/512, maskierbar 192/512, Apple-Touch 180, Favicon 48, `logo-disc.webp` für den Ladebildschirm.
- `sw.js`: Startseite zuerst aus dem Netz, sonst aus dem Cache (läuft offline); Icons und Manifest aus dem Cache. Supabase und andere Seiten werden nicht angefasst. CSP um `manifest-src`, `worker-src`, `connect-src 'self'` erweitert.
- Installieren: Karte auf „Entdecken“ und Zeile in „Mein Bereich“. Android/Chrome nutzt den Browser-Dialog; iPhone zeigt die Schritte (Safari → Teilen → „Zum Home-Bildschirm“); sonst die Schritte übers Browser-Menü.
- Ladebildschirm „Schneekugel“ (`v3/splash.html`): nur in der installierten App, einmal pro Sitzung, Vorschau mit `/?splash`. Logo in einer Glaskugel auf Holzsockel (CSS-3D, neigt sich mit Finger/Maus oder Lagesensor), Schnee und Goldglitzer in der Kugel als 3D-Teilchen (Canvas), die sich als Haufen absetzen; Antippen schüttelt (verlängert höchstens 2× um 1,1 s). Frostring zeigt den Fortschritt, Untertitel nach Datum („3. Advent · noch 10 Tage bis Heiligabend“). Abgang: Kamera fliegt in die Kugel, Schnee als Warp-Streifen, die App öffnet sich aus der Kugelmitte. Mindestens 2,6 s, spätestens nach 9 s fertig, „Überspringen“-Knopf, „Weniger Bewegung“ = kurzes Ausblenden.
- Nicht enthalten: Push-Benachrichtigungen, Offline-Bestellungen.

## 16. Winterzauber (`v3/js/06d-xmas.js`)

- Saison nach Datum (Europe/Berlin): 1. Advent bis Ende Februar. 4. Advent = letzter Sonntag vor dem 25.12.
- Schneefall über der Kunden-App (Canvas, Punkte + Kristalle, sichtbar auf hellem Grund), Wischgesten erzeugen Wind; aus im Händlerbereich, bei „Weniger Bewegung“ und im Hintergrund-Tab; drosselt sich bei langsamen Frames.
- Lichterkette am Header, Schneehaube auf der Navigation.
- Adventskranz-Karte auf „Entdecken“: Kerzen brennen nach Datum, antippen lässt sie flackern. Heiligabend/Feiertage mit eigenem Text.
- Adventskalender 1.–24.12.: 24 Türchen, heutiges leuchtet, Zukunft gesperrt, verpasste nachholbar. Jede Tür: Kronkorken (Demo, nur auf diesem Gerät, einmal pro Tür) + Tipp aus dem Sortiment ohne 18+-Artikel.
- Abschaltbar im Profil („Winterzauber“).

## 17. Suche v2 (`03-shell.js`, Engine in `04-pages.js`)

- Rangfolge statt Ja/Nein: Treffer im Namen zählen mehr als in Beschreibung oder Geschmack; Wortanfang vor Wortmitte; verfügbare Produkte leicht bevorzugt.
- Tippfehler: 1 Fehler ab 4 Buchstaben, 2 ab 7 („wasbi“ → Wasabi Crunch, „pfirsch“ → Peach). „Meintest du …?“ bei 0 Treffern.
- Synonyme Deutsch/Englisch (Erdbeere ↔ Strawberry, Pfirsich ↔ Peach, sauer ↔ sour …).
- Natürliche Filter im Text: Preis („unter 3 €“), Land („aus Japan“, „Korea“), Kategorie, Geschmack, „neu“, „auf Lager“. Erkannte Filter werden als Chips gezeigt. Passt nichts mit allen Filtern, wird je ein Filter gelockert und das gezeigt.
- Ergebnis: bester Treffer groß, Facetten nach Kategorie, markierte Fundstellen, „x in der Tüte“, „nur noch N“.
- Ohne Eingabe: Verlauf (einzeln löschbar), Stöbern nach Kategorie mit Anzahl, Vorschläge, „Gerade beliebt“.
- Tastatur: Pfeile wählen, Enter öffnet; sonst Enter = Shop mit Suche. Spracheingabe, wo der Browser sie anbietet.
- 18+-Artikel erscheinen nie in der Suche (Hinweis statt Treffer).

## 18. Ladebildschirm-Update

- Winterstadt am Horizont, deren Fenster mit dem Ladefortschritt angehen; Sternschnuppe; Schneehaufen in der Kugel bleibt sichtbar.
- Schneller: Flocken als vorgerendertes Sprite (drawImage statt arc), weniger Teilchen und kleinere Auflösung auf schwachen Geräten (≤ 4 Kerne oder ≤ 2 GB).

## 19. P5.1 · Start-Performance (Messwerte v5)

Messung: Lighthouse 13 mobil (simuliert, Moto G, 4× CPU), je **5 Läufe, Median**, gleiche Maschine, Datei per Brotli ausgeliefert. „Vorher“ = Stand `1651915`.

| Wert | vorher | nachher |
|---|---|---|
| Performance | 83 | **91** |
| Total Blocking Time | 610 ms | **356 ms** |
| Längster Task | 507 ms | **234 ms** |
| FCP / LCP | 1,78 s / 1,78 s | 1,74 s / 1,74 s |
| CLS | 0,032 | **0,011** |
| Build | 769 KB · gzip 244,7 KB | 774 KB · gzip 247,0 KB (+ `xm-snow.js` 4,6 KB) |

Dauerbetrieb nach dem Start (Startseite offen, 2 s, 4× CPU): Main-Thread-Arbeit **3549 → 209 ms**, Paints 104 → 6.
Wischen + Tippen (eigener Lauf, 4× CPU, je 3 Läufe): Frames > 33 ms 102/80/89 → 36/51/59, INP-Max 352/376/344 → 280/256/312 ms. Bei 1× CPU kein messbarer Unterschied.

Umgesetzt:
- **Schnee im Worker:** `v3/snow-engine.js` läuft auf einem `OffscreenCanvas` in `/xm-snow.js` (vom Build erzeugt). Der Main-Thread rechnet keine Frames mehr für den Schnee; dadurch laufen die CSS-Animationen wieder rein auf dem Compositor. Fallback ohne Worker: dieselbe Engine im Main-Thread. CSP unverändert (`worker-src 'self'`).
- **Schnee startet nach dem Start** (1,5 s + Leerlauf), Flocken als Sprite (drawImage).
- **Start in Etappen:** Shop-Raster + Mix erst nach dem ersten Frame; Seiten 2–4 einzeln im Leerlauf; `Pager.go` zeichnet nur die Seiten auf dem Weg; Nachbarseiten nach einem Wechsel je ein Task. Vorher hat `initRouter` alle Seiten sofort gezeichnet.
- **Kein erzwungenes Layout im Start-Task:** `Pager.measure` im ersten Frame.
- **`content-visibility`:** Seiten 1–4 starten im HTML als `off`; Produktkarten und Startseiten-Abschnitte unter dem Falz (`auto`).
- **LCP:** Hauptzeile ab dem ersten Paint sichtbar; Körnung als `mask-image` (kein „Bild“-LCP mehr); Zeilen der Überschrift ohne Umbruch → kein Sprung beim Font-Swap.
- **Formatierer gecacht** (`Intl.DateTimeFormat`, `Intl.NumberFormat`) – vorher bei jedem Aufruf neu.
- **Animationen:** Lichterkette nur `opacity` (vorher `filter` + `box-shadow`); Kerzenflammen (SVG) in Stufen (`steps()`), weil SVG-Kinder nicht auf dem Compositor laufen.
- **Wisch-Hinweis** erst nach 3,6 s ohne Eingabe (vorher 2,1 s): der erste Shop-Render fällt nicht mehr in die ersten Sekunden.
- **Service Worker v2:** Startseite stale-while-revalidate (Folgestarts sofort aus dem Cache). Ändert sich die Seite (ETag/Last-Modified), erscheint „Neue Version verfügbar · Neu laden“. `/xm-snow.js` ist offline verfügbar.

Nicht umgesetzt (bewusst, für P5.2+): CSS-Split und Händler-Code als `text/plain` (geringer Messgewinn, da V8 ungenutzte Funktionen ohnehin nur vorparst); Produkt-Artwork als `<symbol>/<use>` (Motive sind je Produkt einmalig und enthalten Text in der Hausschrift – `<img>` würde die Schrift verlieren, `<use>` spart kaum Rechenzeit).

**Abnahme P5.1 nicht voll erreicht:** Ziel war Median ≥ 93 und TBT < 150 ms. Erreicht: 91 und 356 ms. Rest ist echte Layout-Arbeit beim ersten Aufbau (Startseite ≈ 1 270 Layout-Objekte, ein volles Relayout beim Font-Swap) – nächster Hebel: leichtere Produktmotive auf der Startseite und Schriften vor dem ersten Layout.

Nächste Schritte: siehe `MASTERPLAN-v5.md` (Performance, Touch, Händler-Dashboard).

## 20. Ladebildschirm & App-Start vom Home-Bildschirm (Schneekugel 2.0)

Ziel: Kugel flüssig, während die App im Hintergrund startet; kürzere Wartezeit beim wiederholten Öffnen; schönere Kugel.

Umsetzung:
- **Zeichnen im Worker:** `/spl.js` (generiert aus `v3/spl-engine.js`) zeichnet über OffscreenCanvas den Hintergrund-Schnee, die 3D-Teilchen in der Kugel (mit Goldglitzer), den Schneehaufen und zwei verschneite Tannen mit Lichterkette. Fallback ohne OffscreenCanvas: dieselbe Engine inline im Splash (Main-Thread). Der Worker liegt im Service-Worker-Zwischenspeicher (`sd-v3`), funktioniert also auch offline (geprüft).
- **Nur Compositor-Animationen:** Schweben (zwei verschachtelte `rotateX`/`rotateY`-Animationen im gleichen Takt wie die Worker-Teilchen), Logo-Parallaxe, Glanzpunkt/Fensterreflex, Glaskante, Lichtstreif, Halo, Sockel-Glühen, Schütteln (WAAPI, gedämpfte Schwingung) – alles `transform`/`opacity`. Vorher: pro Frame `style.transform` + 5 CSS-Variablen + `left/top`-Animationen (Layout).
- Entfernt: `filter: blur()` am Polarlicht, `drop-shadow` an Ring und Fenstern, Masken-Animation beim Abflug, Ring-Übergänge (Neustart alle 100 ms).
- **Abflug:** Kamera taucht in die Kugel (Scale), Warp-Schnee radial aus der Kugelmitte, Licht aus der Kugel öffnet die App (nur transform/opacity).
- **App darunter:** wird während des Splash fertig aufgebaut, aber nicht gemalt (`visibility: hidden` bis zum Abflug); Seiten werden sofort vorgerendert; App-Schnee und Wisch-Hinweis starten erst nach dem Splash.
- **Kürzer:** Mindestdauer erster Start 2,4 s (vorher 2,6 s), danach 1,5 s; Antippen der Kugel verlängert wie bisher, „Überspringen“ bleibt.
- **iOS:** `apple-touch-startup-image` für 11 iPhone-Größen (dunkler Splash-Hintergrund) – statt weißem Bildschirm vor dem Splash. Wirkt erst nach erneutem „Zum Home-Bildschirm“ (iOS liest die Bilder beim Hinzufügen).

Messung (`?splash`, 390 × 844, 4× CPU-Drosselung, Headless-Chromium, je 3 Läufe; Kugel-Frames = Worker-Frames, vorher Main-Thread-Frames):

| | vorher | nachher |
|---|---|---|
| Kugel-Frames p95 | 200–217 ms | 30–36 ms |
| Kugel-Frames > 50 ms | 17–29 | 1–2 |
| längster Kugel-Frame | 267–383 ms | 52–72 ms |
| Main-Thread-Frames < 17 ms | 0–6,9 % | 33–72 % |
| Splash weg (erster Start) | 3,87–4,00 s | 3,67–3,80 s |
| Splash weg (Wiederholung) | 3,87–4,00 s | 2,71–2,98 s |

Ehrlich: auch im Worker erreichen unter 4×-Drosselung nur ≈ 40–48 % der Kugel-Frames < 17 ms (Headless ohne GPU). Long Tasks des App-Starts bleiben (≈ 50–220 ms), stören die Kugel aber nicht mehr, weil sie nicht mehr im Main-Thread animiert wird. index.html 779,9 KB · gzip 248,7 KB.

## 21. P5.2 · Touch zwischen den Seiten

Umsetzung (`v3/js/03-shell.js`, Pager 2.0):
- **Wisch-Physik:** Geschwindigkeit als Steigung über die letzten 80 ms; Wurfweite mit Reibung (Position + v·0,16 s), höchstens eine Seite weiter, zwei nur bei sehr schnellem Wurf (> 2,1 px/ms). Gummiband an den Rändern (höchstens 28 %). Einrasten mit gedämpfter Feder (ζ 0,8, in 4-ms-Schritten integriert), Überschwingen gemessen 0,6–0,7 %.
- **Compositor-Arbeit beim Ziehen:** pro Frame nur `transform` der sichtbaren Seiten, `opacity` einer Abdunklungsfläche und `transform` des Indikators. Akzentfarben, `inert`, `aria-hidden`, Idle-Schalter und Nachbarseiten-Vorwärmen laufen erst nach dem Einrasten, verteilt auf kleine Aufgaben (34 ms Abstand, pausiert bei neuer Geste). Skalierung der linken Seite entfernt (erzwang Neuzeichnen: Paint 7,8 → 3,5 ms/Frame).
- **Tiefe:** linke Seite fährt mit 0,92-facher Geschwindigkeit (Parallaxe), darüber eine leichte Abdunklung; der Nav-Indikator streckt sich zwischen zwei Tabs (bis 1,5-fach).
- **Kanten-Zurück:** in allen Bottom-Sheets (z. B. Produktdetail) vom linken Rand (≤ 26 px) nach rechts ziehen; die Seite darunter wird sichtbar, ab ⅓ Breite oder schnellem Wurf schließt der Dialog. Touch-Events, weil der Browser die Pointer-Geste sonst abbricht.
- **Haptik:** kurzes Vibrieren beim Einrasten auf eine neue Seite, bei „In die Tüte“ und beim Aktualisieren – nur mit Einstellung „Haptik“ und nur wenn das Gerät `navigator.vibrate` kann (Android; iPhone nicht).
- **Karussells / Winkel:** horizontale Schienen (`data-noswipe`) behalten ihre Geste; Seitenwechsel erst, wenn die Bewegung höchstens 30° von der Waagerechten abweicht. Club-Karte blockiert nicht mehr (Club → Profil per Wisch ging vorher nicht).
- **Ziehen zum Aktualisieren** auf Entdecken und Mein Bereich: baut die Ansicht aus den Daten auf diesem Gerät neu auf (Countdowns, Bestellstatus) und meldet „Aktualisiert“ – es wird nichts von einem Server geladen. Im Winter dreht sich eine Schneeflocke statt des Pfeils.

Funktionstest (`p52.js`, Playwright, Touch per CDP, 390 × 844, zwei Läufe, beide grün): kurzer Wurf → nächste Seite; langsam ein Stück → zurück; sehr schneller Wurf → +2; Gummiband am Rand (−0,14) → zurück auf 0; 40° schräg → kein Wechsel; Karussell scrollt, Seite bleibt; Club-Karte → Profil; Kanten-Zurück schließt Produktdetail, kurzes Ziehen nicht; Ziehen zum Aktualisieren zeigt „Aktualisiert“ auf Entdecken, nicht im Shop; Selbsttest 110/110; keine Konsolenfehler.

Messung (Wischen 0→4→0 per Touch, 390 × 844, 4× CPU-Drosselung, Headless-Chromium ohne GPU, je 3 Läufe; „in Bewegung“ = Frames während Geste und Feder):

| | vorher | nachher |
|---|---|---|
| Frames < 17 ms gesamt | 64,8–73,6 % | 66–79 % |
| Frames < 17 ms in Bewegung | 57,4–66,9 % | 70,5–82,5 % |
| Frames > 50 ms gesamt | 14–40 | 23–32 |
| Frames > 50 ms in Bewegung | 11–33 | 9–16 |
| Median pro Animations-Frame | 38,6 ms | 23–29 ms |
| Style-Neuberechnung (Median) | 17,6 ms | 4,4 ms |

Ehrlich: das Abnahmeziel (≥ 95 % < 16,7 ms, kein Frame > 50 ms) ist in dieser Umgebung **nicht erreicht**. Die übrigen langen Frames entstehen vor allem im Ruhezustand nach dem Einrasten (Rendern der Nachbarseiten, Schnee) und bei Seiten mit vielen Ebenen. index.html 763,9 KB · gzip 241,5 KB (Kommentarzeilen im App-JS werden jetzt beim Bauen entfernt).

## 22. P5.3 · Händler-Dashboard: Touch und Tempo

Umsetzung (`v3/js/06-biz.js`, neu `v3/js/06e-biztouch.js`, `v3/biz.css`):
- **Schneller öffnen:** Die Kunden-App darunter wird per `content-visibility: hidden` ausgeblendet, solange der Händlerbereich offen ist. Die Übersicht kommt in Etappen: erst Kopf, Zeitraum und Platzhalter (sofort bedienbar), nach dem ersten gemalten Bild je Abschnitt ein eigener Task. Der Fokus springt erst nach dem ersten Bild in den Inhalt. `berlin()` (Zeitzonen-Umrechnung, hundertfach je Übersicht) merkt sich das Ergebnis pro Minute, die Lager-Prognose pro Produkt, Bestand und Tag. Finger oder Maus auf „Händlerbereich“ baut den Demodatensatz schon im Leerlauf auf.
- **Untere Tab-Leiste** (gab es schon) plus **Wischen zwischen den Bereichen** auf schmalen Bildschirmen: Übersicht ↔ Bestellungen ↔ Lager ↔ Kunden ↔ Mehr, mit Gummiband an den Enden. Eigene leichte Umsetzung mit dem gleichen Gefühl wie die Kunden-App, nicht dieselbe Pager-Engine. Karten, Board, Tabelle, Diagramm und Filterleisten behalten ihre eigene waagerechte Geste.
- **Bestellkarten wischen:** nach rechts erscheint hinter der Karte der nächste Schritt in seiner Farbe mit Symbol (Annehmen, Vorbereiten, Abholbereit, Bezahlt & abgeholt mit Betrag); ab 35 % Breite oder mit Schwung wird er ausgeführt, mit Rückgängig-Toast. Nach links öffnet sich ein Fach: Erinnern (nur abholbereit), +15 Min, Stornieren nur durch Gedrückthalten (dann ohne zweite Rückfrage). Alle Aktionen gibt es weiterhin als Knöpfe in der Karte.
- **Board mit Finger:** lange drücken (380 ms, Maus 220 ms) hebt die Karte an; gültige Zielspalten leuchten grün, ungültige werden blass; am Rand scrollt das Board bzw. die Seite mit. Eine neue Bestellung darf direkt nach „In Vorbereitung“ (Annehmen + Vorbereiten, ein Rückgängig). Ungültiges Ablegen: Karte fliegt zurück, Hinweis „Nur der nächste Schritt ist möglich“.
- **Virtuelle Listen:** Bestell-Tabelle mit fester Zeilenhöhe (58 px), Blöcke à 12 Zeilen absolut positioniert, ein Block Vorlauf je Richtung – beim Scrollen kommt höchstens ein Block dazu und einer fällt weg, ohne die anderen zu verschieben (vorher: alle Zeilen im DOM). Bestellkarten: erst 24, dann in Etappen à 8 beim Scrollen, Karten außerhalb des Bildschirms mit `content-visibility: auto`. Produkte (≈ 30) und Kundenclub (Seiten à 40, „Mehr laden“) blieben unverändert.
- **Umsatzkurve auf Canvas:** Finger auf die Kurve zeigt Fadenkreuz und Wert-Blase (mit Vorperiode), zwei Finger zoomen den Zeitraum, „Ganzer Zeitraum“ setzt zurück; Strg + Mausrad zoomt; Tastatur: Pfeile lesen Werte vor (Live-Region), + / − zoomen, 0 setzt zurück.
- **Sofort-Feedback:** Knöpfe, Tabs und Filter drücken beim Antippen ein (`:active`), Status-Knöpfe dimmen die Karte und malen das zuerst, gerechnet und neu aufgebaut wird im nächsten Task.
- **Haptik** (Einstellung „Haptik“, Android): Einrasten beim Wischen, Anheben und Ablegen auf dem Board, Bereichswechsel.

Funktionstest (`p53.js`, Playwright, Touch per CDP, 390 × 844, grün): Übersicht vollständig aufgebaut; Scrubbing zeigt Wert und Vorperiode; Zwei-Finger-Zoom zeigt „Ganzer Zeitraum“; Tastatur liest Werte vor, 0 setzt zurück; Wischen Übersicht → Bestellungen → zurück, am Rand bleibt es; Tab-Leiste; Karte nach rechts = Angenommen, Rückgängig = Neu; nach links öffnet das Fach, +15 Min verschiebt die Abholzeit; Stornieren nur angetippt → „Gedrückt halten“, gehalten → storniert ohne Dialog, Rückgängig; Board: Anheben markiert 1 gültige / 2 ungültige Spalten, Ziehen an den Rand scrollt zur Zielspalte, Ablegen = „In Vorbereitung“; ungültiges Ablegen → Hinweis, Status bleibt; Tabelle mit 500 Bestellungen rendert 48 von 500 Zeilen, Antippen öffnet das Detail; Selbsttest 110/110; keine Konsolenfehler. Alle bisherigen Testläufe (13) grün.

Messung (390 × 844, 4× CPU-Drosselung, Headless-Chromium ohne GPU, je 3 Läufe):

| | vorher | nachher |
|---|---|---|
| Händlerbereich: erstes Bild (bedienbar), kalt | 550–610 ms (bis zum ersten Bild, alles in einem Task) | 72–107 ms |
| … erstes Bild, wiederholt | 550–610 ms | 38–50 ms |
| … Übersicht komplett, kalt / wiederholt | – | 529–918 ms / 158–296 ms (in Etappen, je Abschnitt ein Task) |
| Bestellseite mit 500 Bestellungen rendern | 1 987 ms | 36–76 ms |
| Scrollen 500 Bestellungen, Karten: Frames < 17 ms | 0 % (jeder Frame > 50 ms) | 48–74 % |
| … Karten: Frames > 50 ms | 299 von 299 | 3–25 |
| Scrollen 500 Bestellungen, Tabelle: Frames < 17 ms | 78 % | 94–96 % |
| … Tabelle: Frames > 50 ms | 17 | 0–6 |
| Klick auf Status-Knopf → sichtbare Reaktion | – | 64–80 ms (Status danach 209–269 ms) |

Ehrlich: „kein Frame über 50 ms“ ist für die Tabelle in einem von drei Läufen erreicht, für die Karten nicht (variable Kartenhöhe – echte Virtualisierung mit Messung wäre der nächste Schritt). „< 250 ms bis bedienbar“ ist erreicht, wenn man das erste Bild mit Navigation zählt; bis die ganze Übersicht steht, dauert es beim ersten Öffnen länger, weil der 180-Tage-Demodatensatz gebaut wird (≈ 170 ms bei 4×). index.html 775,4 KB · gzip 247,4 KB (Einrückung im App-JS wird beim Bauen jetzt entfernt).

## 23. P5.4 · Händler-Dashboard: erweitern

Umsetzung (neu `v3/js/06f-bizx.js`, dazu `01-core.js`, `02-analytics.js`, `02b-ai.js`, `04-pages.js`, `06-biz.js`, `v3/biz.css`, `v3/app.css`):
- **Theke-Modus:** Vollbild über dem Händlerbereich (Knopf auf „Bestellungen“, in der Seitenleiste oder Befehl „Theke“). Offene Abholungen groß, nach Abholzeit sortiert, mit Countdown („in 12 Min“ / „vor 5 Min“, verspätet orange); „Ist da“ erscheint als gelber Hinweis oben, die Karte rückt nach vorn. Abholbereite Karten haben einen großen Knopf „Halten zum Übergeben“ (700 ms halten; kurz tippen übergibt nicht), mit Rückgängig. 18+-Bestellungen fragen wie bisher nach der Ausweiskontrolle. Bildschirm bleibt an per Wake Lock, wo der Browser es erlaubt; die Kopfzeile sagt ehrlich, ob das gerade aktiv ist. Esc oder „Beenden“ schließt nur die Theke.
- **Scanner:** liest den QR-Code der Kunden-App („SD DEMO SD-…“) mit `BarcodeDetector` und Rückkamera – nur wenn der Browser beides kann. Sonst erscheint der Hinweis „Dieser Browser kann Codes nicht mit der Kamera lesen“ und das Eingabefeld. Das Bild wird nur im Browser ausgewertet; nichts wird hochgeladen oder gespeichert. Treffer: Ergebnis wie bei „Abholcode prüfen“, bei abholbereit direkt „Halten zum Übergeben“. Dafür ist die Kamera in `vercel.json` jetzt für die eigene Seite erlaubt (`camera=(self)`, vorher ganz gesperrt).
- **Tagesabschluss** (neue Seite, Befehl „Tagesabschluss“): Umsatz (abgeholt), Abholungen, offene, Storno-Quote, Rabatt, Pfand, Top-Produkte, Lagerwarnungen, Kronkorken (nur das Demo-Konto auf diesem Gerät); heute oder einer der letzten 6 Tage. „Drucken“ nutzt den Druckdialog, die Druckansicht zeigt nur den Bericht. „CSV exportieren“ erzeugt die Datei im Browser (Semikolon, Dezimalkomma, UTF-8 mit BOM). Storno-Quote kommt nur aus den Bestellungen dieser Demo (der Beispieldatensatz enthält keine Stornos).
- **Tagesziele:** Umsatz- und Abholungsziel (Einstellungen, Standard 500 € / 28 – knapp über dem Median des Beispieldatensatzes von 467 € / 26) als Ringe oben auf der Übersicht, Vergleich mit dem gleichen Wochentag der Vorwoche bis zur gleichen Uhrzeit, Serie „Öffnungstage in Folge mit erreichtem Umsatzziel“ (Ruhetage zählen nicht).
- **Aktionen:** Prozent-Rabatt (1–50 %) auf ein Produkt für einen Zeitraum (Tage inklusive). Planen auf „Produkte & Lager“ mit Vorschau „alter → neuer Preis, Marge vorher → nachher“ (Warnung unter 15 %, dann zweimal speichern) oder per Befehl. Überschneidende Aktionen fürs selbe Produkt werden abgelehnt. Im Shop: Banner auf „Entdecken“ unter den Knöpfen, Aktionspreis mit Streichpreis auf Karte und Produktseite. Der Aktionspreis gilt für neue Warenkörbe; bestehende Reservierungen behalten ihre Preise; der Abholrabatt kommt wie gewohnt dazu. **Keine Vape-Aktionen:** Regel `promoOk` beim Anlegen, beim Laden (`validate` verwirft solche Einträge) und beim Preisberechnen (`products()` ignoriert sie auch in einem manipulierten Zustand); das Formular bietet keine Vapes an; Selbsttest prüft alle drei Stellen.
- **Mitteilungs-Zentrale:** Filter Alle / Ungelesen / Bestellungen / Ist da / Lager / Prognose mit Anzahl, „Alle gelesen“ wie bisher. Neu sind Prognose-Hinweise: höchstens einer pro Produkt und Tag, wenn der Bestand laut Prognose höchstens 3 Tage reicht.
- **Befehlszeile:** „Tagesabschluss“, „Theke“, „scanne“, „Aktion Melon Soda −10 % bis Sonntag“ (Enddatum: Wochentag, heute, morgen, übermorgen, Wochenende, TT.MM.; ohne Angabe 7 Tage). Vorschau mit Preis, Marge und Zeitraum, danach Rückgängig. „Aktion …“ für ein Vape-Produkt wird in der Vorschau abgelehnt.
- **Größe:** Die neuen Funktionen hätten die Datei auf 258,9 KB gzip gebracht (Budget 250). Der Build verkleinert das App-JavaScript jetzt mit terser (nur Leerraum und lokale Namen, keine Umformung der Logik; `npm install` in `dom-drops-src` einmalig nötig). Ergebnis: index.html 730,0 KB · gzip 242,2 KB (vorher 775,4 KB · 247,4 KB).

Selbsttest (125/125, davon 15 neu): Vape-Sperre (Regel, Laden, manipulierter Zustand), Aktionspreis in Cent (2,99 € → 2,69 €; 2,49 € → 2,24 €; 19,99 € −15 % → 16,99 €), Marge = (Aktionspreis − EK) / Aktionspreis, neue Tüte mit Aktionspreis bei unveränderten Reservierungen, Banner ohne Vapes, Zeitraum inklusive (geplant und abgelaufen ohne Wirkung), ungültiger Zeitraum / über 50 % / Überschneidung abgelehnt, Befehle „Aktion … bis Sonntag“ (Datum korrekt), „bis 24.12.“, „bis Gestern“ (Fehler), Tagesabschluss, Theke, scanne; Tagesabschluss: Umsatz und Abholungen gegen die Rohdaten (Beispieldatensatz + Bestellungen), Storno-Quote, Top-Produkt, CSV-Zeilensumme = Umsatz.

Playwright (`p54.js`, 51/51 grün, Chromium headless): Theke per Befehl, 4 offene Abholungen nach Zeit, Countdown, Wake-Lock-Status beschriftet („Bildschirm kann ausgehen“ – headless gewährt keinen Wake Lock), „Ist da“-Hinweis und Reihenfolge, kurzer Tipp übergibt nicht, Halten übergibt, Rückgängig, Esc schließt nur die Theke. Scanner-Fallback ohne `BarcodeDetector`: Hinweis, Eingabe, nicht-abholbereit-Warnung, Halten übergibt, unbekannter Code, Esc. Kamera-Pfad mit nachgestellter Kamera und nachgestelltem `BarcodeDetector` (Test-Attrappe, keine echte Kamera): Erkennung, Kamera danach gestoppt, Bestellung öffnen. Tagesabschluss: CSV-Download (Dateiname, BOM, Format), CSV-Zeilensumme = Kennzahl = Anzeige, anderer Tag, Druckansicht blendet alles außer dem Bericht aus. Aktionen: Vorschau, Anlegen, Rückgängig, Vape gesperrt, Liste, Formular ohne Vapes, Überschneidung, Margen-Vorschau, Banner im Shop, Streichpreis auf der Karte. Ziele: 2 Ringe + Vorwoche. Mitteilungen: Filter, Prognose, Bestellungen, alles gelesen. Keine Konsolenfehler. Alle bisherigen Testläufe (14) grün; dabei fiel ein Fehler auf (Tagesabschluss ohne Kronkorken-Konto nach „Demo beenden“), behoben.

Messung (390 × 844, 4× CPU-Drosselung, 2 Läufe, gleiches Skript wie in Abschnitt 22): erstes Bild des Händlerbereichs 34–58 ms, Übersicht komplett kalt 658–704 ms / wiederholt 160–274 ms (mit Tageszielen), 500 Bestellungen rendern 61–77 ms, Scrollen Karten 81–84 % Frames < 17 ms (1–2 über 50 ms), Tabelle 95–98 % (1 über 50 ms). Im Rahmen der P5.3-Werte, kein Rückschritt gemessen. Nicht gemessen: Lighthouse nach der terser-Umstellung.

Offen / ehrlich: Der echte Kamera-Scan ist nur mit Attrappe getestet, nicht auf einem Gerät mit Kamera. `BarcodeDetector` gibt es nicht in jedem Browser (u. a. nicht in Firefox und nicht in Chrome auf Windows/Linux-Desktop) – dort bleibt die Eingabe. Wake Lock und Vollbild hängen vom Browser ab (iOS-Safari: Wake Lock ab 16.4, Vollbild nur eingeschränkt).

## 24. Scanner voll funktionsfähig + Stempel-Feier

Umsetzung (neu `v3/js/06g-scan.js`, Worker `qr-scan.js`, dazu `06f-bizx.js`, `06-biz.js`, `biz.css`, `body.html`, `build.mjs`, `sw.js`):
- **Kamera überall, wo es eine gibt:** Erst `BarcodeDetector` (wenn der Browser QR kann), sonst **jsQR 1.4.0** (Apache-2.0) in einem eigenen Worker `/qr-scan.js` (127,6 KB, gzip 46,0 KB). Der Worker wird erst beim Öffnen des Scanners geladen – die Startseite bleibt gleich groß. Gelesen wird ein quadratischer Ausschnitt aus der Bildmitte, höchstens 480 px, etwa alle 110 ms, immer nur ein Bild gleichzeitig (kein Stau). Jedes 4. Bild auch invertiert. Die Bildpunkte gehen nur vom Seiten- an den Worker-Thread; nichts wird hochgeladen oder gespeichert.
- **Sucher:** Eckwinkel, wandernder Laser, grünes Einrasten mit kurzem Leuchten, Hinweise im Bild („QR-Code in den Rahmen halten“, „Das ist die Club-Karte …“), Licht-Knopf, wenn die Kamera eine Taschenlampe anbietet. Fehler werden benannt (nicht erlaubt, keine Kamera, belegt).
- **Demo-Scan:** ohne Kamera – nimmt eine abholbereite Bestellung, die einen Stempel bringt, oder legt eine an (zufälliger Club-Kunde, keine Vapes, Bestellwert über der Stempel-Grenze), schiebt die Abholkarte mit QR in den Sucher und „scannt“ sie. Beschriftet: „Demo · simulierter Scan, keine Kamera“.
- **Stempel-Feier:** nach „Halten zum Übergeben“ in Theke oder Scanner, wenn die Abholung einen Stempel bringt. Stempelkarte mit allen Plätzen, Stempel fällt, drückt auf, Tinte spritzt, Karte federt, Konfetti; Überschrift mit Vornamen. **12 Nachrichten (normal) und 4 (Karte voll)**; ein „Beutel“ in `localStorage` sorgt dafür, dass jede einmal drankommt, bevor sich eine wiederholt – auch über Neuladen hinweg. Schließt nach 10 s, per „Nächsten Code scannen“/„Weiter“, Tippen daneben oder Esc. Rückgängig bleibt im Toast darüber erreichbar. Ohne Stempel steht im Ergebnis ehrlich, warum (unter der Stempel-Grenze, kein Club-Konto, schon vergeben). Mit „Weniger Bewegung“: kein Fallen, kein Konfetti, nur die fertige Karte.
- **Fehler gefunden und behoben:** Der Händlerbereich (`.biz-app`) ließ sich programmgesteuert seitlich verschieben; im Kamera-Test verrutschte dadurch die ganze Ansicht um 488 px. Jetzt `overflow: clip` – der Rahmen kann nicht mehr scrollen.
- Ein älterer Selbsttest („Abholzeit +15 Min“) schlug zwischen 18:45 und 19:00 Uhr fehl, weil die Verschiebung dann am Ladenschluss endet. Der Test rechnet jetzt mit der echten, gekappten Verschiebung; die App-Logik war richtig.
- Größe: index.html 750,0 KB · gzip 248,3 KB (Budget 250).

Tests:
- Selbsttest 128/128 (neu: Nachrichten-Beutel ohne Wiederholung, neue Runde beginnt nicht mit der letzten, Platzhalter).
- `p55.js` 17/17: Demo-Scan im Theke-Modus → Code erkannt → Halten → Stempel vergeben → Feier mit Vornamen, animierter Platz, Zähler, Demo-Kennzeichnung, Rückgängig erreichbar; 4 Feiern hintereinander = 4 verschiedene Nachrichten; je genau ein Stempel; keine Fehler.
- `p55cam.js` 14/14 (3 Läufe): **echter Kamera-Weg** mit Chromiums Test-Kamera, die ein Video mit dem QR-Code „SD DEMO SD-7777“ abspielt (schräg gehalten). Chromium unter Linux hat keinen `BarcodeDetector` → jsQR-Worker. Erkannt nach 879–949 ms ab „Kamera starten“ (inklusive Kamerastart), Kamera danach aus, Übergeben → Feier, „Nächsten Code scannen“ startet neu. Leeres Kamerabild: nichts erkannt. Keine Anfragen an fremde Server, keine Fehler.
- `p54.js` 52/52 (angepasst: Esc schließt zuerst die Feier; ohne BarcodeDetector gibt es jetzt den Kamera-Knopf, die Eingabe nur ohne Kamera).
- Alle 15 älteren Testläufe grün.
- Handy-Bildschirmfotos (Pixel 7), normal und „Weniger Bewegung“: Feier passt in die Breite, ohne Fallen bei „Weniger Bewegung“.

Offen / ehrlich: Getestet mit Chromiums Test-Kamera, nicht mit einem echten Handy. Safari auf dem iPhone und Firefox nutzen den jsQR-Weg (kein `BarcodeDetector` dort); auf echten Geräten nicht geprüft. Kamera braucht HTTPS (auf Vercel gegeben) und die Erlaubnis der Person.

## 25. H1 · Design-System und Aufräumen

Auftrag aus `MASTERPLAN-HOME.md`, Phase H1. Doku der Tokens, Regeln und Bauteile: `DESIGN-SYSTEM.md`.

- **Tokens:** vier `:root`-Blöcke (base.css ×2, app.css ×2, teils gegenseitig überschrieben) zu einem Block in `base.css` zusammengeführt, gegliedert nach Farbe (Marke/Bedeutung), Schrift, Abstand, Radius, Schatten, Bewegung, Ebenen, Layout. Wirksame Werte unverändert (`--r-card` 24 px, `--hdr` 60 px). Neu: `--c-*`-Bedeutungsfarben, `--line-d*`, Bewegungs-Kurznamen, `--z-*`.
- **Feste Werte ersetzt (nur bei exakt gleichem Wert):** 135 Radien, 21 Dauer-Werte, 36 Paletten-Farben, 22 Linien-/Textfarben, 10 Kurven, 1 Schatten = 225.
- **Tote Regeln entfernt:** 35 Selektoren ohne Verwendung in HTML/JS (Liste in `DESIGN-SYSTEM.md`), dazu wirkungslose `--hdr`-Werte in zwei Media-Queries.
- **Build-Wächter (`build.mjs`):** bricht ab, wenn eine der 15 Markenfarben außerhalb des `:root`-Blocks steht oder es nicht genau einen `:root`-Block mit `--cherry` gibt. Gegenprobe mit absichtlich eingefügtem `#d91e3a`: Build bricht wie erwartet ab.
- **Selbsttest:** „Design-Tokens: 19 Text/Fläche-Paare ≥ 4,5:1 (WCAG AA)“ (kleinster Wert 4,73 : 1, `--c-ok-t` auf Mint) und „genau ein :root-Block mit Markenfarben“.
- **Gefunden und behoben:** `--mint-d` (#1F8F55) wurde an fünf Stellen als Schrift genutzt und hat auf Creme nur 3,89 : 1. Neu `--c-ok-t` #177447 (Creme 5,49, Weiß 5,79, Mint 4,73). Das ist die einzige gewollte sichtbare Änderung.
- **Abnahme:** Screenshot-Vergleich (Playwright, feste Uhr und Zufallszahlen, 15 Ansichten × 390/768/1440 px = 45 Bilder, pixelmatch): größte Abweichung 0,001 %, keine über 0,5 %. Grundrauschen zweier Läufe ohne Änderung: 0,001 %.
- **Größe:** CSS-Quellen 253 806 → 252 318 Bytes; eingebettetes, minifiziertes CSS 294 891 → 293 220 Bytes (gzip 91 099 → 90 713). `index.html` gesamt gzip 248,3 → 248,5 KB, weil die neuen Selbsttests dazukommen (Budget 250 KB).
- **Noch offen (sichtbare Änderung nötig, daher H2–H4):** Radien 14/18/22 px, Abstände und Dauer-Werte außerhalb der Tokens.

## 26. H2 · Hero 2.0 „Heute bei uns“

Auftrag aus `MASTERPLAN-HOME.md`, Phase H2.

- **Statuszeile** (`shopStatus()` in `01-core.js`): rechnet aus `S.settings` (Öffnen, Schließen, Vorbereitungszeit) und der Uhr in Europe/Berlin; Sonntag ist Ruhetag wie in `dayInfo`. Texte: „Geöffnet · bis 20:00“, „Schließt in 10 Min“ (ab 30 Min vor Schluss, gelber Punkt), „Öffnet heute 12:00“, „Öffnet Mo 12:00“, „Heute Ruhetag · öffnet morgen 12:00“. Zweite Zeile: nächste freie Abholung aus denselben Slots wie der Checkout. Dazu „Zeiten vorläufig“, weil Adresse und Öffnungszeiten laut Standort-Dialog noch nicht bestätigt sind. Aktualisiert jede Minute (Schleife alle 15 s, rendert nur bei Änderung) und bei geänderten Einstellungen; Antippen öffnet „Standort & Infos“.
- **Begrüßung:** angemeldet „Hey Darius – noch 2 Stempel bis zum Gratis-Snack.“ bzw. „dein Gratis-Snack wartet auf dich.“ (aus Stempeln und offenem Gutschein), sonst die Markenzeile.
- **Szene:** fünf Ebenen bewegen sich unterschiedlich stark (Hintergrund und Ring gegenläufig, Tüte leicht, Produkte, Sticker und Funken vorne am stärksten). Eingaben: Maus, Finger auf der Szene, Neigung (Android direkt, iOS nach Rückfrage beim Antippen der Szene). Außerhalb des Sichtbereichs pausiert alles (`IntersectionObserver`). Auf schwachen Geräten (`FX`-Stufe standard, jetzt schon beim Start aus Kernen/Speicher/Datensparen gesetzt) und bei „Weniger Bewegung“ steht die Szene still.
- **Überschrift:** 4 Wörter fallen einmal ein (420 ms, Versatz 40 ms, fertig nach 580 ms), danach Ruhe. Schriftgröße jetzt `clamp(3.6rem, 19.5vw, 7.4rem)`: füllt auf dem Handy die Breite.
- **LCP:** Messung ergab, dass auf dem Handy schon vor H2 die Unterzeile das größte Element war, nicht die Überschrift. Mit der größeren Überschrift und der Unterzeile in 15 px (≤ 420 px Breite) ist es jetzt die Überschrift, gemessen bei 320, 360, 375, 390, 414, 430, 768 und 1280 px.
- **Knöpfe:** „Jetzt entdecken“ breiter und höher (62 px) in der Daumenzone, „Eigenen Mix“ als Zweitknopf.
- **Größe:** Der CSS-Verkleinerer entfernt jetzt außerhalb von Strings auch Leerzeichen nach `Eigenschaft:`, nach Kommas und vor `!important` (−0,55 KB gzip; die 38 Screenshots, in denen der Hero nicht zu sehen ist, sind pixelgleich zur H1-Basis (≤ 0,001 %), die Prüfung auf unveränderte `url()` gilt jetzt auch für unquotierte URLs). `index.html` 745,0 KB · gzip 249,9 KB (Budget 250).
- **Tests:** Selbsttest +5 (Status zu 5 festen Zeitpunkten inkl. Ruhetag und Samstagabend → Montag). Abnahme `ph2.js` (Playwright mit fester Uhr): 4 Uhrzeiten gegen `S.settings`, Live-Wechsel nach einer Minute, geänderte Schlusszeit, Antippen öffnet den Standort, Gast/angemeldet, Wörter ≤ 600 ms, Pause beim Wegscrollen, Parallax gegenläufig, „Weniger Bewegung“ ohne laufende Animation, schwaches Gerät still, LCP = Überschrift bei 390 und 1280 px.

## 27. H3 · Kontext-Karten und Inhalte

Auftrag aus `MASTERPLAN-HOME.md`, Phase H3. Code: `renderHomeMore()`, `homeOrder()`, `againOf()` in `04c-kk.js`.

- **Reihenfolge als Regel** (`homeOrder`, reine Funktion): 1 aktive Abholung · 2 Prämie bereit oder nur noch 1 Stempel · 3 laufende Aktionen · Saison-Karte · 4 Kategorien · 5 „Nochmal wie letztes Mal“ · Stempel-Fortschritt (sonst) · 6 Neu & beliebt · App installieren · 7 Mix Studio, Kronkorken/Bestenliste, So funktioniert’s, Standort & Infos. Begründung: Was gerade zu tun ist (abholen, Prämie einlösen) steht vor dem Stöbern; ein normaler Stempel-Stand ist Info und steht hinter den Einkaufs-Einstiegen.
- **Abholkarte:** Code groß, Status, Abholzeit mit Countdown (läuft in der bestehenden 15-s-Schleife), „Code zeigen“ und „Ich bin da“ (ab 2 Std. vorher, wie im Profil).
- **Club-Karte:** Ring „4 von 6“ mit Text „Noch 2 bis zum Gratis-Snack“; ist die Prämie bereit, gelbe Karte „Dein Gratis-Snack ist bereit“, die direkt die Auswahl öffnet.
- **Aktionen:** das Banner aus P5.4 sitzt jetzt als Karte in der Liste statt im Hero (gleiche ID `promoBan`), weiterhin ohne Vapes.
- **Kategorien:** 8 Kacheln (Drinks, Candy, Snacks, Japan, USA, Sauer, Scharf, Neu) mit Anzahl der gerade verfügbaren Produkte (Bestand minus Reservierungen); Kacheln mit 0 fallen weg. Tipp öffnet den Shop gefiltert.
- **„Nochmal wie letztes Mal“:** letzte abgeholte Bestellung, nur aktive und verfügbare Produkte, Menge höchstens der Bestand. Ein Tipp legt sie in die Tüte und öffnet sie. Vapes: siehe Nachtrag unten.
- **Neu & beliebt:** nur verfügbare Produkte, nie Vapes; „noch X da“ nur bei echtem Bestand ≤ 5.
- **Nachtrag (Entscheidung Inhaber: „Lass Vapes drinnen“):** Wiederbestellen (Profil, leerer Warenkorb, „Nochmal“-Karte) übernimmt Vapes aus der eigenen Bestellung, sofern die Altersangabe auf dem Gerät bestätigt ist; sonst „nicht übernommen“. Auf der Startseite erscheinen sie dabei ohne Produktbild, nur als Hinweis „inkl. 1× 18+ (Ausweis bei Abholung)“. Schienen, Aktionen, Kategorien und Vorschläge bleiben ohne Vapes.
- **Klickpfad:** Im Checkout ist die früheste freie Abholzeit vorausgewählt (änderbar). Reservieren ab Startseite: „In die Tüte“ → „Weiter zur Abholung“ → „Weiter“ → „Verbindlich reservieren“ = 4 Tipps (vorher 5).
- **Größe:** Anton ohne TrueType-Hinting eingebettet (`fonts/anton-sub-nh.woff2`, 15 600 → 9 288 Bytes, alle 202 Zeichen und Layout-Funktionen bleiben). Screenshot-Vergleich vorher/nachher in Chromium: 45 Bilder, höchstens 0,001 %. Auf Windows (das Hinting stärker nutzt) nicht getestet. `index.html` 743,9 KB · gzip 245,1 KB (vorher 249,9).
- **Tests:** Selbsttest +7 (5 Reihenfolge-Zustände, keine Vapes in den gerenderten Karten, „Nochmal“-Filter). Abnahme `ph3.js` 14/14: Abholkarte mit „Ich bin da“, Kategorien-Anzahlen gegen eigene Zählung, Kachel öffnet gefilterten Shop, Gegenprobe mit allen 6 Vapes als neu/beliebt/knapp und in der letzten Bestellung (keine Vape-ID im Karten-HTML), „Nochmal“ legt nur Nicht-Vapes in die Tüte, Abholzeit vorausgewählt, Reservieren in 4 Tipps, „noch X da“ genau bei ≤ 5, Stempel-Regeln.

## 28. H4 · Bewegung und Mikrointeraktionen

Auftrag aus `MASTERPLAN-HOME.md`, Phase H4. Messungen lokal in Chromium (Playwright, 390×844 und 1440×900), Skript `ph4.js`.

- **Layout-Verschiebung (CLS):** vorher 0,0325 (390) / 0,0843 (1440). Quelle laut Layout-Shift-Einträgen: das erste Bild vor dem Start der App (Logo ohne Inhalt, Einkaufstüte ohne Icon, Überschrift in Ersatzschrift → Szene 267 → 190 px; bei 1440 zusätzlich die ersten Karten). `font-display: block` allein half nicht (0,0253 / 0,0825). Lösung: `.app:not(.ready) { visibility: hidden }`; `.ready` kommt nach `document.fonts.ready` (höchstens 400 ms) und zwei Frames, Notbremse per CSS-Animation nach 2 s, falls das Skript scheitert. Nachher 0,0000 bei Laden und Scrollen, beide Breiten. LCP bleibt die Überschrift (lokal 192–232 ms bei 320–768 px).
- **Skelett-Platzhalter:** nicht eingebaut – `#homeMore` wird beim Start synchron gefüllt, es gibt keinen Ladezustand, der einen Platzhalter bräuchte.
- **Einblenden beim Scrollen:** Karten unter dem Hero mit `animation-timeline: view()` (opacity + 8 px `translate`, Bereich `entry 0–45 %`), läuft ohne JS auf dem Compositor. Ohne Scroll-Timeline: `.io` + IntersectionObserver setzt einmalig `.in` (240 ms); nach Neu-Rendern bleiben schon sichtbare Karten ohne erneute Überblendung stehen.
- **Gedrückt-Zustand:** `.pc`, `.hm-card`, `.hm-p`, `.s-cat`, Aktions-Knöpfe einheitlich `scale: .98` in `--d-press` (120 ms).
- **View Transition:** jetzt auch von den Kacheln „Neu & beliebt“ der Startseite ins Produktdetail (vorher nur Shop-Kacheln).
- **Haptik:** kurzer Tick (6 ms) beim Antippen einer Karte. Alle Vibrationen laufen über `buzz()` und damit über den Haptik-Schalter – vorher vibrierten Bestell-Konfetti, Kronkorken-Fund, Adventstür und Scanner auch bei ausgeschaltetem Schalter bzw. bei „Weniger Bewegung“.
- **Ruckler:** einziger Frame über 33 ms (50 ms bei 1440) kam vom Wisch-Hinweis, der nach 3,6 s ohne Eingabe die Shop-Seite erstmals malt – auch mitten im Scrollen. Er wartet jetzt, bis die Startseite oben ist, und Scrollen zählt als Aktivität.
- **Frames beim Scrollen** (ganze Startseite runter und rauf, 24 px pro Frame): 390 → 100 % im 60-Hz-Takt, max 16,8 ms; 1440 → 100 %, max 16,8 ms (vorher max 50,1). Streng gezählt „< 16,7 ms“ sind es 68–74 %, weil der Vsync-Abstand selbst 16,67–16,8 ms misst; der Test zählt deshalb 0,5 ms Jitter als pünktlich.
- **Weniger Bewegung:** System-Einstellung und App-Schalter getestet – keine Reveal-Animation, alles sofort sichtbar, kein Scale, keine View Transition, keine Vibration; Produktdetail öffnet trotzdem.
- **Abnahme `ph4.js` 26/26.**

## 29. H5 · Performance-Feinschliff

Auftrag aus `MASTERPLAN-HOME.md`, Phase H5. Alle Zahlen lokal gemessen (Chromium, Playwright, Server mit den `vercel.json`-Headern). „Vorher“ = Stand nach H4 (`81c510c`).

- **Wo die Zeit hingeht** (Trace, 390 px, 4× CPU): Layout der statischen Hülle (≈ 70 ms), Skript übersetzen/ausführen (≈ 110 ms), `init` (≈ 130 ms JS + 90 ms Stil/Layout), danach zwei Frames mit Stil/Layout/Paint (≈ 100 ms je). JS-Funktionen zusammen ≈ ¼ der Startzeit, der Rest ist Parsen, Stil, Layout und Paint. Lesbares Profil: `NOMANGLE=1 node build.mjs <ziel>` (neu, nur für Messungen).
- **Gefunden und behoben:** `settleJobs()` setzte die Menge der „warmen“ Nachbarseiten sofort, nur der Klassenwechsel wartete 1,6 s (P5.1). Ein frühes `measure()` → `apply()` (bei `fonts.ready`, ~150 ms) hat die Shop-Seite deshalb doch schon im Start freigeschaltet – Layout und Paint von ~1 100 Elementen im Startfenster. Jetzt gilt „warm“ beim ersten Start erst mit dem verzögerten Job.
- **Produktbilder zwischenspeichern:** nicht umgesetzt. Alle `ART.product()`-Aufrufe im Start ≈ 15 ms bei 4× CPU; jedes SVG braucht eigene Verlaufs-IDs (doppelte IDs brechen in ausgeblendeten Bereichen).
- **content-visibility:** war schon da (Karten unter dem Hero, Shop-Raster, Seiten außerhalb `content-visibility: hidden`).
- **Verworfen nach Messung:** `#homeMore` nur mit 3 Karten sofort und den Rest per `requestIdleCallback` nach dem ersten Bild. Eigene Messung leicht besser, Lighthouse aber schlechter (Score 64 statt 69, TBT 299 statt 187 ms, LCP 5,18 statt 4,71 s), weil die Arbeit nur hinter das erste Bild wandert und dort in TBT/TTI zählt.
- **Schriften:** Anton deckt alle 59 genutzten Zeichen; Inter alle sichtbaren bis auf „≈“ und „❄“ (kommen aus der Systemschrift; die volle Inter-Quelle liegt nicht im Repo). `font-display: swap` bleibt; seit H4 kein Sprung beim Schriftwechsel.
- **Lighthouse mobil** (Standard-Drossel, 5 Läufe, Median): Score 62 → 69 · FCP 4,51 → 4,47 s · LCP 4,82 → 4,71 s · TBT 401 → 187 ms · TTI 5,23 → 4,87 s · CLS 0 → 0. FCP/LCP sind von der Seitengröße (≈ 246 KB gzip über simuliertes langsames 4G) bestimmt, nicht vom Skript; real gemessen (ohne Drossel) liegt FCP = LCP bei 0,34–0,5 s.
- **Long Tasks im Start** (390 px, 4× CPU, Median aus 5 Läufen, zwei Serien abwechselnd): TBT 502 / 509 / 505 → 308 / 391 / 385 / 437 ms; FCP 984 / 1020 / 1064 → 776 / 872 / 864 / 892 ms. Danach bleiben: Vorrendern der übrigen Seiten bei ~2,1 s (je 50–90 ms) und einmalig der Wisch-Hinweis bei ~4,3 s (90–150 ms, malt die Shop-Seite erstmals sichtbar; nur bis zum ersten Wischen, höchstens 3×).
- **Speicher** nach 2 Min Scrollen der Startseite (63 Durchgänge, nach GC): JS-Heap 1,54 → 1,60 MB, DOM-Knoten 8 789 → 8 789, Listener 220 → 220 – kein Leck.
- **Abnahme `ph5.js`:** Shop-Seite bleibt im Start aus (auch nach Größenänderung), ist nach ≥ 1,5 s vorgewärmt, Wischen danach funktioniert – 390 und 1440 px.

## 30. H6 · Barrierefreiheit und Inhalte

Auftrag aus `MASTERPLAN-HOME.md`, Phase H6. Prüfwerkzeuge nur lokal (axe-core 4 und Lighthouse im Scratchpad, nicht in der App).

- **axe-core** (Tags wcag2a/aa, wcag21a/aa, wcag22aa, best-practice) in Startseite, Shop, Kronkorken, Club, Profil, Produktdetail, Tüte, Suche, „Standort & Infos“ – je 390 und 1440 px. Vorher:
  - *Label in Name* (WCAG 2.5.3): Logo, Statuszeile, Wisch-Hinweis, „Punkte“, Mitgliedskarte, Produktbild-Knöpfe „Details zu …“ – das `aria-label` wich vom sichtbaren Text ab. Jetzt ergibt sich der Name aus dem sichtbaren Text, Zusätze („– zur Startseite“, „(Kronkorken)“) stehen in `.sr`. Produktbilder in Knöpfen mit eigenem Text sind über `artDeco()` dekorativ (sonst doppelt gelesen). Mitgliedskarte: die verdeckte Seite ist `aria-hidden`.
  - *Kontrast*: „≈ +39 Kronkorken“ im Produktdetail 1,1 : 1 (der dunkle Hintergrund wurde von `.pd-meta span` überschrieben) → gelb auf dunkel.
  - *Verschachtelte Bedienelemente*: Favorit-Knopf lag im Dreh-Regler der Dose (`role=slider`) → daneben, gleiche Position.
  - *Überschriften-Reihenfolge*: „Passt dazu“ in der Tüte h4 → h3.
  - *Scrollbereich per Tastatur*: Text in „Standort & Infos“ (Desktop) → `tabindex=0`, benannter Bereich.
  - Nachher: 0 Befunde in allen 18 Läufen.
- **Struktur:** eine sichtbare `h1` je Ansicht; Startseite jetzt mit `h2` für Abholung, Aktionen, Stöbern, Nochmal, Neu & beliebt, So funktioniert’s (Optik unverändert, Klasse `.eb`). Landmarken: Kopf, Hauptbereich, Navigation, benannte Abschnitte. Live-Regionen: in 5 Minuten ohne Zutun keine einzige Ansage (gemessen mit laufender Uhr).
- **Fokus:** 3 px, Abstand 3 px. Auf dunklen Flächen war Lila zu schwach (Navigation 2,5–2,7 : 1, Abholkarte/Winterkarte 1,4–1,9 : 1, App-Karte 2,6 : 1) → dort Gelb, in der Navigation innen. Gemessen per Pixelvergleich (Bild mit/ohne Ring) an allen sichtbaren Stopps der Startseite: alle ≥ 3 : 1.
- **Seitenwechsel per Tastatur:** Kategorie mit Enter öffnete den Shop, der Fokus fiel aber auf `body` (die Startseite wird inert). Jetzt springt er auf die Überschrift der neuen Seite.
- **Texte:** Fehlermeldungen nennen den nächsten Schritt, z. B. „Das Foto ist zu groß. Wähl eins unter 15 MB.“, „Das Mikrofon ist gesperrt. Erlaube es in den Browser-Einstellungen oder tipp deine Suche ein.“, „Kein Tausch passt ins Budget. Erhöhe das Budget oder fixiere weniger Teile.“; Reservieren unterscheidet jetzt vergriffene Prämie, fehlendes Produkt und sonstige Fehler. Storno-Fehler sagt korrekt, dass die Abholung schon abgeschlossen oder storniert ist.
- **Tastatur-Abnahme `ph6.js`** (390 und 1440 px): Tab läuft einmal ganz durch (Skip-Link → Kopf → Hero → Karten → Navigation) und zurück, keine Falle, nie Fokus in Verborgenem, Karten in Lesereihenfolge, alle sichtbaren Bedienelemente erreichbar, Ring ≥ 3 px und ≥ 3 : 1, Shift+Tab, Statuszeile → Dialog (Fokus bleibt im Dialog bzw. Browserleiste, Escape gibt ihn an die Statuszeile zurück), Kategorie per Enter mit Fokus auf der Shop-Überschrift, axe 0, genau eine h1 – 29/29. Gegenprobe mit dem Stand vor H6: 23/29.
- **Bildvergleich** (45 Bilder, „Weniger Bewegung“): nur das Produktdetail auf dem Handy weicht ab (1,1 %) – der lesbare Kronkorken-Hinweis.
- **Nicht gemacht:** Test mit echten Screenreadern (VoiceOver, TalkBack, NVDA) – geprüft ist nur der Accessibility-Baum in Chromium.


## 31. H7 · Abnahme und Bericht (Startseite 2.0, H1–H7)

Auftrag aus `MASTERPLAN-HOME.md`, Phase H7. An der App wurde in H7 nichts geändert (`index.html` identisch mit H6, Commit `9a115ad`).

### Screenshot-Set
- `abnahme/h7/aufgaben-390.jpg`, `-768.jpg`, `-1440.jpg`: je 9 Bilder (Start, Suche, Produkt, Abholzeit, „Deine Tüte wartet!“, Abholkarte, Stempel-Karte, Stempel in der Begrüßung (angemeldet), Öffnungszeiten). Aufgenommen in 390 × 844, 768 × 1024 und 1440 × 900, hell, „Weniger Bewegung“, feste Uhr (15.12.2026, 16:30).
- Dazu das Vergleichs-Set aus H1–H6: 45 Bilder, 15 Ansichten × 3 Größen. H6 gegen H5: nur das Produktdetail bei 390 px weicht ab (1,1 %, beabsichtigt).

### Automatischer Pfad-Check der 5 Aufgaben
Playwright mit echten Klicks, Start auf der Startseite, frischer Demo-Zustand, alle 3 Größen: **22/22 bestanden, keine Seitenfehler**. Das ist **kein Usability-Test**. Gemessen wird der kürzeste Weg, nicht ob Menschen ihn finden.

| Aufgabe | Tipps | Scrollweg 390 / 768 / 1440 px | Ziel sichtbar |
|---|---|---|---|
| A1 Produkt finden | 2 + Eingabe „melon“ | 0 / 0 / 0 | Detailseite „Melon Soda“ |
| A2 Reservieren (ab Produktdetail) | 5 | 0 / 0 / 0 | „Deine Tüte wartet!“, Tüte leer |
| A3 Abholcode zeigen | 1 | 376 / 0 / 384 | Code SD-4827 und QR im Bild |
| A4 Stempel-Stand, nicht angemeldet | 0 | **1141 / 1020 / 926** | „4 von 6 Stempeln“ (Club-Karte) |
| A4 Stempel-Stand, angemeldet | 0 | 0 / 0 / 0 | Begrüßung „Hey Darius – noch 2 Stempel …“ |
| A5 Öffnungszeit | 0 (alle Zeiten: 1) | 0 / 0 / 0 | „Geöffnet · bis 20:00“, Dialog „Beispiel-Öffnungszeiten“ |

Befunde:
- **A4 ohne Anmeldung:** Die Stempel-Karte liegt erst nach Aktionen, Saison und Kategorien, also mehr als ein Bildschirm tief. Das ist die H3-Regel: nach oben rückt sie erst, wenn nur noch 1 Stempel fehlt oder die Prämie bereit ist. Ob das stört, soll der Usability-Test zeigen. Angemeldet steht der Stand schon im Hero.
- **A3:** Die Abholkarte beginnt bei 390 px im ersten Bild. Der Knopf „Code zeigen“ liegt aber hinter der Navigation, deshalb ein kurzer Scroll.

### Usability-Test
- **Vorbereitet, nicht durchgeführt.** Leitfaden, Aufgabentexte, Erfolgskriterien und Protokoll stehen in `abnahme/USABILITY-TEST.md`.
- Durchführen muss ihn ein Mensch mit 5 echten Personen. Bis dahin gibt es keine Zeiten und keine Problemliste von Nutzern.

### Bilanz H1–H7

| Ziel aus dem Masterplan | Stand (gemessen) | erreicht |
|---|---|---|
| H1 Tokens ohne sichtbare Änderung | 45 Bilder, größte Abweichung 0,001 %; Kontrast-Selbsttest 19 Paare ≥ 4,73 : 1 | ja |
| H2 Live-Status nur aus Einstellungen, Überschrift ≤ 600 ms | `ph2.js` 20/20, Überschrift fertig nach 580 ms | ja |
| H3 Karten-Reihenfolge getestet, keine Vape-Werbung | `ph3.js` 16/16, Selbsttest 5 Zustände | ja |
| H4 CLS < 0,02 | CLS 0 bei 390 und 1440 px (Laden und Scrollen) | ja |
| H5 Lighthouse mobil ≥ 95 | **69** (Median aus 5; vorher 62) | **nein** |
| H5 TBT < 150 ms | **187 ms** (Lighthouse; vorher 401) | **nein** |
| H5 Scrollen ≥ 95 % Frames < 16,7 ms bei 4× CPU | ohne Drosselung 100 % im 60-Hz-Takt (max. 16,8 ms); **mit 4× CPU nicht gemessen** | offen |
| H5 INP < 100 ms | **nicht gemessen** | offen |
| H6 axe ohne Befund, Lighthouse A11y 100 | axe 0 in 18 Läufen, A11y 100, Tastatur `ph6.js` 29/29 | ja |
| Budget gzip ≤ 250 KB | 245,9 KB | ja |
| Selbsttest grün | 142/142 | ja |

### Offen
1. **Usability-Test mit 5 Personen** nach `abnahme/USABILITY-TEST.md`, Ergebnisse hier nachtragen.
2. **Lighthouse mobil 69 statt ≥ 95, TBT 187 statt < 150 ms.** Laut Trace kosten vor allem Parsen, Stil, Layout und Paint der einen großen HTML-Datei, nicht unser JS (≈ ¼). Weiter kommt man nur mit größerem Umbau, z. B. Seiten außer der Startseite erst nachladen. Die Regel „eine HTML-Datei“ müsste dafür gelockert werden; das entscheidet der Inhaber.
3. **INP und Scroll-Frames bei 4× CPU** nicht gemessen.
4. **Echte Screenreader** (VoiceOver, TalkBack, NVDA) nicht getestet; geprüft ist nur der Accessibility-Baum in Chromium.
5. **Öffnungszeiten und Adresse** sind weiter „vorläufig / Adresse folgt“. Erst nach Bestätigung durch den Inhaber eintragen, dann kann der Routen-Link kommen.
6. **Schrift Inter** enthält „≈“ und „❄“ nicht; sie kommen aus der Systemschrift.
7. **A4 ohne Anmeldung:** Stempel-Karte erst ab ca. 1 Bildschirm Scrollen. Je nach Testergebnis weiter nach oben holen.

## 32. W0 · Platz schaffen und Grundlinie (Masterplan „Startseite WOW“)

Auftrag aus `MASTERPLAN-HOME-WOW.md`, Phase W0, mit Entscheidung des Inhabers: Händlerbereich auslagern. Keine sichtbare Änderung.

- **Schriften:** Anton und Inter ohne selten genutzte Sonderzeichen (z. B. ¡ ¢ ¤ ¦ ² ³ ¼ ½ ¾ ¿ ‹ › ™). Alle Buchstaben aus Latin-1 bleiben, auch für Namen, die der Inhaber eingibt; dazu Umlaute, €, „ “, –, •, … und ↑ ↓ −. Neue Dateien `fonts/anton-sub2-nh.woff2`, `fonts/inter-sub3.woff2`; die alten bleiben im Repo. Eingebettet −5,7 KB gzip. Abdeckung aller in der App angezeigten Zeichen geprüft: wie vorher, nur „≈“ und „❄“ kommen aus der Systemschrift.
- **terser:** `compress: { passes: 2 }` statt nur kürzen: −0,8 KB.
- **Händlerbereich ausgelagert:**
  - `06-biz`, `06e-biztouch`, `06f-bizx`, `06g-scan` und `biz.css` liegen in `/biz.js` (191 KB, 59,2 KB gzip). Kunden laden die Datei nie.
  - Laden beginnt beim Antippen von „Händlerbereich“ bzw. „Demo als Inhaber“ (`v3/js/05c-bizload.js`); `#admin` und der Klick öffnen danach. Lokal ist die Datei nach ~30 ms da.
  - Ladefehler → Hinweis „Der Händlerbereich konnte nicht geladen werden. Prüf die Verbindung und versuch es noch einmal.“
  - **Schnittstelle aus dem Quelltext:** `build.mjs` bestimmt mit `acorn` und `eslint-scope` (nur Build-Werkzeuge), welche Kern-Namen der Händlerteil liest (113). Neu zugewiesene Werte (nur `S`) liest er live über einen Getter. Der Build bricht ab, wenn der Kern direkt auf den Händlerteil zugreift oder der Händlerteil Kern-Variablen schreibt.
  - `biz.css` wird beim Laden als `<style>` am Ende eingefügt (gleiche Reihenfolge wie vorher).
  - **CSP** `script-src 'self' 'unsafe-inline'`: neu ist nur die eigene Domain.
  - **Service Worker:** `biz.js?v=<Prüfsumme>` kommt nur in genau dieser Fassung aus dem Zwischenspeicher, ältere werden beim Speichern entfernt. Nie eine alte Fassung zu einer neuen Seite. Offline geht der Händlerbereich erst, nachdem er einmal online geöffnet wurde.
  - Test-Haken: `DD.biz` lädt beim ersten Zugriff und liefert `undefined`, bis der Händlerteil da ist. `DD.loadBiz()` lädt ausdrücklich. `DD.selfTest()` meldet ohne geladenen Händlerteil einen Fehlschlag statt abzustürzen.
- **Ergebnis Größe:** `index.html` 245,9 → **185,9 KB gzip**.
- **Prüfungen:**
  - Bildvergleich 45 Bilder gegen H6: 0,000 %.
  - Kundenansichten *ohne* geladenen Händlerteil (27 Bilder): 0,000 %. Keine Kundenansicht hing an `biz.css`.
  - Regression 24 Skripte grün (inkl. `ph2`–`ph6`, `h7`). `xm`, `p53`, `rb2` riefen `DD.biz.open()` bzw. `DD.selfTest()` sofort auf und laden jetzt vorher `DD.loadBiz()`; ihre Ergebnisse sind gleich, bei `p53` nur Zeitwerte im Rauschen.
  - Selbsttest 142/142.
  - Rauchtest unter echter CSP: kein Laden ohne Zutun, `#admin` öffnet, 0 Fehler.
- **Lighthouse mobil** (5×, Median; alter Stand und neuer Stand direkt nacheinander auf demselben Rechner):

  | | alt | neu |
  |---|---|---|
  | Score | 66 | **77** |
  | FCP | 4,47 s | **3,43 s** |
  | LCP | 4,72 s | **3,69 s** |
  | TTI | 5,03 s | **3,96 s** |
  | TBT | 268 ms | 253 ms (Läufe 140–341 bzw. 125–318 ms, also kein klarer Unterschied) |
  | CLS | 0 | 0 |

  Die H5-Werte (69 / 187 ms) stammen aus einer anderen Sitzung und sind nicht direkt vergleichbar.
- **Grundlinie für W1–W6:** Score 77, LCP 3,69 s, TBT ≤ 253 ms, CLS 0, gzip 185,9 KB.
- **Wow-Karte** (Lichtstufe je Element und Rangfolge des Hauptlichts): `MASTERPLAN-HOME-WOW.md`, W0.
- **Nicht gemacht:** Frames bei 4× CPU und INP (kommen in W4/W7).

## 33. W1–W7 · Startseite WOW (Masterplan „Startseite WOW“), Abnahme

Auftrag: `MASTERPLAN-HOME-WOW.md`, Phasen W1–W7. Commits `9330d50` (W1–W5), `9dc5be7` (W6) und dieser Bericht (W7).
Alle Zahlen unten sind gemessen, lokal im Container (Chromium ohne GPU), Server `localhost`. Vapes bekommen weiterhin weder Glow noch Animation noch Kachel (TabakerzG), geprüft in `pw5`.

### Umgesetzt

| Phase | Ergebnis |
|---|---|
| W1 Glow-System | Tokens in `:root`, Komponente `.glow` mit Stufe 1 (Kante), Halo, Stufe 3 (Hauptlicht). Zustände Ruhe / Hover-Fokus / Gedrückt / Lädt / Erledigt / Deaktiviert nur über `opacity`/`transform`. Glanzstreifen einmalig. Dauerpuls pausiert außerhalb des Bildes. RM: alles statisch. Rangliste „genau ein Hauptlicht“ (`mainLight`). |
| W2 Hero | Stempel-Anzeige „4/6 Stempel“ für Gäste und Angemeldete (Tipp öffnet den Club; bei 0 Stempeln „1 Stempel ab … Abholung“). Tageszeit-Stimmung aus der Uhr (Tag / ab 17 Uhr / nach Ladenschluss und sonntags). Lichtfläche folgt dem Zeiger, bei RM fest. Glanz einmal nach dem Start. |
| W3 Abholung | Ticket-Leiste im Hero: Code ohne Scrollen, 1 Tipp. Ticket-Karte mit Stanzkante, Holo-Glanz, Fortschritt bis zur Abholzeit. „Abholbereit“: grüner Puls (nur im Bild), genau 1 Ansage und 1 Vibration. |
| W4 Karten | Tiefe beim Einblenden (Scale .98), Kachel-Tilt ±4°, „noch X da“ mit warmer Kante ohne Puls, Kategorie-Pop einmal, Aktions-Glanz einmal je Sitzung, Rail-Pfeile nur bei Überlauf. |
| W5 Belohnung | Mini-Tüte über der Navigation („2 Artikel · 6,98 € · Reservieren →“), öffnet direkt die Bestätigung mit vorausgewählter Zeit. Flug ins Tüten-Symbol. Konfetti nur bei der ersten Bestellung, bei RM nie. Prämie bereit: Gold-Halo als Hauptlicht. |
| W6 Klarheit | Wisch-Hinweis hell und ohne Dauer-Animation. „Jetzt entdecken“ wird Umriss-Knopf, wenn Ticket-Leiste oder Mini-Tüte das Hauptlicht ist. Textschrift im Hero auf 12/14/16/18 px. Fokus nie verdeckt (`scroll-padding`, Karte mit Tastaturfokus sofort sichtbar). |

### Tests (alle grün)

`pw1` 34/34 · `pw2` 29/29 · `pw3` 33/33 · `pw4` 24/24 · `pw5` 16/16 · `pw6` 16/16 · `h7w` 22/22 · `ph6` 29/29 (axe 0 Befunde) · `ph4` 26/26 · Regression 24 Skripte grün · Selbsttest 142/142.

Unterwegs gefunden und behoben:
- „Code zeigen“ lag nach dem Tab-Sprung bei 390 px hinter der Navigation (WCAG 2.4.11).
- Die erste Fassung der Fokus-Regel hob das Eindrücken per Maus auf (`ph4`).

### Messungen gegen W0 (W0 = Commit `f7e6c3d`, direkt nacheinander auf demselben Rechner)

**Pfad-Check** (H7-Aufgaben, `h7` alt gegen `h7w` neu):

| Aufgabe | vorher | jetzt |
|---|---|---|
| A2 Reservieren ab Produktdetail | 5 Tipps | **3 Tipps** (ab Startseite 4) |
| A3 Abholcode, Scrollweg 390 / 768 / 1440 | 376 / 0 / 384 px | **0 / 0 / 0 px** |
| A4 Stempel-Stand als Gast | 926–1141 px Scrollweg | **0 px** |

**Lighthouse mobil** (5×, Median):

| | W0 | jetzt |
|---|---|---|
| Score | 77 (76–79) | 75 (71–77) |
| FCP | 3,44 s | 3,58 s |
| LCP | 3,73 s | 3,90 s |
| TBT | 269 ms | 240 ms |
| TTI | 3,89 s | 4,06 s |
| CLS | 0 | 0 |

Ergebnis: FCP und LCP sind um etwa 0,15 s langsamer, TBT ist etwas besser, CLS bleibt 0. Die Startseite ist größer geworden: **185,9 → 190,7 KB gzip** (+4,8 KB; der Plan erlaubte für W1 allein +2 KB).

**Frames beim Scrollen** (`pw4`, Median aus 3):
- 1× CPU: 100 % unter 17,2 ms, p95 16,7 ms;
- 4× CPU: 98,7–99,2 % unter 17,2 ms, längstes Bild 33 ms (Ziel ≥ 95 %).

**INP** (`qa/inp.js`): 22 Interaktionen auf der Startseite, gemessen mit Event Timing (nur Ereignisse ≥ 16 ms):

| | W0 Max / p75 | jetzt Max / p75 |
|---|---|---|
| 390, 4× CPU | 240–320 / 144–160 ms | 216–464 / 168–184 ms |
| 1440, 4× CPU | 376–408 / 184–216 ms | 312–576 / 192–264 ms |
| 390, 1× CPU | – | 64 / 56 ms |
| 1440, 1× CPU | – | 312 / 80 ms |

- **Ziel < 100 ms bei 4× CPU nicht erreicht**, weder von W0 noch jetzt. Zwischen den Läufen schwanken die Werte um bis zu Faktor 2. Einen klaren Unterschied zwischen W0 und jetzt kann ich deshalb nicht belegen.
- Die langsamsten Interaktionen sind „In die Tüte“ (1440) und das Öffnen der Tüte.
- Ein CPU-Profil von „In die Tüte“ zeigt 4 ms im JavaScript-Handler und das nächste Bild nach 63 ms. Der Rest ist Darstellung.
- Wie sich ein echtes Gerät mit GPU verhält, ist nicht gemessen.

**Bilder:** `abnahme/w7/home-{390,768,1440}.jpg` und `-rm.jpg` (Weniger Bewegung). Bildvergleich gegen W0: Nur die Startseiten-Bilder ändern sich deutlich (bis 27,7 %). Suche (0,8 %) und Tüte (1,5 %, bei 1440 px) ändern sich leicht; die Ursache dafür habe ich nicht einzeln untersucht.

**Videos** (Playwright `recordVideo`, 390 × 844, je 6–9 s): Hero-Einstieg, In die Tüte, Abholbereit, Stempel → Club. Sie wurden dem Inhaber direkt geschickt und liegen nicht im Repo (3,4 MB).

### Offen / nicht umgesetzt

- **Usability-Test** (5 Personen) noch nicht durchgeführt. Die neue Frage „Was ist dir als Erstes aufgefallen?“ steht in `abnahme/USABILITY-TEST.md`. Ohne Protokoll gibt es keine Aussage, ob das Hauptlicht bei Menschen wirkt.
- **INP < 100 ms bei 4× CPU** nicht erreicht (siehe oben).
- **LCP/FCP +0,15 s** und **+4,8 KB gzip** gegenüber W0.
- Anders als im Plan umgesetzt:
  - W1: Statt des umlaufenden Lichtpunkts am Rand gibt es einen einmaligen Glanzstreifen.
  - W2: Der Stempel-Ring dreht sich beim Start einmal ein, statt sich von 0 aufzufüllen.
- Nicht umgesetzt:
  - W2: „Geöffnet“-Punkt atmet nicht.
  - W3: Kein Abschiedsglanz bei „Abgeholt“, kein Stempel-Flug in den Ring.
  - W4: Kein Aufblitzen des Lichtrands je Karte, weil das zu viel Licht gleichzeitig wäre.
  - W5: Kein Funkenkranz beim neuen Stempel; „Deine Tüte wartet!“ ohne gezeichneten Haken und Lichtring (nur die Konfetti-Regel ist neu).
  - W6: Splash → Hero blendet wie bisher über Opacity über, ohne Layout-Sprung (CLS 0). Die Farbe der Kugel geht aber nicht an die Lichtfläche über.
- W1–W5 wurden zusammen getestet und committet, weil alles im selben Arbeitsstand lag.

## 34. Grundlinie zurück und Ladebildschirm 3.0

Auftrag: LCP und Größe wieder auf die W0-Grundlinie bringen; der Ladebildschirm soll ein paar Sekunden länger dauern und mehr zeigen.

### Was geändert wurde

- **Ladebildschirm ausgelagert.**
  - Splash-CSS, -Markup und -Skript stehen nicht mehr in `index.html`, sondern in `/spl-ui.js?v=<hash>`. Die Datei wird von `build.mjs` erzeugt; Größe 38 KB, gzip 12,7 KB.
  - Ein kleiner Stub in `index.html` lädt sie nur in der installierten App, einmal je Sitzung, oder mit `?splash`.
  - Normale Browser-Besucher laden davon nichts.
  - `sw.js` hält die genaue Version vor (dieselbe Regel wie `biz.js`). Die App lädt sie 4 s nach der Registrierung vor, damit der nächste Start auch offline geht.
- **`railNav`** (Pfeile an Karten-Reihen) liest Breiten nur noch auf Desktop mit Maus, über `ResizeObserver`. Vorher erzwang es nach jedem Aufbau der Reihen ein synchrones Layout.
- **Pausen-Regel außerhalb des Bildes** (`.gl-off`) trifft nur noch die bekannten Endlos-Animationen statt jedes Kind-Element (`*`). Das spart Style-Arbeit beim Start; `pw4` bestätigt, dass außerhalb des Bildes keine Endlos-Animation läuft.
- **Ladebildschirm 3.0**, ohne Vapes, in drei Akten:
  1. Schneekugel wie bisher.
  2. Ab 1,5 s (Wiederholung 1 s) kreisen sechs Motive um die Kugel und verschwinden hinter ihr: Dose, Lolli, Bonbon, Flasche, Gummibär, Stern.
  3. Wenn alles bereit ist, kommen ein Strahlenkranz, ein Glanzlauf über „Drinks“, eine zweite Sternschnuppe und „Alles bereit ✨“.
  - Sechs Ladesätze.
  - Mindestdauer: erster Start 5,6 s (vorher 3,6 s), Wiederholung 3,6 s, „Weniger Bewegung“ 1,2 s.
  - Antippen überspringt wie bisher.
  - Sicherheitsnetz: spätestens nach 9 s gilt „bereit“, nach 13 s ist der Ladebildschirm weg.

- **Status-Punkt „Geöffnet“.**
  - Er pulsiert jetzt über einen Ring mit `transform`/`opacity` statt über animierten `box-shadow`, also ohne Paint je Frame.
  - `pw1` meldete das während der Öffnungszeiten. W0 und W7 hatten denselben Befund; frühere Läufe fanden außerhalb der Öffnungszeiten statt.

### Gemessen

| | W0 | W7 | jetzt |
|---|---|---|---|
| `index.html` gzip | 185,9 KB | 190,7 KB | **180,3 KB** |

**Lighthouse**, 7 Läufe je Stand, abwechselnd W0/jetzt im selben Container, Median:

| | W0 | jetzt |
|---|---|---|
| Score | 76 | 76 |
| FCP | 3,44 s | 3,56 s |
| LCP | 3,73 s | 3,77 s |
| TBT | 267 ms | 270 ms |
| CLS | 0 | 0 |

- Der Container war an diesem Tag langsamer als bei der W0-Messung (W0 damals 77 / 3,69 s).
- Ein W0-Lauf war ein Ausreißer (LCP 4,46 s, TBT 1,9 s); der Median ist dadurch kaum betroffen.

**Hauptthread bis zum ersten Bild**, Playwright-Trace ohne Drosselung: W0 FCP/LCP 203 ms, jetzt 208 ms.

**Ladebildschirm** (`?splash`, Playwright):

| Start | Dauer | |
|---|---|---|
| erster Start | 6,7 s | mit Abtauchen; vorher etwa 3,6 s |
| Wiederholung offline | 4,7 s | |
| Weniger Bewegung | 1,7 s | |
| Überspringen | 1,05 s | bis er weg ist |

- Alle 7 Sätze werden gezeigt.
- Keine Konsolenfehler.
- Keine neuen nicht-compositor-Animationen (`splanim`).

### Ergebnis

- **Größe:** Grundlinie hält wieder (−5,6 KB gegen W0).
- **Score, TBT, CLS:** gleich wie W0.
- **LCP:** 3,77 s gegen 3,73 s bei W0. Die verbleibenden 40 ms liegen innerhalb der Streuung der W0-Läufe (3,64–3,75 s). W7 lag 170 ms darüber.
- **FCP:** 0,12 s später als bei W0. Ursache nicht einzeln untersucht.

**Regression:**
- `rb2` selfTest 142, keine Fehler.
- `p54` 52/52, `p55` 17/17, `p55cam` 14/14.
- `ph2`–`ph6` 20/16/26/7/29.
- `h7`/`h7w` 22/22.
- `pw1` 34/34, `pw2` 29/29, `pw3` 33/33, `pw4` 24/24, `pw5` 16/16, `pw6` 16/16.
- Ladebildschirm-Tests `splchk`, `splrm`, `sploff`, `spldive` ohne Fehler.

## 35. K0 + Selbst-Scan an der Theke (Masterplan „Mein Bereich 2.0“)

Auftrag: Phase K0. Danach auf Wunsch des Inhabers: Händler- und Kundenteil **nicht** umbauen, nur der QR-Teil kommt rein. Die Kundschaft scannt an der Theke selbst.

### Umgesetzt

- **Gemeinsamer Scanner-Kern** `v3/scan-core.js` → `/scan-core.js?v=<hash>`, 1,5 KB gzip.
  - Enthält Kamera, Erkennung (BarcodeDetector oder jsQR-Worker), Licht und Fehlertexte, aber keine App-Daten. `build.mjs` prüft das.
  - Er lädt erst beim Öffnen eines Scanners über `loadScanCore()`.
  - Händler-Scanner (`06g-scan.js`) und Kunden-Scanner nutzen denselben Kern. Der Service Worker hält die Version vor.
- **Theke-Modus:** QR-Code „Schon da? Mit der App scannen“ (Inhalt `SD HERE`).
  - Der Händler-Scanner erklärt diesen Code, statt ihn als Abholcode zu prüfen.
- **Kunde** (`05e-custscan.js`, Sheet `#dlgScan`): „Scannen“ in den Schnellaktionen von „Mein Bereich“ (bei offener Abholung) und „An der Theke scannen“ im Abholticket.
  - Ein Treffer setzt „Ist da“ (gleiche Funktion `checkIn()` wie der Knopf „Ich bin da“) und zeigt den eigenen Abholcode groß als QR (260 px) und als Text.
  - Club-Karte oder fremder Abholcode vor der Kamera → Hinweis, kein Check-in.
  - Fremde Links werden nie geöffnet.
  - Ohne Kamera gibt es einen verständlichen Text und „Ohne Scan: Ich bin da“; dazu einen Demo-Scan.
  - Licht, wo die Kamera es anbietet. Esc, Schließen oder App im Hintergrund schalten die Kamera aus.
- **Kein Stempel per Scan:** Ein fester Theke-Code ließe sich abfotografieren. Stempel gibt es weiter nur bei der Übergabe.
- **Demo:** „Ist da“ sieht nur der Händlerbereich auf demselben Gerät. Zwischen zwei Geräten bräuchte es einen Server. So steht es auch im Sheet („Demo · auf diesem Gerät“).

### Nicht umgesetzt / anders als geplant

- K0 „Für Händler“ einklappen: gebaut, auf Wunsch des Inhabers wieder entfernt. „Mein Bereich“ bleibt dort, wie er war.
- `codeSheet()` (eine Ansicht für alle Codes) wandert nach K1.
- K2 nur der Theke-Code. Produkt- und Aktions-QR nicht umgesetzt.

### Gemessen

**K0-Grundlinie** (Stand vor K0, eingefroren):

| | Ergebnis |
|---|---|
| Tipps bis Abholcode-QR | 1 aus Entdecken/Profil, 2 aus Shop/Punkte/Club (390 und 1440) |
| Tipps bis Club-QR | 1 aus Club, sonst 2 |
| axe Profil/Club | 0 |
| `index.html` gzip | 180,3 KB |

**Jetzt:**

| | Ergebnis |
|---|---|
| `index.html` gzip | **183,1 KB** (+2,8 KB; W0-Grundlinie 185,9 KB hält) |
| `scan-core.js` | 1,5 KB gzip, lädt erst beim Scannen |
| `biz.js` | 58,7 KB gzip |

**Lighthouse**, je 6 Läufe abwechselnd, erster verworfen, Median aus 5:

| | K0 | jetzt |
|---|---|---|
| Score | 75 | 74 |
| LCP | 3,77 s | 3,77 s |
| TBT | 293 ms | 344 ms |
| CLS | 0 | 0 |

Die Einzelwerte streuen (neu: Score 70–76). Einen Grund für die höhere TBT habe ich nicht einzeln untersucht.

**`k2scan`** (Playwright, 21/21; Fake-Kamera mit Video des Theke-QR):
- Kamera liest den Theke-QR in 864 ms (jsQR-Worker) → „Ist da“ gesetzt.
- Der Abholcode erscheint als QR und Text; die Theke zeigt „Ist da: SD-4827 · Darius“.
- Club-Karte vor der Kamera → Hinweis, kein Check-in.
- Esc stoppt die Kamera.
- Ohne Kamera: Text mit Ausweg, Demo-Scan, „Ohne Scan“.
- `scan-core.js` und `qr-scan.js` laden erst beim Öffnen.
- Keine Seitenfehler.

**Regression:**
- `rb2` selfTest 142, keine Fehler.
- `p54` 52/52, `p55` 17/17, `p55cam` 14/14.
- `ph2`–`ph6` 20/16/26/7/29, `h7`/`h7w` 22/22.
- `pw1`–`pw6` 34/29/33/24/16/16.

Nicht geprüft: echte Handys und Tablets, Licht im Laden, Abstand zum Theke-Bildschirm.

## 36. WK1–WK9 · Wand der Sömmerdaer Krieger (Masterplan „Wand der Krieger“)

Das Abholsystem ist entfernt (Sicherung: `archiv/abholsystem-v3/`). Gekauft wird im Laden, das Personal bucht den Einkauf an der Theke.

**Umgesetzt:**
- Händler „Theke“: Einkauf buchen (Betrag, Vape/Pfand-Anteil, Einladung), Challenge-Anfragen mit Ergebnis und Rekord, Gutscheine einlösen, letzte Einkäufe. Der Scanner erkennt Club-Karte, Gutschein und `EK-`-Beleg; alte Abholcodes bekommen einen Hinweis.
- Wand-Bildschirm (Woche/Saison, Rekorde, „Tritt gerade an“, Theke-QR).
- Kunde: Wand mit Ruhm-Ring, Ligen, Saison, Rekorden, Crew, Turnierweg; 10 Challenges mit Freischalt-Bedingungen und „?“, 20 geheime ab 1 Stempel als „Demnächst“.
- „Ich“: Club-Karte mit „QR-Code jetzt scannen“ darüber, „Jetzt dran“, Wallet, Vitrine, Avatar-Rahmen.
- Anmeldung mit drei Schritten, Seite „So funktioniert’s“ (`#so-gehts`).
- Vapes und Pfand zählen nie (Stempel, Kronkorken, Ruhm, Challenges, Preise).

**Gefundene und behobene Fehler beim Test:**
- `pageIdx` rief sich selbst auf (Endlosschleife beim Start).
- Club-Code mit Leerzeichen (`SD CLUB 4711 0827`) wurde nicht erkannt.
- Mehrere Einladungen in derselben Millisekunde bekamen dieselbe Buchungs-Referenz.
- axe: Name von Merkliste- und Befehlszeilen-Knopf, Überschriften-Reihenfolge im Challenge-Dialog, scrollbarer Dialog-Inhalt, Kontrast „Tritt gerade an“.

**Messwerte (lokal, Playwright/Chromium):**
- `DD.selfTest()` 143/143, keine Konsolenfehler.
- Abläufe 390 px und 1280 px: Einkauf buchen (+1 Einkauf), Challenge „Gewonnen“ eintragen, Wand-Bildschirm Woche/Saison. Keine Seitenfehler, kein horizontales Scrollen.
- Die KPI-Erwartung im Selbsttest wurde angepasst: Ohne Abholrabatt steigen Umsatz (≈ 13.456 €) und Ø Einkauf (≈ 19,76 €).
- axe (WCAG 2.0–2.2 A/AA + Best Practice): 0 Verstöße auf Start, Wand, Challenges, Ich, Infos, Produkt, Suche, „So funktioniert’s“, Challenge-Dialog, Avatar, Theke, Wand-Bildschirm (390 und 1440 px).
- Lighthouse mobil, Median aus 5 Läufen:

| | vorher (`bc36bd9`) | jetzt |
|---|---|---|
| Score | 73 | 71 |
| LCP | 4,50 s | 4,58 s |
| TBT | 441 ms | 476 ms |
| CLS | 0 | 0 |

Accessibility 100, Best Practices 96, SEO 66 – in beiden Ständen gleich.

- gzip (zlib Standard), vor diesem Umbau (`bc36bd9`) → jetzt: `index.html` 187.464 → 191.239 B, `biz.js` 60.115 → 54.775 B. Beide zusammen sind kleiner; das Haupt-Bundle ist um rund 3,8 KB gewachsen, weil Wand und Challenges inline liegen.

Nicht geprüft: echte Geräte, Wand-Bildschirm auf einem Fernseher im Laden, Lesbarkeit aus der Entfernung.

## 37. Grundlinie nach der Wand wieder hergestellt (LCP, TBT)

**Ausgangslage:** Nach WK1–WK9 lag die Startseite in Lighthouse (mobil, simuliert) über der Grundlinie `bc36bd9`. Die Ursachen waren rund 46 KB zusätzliches CSS für Wand, Ich, Challenges und Dialoge im kritischen Dokument sowie das Vorab-Rendern der Nachbarseiten im Messfenster.

**Umsetzung**
- **Späte Styles:** `build.mjs` trennt beim Bauen alle Regeln, die nur Wand, Challenges, Ich und die Dialoge „So funktioniert's“, Avatar und Anmeldung betreffen (`LATE`-Muster). Sie landen in `/late.js?v=<Prüfsumme>` (45,8 KB, gzip 9,6 KB). Kritisches CSS: 141,4 KB.
  - Im Dokument steht nur ein leerer `<style id="cssLate" media="not all">`.
  - `@keyframes` bleiben kritisch.
  - Ausnahmen, die beim Start sichtbar sind: `.kk-n`, `.kk-fly`, `.nav-cap`, `.me-av`.
- **Laden bei Bedarf:**
  - `lateCss()` lädt die Styles, wenn ein Dialog geöffnet wird, eine Wand-, Challenge- oder Ich-Seite gerendert wird, die App direkt auf einer anderen Seite als Entdecken startet, oder bei der ersten Eingabe.
  - `Pager.go` wartet beim ersten Wechsel auf Seite 2–4, bis die Styles da sind. Ohne Netz geht es nach einem Fehler ungestylt weiter.
- **Vorab-Rendern erst nach der ersten Eingabe:** Sortiment und die Nachbarseiten werden erst nach Antippen, Taste oder Wischen im Leerlauf gerendert. Vorher gab es einen 4-Sekunden-Timer, der die TBT messbar erhöhte. Der Mix-Dialog rendert das Sortiment bei Bedarf sofort.
- **Service Worker:** `/late.js` gehört zu den Adressen mit Prüfsumme (Cache-First).

**Messung:** Lighthouse mobil, lokal, 7 abwechselnde Läufe, Median.

| | Grundlinie `bc36bd9` | Neu |
|---|---|---|
| Score | 77 | 78 |
| LCP | 4501 ms | 4427 ms |
| TBT | 332 ms | 336 ms |
| FCP | 1533 ms | 1513 ms |
| Speed Index | 1664 | 1605 |
| CLS | 0 | 0 |

**Prüfungen auf diesem Stand**
- selfTest 143/143.
- Kunden- und Thekenabläufe fehlerfrei.
- axe: 0 Verstöße in 7 Zuständen × 2 Breiten sowie in den Dialogen How, Challenge-Sheet, Avatar, Theke und Wall.
- Früher Start auf `#wand` ist gestylt.
- Ohne Eingabe bleibt das Sortiment 5,5 s lang ungerendert; der Mix-Dialog funktioniert trotzdem.

**Grenzen**
- Der erste Wechsel auf Wand, Challenges oder Ich kann kurz auf `late.js` warten (eine kleine Datei, danach aus dem Cache).
- Die verbleibende TBT stammt aus denselben Start-Aufgaben wie bei der Grundlinie (Style/Layout etwa 1,1 s, Hauptaufgabe etwa 300 ms) und ist hier nicht weiter gesenkt.

## 38. AD0–AD9 · „Arena & Ausweis“ (Masterplan Wand und Ich)

**Umgesetzt**

**Aufräumen**
- Die Kronkorken-Seite ist von der Wand verschwunden. Guthaben, Prämien, Missionen, Verlauf und die Monats-Ziehung liegen jetzt in der **Wallet im Ich**.
- Die zweite Bestenliste (Kronkorken) gibt es nicht mehr. Die Startseiten-Kachel zeigt die Ruhm-Wand.
- Die Challenges-Seite bleibt unverändert (Wunsch: „lass Challenges“). Die Missionen sind deshalb in die Wallet gezogen, nicht zu den Challenges.

**Wand**
- **Arena-Kopf:** großer Rang „#17“ mit ▲▼; „Noch 117 Ruhm bis #16 Cola Kalle“ mit Avatar des Vordermanns; Saisonbalken; ab 2 Tagen vor Saisonende rot mit dem Hinweis „Letzte Chance auf Aufstieg“. Ohne Teilnahme erscheint „Noch nicht an der Wand“ mit Spitznamen-Formular.
- **Podium 2.0:** gestaffelte Sockel, die Ruhm-Zahl steht auf dem Sockel, die Sockel steigen nacheinander auf (3 → 2 → 1).
- **Rangliste:** Zonen „Top 10“ und „Verfolger“. Es wird nach Platz gruppiert, nicht nach Liga, weil die Liga am Gesamt-Ruhm hängt und die Saison-Reihenfolge sonst zerreißen würde.
  - ▲▼ zeigen die Veränderung seit gestern: derselbe Rechenweg mit Stichtag vor 24 h, dazu eine Tagesform in den Demodaten.
  - Die eigene Zeile klebt beim Scrollen oben oder unten. Es ist dieselbe Zeile mit `aria-current`, kein Duplikat.
- **Rekorde** als Trophäenwand mit Glanz; **Neu dabei** als Avatar-Reihe.
- Der Turnierweg bleibt auf der Wand. „So kommst du an die Wand“ ist eingeklappt.
- **Saisonende-Szene** mit Konfetti: erscheint einmal pro beendeter Saison und lässt sich als Demo auslösen.
- Ein Aufstieg seit dem letzten Besuch löst Ansage, Funken und Toast aus.

**Icons**
- Liga-Wappen in 5 eigenen Formen: Punkt, Doppelwinkel, gekreuzte Schwerter, Stern und Krone mit Lorbeer.
- Eigene Zeichen für Stempel (Stern im Kreis) und Ruhm (Flamme); Kronkorken bleiben der Deckel.

**Ich als Ausweis**
- Begrüßung und Liga stehen über der Karte; „QR-Code jetzt scannen“ bleibt über der Karte (Wunsch aus K0).
- Avatar und Liga stehen auf der Karte.
- Drei Währungs-Chips (Stempel, Kronkorken, Ruhm) springen zu Karte, Wallet und Wand.
- „Jetzt dran“: Ein Gast sieht ehrlich „Das ist ein Demo-Profil“. Für angemeldete Personen kommt die Karte nach dieser Rangfolge: Gutschein, einlösbare Prämie, offene Anfrage, erster Stempel, freie Challenge, fehlen 1–2 Stempel, gesperrte Challenge.
- Fortschritt: Turnierweg als eine Zeile; die Vitrine zeigt nur Verdientes plus „+9 geheime“.
- Einkäufe als Zeitachse (3 sichtbar, ältere eingeklappt).
- Einstellungen und Händlerbereich sind eingeklappt und über das Zahnrad erreichbar.

**Weniger Bewegung:** Alle neuen Bewegungen sind dann aus (Media-Query und `html.rm`).

**Gemessen (390 × 844, lokal)**

| | vorher | nachher |
|---|---|---|
| Höhe Wand | 3501 px | 2302 px |
| Höhe Ich | 4151 px | 3072 px |
| `late.js` | 9,6 KB gzip | 11,4 KB gzip (75 tote Regeln entfernt) |
| `index.html` | 178,9 KB gzip | 181,7 KB gzip |

Lighthouse mobil, 7 abwechselnde Läufe, Median:

| | Grundlinie `bc36bd9` | neu |
|---|---|---|
| Score | 78 | **80** |
| LCP | 4501 ms | **4427 ms** |
| TBT | 279 ms | **254 ms** |
| FCP | 1572 ms | 1577 ms |
| Speed Index | 1589 | 1577 |
| CLS | 0 | 0 |

**Prüfungen**
- selfTest 145/145, davon neu: Demo-Profil-Ehrlichkeit, ▲▼ ohne Lücken, 5 verschiedene Wappen.
- `flow`, `biz`, `early`, `mix`, `latechk` ohne Fehler.
- axe: 0 Verstöße in 7 Zuständen × 2 Breiten, in den Dialogen sowie in Saison, Rekorde, Neu, „So kommst du an die Wand“, Saisonende-Szene, Ich mit offenen Einstellungen und den Wallet-Reitern Missionen, Verlauf und Ziehung (je 390 und 1440 px).

**Nicht umgesetzt**
- **Ziele verfehlt:** Die Ich-Seite liegt mit 3072 px noch über dem Ziel von 2500 px, die Wand mit 2302 px knapp über 2100 px.
- **Bewusst offen gelassen:**
  - Der Wand-Bildschirm im Laden (Händler) übernimmt nur die neuen Wappen; sein Layout ist unverändert.
  - Der mittlere Navigationsknopf zeigt weiter das Kronkorken-Guthaben.
- **Abgelehnt:** Ein Glow für Vapes wurde nicht umgesetzt. Hervorhebung wäre Werbung für E-Zigaretten (TabakerzG). Vapes bleiben im Sortiment, ohne Hervorhebung.

## 39 · Challenges 2.0 und Wand-Feinschliff (CH)

**Challenges-Seite**
- **Spotlight „Deine nächste Mutprobe“:** zeigt die beste nächste Challenge. Reihenfolge: frei → Revanche → angefragt → am weitesten freigeschaltet. Ring zeigt den Freischalt-Fortschritt, ein Knopf führt direkt ins Detail.
- **Mut-Leiter:** 6 Stufen als Treppe mit „besiegt/gesamt“. Antippen filtert nach Stufe, nochmal antippen hebt den Filter auf.
- **Filter:** Alle / Bereit / Gesperrt / Besiegt, jeweils mit Anzahl. Bei leerer Auswahl gibt es den Knopf „Alle zeigen“. Die Auswahl bleibt auf diesem Gerät gespeichert.
- **Karten:**
  - Mut-Balken (Stufe 1–6) und Rekordzeile.
  - Gewonnene Karten tragen den Stempel „Besiegt“.
  - Gesperrte Karten zeigen statt der großen Freischalt-Blöcke eine Zeile: Fortschritt in %, was noch fehlt, und wie viele andere Wege es gibt. Alle Wege stehen weiter im Detail-Dialog („Was fehlt?“).
- Der Fair-Play-Hinweis steht jetzt unter den geheimen Challenges, Spotlight und Filter stehen oben.

**Wand**
- Liga-Pfad mit allen 5 Wappen und markierter aktueller Liga.
- Duell-Balken zum Platz davor.
- Turnierweg als eine Zeile, die zu den Challenges führt.

**Aufgeräumt:** 22 tote CSS-Regeln entfernt (alter Turnierweg, kk-ring, kk-tb, me-adm, mw-cap und Selektor-Reste).

**Gemessen** (Chromium, Playwright, lokaler Server)
- selfTest 145/145.
- flow, biz, early, mix, latechk ohne Fehler.
- Filter-Test: alle 10 · gesperrt 5 · gesperrt+Stufe 5 = 1 · Besiegt+Stufe 5 leer · Reset 10 · Fokus bleibt auf dem Filterknopf.
- axe 0 Verstöße: qa/a11y (7 Zustände, 2 Breiten), ax2, ax3 und das neue ax4 (Challenges mit Filtern, Wand als Gast).
- Seitenhöhen bei 390 px: Challenges 5467 px (vorher 5439 px, jetzt mit Spotlight und Leiter), Wand als Gast 2121 px.
- Größen: index.html 523,4 KB / 183,2 KB gzip (vorher 181,7 KB); late.js 12,3 KB gzip (Ziel 12 KB, um 0,3 KB überschritten).
- Lighthouse mobil, je 7 Läufe abwechselnd, Median:

  | | Score | LCP | TBT | FCP | SI | CLS |
  |---|---|---|---|---|---|---|
  | Grundlinie bc36bd9 | 76 | 4502 ms | 342 ms | 1523 ms | 1637 | 0 |
  | CH | 75 | 4502 ms | 364 ms | 1484 ms | 1581 | 0 |

  Die Messmaschine lief in diesem Durchgang langsamer als in Runde T (Grundlinie damals Score 78).

## 40 · Wand, Krieger-Name, 3 Wege und Lernseite (V2)

**Wand**
- Tabs mit Icons: Saison, Woche, Rekorde, Neu, Crew. Unter jedem Tab steht eine Erklärzeile mit „?“.
  - Bei der Woche zeigt sie den Neustart am Montag, bei der Saison die Resttage.
- Im Arena-Kopf gibt es den Knopf „? Was ist das?“; er öffnet die Lernseite beim Kapitel „Die Wand“.
- Krieger-Name:
  - Neues Formular mit Live-Vorschau (Avatar, Name, Wappen).
  - Ein Würfel schlägt Namen vor, die mit dem Vornamen einen Stabreim bilden (z. B. „Donner Darius“), dazu 3 Vorschlags-Chips.
  - Der Name steht im Arena-Kopf und lässt sich dort ändern.
- Mehr Bewegung: Tab-Inhalt gleitet ein, das aktive Tab-Icon springt kurz auf, auf dem Podest von Platz 1 läuft ein Glanz.

**Challenges**
- Jede Challenge hat genau 3 Wege, einer reicht: Stempel, bereits bezahlter Einkaufswert oder 2 verifizierte Einladungen.
- Schwellen:

  | Challenge | Stempel | Einkauf |
  |---|---|---|
  | Sniper | 1 | 10 € |
  | Blind | 1 | 10 € |
  | Sauer | 2 | 15 € |
  | Bohnen | 3 | 20 € |
  | Fisch | 1 | 10 € |
  | Turm | 5 | 30 € |
  | Gedächtnis | 8 | 40 € |
  | Schärfe | 10 | 50 € |
  | Preis | 12 | 75 € |
  | Fünfkampf | 20 | 150 € |

  Der Einladungs-Weg verlangt überall 2 verifizierte Einladungen. Das gilt auch für Stufe 6, so wie gewünscht.
- Jede Karte zeigt die 3 Wege mit Fortschritt und Häkchen.
- Verständlichere Titel:
  - Kurz-Titel je Challenge, z. B. „Zielwurf · 5 Kronkorken in den Eimer“.
  - Stufen heißen jetzt Aufwärmen, Mutig, Hart, Krass, Extrem und Königsklasse.
  - Abschnittstitel haben „?“-Knöpfe.

**Lernseite „So funktioniert’s“ (#so-gehts)**
- Hohe Vollbild-Seite mit klebender Kapitel-Leiste: Start, Wand, Ruhm & Ligen, Saison & Woche, Challenges, Karte & Stempel, Fair Play, Teste dich.
- Jedes Kapitel hat ein Icon, „Kurz gesagt“, Beispiele und eine „Merke“-Box.
- Das Challenge-Kapitel zeigt die 3 Wege mit dem eigenen Stand und eine Tabelle aller Schwellen.
- Ein Mini-Quiz mit 3 Fragen gibt sofort Rückmeldung.
- Jedes „?“ springt direkt ins passende Kapitel.

**Fehler behoben**
- Funken (`.spark`) waren außerhalb der Stempelkarte ohne Größe und wurden riesig. Sie haben jetzt überall eine feste Größe.

**Gemessen**
- selfTest 145/145. Die Tests sind auf die 3 Wege umgestellt; Sauer-Hölle braucht jetzt 2 Einladungen, 1 reicht nicht.
- flow, biz, early, mix, latechk und der Filter-Test laufen ohne Fehler.
- undef: nur die bekannte Liste.
- axe 0 Verstöße: qa/a11y, ax2, ax3, ax4 und das neue ax5 (Namensformular, Umbenennen, Woche, Crew, Lernseite, Quiz), jeweils bei 390 und 1440 px.
- Größen: index.html 533,5 KB / 186,9 KB gzip (vorher 183,2 KB); late.js 14,1 KB gzip (Ziel 12 KB überschritten).
- Seitenhöhen bei 390 px: Challenges 6650 px (vorher 5467 px, wegen der 3-Wege-Leiste auf jeder Karte), Wand 2457 px.
- Lighthouse mobil, 7 Läufe abwechselnd, Median:

  | | Score | LCP | TBT |
  |---|---|---|---|
  | Grundlinie | 70 | 4502 ms | 554 ms |
  | V2 | 71 | 4577 ms | 496 ms |

  Die Maschine war in diesem Durchgang deutlich langsamer als in den Runden davor (TBT der Grundlinie vorher 342 ms). Die Werte taugen nur zum Vergleich innerhalb dieser Runde.

## 41 · Feinschliff V3

**Was neu ist**
- Freie Challenge-Karten zeigen statt der 3-Wege-Leiste nur eine Zeile: „Freigeschaltet über Stempel und Einkauf“. Gesperrte Karten behalten die Leiste.
- Spotlight:
  - Bei gesperrten Challenges steht der schnellste Weg, z. B. „Am schnellsten: noch 1 Stempel“.
  - Bei freien Challenges pulsiert ein Ring und über den Knopf läuft ein Glanz.
- Wand: Unter dem Abstand zum Vordermann steht die Prognose „≈ 1 Challenge-Sieg oder 12 Einkaufstage“. Sie ist aus den Ruhm-Konstanten berechnet: Sieg in Stufe 1 plus Antreten = 120, Einkauf = 10 pro Tag.
- Lernseite:
  - Ein Lesefortschritts-Balken sitzt unter der Kapitel-Leiste.
  - Die Kapitel-Leiste markiert beim Scrollen das aktuelle Kapitel und schiebt es ins Bild.
  - Wer das Quiz komplett richtig beantwortet, bekommt das Abzeichen „Krieger-Akademie“ 🎓 in der Vitrine, aber keinen Ruhm.

**Fehler behoben:** Der Knopf im gesperrten Spotlight war dunkel auf dunkel.

**Gemessen**
- selfTest 146/146; neuer Test: das Abzeichen gibt es nur mit bestandenem Quiz.
- flow, biz, early, mix, latechk und der Filter-Test ohne Fehler; undef nur die bekannte Liste.
- axe 0 Verstöße: qa/a11y, ax2 bis ax5 und das neue ax6 (gesperrtes Spotlight, fertiges Quiz).
- Quiz-Test: Abzeichen gesetzt, Fortschritt scaleX 0,999, aktives Kapitel „quiz“, Abzeichen in der Vitrine sichtbar.
- Challenges 6269 px bei 390 px (vorher 6650 px).
- index.html 187,6 KB gzip, late.js 14,3 KB gzip.
- Lighthouse mobil, 7 Läufe abwechselnd, Median:

  | | Score | LCP | TBT |
  |---|---|---|---|
  | Grundlinie | 73 | 4501 ms | 441 ms |
  | V3 | 71 | 4577 ms | 497 ms |

## 42. Verständliche Währungen (Coins, Punkte, Starter)

- Kronkorken (Guthaben zum Einlösen) heißen jetzt **Coins**, mit neuem Münz-Icon (gold, geriffelter Rand, Stern).
- Ruhm (Rangpunkte der Wand) heißt jetzt **Punkte**.
- Die erste Liga „Rookie“ heißt jetzt **Starter**. Gespeicherte Spielstände bleiben gültig, die interne Kennung ist unverändert.
- Namen echter Gegenstände bleiben, z. B. „Kronkorken-Sniper“ (dort wird mit echten Kronkorken geworfen).
- Performance: Die Lernseite „So funktioniert's“ liegt jetzt in /late.js und lädt erst beim Öffnen. index.html sinkt von 187,6 auf 184,2 KB gzip.

**Gemessen**
- selfTest 146/146; flow, biz, early, mix, latechk, Filter-Test, Lernseiten-Test und Quiz-Test ohne Fehler; undef nur die bekannte Liste.
- axe 0 Verstöße (qa/a11y, ax2 bis ax6).

## 43. Feinschliff: Animation, UI, Leerlauf-Performance

- Nav-Mitte „Wand“: statt der Münze mit Coins-Stand jetzt ein goldenes Wappen mit Stern. Das Abzeichen zeigt deine Punkte. Steigen die Punkte, hüpft das Wappen, das Abzeichen pulsiert und „+N“ mit Flamme fliegt hoch. Coins zeigen beim Einkauf weiter „+N“ mit Münze.
- Prämien, die noch nicht erreichbar sind, zeigen den Abstand: „300 · noch 13“.
- Spotlight: „bereit“ bzw. „Revanche“ ist jetzt ein Etikett und bricht nicht mehr allein in eine Zeile.
- Leerlauf-Performance: drei Endlos-Pulse liefen über `box-shadow` und zwangen den Browser zu 60 Stil-Neuberechnungen pro Sekunde. Sie laufen jetzt über `transform` und `opacity`. Die schwebende Krone auf dem Podium lief über zwei Animationen auf demselben Element; sie schwebt jetzt über das innere SVG.

**Gemessen (Chromium, 390 px, 3 s Ruhezustand nach dem Laden)**

| Seite | Stil-Neuberechnungen vorher | nachher | Rechenzeit vorher | nachher |
|---|---|---|---|---|
| Wand | 180 | 0 | 0,535 s | 0,007 s |
| Challenges | 180 | 0 | 0,549 s | 0,102 s |
| Ich | 180 | 0 | 0,681 s | 0,088 s |

- selfTest 146/146; err, flow, biz, early, mix, latechk, Filter-Test, v2s und v4t ohne Fehler; undef nur die bekannte Liste; axe 0 Verstöße (qa/a11y, ax2 bis ax6).
- index.html 526,9 KB, 184,6 KB gzip.
- Lighthouse mobil, 7 Läufe abwechselnd, Median: Grundlinie Score 74, LCP 4502 ms, TBT 402 ms; aktuell Score 71, LCP 4502 ms, TBT 506 ms. Der Leerlauf-Gewinn zeigt sich hier nicht, weil Lighthouse nur die Startseite lädt.

## 44. Fair-Deal: Nur wer verliert, zahlt · Challenge-Topf · Filmen nur durch Personal

**Prämien knapper**
- Coins: 5 statt 10 pro Euro.
- Prämien: Gratis-Snack 250 statt 150, Gratis-Drink 400 statt 300, Mystery-Tüte 1000 statt 600, 5 € auf den Mix 1200 statt 1000.
- Zusammen mit der Stempelkarte gehen damit rund 10 % des Ladenpreises zurück (vorher gut 20 %).
- Bereits gebuchte Coins bleiben.

**Challenges: Nur wer verliert, zahlt**
- Jede Challenge hat einen Einsatz (Demo-Werte 1,50 € bis 10 €, der Laden legt sie fest).
- Gewonnen: Der Einsatz ist geschenkt. Dazu gibt es einen 3-€-Gutschein (Code im Wallet unter „Deine Codes“) oder 1 Stempel. Abzeichen wie Fischkopf-Helm, Flammen-Rahmen und Goldene Karte bleiben.
- Nicht geschafft: Der Einsatz wird kassiert, +20 Punkte gibt es trotzdem.
- Die alten Preise (Gutscheine von 10 € bis 100 €, Sour-Box, Mystery-Tüte, 30 Coins) sind entfernt.
- Kundensicht:
  - Banner „Fair-Deal · Nur wer verliert, zahlt.“ auf der Challenges-Seite.
  - Einsatz auf jeder Karte und im Spotlight.
  - Abschnitt „Fair-Deal“ in der Detailansicht und in der Erklärseite.

**Challenge-Topf (Budget-Limit)**
- Monatsbudget: Standard 150 €, unter Einstellungen → Club änderbar (0–5.000 €).
- Kosten je Sieg: Einsatz plus 3 € (Gutschein) bzw. plus 0,50 € (Stempel, Annahme: 1/6 Gratis-Snack). Einsätze aus Niederlagen werden als Einnahmen gezeigt.
- Kundschaft sieht „Noch ca. N Freikämpfe im Challenge-Topf“ mit Balken.
- Reicht der Topf nicht für einen Gutschein, wird der Sieg zum Stempel.
- Ist der Topf leer, nimmt die App keine neuen Anfragen an („Ab dem 1. füllt sich der Topf neu“).
- Theke: Topf-Karte mit Restbudget, Kosten, Einnahmen und Bilanz. Ergebnis-Knöpfe: „Gewonnen · 3-€-Gutschein“, „Gewonnen · +1 Stempel“, „Verloren · X € kassieren“.

**Filmen nur durch Personal**
- Nach der Anfrage fragt die App: „Darf das Personal dich filmen?“
  - Nur mit dem Laden-Handy, nie von anderen Gästen.
  - Freiwillig.
  - Unter 16 nur mit Einverständnis der Eltern.
  - Widerruf an der Theke jederzeit.
- Die Theke zeigt „Filmen erlaubt – nur Laden-Handy“ oder „Nicht filmen“. Nur mit Einwilligung gibt es das Häkchen „Wurde vom Personal gefilmt“, das +25 Punkte bringt.

**Fehler behoben**
- Ein zweiter Bestätigungsdialog direkt nach dem ersten wurde sofort wieder geschlossen. Das betraf auch den Sicherheits-Check (Alter und Allergien) vor Ess-Challenges. Die Antwort kommt jetzt erst nach dem Schließen.
- „Krieger-Akademie“ ging beim Neuladen verloren, weil die Normalisierung das Feld nicht übernahm.
- In der Detailansicht stand „0,01 € Einkaufswert:“ statt „Einkaufswert:“.
- Gewonnene Gutscheine haben keinen „Zurückgeben“-Knopf mehr.

**Gemessen**
- selfTest 152/152. Neu: Gutschein, Stempel, Einsatz, Filmen nur mit Einwilligung, leerer Topf blockt Anfragen, knapper Topf macht aus dem Gutschein einen Stempel.
- err, flow, biz, early, mix, latechk, Filter-Test, v2s, v4t und der Ablauf-Test deal2 ohne Fehler; undef nur die bekannte Liste.
- deal2: Anfrage mit Film-Einwilligung, an der Theke „Gewonnen · 3-€-Gutschein“ mit Häkchen „gefilmt“. Ergebnis: Code „3-€-Gutschein · Kronkorken-Sniper“, +25 Punkte, Topf 150,00 € → 145,50 €.
- axe 0 Verstöße: qa/a11y, ax2 bis ax6 und das neue ax7 (Banner, Detailansicht, Film-Dialog, Theke mit Anfrage; 390 und 1440 px). Ein Kontrastfehler im Topf-Betrag wurde dabei behoben.
- index.html 532,1 KB, 186,7 KB gzip.
- Lighthouse mobil, 7 Läufe abwechselnd, Median:

  | | Score | LCP | TBT |
  |---|---|---|---|
  | Grundlinie | 74 | 4502 ms | 417 ms |
  | Aktuell | 71 | 4576 ms | 498 ms |

## §45 Kunden-Dashboard: Prämien-Flug, Vitrine, Glow-Meldungen, Glocke

- **Prämie bei 6 Stempeln:** Feier mit „Jetzt einlösen“ oder „Code später eingeben“. „Später“ lässt den Gutschein im Bogen mit Glow zur Warte-Stelle unter der Stempelkarte fliegen (`#rwWait`). Dort stehen „Jetzt einlösen“ und „Code zeigen“ (großer QR + Code).
- **Vitrine:** Zuerst 6 Abzeichen (verdiente vorn), „Alle ansehen“ klappt den Rest auf. Ein Tipp auf ein gesperrtes Abzeichen sagt, was dafür nötig ist (mit Fortschritt und Sprung zur Challenge/zum Quiz).
- **Glow-Meldungen:** Belohnung, Punkte und Aufstieg zeigen eine große Karte oben am Bildschirm mit Verlaufsrand, pulsierendem Schein, Icon-Pop und Glanz. „Aufgestiegen“ zeigt groß den Platz (#1 … #n), Platz 1–3 in Gold mit Dreh. Schlichte Hinweise bleiben klein. Bei reduzierter Bewegung gibt es keine Animation.
- **Glocke oben neben dem Profil:** Postfach mit Willkommens-Karte für alle (die 3 Schritte, „So funktioniert’s“, „Zur Wand“). Jede Glow-Meldung landet dort zum Nachlesen. Zähler und Klingel-Animation zeigen neue Meldungen. Demo · auf diesem Gerät.
- **Gemessen:** selfTest 152/152; Flows err/flow/biz/early/mix/latechk/chf/v2s/v4t/deal2/rw ohne Fehler; axe 0 Verstöße (ax2–ax8, Postfach 390/1440); kein horizontaler Überlauf im Kopf bei 360/390/1440 px.

### §45b Konto: Benachrichtigungen, FAQ & Support, Kontakt

- **Ich-Seite:** Karte „Benachrichtigungen“ (letzte 3 Meldungen, Zähler „N neu“, „Alle ansehen“ öffnet das Postfach) und Karte „Hilfe & Support – Fragen? Wir helfen dir.“ mit 3 Schnellfragen, „FAQ öffnen“ und „Uns kontaktieren“.
- **FAQ (lädt mit /late.js):** 34 Fragen in 8 Kategorien (Start & Konto, Stempel & Snack, Coins & Prämien, Punkte & Wand, Challenges, Laden & Einkauf, Jugendschutz, Daten & Demo). Suche, Kategorie-Chips und Sprung zu einer Frage. Werte (Stempel-Schwelle, Prämien, Coins/€, Punkte, Einsatz-Spanne) kommen live aus den Einstellungen und Konstanten. Öffnungszeiten werden als vorläufig gekennzeichnet.
- **Uns kontaktieren:** Dialog mit E-Mail (Betreff und Club-Nummer vorausgefüllt), „E-Mail-Adresse kopieren“, „Direkt im Laden“ und „Zur FAQ“. Die Adresse steht in der Theke unter Einstellungen → „Support-E-Mail“ (mit Prüfung). Voreingestellt ist eine `.example`-Demo-Adresse, die als Demo gekennzeichnet ist – es wird keine echte Adresse erfunden.
- **Gemessen:** selfTest 152/152; Flows ohne Fehler; axe 0 Verstöße (ax2–ax8, Postfach, Ich-Karten, FAQ, Kontakt bei 390/1440 px); Suche „vape“ findet genau 1 Frage; Einstellungen lehnen „kaputt“ ab und speichern eine gültige Adresse. Lighthouse (Median aus 7): Grundlinie 73 / LCP 4502 ms / TBT 443 ms – aktuell 73 / 4727 ms / 420 ms. index.html 554,7 KB (193,4 KB gzip).

## §46 Schrift & Club-Tür-Feinschliff

- **Neue Textschrift:** Bricolage Grotesque (OFL) ersetzt Inter. Sie hat mehr Charakter und passt zur Anton-Headline.
  - Aus der variablen Fassung auf Text-Optik (opsz 16) und Breite 100 festgelegt. Gewicht bleibt variabel (400–800).
  - Auf dieselben 182 Zeichen wie vorher reduziert. Datei `fonts/bricolage-sub.woff2`, 30,6 KB (Inter: 23,2 KB).
- **Typografie:**
  - Überschriften mit `text-wrap: balance`, Absätze mit `pretty`.
  - Feinere Laufweite: Text −0,006 em, Anton +0,012 em, Kicker 0,14 em.
  - Kerning an.
  - In der schmalen Bestenliste (≤ 380 px) etwas enger gesetzt, damit Namen wie „Brause Bande“ ganz zu sehen sind.
- **Tür ohne Springen:**
  - Lighthouse fand CLS 0,079. Ursache: Die Überschrift brach mit der Ersatzschrift anders um.
  - Jetzt erscheint der Tür-Inhalt erst, wenn beide Schriften dekodiert sind (höchstens 1,2 s). Ergebnis: CLS 0.
  - Schriften laufen jetzt mit `font-display: block`.
- **FAQ und Erklärseite je nach Modus:**
  - Im echten Modus steht dort: Konto echt auf dem Server (EU), Stempel, Coins und Punkte noch auf dem Gerät, „Konto löschen“.
  - Neue Frage „Passwort vergessen?“.
  - Die Demo behält ihre Texte.
- **Logout nach dem Löschen:** Nach dem Löschen wird nur noch lokal abgemeldet. Vorher gab es einen 403, weil das Konto schon weg war.
- **Gemessen:**
  - selfTest 152/152.
  - Flows ohne Fehler.
  - axe 0 Verstöße (ax2–ax8, Tür, Postfach, FAQ, Kontakt).
  - Kein horizontaler Überlauf auf allen Seiten bei 360 und 390 px.
  - Lighthouse, Median aus 7 Läufen (echter Modus = Tür):
    - Score 68, LCP 5026 ms, TBT 536 ms, CLS 0.
    - Grundlinie bc36: 73 / 4503 ms / 423 ms / 0.
    - Stand ef03ba6: 73 / 4727 ms.
  - index.html 581,5 KB (205,9 KB gzip).

## §47 Scrollen, Typo, Liquid, „So funktioniert’s“

- **Scrollen war verbuggt:**
  - Produktkarten und Startseiten-Kacheln hatten `content-visibility: auto` mit geschätzter Höhe. Deshalb änderte sich die Seitenlänge mitten im Gleiten: im Sortiment 10-mal, auf der Startseite 4-mal. Der Inhalt sprang.
  - Entfernt. Jetzt bleibt die Seitenlänge konstant (je 1 Wert).
  - Hintergrundarbeit (`ric`) wartet, solange gescrollt wird.
- **Gemessen (Pixel 7, CPU 4× gedrosselt, je 4 Touch-Würfe, echte Touch-Events):**

  | Seite | Lange Tasks beim Scrollen | Frames über 50 ms |
  |---|---|---|
  | Startseite | 2 → 0 | 4 → 1 |
  | Sortiment | 5 → 0 | 7 → 0 |
  | Andere Seiten | 0 | 0 |

- **Buchstabenabstände:**
  - Fließtext 0 statt −0,006 em.
  - Anton-Headlines etwas luftiger: Hero 0,012 em, Seitentitel 0,014 em, `.d` 0,02 em, Tür 0,012 em.
  - Kleine Texte +0,004 em, fette Buttons −0,004 em.
  - Kein Überlauf bei 320, 360 und 390 px.
  - „Wisch mich“ rutschte auf schmalen Handys unter den Untertitel. Jetzt hat es 14 px Abstand.
- **Liquid-Tropfen:** Beim Antippen von Buttons läuft vom Finger aus ein organisch geformter Lichttropfen aus. Er nutzt nur transform und opacity, hat einen eigenen Clip-Rahmen und ist aus bei „Weniger Bewegung“.
- **„So funktioniert’s“:**
  - Zurück bei geöffneter Erklärseite schloss sie und sprang zusätzlich auf eine andere Seite (Ich → Entdecken). Jetzt hat die Erklärseite einen eigenen Verlaufseintrag (`#so-gehts`): Zurück schließt nur sie, Vor öffnet sie wieder.
  - Der Direktlink `#so-gehts` öffnete nichts, weil der Pager die Adresse vorher umschrieb. Behoben.
- **Geprüft:**
  - selfTest 152/152.
  - Flows ohne Fehler.
  - axe 0 Verstöße (ax2, ax3, ax5, ax8, Tür).
  - Echter Konto-Durchlauf gegen Supabase bestanden.
- **Masterplan** für Beispieldaten, Erfolgsmoment mit Konfetti und Onboarding: `PLAN-ONBOARDING.md`.

## §48 Vorausgefüllte Anmeldung, SMS-Vorschau, Erfolgsmoment, Tour, Club-Karte überall gleich
- **Vorausgefüllt:** Registrierung bekommt Beispieldaten (Name, `…@example.com`, Testnummer `+49 151 0000 …`, Passwort). Anmeldung bekommt das Konto dieses Geräts, sonst das öffentliche Probe-Mitglied (echt) bzw. das Demo-Konto. Hinweis „Beispieldaten eingetragen“ mit „Felder leeren“. Im echten Modus bleibt die Einwilligung (Alter/Speicherung) ein bewusster Haken.
- **Probe-Mitglied** `probe@soemmerda-drinks.example`: gemeinsames, öffentliches Test-Konto. Legt sich beim ersten Login selbst an, kann nicht gelöscht werden.
- **SMS-Schritt = Vorschau:** Supabase-Phone-Auth und Twilio sind nicht eingerichtet, es wird keine SMS verschickt. Der Schritt ist so beschriftet, der Code trägt sich selbst ein. Beim Login erst Passwort prüfen, dann SMS (falsches Passwort → sofort Fehlermeldung).
- **Erfolgsmoment:** dieselbe Club-Karte wie unter „Ich“ (`cardFront`), Club-Nummer mit Zähl-Animation, Chips „+50 Willkommens-Coins“ und Stempelstand. Die 50 Coins sind echt gebucht (Ledger `k-welcome`, je Konto auf diesem Gerät).
- **Tour (5 Schritte):** startet automatisch nach Registrierung **und** Login, einmal je Konto und Gerät (`S.tour`), jederzeit überspringbar, unter „Ich“ wieder aufrufbar. Letzter Schritt: FAQ, Support per E-Mail, im Laden. Ab 760 px als zentriertes Panel.
- **Club-Tür:** Vorschau der Dashboard-Karte, drei Stempel klopfen drauf (3/6), Hauptbutton direkt darunter, Vorteile als 3 kompakte Kacheln.
- **Registrierung:** Formular steht oben, darüber eine Live-Vorschau der eigenen Karte (Name und Initiale ändern sich beim Tippen). Die 3 Schritte stehen unter dem Formular.
- **Fehler behoben:** FAQ ließ `#so-gehts` in der Adresse stehen. Deko-Kugel lag über der Überschrift. Ü-Punkte stießen an die Zeile darüber. Kartenrückseite sagte im echten Modus „Demo-Karte · nur lokal“.
- **Vorschau-Beispiele** unter „Ich“, solange 0 Stempel und keine Einkäufe; ausblendbar.

## §49 Performance: hinter der Club-Tür nichts rendern
Gefunden per Trace (4× CPU-Drosselung): Die App wurde hinter der geschlossenen Tür komplett gerendert, gemessen und animiert. LCP-Element war ein Wort der verdeckten Startseite.
- `html.gated #app { content-visibility: hidden }`: kein Layout und Malen der App, solange die Tür zu ist.
- `Pager.measure()` misst nicht hinter der Tür (erzwang ~116 ms Layout); `gateClose` misst nach.
- Wisch-Hinweis (Peek) pausiert hinter der Tür (erzwang ~186 ms Layout nach 4,5 s).
- Startseite und Wand-Knopf werden beim Start hinter der Tür nicht gezeichnet; alle Wege zu `gateClose` rufen vorher `renderAll()`.
- Tür-Hintergrund: `filter: blur(60px)` auf drei animierten 60-vmax-Kugeln entfernt (Radialverlauf ist schon weich).
- Messskript (`perf.js`, Median 5 Läufe, Pixel-Viewport, 4× CPU): Blockierzeit 668 → 173 ms, LCP 1372 → 672 ms, längste Aufgabe 397 → 152 ms. `init` 253 → 92 ms.
- Lighthouse (7 Läufe im Wechsel, Median, Club-Tür-Startseite): Performance 67 → 81, LCP 5103 → 4502 ms, TBT 522 → 235 ms, Speed Index 1872 → 1670 ms, CLS 0 → 0. SEO 63 bleibt absichtlich (`noindex` für die Demo).

## §50 Registrierung bei schlechtem Netz + Erfolgsmoment mit mehr Wow
- Anlass: Handy-Screenshot „Keine Verbindung“ beim Anlegen. Geprüft: Supabase gesund, CORS ok, CSP erlaubt den Host, kein Konto angelegt → die Anfrage kam nie an (Netz-Aussetzer oder Blocker am Gerät; nicht sicher feststellbar). Nachbau mit exakter CSP lokal: funktioniert.
- `SB.raw`: 15 s Zeitlimit, bei Netzfehler 2 Wiederholungen (0,7 s / 1,8 s), danach klare Meldung (offline vs. Server nicht erreichbar, mit Tipps: mobile Daten, Werbeblocker / Privates DNS).
- Wiederholtes Tippen: SMS-Schritt wird übersprungen, wenn dieselbe Nummer vor < 10 min bestätigt wurde; ist das Konto nach einer Wiederholung schon da, wird angemeldet statt Fehler.
- Test `net.js` (Abbruch per Route): alle Versuche weg → Meldung nach 3 Versuchen (5,0 s); erneut tippen → ohne SMS, 1 Anfrage, ok; nur 1. Versuch weg → automatisch ok mit 2 Versuchen.
- Erfolgsmoment: drehender Strahlenkranz, 12 Coins fliegen von der Karte in den Chip und zählen auf +50 (nur neu), Karte kippt mit Finger/Maus, Auto-Weiter sichtbar als Balken im Knopf (neu 9 s, Login 5,2 s; Berührung hält an), kompakt bis 640 px Höhe (gemessen: kein Scrollen bei 360×640).

## §51 Ich-Dashboard: Überlauf + Onboarding-Ende zeigt die Hilfe
- Bug (Screenshot): „Ich“ rechts abgeschnitten. Ursache: `.me-grid` und ihre Spalten nutzten `1fr`/auto ohne `minmax(0, …)` → breitester Inhalt drückt über den Rand (gemessen +1 px bei 412 px, +27 px bei 130 % Schrift, +90 px bei 320 px). Fix: `minmax(0, 1fr)` + `min-width: 0`. Danach 0 px Überlauf auf allen 5 Seiten bei 320/100 %, 360/115 %, 412/100 %, 412/130 %.
- Onboarding Schritt 5: Weg „Ich → Hilfe & Support“ als Pfad, Knopf „Zeig mir wo“ → springt zu „Ich“, Hilfe-Karte leuchtet, gelbe Sprechblase erklärt, Nav-„Ich“ hüpft; „Alles klar“ oder 12 s schließt. Überspringen zeigt einen Hinweis mit „Zeigen“.

## §52 Kunden-Dashboard + Bestenliste
- „Ich“: klebende Schnellnavigation (Karte · Wallet · Erfolge · Einkäufe · Hilfe), markiert beim Scrollen den aktuellen Bereich (auch im zweispaltigen Desktop-Layout), passt ohne Querscrollen bei 320/360/390 px.
- Prämien-Kacheln: „noch X“ steht jetzt am Fortschrittsbalken statt umbrechend im Knopf (Knopf zeigt nur den Preis; Screenreader hört „noch X fehlen“).
- Bestenliste: Liga als lesbarer Text mit kleinem Wappen unter dem Namen (das Krieger-Wappen allein las sich wie ein rotes X), Punktebalken je Zeile im Verhältnis zu Platz 1, „Hier wärst du“-Zeile (gestrichelt, eigener Platz mit den eigenen Punkten, Knopf „Rein“ → Namensfeld), solange man noch nicht an der Wand steht; danach die eigene Zeile mit Liga + Abstand zum nächsten Platz.
- Geprüft: axe 0 auf „Ich“ und Wand (390/1440, auch nach dem Einstieg), 0 px Überlauf auf allen Seiten, Selbsttest 152/152, flow/biz/latechk/onb/axonb/axgate/ax2/ax3 grün.

## §53 Start direkt in die App: unterer Teil der Startseite als eigener Task
- Profil (4× CPU, Demo-Start): `init` 308 ms in einem Task, davon `renderHomeMore` ~62 ms JS plus dessen Layout.
- `renderHomeMore` läuft jetzt per `setTimeout(0)` direkt nach `init` (unter dem ersten Bildschirm; `#app` ist bis „ready“ unsichtbar → kein Nachrutschen). Direktlinks (#sortiment, #ich, #so-gehts) geprüft: Startseite danach vollständig (10 Abschnitte).
- `perf.js` (Median 7, 412 px, 4× CPU, gleicher Rechner, vorher per Stash gebaut): Demo-Start längste Aufgabe 298 → 189 ms, Blockierzeit 392 → 376 ms. Club-Tür-Start unverändert (Pfad nicht betroffen).

## §54 Startseite: Mutprobe der Woche
- Neue Karte direkt unter dem Hero: jede Woche (Mo–So) eine andere der 10 Challenges im Rampenlicht – Emoji im Glühfeld, Stufe/Alter, Name, Kurzbeschreibung, +Punkte bei Sieg, Rekord + Halter, Status (Bereit / Noch gesperrt / Besiegt / Revanche), „Noch X Tage“, Fair-Play-Satz.
- „Antreten“ springt zu Challenges und öffnet die Challenge (gesperrt: direkt die Erklärung, wie man sie freischaltet). „Alle 10“ → Challenges-Seite.
- Geprüft: axe 0 auf der Karte (360/390/1440), Seiten ohne Überlauf, Klick öffnet „Sauer-Hölle“ auf #challenges; Selbsttest-Reihenfolge der Startkarten angepasst.

## §55 Pitch-Seite für den Chef (`/pitch`)
- Eigenständige Seite `pitch.html` (Quelle `dom-drops-src/pitch/pitch.src.html`, Build `node dom-drops-src/pitch/build-pitch.mjs` → übernimmt die Schriften aus `index.html`, kopiert Screens nach `/pitch-img/`).
- Inhalt: Hero + Live-Demo-Link (`/?demo`), Probleme, 6 Funktionen, Screenshot-Karussell, 6 Gründe, Rechner mit Reglern (ausdrücklich Rechenbeispiel, keine Prognose; Hosting/Personal nicht eingerechnet), „Ehrlich gesagt“ (läuft schon / fehlt vor Start), 4-Wochen-Testlauf, Spickzettel mit Einwänden.
- Keine Vapes, keine erfundenen Adressen/Öffnungszeiten; Fußzeile „Demo-Prototyp · Beispieldaten · kein offizieller Auftritt“.
- Geprüft (CSP-Server): 390 / 1440 px ohne Überlauf, Schriften geladen, keine Konsolen-/CSP-Fehler, axe 0 Verstöße, Rechner 300 Mitglieder → 825 €/Monat.

## §56 Pitch entfernt · Onboarding 2.0
- §55 zurückgenommen: `pitch.html`, `pitch-img/`, `dom-drops-src/pitch/` gelöscht (Wunsch des Nutzers).
- Tour: Fortschritt in 5 Segmenten, große Schrittnummer im Hintergrund, Farbschein pro Schritt, persönlicher Gruß („Hey Name!“ / „Name, du bist startklar!“), Weiter-Knopf mit Pfeil, leichtes Haptik-Feedback.
- Coins-Schritt: Dose antippbar (Wackeln + Münzregen). Wand-Schritt: eigener Buchstabe klettert, Chip „Mutprobe der Woche“ (aus `wkWeekCh`). Schluss: Startpaket (Coins · Karte aktiv · Liga Starter) springt herein, darunter Weg zu Hilfe & Support.
- Geprüft: 360×640, 390×844, 1440×900 – kein Scrollen/Überlauf, axe 0 in allen 5 Schritten, keine Konsolenfehler; onb demo/real, selfTest 152/152, flow, latechk, axonb ok.

## §57 Wand 2.0 – interaktiv
- Jede Zeile und jedes Podest ist antippbar → Krieger-Profil (Sheet `#dlgWkp`): Platz, Liga, Punkte, Rekorde, „Du gegen X“-Balken mit Abstand + Schätzung, Platz-Verlauf der letzten 7 Tage (aus demselben `wkBoard`-Modell berechnet), Lieblings-Challenge (öffnet die Challenge). Nicht beigetreten → „An die Wand“.
- „Was wäre wenn?“ in der eigenen Karte: Einkauf/Sieg/Rekord/Einladung dazurechnen → neuer Platz, wen man überholt, was danach fehlt. Klar als Vorschau markiert, ändert nichts.
- Wow: Platz zählt beim ersten Besuch pro Sitzung hoch, Podest-Avatare fallen ein, Lichtstrahlen + Glanz auf Platz 1, Tab-Wechsel mit Einblendung. Alles mit „Weniger Bewegung“ aus.
- Geprüft: 360×640, 390×844, 1440×900 ohne Überlauf, axe 0 (Seite vor/nach Beitritt, beide Profile), keine Konsolenfehler; selfTest 152/152, joined, latechk, hwk, jump ok.

## §58 FAQ 2.0 + eigene Challenge-Gewinne
- Gewinne je Challenge, steigend mit der Stufe (`WK_PZ`): Snack bis 3 € · 3 Limos bis 4 € · Sauer-Tüte XL 5 € · Süßigkeiten-Box 5 € · 6 Softdrinks bis 7 € · 8-€-Gutschein · 10-€-Gutschein · Schärfe-Box 10 € · 15-€-Gutschein · 25-€-Gutschein. Alternative immer 1 Stempel. Keine Vapes, kein Alkohol/Energy.
- Topf rechnet mit dem echten Gewinnwert (`c.w`), Theke zeigt den Gewinn im Knopf, Gutschein-Titel = Gewinn. Standard-Topf 150 € → 250 €/Monat (im Händlerbereich änderbar).
- Karten: Gewinn-Box mit Wert-Badge, Farbe nach Höhe, Glanz ab 10 €.
- FAQ: Antworten auf 1–2 Sätze gekürzt, neue Frage „Was kann ich gewinnen?“, Kachel-Reihe „Am häufigsten gefragt“, Themen-Filter (Alle/Kategorie), Treffer-Zähler, nur eine Frage gleichzeitig offen, Plus→×.
- Geprüft: 360/390/1440 ohne Überlauf, axe 0 (FAQ, gefiltert, Challenges), keine Konsolenfehler; selfTest 153/153 (neu: Gewinne steigen mit Stufe), biz, flow, latechk, axonb ok.

## §59 Challenges schaffbarer
- Freischaltung (Stempel · oder Einkauf · oder 2 Einladungen) und Einsatz gesenkt:
  Sniper 1 · 5 € · Einsatz 1 € | Blind 1 · 5 € · 1,50 € | Sauer 2 · 8 € · 2 € | Bohnen 2 · 10 € · 2 € | Surströmming 1 · 10 € · 3 € | Dosen-Turm 3 · 15 € · 1,50 € | Gedächtnis 4 · 20 € · 1,50 € | Schärfe 5 · 25 € · 3 € | Preis 6 · 35 € · 2 € | Fünfkampf 8 · 50 € · 5 € (vorher bis 20 Stempel / 150 € / 10 €).
- Selbsttest prüft: höchstens 8 Stempel, 50 € Einkauf, 5 € Einsatz. Demo-Profil Darius: 7 von 10 Challenges frei (gemessen).

## §60 Kunden-Dashboard · Experten-Plan + Runde 1 (Zentrierung, Missionen 2.0, Challenges 2.0)

### Ursache des abgeschnittenen Wallets (behoben)
- `.app` war ein Grid ohne Spaltenbreite → die Spalte wuchs auf die Mindestbreite des Inhalts.
  Bei schmalen Handys / großer Systemschrift (z. B. 320 px + 130 %) wurde jede Seite 322–348 px breit und rechts abgeschnitten.
- Fix: `.app { grid-template-columns: minmax(0, 1fr) }`, `.pg { overflow-x: clip }`, Wallet-Tabs `minmax(0, 1fr)` + Ellipsis,
  Prämien-/Info-Raster `minmax(min(150px, 100%), 1fr)`, Scan-Knopf darf umbrechen.
- Gemessen: Seitenbreite = Viewport bei 320/100 %, 320/130 %, 340/115 %, 360/150 %, 412/100 %.

### Leitbild (Experten-Niveau)
1. **Eine Frage pro Bildschirm:** „Was kann ich jetzt tun?“ → oben immer genau eine nächste Aktion (Jetzt dran / nächste Mutprobe).
2. **Fortschritt sichtbar, nie versteckt:** Ringe/Balken + Zahl („2/3“), immer mit Textalternative.
3. **Jede Karte hat einen Ausgang:** Mission → Direkt-Knopf (Karte zeigen, Bild wählen, Zum Sortiment).
4. **Kürzer statt mehr:** Beschreibungen 2-zeilig, Details im Sheet; Filter klebt mit.
5. **Ehrlich:** Demo-Kennzeichnung bleibt; keine erfundenen Serverfunktionen; Vapes zählen nirgends.

### Phasen
| Phase | Inhalt | Status |
|---|---|---|
| D1 | Zentrierung/Überlauf an der Wurzel (App-Raster) | erledigt |
| D2 | Missionen 2.0: Ring „x von 5“, „Noch +N Coins drin“, Reset-Hinweis (Montag / 1. des Monats), offene zuerst nach Fortschritt, „fast geschafft“-Rahmen, Zähler „a/b“, Direkt-Knopf | erledigt |
| D3 | Challenges 2.0: kompakte Karten (Beschreibung 2-zeilig, Einsatz + Rekord als Chips), klebende Filterleiste mit Stufen-Chip zum Entfernen, Gesamt-Fortschrittsbalken | erledigt |
| D4 | „Heute auf einen Blick“ im Jetzt-dran-Kasten: Serie (Wochen in Folge mit Einkauf), Ziel/nächste Prämie mit Balken, bereite Mutproben | erledigt (§61) |
| D5 | Prämien: Ziel anheften (Pin), angeheftetes zuerst, Wallet-Kopf zählt bis zum Ziel | erledigt (§61) |
| D6 | Verlauf: Filter (Alle/Einkauf/Mission/Eingelöst), Monatsgruppen mit Summe | erledigt (§61) |
| D7 | Missions-Ring füllt sich beim Öffnen; bei Abschluss Funken + kurze Haptik (nur wenn eingeschaltet, nie bei reduzierter Bewegung) | erledigt (§61) |
| D8 | Abnahme: axe, Überlauf 320–1440 bei 100–150 % Schrift, Selbsttest, Flows | je Runde |

### Gemessen (Runde 1)
- Challenges-Seite 390 px: Höhe 7070 → 6563 px; Filterleiste klebt (oben 62–66 px beim Scrollen).
- axe 0 (Challenges + Missionen) bei 320/360/390/1440; Überlauf 0; Selbsttest 154/154; unl/biz/flow/latechk/joined/hwk ohne Fehler.

## §61 Kunden-Dashboard D4–D7 (bewusst ruhig)
- D4 `meToday()`: drei kleine Kacheln unter „Jetzt dran“ – keine neue Karte. Serie = `kkStreak()` (laufende Woche darf offen sein).
- D5 `S.ui.kkGoal` + `data-kkpin`; Klasse `is-goal` (nicht `.pin` – die Klasse ist schon von der Karten-Nadel belegt).
- D6 `S.ui.kkLf` + `data-kklf`; Monatsüberschrift mit +/− Summe.
- D7 Ring-Animation über `stroke-dasharray`, Funken via `sparks()`, `buzz()` respektiert Haptik-Einstellung und reduzierte Bewegung.
- Gemessen: axe 0 (Prämien, Verlauf, Missionen, Challenges) bei 320/360/390/1440; Überlauf 0; Selbsttest 154/154; Flows ohne Fehler.

## §62 Wallet-Coin im Ring
- Fehler: `.kk-wring svg { position: absolute }` traf auch die Coin (ebenfalls ein SVG) → Coin klebte oben links im Ring. Jetzt nur `.kk-rs` (Ring) absolut, Coin in eigenem `.kk-coin` mittig.
- Ring 56 → 64 px, Gold-Verlauf mit leichtem Glow; Halo dahinter wird kräftiger, je näher die nächste Prämie.
- Animation: Coin dreht sich beim Erscheinen ein (rotateY), schwebt danach ganz leicht, Glanz-Streifen alle 5 s; Antippen = Dreh + 8 Funken + kurze Haptik. Alles aus bei reduzierter Bewegung.

## §63 Wand: Erfolge & Medaillen
- `wkMedal(k, on)`: Sechseck-Medaille (SVG) in 4 Seltenheiten – Gewöhnlich (Bronze), Selten (Silber), Episch (Lila), Legendär (Gold mit drehendem Schein). Glanz-Streifen auf erhaltenen, gesperrte leicht entsättigt mit Schloss.
- Seltenheit `WK_RAR`: Erster Stempel/Akademie gewöhnlich · Volle Karte/Crew/Runde 1 selten · OG/Rekord/Fischkopf/Flammen/Runde 2 episch · Goldene Karte legendär.
- Wand-Bereich „Erfolge“: x/11 + Balken, Zähler je Seltenheit, „Als Nächstes“ (größter Fortschritt, mit a/b), Raster (erhalten zuerst, dann nach Fortschritt; Medaillen drehen sich gestaffelt ein). Tippen → bestehender Erklär-Dialog, jetzt mit großer Medaille + Seltenheit.
- `wkBadgeCheck()`: neues Abzeichen seit dem letzten Wand-Besuch → Toast „Neuer Erfolg“, Medaille hüpft, Funken (läuft auch beim Seitenwechsel auf die Wand, weil die Wand vorab gezeichnet wird).
- Ich-Vitrine nutzt dieselben Medaillen. Reduzierte Bewegung: alle Medaillen-Animationen aus.
- Gemessen: axe 0 (Wand, Ich) bei 320/390/1440; Überlauf 0; Selbsttest 154/154; flow/biz/latechk/joined/hwk/jump ohne Fehler.

## §64 „?“ an jedem Abzeichen + jeder Liga
- Jede Abzeichen-Kachel (Wand-Erfolge + Ich-Vitrine) trägt eine gelbe „?“-Marke; gesperrte zeigen zusätzlich einen Kurz-Hinweis (`WK_BADGE_TIP`, z. B. „6 Stempel sammeln“, „3 Freunde einladen“). Antippen → Dialog „So schaltest du es frei“ mit Fortschritt.
- Dialog-Ausgänge je Abzeichen: Challenge öffnen · Quiz · „Club-Karte zeigen“ (Erster Stempel, Volle Karte, OG) · „Zu meiner Crew“ (Crew-Anführer).
- Liga-Pfad: jede der 5 Ligen ist ein Knopf mit „?“ → `wkLigaInfo(i)`: ab wie vielen Punkten, eigener Stand mit Balken, drei Wege zu Punkten, Knopf „Punkte holen: Challenges“.
- Gemessen: 11 + 5 „?“-Marken; axe 0 (Wand, Liga-Dialog, Ich) bei 320/390/1440; Überlauf 0; Selbsttest 154/154; flow/biz/joined ohne Fehler.

## §65 Abzeichen-Namen: was man geleistet hat statt was man bekommt
Erster Stempel → Frischling · Volle Karte → Stempel-Meister · Fischkopf-Helm → Eiserne Nase · Flammen-Rahmen → Feuerzunge · Goldene Karte → Fünfkampf-Champion · Rekordhalter → Rekordbrecher · Sömmerda-OG bleibt · Turnier Runde 1/2 → Turnier-Aufsteiger / Turnier-Veteran · Crew-Anführer → Crew-Boss · Krieger-Akademie → Akademie-Absolvent.
- Belohnungen (Fischkopf-/Flammen-Rahmen, Goldene Karte) bleiben als Gewinn genannt, stehen jetzt im Freischalt-Text.
- Erklärseite/Quiz lesen den Namen aus `WK_BADGES.aka[1]`; FAQ verweist auf „Wand → Erfolge“ und das „?“.
- Gemessen: Selbsttest 154/154; axe 0 (Wand, Liga-Dialog, Ich) bei 320/390/1440; Überlauf 0.

## §66 Drehtage: Termin-Plätze + „Jetzt anfragen“ (Masterplan)

### Ziel
Jede Woche gibt es 4 feste Drehs. Plätze sind sichtbar knapp, die Anmeldung dauert unter 20 Sekunden, und niemand bucht und kommt dann nicht. Daraus entstehen 4 Clips pro Woche, aus denen 7 Posts werden (Plan siehe Chat: Januar 2027).

### Was jetzt gebaut ist (Phase 1 · Demo auf diesem Gerät)
| Teil | Umsetzung |
|---|---|
| Formate | `WK_DT` (`04e-dreh.js`): Mo 📦 Mystery-Box · Di 🌶️ Schärfster Chip (ab 16, nur normale Chips, kein Extrem-Chili) · Mi 🍬 Lügen-Duell (4 Plätze = 2 Duelle) · Do 🐟 Stinkendster Fisch (ab 16, 2 Plätze). Je 16:00 Uhr, ca. 30 Minuten. Zeiten, Plätze und Preise sind Demo-Werte. |
| Challenges-Seite | Bereich „Sichere dir deinen Platz“ direkt unter „Deine nächste Mutprobe“: Wochenwahl (diese/nächste Woche, springt nach Donnerstag automatisch weiter), 4 Termine mit Platz-Punkten, „Nur noch 1 Platz!“ pulsiert, eigene Termine darunter. |
| Status je Platz | frei → „Platz sichern“ · eigener → „Dein Platz“ · ausgebucht → „Warteliste“ · vorbei · Feiertag (Neujahr, 1. Mai, 3. Oktober, 24.–26. und 31. Dezember: „kein Dreh“). |
| Jetzt anfragen | Zwei Schritte: ① Ablauf, Belohnung, Allergie-Hinweis → ② Video-Wahl (mit Gesicht / nur Hände / ohne, vorausgewählt: ohne), beim Lügen-Duell optional der Spitzname des Gegners, Bestätigung von Alter, Allergie und Abbruchrecht → großer Toast „Platz gesichert“, Funken, Haptik, Fokus bleibt auf dem Platz. Ohne Anmeldung öffnet sich der Login und es geht danach weiter. |
| Fair | Höchstens 2 Termine gleichzeitig, ein Platz pro Format und Tag; Absagen mit „Rückgängig“, damit die Warteliste nachrücken kann. |
| Belohnung | Mitmachen +20 Punkte · Sieg +100 Punkte + Preis · mit Video +25 Punkte und die höhere Preisstufe (z. B. Snack bis 3 € → Snack-Tüte bis 5 €). Preise kommen aus dem Challenge-Topf des Monats; ist er leer, gibt es nur Punkte. |
| Erinnerung | Am Vortag und am Tag selbst eine Nachricht in der Glocke, sobald die App offen ist (einmal je Termin). Dazu eine Kalender-Datei (.ics) mit Alarm 2 Stunden vorher – funktioniert ohne Server. |
| Ich-Seite | Hat man einen Termin, zeigt die dritte Kachel „Mo 16:00 · 📦 Mystery-Box“ statt „N bereit“. |
| Theke | Karte „Drehplan“: nächste 7 Tage mit Belegung (andere Namen = Beispieldaten), dazu eigene Buchungen der letzten 14 Tage, die noch nicht eingetragen sind. Knöpfe: Gefilmt (+25, nur mit Zustimmung) · Gewonnen · Mitgemacht · Nicht gekommen · bei Warteliste „Nachrücken lassen“ (Kunde bekommt eine Nachricht). Jede Eintragung lässt sich rückgängig machen; doppelt eintragen geht nicht. |

### Ehrlich: was noch fehlt
- ~~Plätze nur auf diesem Gerät~~ → erledigt in Phase 2 (siehe oben). Ursprünglicher Plan: eine Tabelle in Supabase (Buchung, Warteliste, Status) mit Zeilen-Rechten: Kunde sieht nur eigene Daten, die Belegung nur als Zahl.
- E-Mail-Bestätigung und -Erinnerung: braucht einen Versanddienst und eine Absender-Domain. Danach drei Mails (Bestätigung, Vortag, „dein Clip ist online“) und ein Newsletter nur mit eigener Zustimmung (Double-Opt-in, Abmelde-Link). Bis dahin: Glocke + Kalender-Datei.
- Push-Benachrichtigung aufs Handy (Web Push), wenn jemand von der Warteliste nachrückt.
- Der Laden stellt Zeiten, Plätze, Preise und freie Tage selbst ein (Einstellungen → Drehtage), auch bewegliche Feiertage wie Ostern.

### Phase 2 · gebaut (Anfragen nach Treue, Supabase)
| Teil | Umsetzung |
|---|---|
| Server | Tabellen `sd_dreh_cfg` (Format, Wochentag, Startzeit, Plätze) und `sd_dreh` (Mitglied, Format, Tag, Video ja/nein, Status, gefilmt). Zeilenrechte an, kein direkter Tabellenzugriff; nur geprüfte Funktionen: `sd_dreh_slots` (nur Zahlen), `sd_dreh_request`, `sd_dreh_cancel`, `sd_dreh_mine`; für das Inhaber-Konto (`is_admin`) `sd_dreh_admin`, `sd_dreh_set`, `sd_dreh_auto`. Der Server prüft Wochentag, Feiertag, Vergangenheit, höchstens 3 Wochen voraus, doppelt, höchstens 2 offen. |
| Ablauf | Kunde fragt an → Status „Angefragt“ (bzw. „Warteliste“, wenn schon alle Plätze zugesagt sind) → Laden sagt zu („Nach Treue vergeben“ oder einzeln) → Nachricht in der Glocke: Zusage / Warteliste / Diesmal nicht. Kalender-Datei und Erinnerungen erst nach der Zusage. |
| Treue | Stempel ×10 · volle Karten ×60 · Monate im Club ×5 · Drehtage dabei ×15 · nicht gekommen −30 (`sd_dreh_treue`). Rang an der Theke = Treue + 20 bei Video-Zustimmung (`DT_VID`, gleich in `sd_dreh_auto`). Stempel stehen in dieser Version auf dem Gerät und werden „laut App“ übermittelt – an der Theke kurz prüfen. |
| Kunden-Text | „Gerade wollen sehr viele mitmachen! Darum vergeben wir die Plätze nach Treue …“ + Treue-Chip mit Aufschlüsselung. Belegung als „X von Y Plätzen vergeben · N Anfragen“, ab Überbuchung „Sehr gefragt“. |
| Video-Wahl | Nur noch „Mit Video“ / „Ohne Video“, keine Vorauswahl (Einwilligung muss aktiv sein; ohne Wahl öffnet sich der Schritt erneut mit Hinweis). „Mit Video“ ist die große Karte: großer Preis, +20 Vorrang, +25 Punkte, Glanz- und Funken-Animation. „Ohne Video“ bleibt möglich und zeigt beim Wählen, was man verpasst. Unter-16-Regel und Widerruf an der Theke stehen direkt darunter. |
| Theke | Live: Anfragen ±14 Tage, sortiert nach Rang, Aktionen Zusagen / Warteliste / Absagen, nach Zusage Gefilmt / Gewonnen / Mitgemacht / Nicht gekommen. Ohne Inhaber-Rechte: Freischalt-Formular mit dem einmaligen Einrichtungs-Code (`claim_admin`). Demo: eigene Anfrage + Beispieldaten (gekennzeichnet). |
| Preise | Live: Preis wird an der Theke ausgegeben (kein App-Gutschein). Demo: Gutschein aus dem Topf wie bisher. |

### §67 Drehtage v2: Wunschtermine ①②③, Gewinnstufen, ab 2 Stempelkarten (gebaut)
| Teil | Umsetzung |
|---|---|
| Voraussetzung | Ab **2 vollen Stempelkarten** (`DT_CARDS`, Server prüft `p_cards >= 2`). Darunter: Hinweis mit Fortschritt; im Vorführmodus Knopf „Demo: mit 2 Karten ansehen“ (gekennzeichnet). |
| Challenge wählen | 4 Karten (Mo–Do, 16 Uhr) mit den nächsten 4 Terminen: „x/y vergeben · N Wünsche“, „voll“, Feiertag. |
| 3 Wunschtermine | Antippen in Reihenfolge = Priorität ①②③ (bis 5 Wochen voraus). Genau 3 nötig, sonst Hinweis. Der Laden sagt **einen** davon zu. |
| Gewinnstufe | Leicht / Mittel / Profi je Challenge (Ziel wird schwerer). Gutschein mit Video: Box 5/10/15 €, Chip 5/10/20 €, Duell 5/10/15 €, Fisch 10/15/25 € (bis 25 €, Mittel meist 10 €). Ohne Video: 2/3/5 € (Schnitt 3 €). Mit Video gewählt, aber nicht gefilmt → Wert ohne Video. Gutscheine nicht für Vapes, Alkohol, Energy. |
| Neu wählen | „Nach Treue vergeben“ füllt einen Tag nach Rang (Treue + 20 Video, dann Priorität, dann Zeitpunkt). Wer danach keinen späteren freien Wunschtermin hat → Status „Neu wählen“ + Nachricht; Kunde wählt 3 neue Termine, Gewinnstufe bleibt. |
| Server | `sd_dreh` neu: `prios date[3]`, `day` (zugesagt), `stufe`, `wert`; `sd_dreh_cfg.werte_v/werte_o`. Funktionen: `sd_dreh_request(fmt, prios, film, stufe, …)`, `sd_dreh_repick`, `sd_dreh_cancel`, `sd_dreh_mine`, `sd_dreh_slots` (ok/req je Tag), Inhaber: `sd_dreh_admin`, `sd_dreh_set(id, status, day, filmed)`, `sd_dreh_auto(fmt, day)`. |
| Theke | Je Challenge: Tage mit Belegung + „Nach Treue vergeben“; je Anfrage Knöpfe „① 14.1. zusagen“ usw., „Neu wählen lassen“, „Absagen“; danach Gefilmt / Gewonnen / Mitgemacht / Nicht gekommen. |
| Kosten-Hinweis | Bei 4 Drehs/Woche und je 1–2 Siegen pro Dreh grob 40–100 € Gutscheine pro Woche (Mittel 10 €). Der Topf (`wkBud`) begrenzt das in der Vorführung. |

### Phase 3 · Wachstum
- Clip des Monats: Abstimmung in der App, Gewinner-Clip auf der Highlight-Wand.
- „Bring einen Gegner mit“: Wer beim Lügen-Duell einen neuen Kunden mitbringt, bekommt die Einladungs-Punkte (+60) automatisch, wenn der Gegner bei der Theke eingetragen wird.
- Zähler „Wie hast du uns gefunden?“ bei der Anmeldung (Instagram, TikTok, Poster, Freunde) – so sieht der Chef, was die Clips bringen.
- Auswertung für den Chef: belegte Plätze, Nicht-gekommen-Quote, Kosten aus dem Topf je Clip.

### Regeln (gelten in jeder Phase)
Freiwillig, Abbruch jederzeit, Mitmachen zählt trotzdem · kein Extrem-Chili, kein Wetttrinken · Allergie-Check vor jedem Ess-Format · gefilmt wird nur vom Personal mit dem Laden-Handy · unter 16 nur Hände und nur mit Okay der Eltern · Widerruf jederzeit · Preise nie Vapes, Alkohol oder Energy-Drinks.

## §68 Drehtag v3 · jeden Freitag 17–19 Uhr · 3 Challenges nach Priorität · Absage-Regel

| Thema | Regel |
|---|---|
| Termin | Jeden **Freitag 17–19 Uhr**. Vorschläge: die nächsten 3 Freitage (ab Freitag 17 Uhr zählt die nächste Woche). Feiertage (z. B. 25.12., 1.1.) sind gesperrt. |
| Ablauf in der App | 1. 3 Challenges in Reihenfolge ①②③ antippen → 2. Freitag wählen (mit Belegung je Challenge) → 3. mit/ohne Video + Gewinnstufe → senden. |
| Zuteilung | Der Laden teilt **eine** der 3 Challenges zu (Rang = Treue + 20 mit Video). „Nach Treue vergeben“ nimmt je Person die erste Challenge mit freiem Platz; sonst „Neu wählen“. |
| Wert | Hängt an der zugeteilten Challenge + Stufe (mit Video bis 25 €, ohne bis 5 €). Vor der Zuteilung zeigt die App die Spanne. |
| Am Freitag | Dreh ca. 10–25 Min., meist Warten. Theke: „Jetzt rufen 📣“ → Kunde sieht „Du bist dran!“, **solange die App offen ist** (kein Push; die App fragt am Drehtag alle 45 s nach). Vor Ort sagt das Personal, wie lange es dauert. |
| Absagen | Vor der Zusage: jederzeit, zählt nicht. Nach der Zusage: nur bis **16:30 Uhr** am Freitag (Server prüft), zählt als Absage. Nicht gekommen zählt auch. |
| Sperre | **3 Absagen/Nicht-Erscheinen = dauerhaft gesperrt** (Tabelle `sd_dreh_block`, je Konto). Ehrlich: Wer sein Konto löscht und neu anlegt, ist nicht mehr gesperrt – das lässt sich nur an der Theke (Gesicht/Karte) erkennen. |
| Server | `sd_dreh_request(p_day, p_prios, …)`, `sd_dreh_repick(p_id, p_prios, p_day)`, `sd_dreh_cancel`, `sd_dreh_mine` (inkl. strikes, blocked, fridays), `sd_dreh_slots()`, Admin: `sd_dreh_admin`, `sd_dreh_set(p_id, p_status, p_fmt, p_filmed, p_call)`, `sd_dreh_auto(p_day)`. |

## §69 Probemonat Drehtag · 4 Challenges · Teilnahme gratis

| Challenge | Inhalt | Gutschein mit Video (Leicht/Mittel/Profi) |
|---|---|---|
| 🌶️ Schärfster Chip | Hot-Chip-Leiter mit normalen Handels-Chips, 16+ – **kein** „schärfster Chip der Welt“ (Extrem-Chips: Behördenwarnungen, Krankenhausfälle bei Jugendlichen) | 3 / 5 / 10 € |
| 🍬 Sauer oder normal? | Errate, welchen Bonbon der Gegner gegessen hat | 5 / 10 / 15 € |
| 🐟 Stinkendster Fisch der Welt | Surströmming durchhalten, 16+ | 10 / 15 / 25 € |
| 📦 Die richtige Box | 1 aus 3/4/5 Boxen, nur eine hat den Gutschein | 5 / 10 / 20 € |

Ohne Video je 2 / 3 / 5 €. **Teilnahme gratis** im Probemonat. Begründung: Box und Bonbon sind (überwiegend) Zufall – Einsatz + Zufall + Gewinn = Glücksspiel (GlüStV) und ohne Erlaubnis verboten. Gebühren später höchstens für Ausdauer-Challenges (Chip, Fisch) und vorher rechtlich prüfen lassen. Ab Monat 2: neue Challenges, die beliebtesten bleiben (Maß: Anfragen je Challenge, Aufrufe der Videos).

### §69b Probemonat: ab 1 Stempel · volle Karte = 2-€-Gutschein
- Drehtag-Teilnahme im Probemonat schon ab **1 Stempel** (vorher 2 volle Karten). Client: `DT_STAMPS = 1`, `dtLocked()`; Server: `sd_dreh_request` lehnt nur noch ab, wenn `p_stamps < 1 und p_cards < 1` (Migration `sd_dreh_probemonat_ab_1_stempel`).
- Ehrlich: Stempel liegen weiterhin nur auf dem Gerät des Kunden, der Server prüft die gemeldete Zahl, nicht echte Einkäufe. Die Theke sieht Stempel/Karten je Anfrage und entscheidet bei der Zusage.
- Volle Stempelkarte = **Wertgutschein** über `S.settings.rewardMax` (Standard jetzt 200 = 2 €, einmalig von 3 € umgestellt per `st.rw2`). Texte über `rwG()` („2-€-Gutschein“). Wunsch-Snack bleibt optional: 2 € werden angerechnet, Rest zahlt der Kunde. Nicht für Vapes, Alkohol oder Energy-Drinks.
- Coin-Prämie „Gratis-Snack“ (250 Coins, `KK_REW`) ist davon getrennt und unverändert.

### §69c Challenges-Seite = die 4 Probemonat-Challenges
- `WK_CH` hat jetzt nur noch die 4 Challenges (gleiche ids wie Drehtage): 🍬 Sauer oder normal? (Stufe 1, 5-€-Gutschein), 📦 Die richtige Box (Stufe 2, 20-€-Gutschein, 1 aus 5), 🌶️ Schärfster Chip (Stufe 3, 16+, 10-€-Gutschein, Flammen-Rahmen), 🐟 Stinkendster Fisch der Welt (Stufe 4, 16+, 15-€-Gutschein, Eiserne Nase). Sieg = Gutschein oder 1 Stempel, wie bisher; Topf leer → Stempel.
- Teilnahme gratis (`ein`/`dir` = 0, `WK_FREE`): Box und Bonbon sind Zufall, mit Einsatz wäre es Glücksspiel. Frei ab 1 Stempel, 5 € Einkauf oder 2 Einladungen. Alle Preistexte (Karte, Sheet, Fair-Deal, Startseite, Theke, Lernseite/FAQ) zeigen im Gratis-Modus „gratis“; das Gebühren-System bleibt im Code für später.
- Gratis-Ergebnisse buchen `k: 'free'` statt `vid` (kein Gratis-Video verbraucht). Abzeichen „Probemonat-Champion“ (gold) = alle 4 besiegt. Stufen-Leiter und Pips zeigen 4 statt 6 Stufen.
- Nebenbei behoben: Prognose meldete bei Bestand 0 „reicht 1 Tag“, wenn heute als Ruhetag zählt – jetzt immer 0.

## §70 Glocke & Postfach 2.0
- Glocke: ruhiger Kirsch-Ton statt Gelb-Glow, Zähler-Badge, Ring-Welle nur bei neuer Meldung (aus bei „weniger Bewegung“).
- Postfach: Kopf mit „N neue Meldungen“, Filter Alle · Club · Challenges · Punkte (nur wenn > 1 Bereich), Gruppen Neu · Heute · Diese Woche · Früher, jede Meldung ist ein Knopf zur passenden Seite (Ich · Challenges · Wand). Gelesene Willkommens-Karte wird kompakt. Leer-Zustand mit Erklärung.
- Desktop (≥ 900 px): Seitenleiste rechts (440 px) statt Vollbreite. Attribut `data-ibc` (nicht `data-cat`, das gehört dem Sortiment-Filter).
- „2-€-Gutschein“ mit geschützten Bindestrichen (kein Umbruch).
- Gesamtplan bis produktionsreif: `MASTERPLAN-PRODUKTION.md`.

## §71 Wand neu: „Spiel um bis zu 25 €“ zuerst (Dez. 2026)
- Seitentitel jetzt „Spiel um bis zu 25 €.“ Ganz oben die Karte zu den Freitags-Challenges: Gutschein-Siegel „bis 25 €“, die 4 Challenges mit ihrem Höchstgewinn (Fisch 25 €, Box 20 €, Bonbon 15 €, Chip 10 €), Status (Noch x Stempel / Du bist dabei / angemeldet / gesperrt) und ein großer Knopf, der auf der Challenges-Seite direkt zu den Freitags-Challenges springt.
- Kleingedruckt ehrlich: bis 25 € nur mit Video, ohne Video bis 5 €; nicht für Vapes, Alkohol oder Energy-Drinks; Demo-Werte.
- Darunter „Was ist die Wand?“ in 3 Schritten (Punkte holen · Liga aufsteigen · Oben stehen); für Neue aufgeklappt, für Mitglieder zugeklappt. Ersetzt den „Was ist das?“-Knopf und das alte Klapp-Element unten.
- Danach wie bisher: dein Platz, Bestenliste, Turnierweg, Erfolge.

## §72 Startseite & Ich: „Spiel um bis zu 25 €“ überall vorn (Dez. 2026)
- Startseite: neue erste Karte `hm-play` (gleicher Baustein wie auf der Wand, `wkPlayHTML(true)`), Reihenfolge `play · promo · xmas · cats · rw · rail · wk · …`; die kleine Wand-Karte entfällt.
- `build.mjs`: `.wk-pl…`-Regeln bleiben im sofort geladenen CSS (sonst wäre die Karte auf der Startseite bis zum Nachladen ungestylt).
- Texte: Stempelkarte „bis zum 2-€-Gutschein“, Club-Tür „Challenges bis 25 € Gutschein“, Kopf-Unterzeile mit Freitags-Challenges.
- Ich: Merge-Marker in `app.css` entfernt (Heute-Kacheln wieder 3 Spalten), 3. Kachel führt zu den Freitags-Challenges.

## §73 Einfach-Modus & „Rechnet sich der Club?“ (Dez. 2026)
- Ziel: verständlicher und profitabler. Neue Einstellung `coins` (Standard **aus**) und `margin` (Rohmarge im Schnitt, Standard 35 %, 5–80).
- Coins aus = eine Treue-Währung: **Stempel** (6 Stempel = 2-€-Gutschein) plus **Freitags-Challenges bis 25 €**. Punkte bleiben nur für die Wand.
  - Kein Coin-Gutschrift beim Einkauf (`kkOrder` → 0), keine Coin-Plaketten auf Produkten, kein Coin-Chip im Ich-Kopf.
  - Ich-Wallet zeigt `kkSimpleHTML()`: Stempel-Ring „Noch N Stempel bis zum 2-€-Gutschein“ + Knopf „Freitags: Spiel um bis zu 25 €“.
  - Rundgang: Coin-Schritt wird durch „Freitags um bis zu 25 €“ ersetzt; Willkommens-Meldung, Feier-Chip, Adventskalender (gibt Punkte), FAQ (Coins-Kategorie ausgeblendet), Texte über `CLUB_GETS()`.
- Inhaber · Übersicht: neue Karte **„Rechnet sich der Club?“** (`roiPanel`): Club-Umsatz → Rohertrag (Marge), Kosten zum Einkaufspreis (eingelöste Stempel-Gutscheine, anteiliger Challenge-Topf, ggf. Coins ≈ 6 %), Quote vom Rohertrag mit Ampel (≤ 15 % gut, ≤ 25 % okay), Break-even-Satz („lohnt sich, wenn Mitglieder mindestens X % mehr kaufen“) und Wiederkehr der Club-Kund:innen. Zeigt, was Coins zusätzlich kosten würden. Demodaten sind als solche markiert.
- Einstellungen: „Rohmarge im Schnitt (%)“ und Schalter „Coins-Programm“ mit Kosten-Hinweis.
- Fehler behoben, bevor er live ging: `renderKK` überdeckte `me()` mit einer späteren `const me` (TDZ) – Einfach-Wallet jetzt in eigener Funktion; Selbsttest prüft das.

## §74 Punktesystem wieder an (Dez. 2026)
- Auf Wunsch des Inhabers: Coins (Punktesystem) sind wieder standardmäßig **an**, alles wie vor §73. Einmalige Umstellung `settings.cv = 2` schaltet sie auch auf Geräten wieder ein, die §73 schon gespeichert hatten; wer sie danach bewusst ausschaltet, behält „aus“.
- Der Einfach-Modus bleibt als Schalter in den Einstellungen; die Karte „Rechnet sich der Club?“ bleibt.
- Besprochene, aber **nicht** gebaute Ideen (Boarding-Pass, Comeback-Kette, VIP/Diamant-Pässe, Söm-Coins 1 €=1 Coin) sind verworfen bzw. offen.

## §75 2‑€‑Club + Marketing-Paket-Schalter (Dez. 2026)
- Leitsatz: **„Bei uns gibt’s immer 2 €.“** Neue Regeln (alles unter Händler → Einstellungen → „2‑€‑Club“ änderbar):
  - **Willkommen:** die ersten 3 Einkäufe bringen je einen 2‑€‑Gutschein fürs nächste Mal (ab 20 € Einkauf: 4 € ab 20 €).
  - **Danach Stempel:** 1 Stempel pro volle 10 € (ohne Vapes, Alkohol, Energy-Drinks, Pfand), höchstens 5 pro Einkauf, kein Tageslimit. 5 Stempel = 2‑€‑Gutschein ab 10 €; Rest-Stempel wandern auf die neue Karte.
  - **Comeback** nach 21 Tagen ohne Besuch (7 Tage gültig), **Geburtstag** (optional unter „Ich“ → Einstellungen, nur TT.MM.).
  - 1 Gutschein pro Einkauf, 14 Tage gültig, Erinnerung 3 Tage vorher (nur im App-Postfach, **keine SMS**). Monatsdeckel 300 € für Aktions-Gutscheine; volle Karten werden immer ausgegeben.
  - Gewinn je Gutschein = 10 € × 35 % − 2 € = **1,50 €** (Selbsttest prüft ≥ 1,50 €).
- Kunde: 2‑€‑Münze mit 5 Stempel-Slots (Einflug-Animation, Münze dreht sich bei voller Karte), Willkommens-Tickets 1/3 · 2/3 · 3/3, Gutschein-Tasche mit Restzeit-Ring, Hinweis „noch X € bis zum nächsten Stempel“.
- Theke: Betrag eingeben → Stempel, Gutschein-Anrechnung mit Mindesteinkauf- und Ablaufprüfung, „Kunde zahlt“, Willkommens-Hinweis.
- **Marketing-Paket** (Standard: an). Aus = Challenges, Drehtage und Wand verschwinden, Navigation nur Entdecken · Sortiment · Ich. Coins bleiben als Schalter (Standard: aus).
- Umstellung alter Geräte (`settings.c2 = 1`): Stempel auf höchstens 4 gekappt, offene Gutscheine bleiben gültig.
- Demo-Hinweis: Daten nur auf diesem Gerät, Postfach nur in der App.

## §76 Freunde werben mit Empfehlungscode (Dez. 2026)
- Jedes Mitglied hat einen festen Code aus Vorname + den letzten 3 Ziffern der Kartennummer, z. B. `SD-DARIU827` (Umlaute → AE/OE/UE). Groß/klein, Leerzeichen und Bindestrich egal.
- **Regel:** Eine neue Person nennt beim **ersten Einkauf ab 10 €** (ohne Vapes, Alkohol, Energy-Drinks, Pfand) den Code → **beide** bekommen einen 2‑€‑Gutschein (ab 10 €, 14 Tage). Kein eigener Code, nur einmal pro Neukund:in, höchstens 5 pro Werber:in und Monat, zählt zum Monatsdeckel. Abschaltbar unter Händler → Einstellungen → 2‑€‑Club.
- Rechnung: Gewinn je eingelöstem Empfehlungs-Gutschein = 10 € × 35 % − 2 € = 1,50 €; der erste Einkauf der neuen Person bringt zusätzlich ≥ 3,50 € Rohertrag.
- **Kunde (Ich → „Freunde werben“, auch in der Schnellnavigation):** Code mit Kopieren-Knopf, „Code teilen“ (Teilen-Menü oder Zwischenablage, mit Link `?ref=CODE`), QR-Code, 3 Schritte, Monatszähler, Liste der Geworbenen. Neue Mitglieder ohne Einkauf können einen Code vormerken; der Link `?ref=` merkt ihn automatisch.
- **Theke:** Option „Neues Mitglied – erster Einkauf“ (Vorname), Feld „Empfehlungscode“ (vorgemerkter Code wird vorausgefüllt), Live-Prüfung mit Grund (unbekannt, eigener Code, kein erster Einkauf, unter 10 €, Monatslimit). Die alte Checkbox „eingeladen von“ entfällt; Empfehlungen zählen bei eingeschaltetem Marketing-Paket weiter als verifizierte Einladung (Punkte).
- Postfach-Meldung für beide (nur App, keine SMS). Demo: alles auf diesem Gerät.

## §76b Freunde werben – Ausbau (Dez. 2026)
- **Teilen-Menü:** fertige Nachricht als Vorschau-Blase, Knöpfe WhatsApp (wa.me-Link), SMS (sms:-Link), Kopieren, „Mehr …“ (Systemmenü) bzw. QR-Code. Hinweis: Die Nachricht verschickt der Kunde selbst, die App sendet nichts.
- **Startseite:** Karte „2 € für dich, 2 € für deinen Freund“ mit Code, ein Tipp öffnet das Teilen-Menü (nach Mix Studio).
- **Ziele ohne Geld:** 1 „Erster Freund“, 3 „Crew“, 5 „Club-Botschafter:in“, 10 „Legende“ mit Fortschrittsbalken – kostet den Laden nichts.
- **Feier-Moment beim Werber:** Sobald jemand mit dem Code eingekauft hat (direkt nach der Buchung bzw. beim nächsten Öffnen von „Ich“): Münz-Explosion „+2 €“, Name, neuer Titel, Knopf „Noch jemanden einladen“. Einmal pro Empfehlung, mit „Weniger Bewegung“ ohne Animation.
- **Willkommen für Freunde:** Wer den Link `?ref=CODE` öffnet, sieht „Mia schenkt dir 2 €“ mit Code und 3 Schritten; der Code ist schon gemerkt.

## §77 Challenges einfach + Warteliste (Dez. 2026)
- **Weniger lesen:** Die Challenges-Seite zeigt oben nur das Wichtigste: 3 Fakten (Freitag 17–19 Uhr · Gratis im Probemonat · bis 25 € Gutschein), 4 Kacheln (Emoji, Name, „bis X €“, Stufe, ab 16) und 3 Schritte. Alles andere (Freitage & Plätze, Fortschritt, Fair Play, geheime Challenges) steckt in aufklappbaren Abschnitten; ob offen, merkt sich das Gerät.
- Gemessen (390 px, Demo): vorher 862 Wörter / 5626 px Höhe.
- **Warteliste statt Start (Standard):** Cockpit-Schalter „Challenges: erst Warteliste“ (an). Kund:innen sehen alles, der einzige Knopf ist „Auf die Warteliste“ (goldener Knopf mit Rakete, auch im Regel-Fenster einer Kachel). Keine Buchung, keine Platznummer, keine Personenzahl – nur „Startet bald · sobald genug dabei sind, geht’s los“.
- Beim Eintragen: optional Favoriten antippen → Raketen-Start-Animation, „Wir sagen dir Bescheid, sobald es losgeht“, Knopf „Freunde holen“ (Empfehlungscode, §76). Eingetragen: grüne Karte „Du bist auf der Warteliste“, Favoriten-Herzen auf den Kacheln, „Favoriten ändern“ / „Von der Liste runter“, Nachricht in der Glocke.
- **Ehrlich:** Der Eintrag liegt nur auf diesem Gerät – es wird nichts gesendet; das steht im Fenster. Eine echte Server-Warteliste (damit der Laden sieht, wer dabei ist) wäre der nächste Schritt.
- Haken weg im Cockpit = Challenges starten wie bisher (Drehtage, Anfragen).
- **Animation:** Rakete am Knopf schwebt; beim Tippen hebt sie ab (0,4 s), dann öffnet sich die Auswahl. Feier: Start mit Wackeln, Rauchwolken und Abgasstrahl, Warp-Sterne, Funken-Burst, danach schwebt sie mit goldenen Druckwellen. Bei „Bewegung reduzieren“ alles still.

## §78 Challenges-Warteliste auf dem Server (Dez. 2026)
- **Server (Supabase):** Tabelle `sd_wait` (ein Eintrag pro Mitglied, Favoriten, seit), RLS an, kein direkter Zugriff. Funktionen: `sd_wait_join(fav)` (eintragen/Favoriten ändern, nur bekannte Challenges), `sd_wait_leave()`, `sd_wait_mine()` (nur eigener Eintrag), `sd_wait_admin()` (nur Inhaber-Konto: Anzahl, neu in 7 Tagen, Favoriten-Zählung, Liste mit Club-Name, Kartennummer, Favoriten). SQL: `supabase/sd_wait.sql`.
- **App:** Angemeldet (ohne ?demo) geht der Eintrag an den Server; beim Öffnen der Seite wird er abgeglichen (höchstens alle 60 s). Nicht angemeldet: Eintrag bleibt auf dem Gerät, Hinweis „Melde dich im Club an, damit der Laden dich auf der Liste sieht“. Fehlt die Server-Funktion, fällt die App auf das Gerät zurück und sagt das.
- **Theke:** Karte „Challenges-Warteliste“ über den Drehtagen: Anzahl, neu in 7 Tagen, Lieblings-Challenges als Balken, alle Einträge aufklappbar. Ohne Inhaber-Konto nur Hinweis. Demo: Beispieldaten + eigener Eintrag, markiert.
- Die Kundschaft sieht weiterhin keine Personenzahl.

## §79 Lager raus, Sortiment neu + Admin-Masterplan 2.0 (Dez. 2026)
- Kein Lagerbestand mehr: Bestand, Mindestbestand, Wareneingang, Prognose, Nachbestell-Vorschlag, Lager-Benachrichtigungen und Lagerwarnungen im Tagesabschluss sind entfernt. Einkäufe und Gutscheine buchen nichts mehr ab.
- Händlerbereich „Produkte & Lager“ heißt jetzt **Sortiment**: pro Produkt ein Status **Da · Gerade weg · Ausgeblendet** (Schalter in der Liste, 3er-Auswahl im Detail), Filter mit Zahlen, Hinweisleiste „X Produkte gerade weg. Wieder da?“, Marge in der Tabelle, Mehrfachauswahl Da/Gerade weg/Ausblenden.
- Shop: „Im Laden verfügbar“ oder „Gerade weg“, kein „Nur noch N da“. „Gerade weg“ fehlt in Vorschlägen, Mix und Prämien.
- Befehlszeile: „Melon Soda weg“, „… ist wieder da“, „Sortiment“.
- Plan für die nächsten Schritte: `MASTERPLAN-ADMIN-2.md`.


## §80 Warteliste als eigene Seite im Händlerbereich (Dez. 2026)
- Neuer Menüpunkt **Warteliste** (Seitenleiste, Zahl = neue Einträge seit dem letzten Blick). Die Theke zeigt nur noch eine kurze Karte, die zur Seite führt; „Jetzt erledigen“ meldet neue Anmeldungen.
- Seite: Kennzahlen (auf der Liste, neu in 7 Tagen, beliebteste Challenge), Anmeldungen der letzten 14 Tage als Balken, Lieblings-Challenges als Filter, Suche nach Name/Karte, Liste mit Initialen, Karte, „vor X Tagen“, Neu-Markierung und Favoriten, „Namen kopieren“, CSV-Export.
- „Challenges starten“ mit Rückfrage (schaltet `chWait` aus) und „Zurück zur Warteliste“. Im Live-Modus ehrlicher Hinweis: gilt in dieser Version nur auf diesem Gerät.
- Echt: Daten aus `sd_wait_admin` (nur Inhaber-Konto). Migration `sd_wait_challenges_waitlist` ist am 21.12.2026 eingespielt; getestet in zurückgerollten Transaktionen (Eintragen filtert unbekannte Favoriten, Nicht-Inhaber bekommt „forbidden“, Inhaber sieht Name/Karte/Favoriten, anon darf nicht ausführen). Demo: 15 Beispiel-Einträge + eigener Eintrag, klar als Beispieldaten markiert (auch in der CSV).
