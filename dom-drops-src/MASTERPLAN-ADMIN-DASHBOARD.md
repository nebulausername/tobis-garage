# Masterplan · Admin-Dashboard & Benachrichtigungen (E-Mail, SMS, App)

Stand: Dezember 2026 · Stufe 1 der Nachrichten-Zentrale ist umgesetzt (Abschnitt 9), alles andere ist Plan.
**Hinweis (§79):** Das Lager (Bestand, Prognose, Nachbestellen) ist entfernt. Nachfolger: `MASTERPLAN-ADMIN-2.md`.
Baut auf: `06-biz.js` (Übersicht, Theke, Lager, Kundenclub, Einstellungen), `06f-bizx.js` (Tagesabschluss, Wand-Bildschirm), `04e-dreh.js` (Drehtage), MASTERPLAN-PUNKTE-CHALLENGES.

## 0 · Leitidee

**Das Dashboard soll dem Inhaber Arbeit abnehmen, nicht welche machen.**
Drei Fragen müssen in 5 Sekunden beantwortet sein:
1. **Was muss ich jetzt tun?** (Anfragen, Drehtage, Nachbestellen)
2. **Läuft der Laden?** (Umsatz, Einkäufe, Ziele)
3. **Wen erreiche ich wie?** (App, E-Mail, SMS – automatisch, rechtssicher, mit Kostenkontrolle)

---

## 1 · Befund

| Bereich | Heute | Lücke |
|---|---|---|
| Übersicht | Umsatz, Ziele, KI-Hinweise, Diagramme | Keine „Jetzt erledigen“-Liste ganz oben, Hinweise sind über die Seite verteilt |
| Theke | Einkauf buchen, Challenge-Anfragen, Drehtage, Topf | Lange Seite, auf dem Handy viel Scrollen |
| Lager | Bestand, Prognose, Nachbestell-Vorschlag | Vorschlag führt nicht zu einer Bestellung (Liste/Mail an Lieferant) |
| Kundenclub | Mitglieder, Abwanderungs-Risiko, Win-back | Win-back ohne Kanal: man kann niemanden erreichen |
| Mitteilungen | Glocke nur in der App | **Kein E-Mail, keine SMS**, nichts erreicht den Inhaber außerhalb der App |
| Einstellungen | Geschäft, Theke, Ziele, Club | Keine Rollen (Inhaber vs. Aushilfe), keine Benachrichtigungs-Regeln |

Vorhandene Bausteine: Supabase-Projekt (Konten, Drehtage per `sd_*`-RPCs), eine Versand-Funktion aus dem Vorgängerprojekt (`supabase/functions/send-messages`, Warteschlange + Resend/Twilio). Darauf baut Stufe 2 auf.

---

## 2 · Informationsarchitektur (neu)

| Navigation | Inhalt | Für wen |
|---|---|---|
| **Heute** (Übersicht) | Jetzt-erledigen-Liste, Live-Umsatz, Tagesziele, Kurz-KI | Inhaber, Aushilfe |
| **Theke** | Einkauf buchen, Scanner, Anfragen, Drehtage | Aushilfe |
| **Lager** | Bestand, Prognose, Bestell-Liste | Inhaber |
| **Club** | Mitglieder, Segmente, Win-back, Challenges & Topf | Inhaber |
| **Nachrichten** ✅ neu | Automationen, Texte, Kanäle, Warteschlange, Verlauf | Inhaber |
| **Berichte** | Tagesabschluss, Monat, Challenge-Bilanz, CSV | Inhaber |
| **Einstellungen** | Geschäft, Club, Team & Rollen, Kanäle verbinden | Inhaber |

Mobil (untere Leiste, 5 Plätze): Heute · Theke · Lager · Club · Mehr. „Mehr“ öffnet ein Blatt mit Nachrichten, Berichte, Einstellungen.

---

## 3 · „Heute“: Jetzt-erledigen-Liste (Inbox-Prinzip)

Ganz oben, eine Karte pro Aufgabe, sortiert nach Dringlichkeit, jede mit **einem** Knopf:

| Aufgabe | Knopf | Erledigt, wenn |
|---|---|---|
| Kunde wartet an der Theke | „Zur Theke“ | gebucht |
| Challenge-Anfrage | „Termin geben“ | Termin gesetzt → Kunde bekommt Nachricht |
| Drehtag morgen voll / nicht voll | „Liste ansehen“ | bestätigt |
| Produkt reicht < 3 Tage | „Auf Bestell-Liste“ | auf Liste |
| Gutschein läuft heute ab | „Info senden“ | gesendet |
| Ungewöhnlicher Umsatz | „Ansehen“ | gelesen |

- Wischen nach rechts = erledigt, nach links = später (2 Std.). Das Wischen gibt es schon in der Theke (`06e-biztouch.js`).
- Leerer Zustand: „Alles erledigt. 🎉“ mit Tagesziel-Ring.
- Zähler „3 offen“ im Seitentitel und auf dem App-Symbol (Badge API).

---

## 4 · Benachrichtigungen: das System

### 4.1 Kanäle

| Kanal | Wofür | Kosten | Stärke |
|---|---|---|---|
| **In-App** (Glocke/Postfach) | alles | 0 € | sofort, schon da |
| **Web-Push** (PWA) | Kunde: Termin, Gutschein · Team: Anfrage | 0 € | erreicht auch bei geschlossener App |
| **E-Mail** | Bestätigungen, Tagesabschluss, Newsletter | ≈ 0 € (bis ca. 3.000/Monat bei den gängigen Anbietern kostenlos) | ausführlich, archivierbar |
| **SMS** | nur Wichtiges und Zeitkritisches | ≈ 6–9 ct je 160 Zeichen | wird fast immer gelesen |

**Regel „billigster Kanal zuerst“:** Hat jemand die App mit Push, bekommt er Push statt SMS. SMS nur, wenn kein Push möglich ist oder es zeitkritisch ist (Drehtag morgen, Team-Alarm).

### 4.2 Auslöser-Matrix (Startwerte, im Dashboard schaltbar)

**An Kundschaft**

| Auslöser | Art | App | E-Mail | SMS | Wann |
|---|---|---|---|---|---|
| Challenge-Termin bestätigt | Service | ✓ | ✓ | – | sofort |
| Drehtag zugesagt | Service | ✓ | ✓ | ✓ | sofort, Erinnerung 3 Std. vorher |
| Stempelkarte voll | Service | ✓ | ✓ | – | sofort |
| Gutschein läuft ab | Service | ✓ | ✓ | – | 7 Tage vorher, einmal |
| Favorit wieder da | Werbung | ✓ | – | – | nur mit Einwilligung, max. 1×/Woche |
| Wir vermissen dich | Werbung | ✓ | – | – | 30 Tage ohne Besuch, max. 1×/Quartal |
| Neue Challenge / Aktion | Werbung | ✓ | ✓ | – | Newsletter, max. 2×/Monat |

**An dich & Team**

| Auslöser | App | E-Mail | SMS |
|---|---|---|---|
| Neue Challenge-Anfrage | ✓ | – | ✓ (nur Öffnungszeit) |
| Drehtag-Anfrage | ✓ | ✓ (Sammel-Mail) | – |
| Lager wird knapp | ✓ | ✓ | – |
| Tagesabschluss | – | ✓ (20:15) | – |
| Ungewöhnlicher Umsatz | ✓ | – | ✓ |
| Gewinn-Topf < 20 % | ✓ | ✓ | – |

### 4.3 Regeln (Schutz für Kundschaft und Geldbeutel)

- **Ruhezeit SMS 21–9 Uhr** für Kundschaft. Team-Alarme dürfen durch.
- **Werbe-Limit** pro Person und Monat (Standard 2), über alle Kanäle zusammen.
- **Doppelte vermeiden:** gleicher Auslöser, gleiche Person, 24 Std. → nur einmal.
- **Monatsbudget SMS** (z. B. 10 €). Bei 80 % kommt ein Hinweis, bei 100 % gehen nur noch Team-Alarme per SMS.
- **Absendername** „SDrinks“ (max. 11 Zeichen, nur Buchstaben und Ziffern).
- **SMS-Länge im Blick:** Zähler im Editor (GSM-7: 160 Zeichen, Emoji/Sonderzeichen: nur 70). Warnung ab 2 Teilen, weil jeder Teil kostet.

### 4.4 Recht (Hinweise, keine Rechtsberatung, vor Start prüfen lassen)

- **Service-Nachrichten** (Termin, Gutschein, Karte voll) gehören zum Vorgang, den die Person selbst angestoßen hat. Sie brauchen keine Werbe-Einwilligung, nur die Kontaktdaten aus dem Konto.
- **Werbung** per E-Mail oder SMS nur mit **ausdrücklicher Einwilligung** (UWG § 7). Bei E-Mail mit **Double-Opt-in** (Bestätigungs-Link), Einwilligung protokollieren (Zeit, Text, IP-Kürzel).
- **Abmeldung** mit einem Klick (Link in jeder Werbe-Mail, „STOP“ bei SMS). Gilt sofort für alle Werbe-Auslöser.
- **Minderjährige:** keine Werbe-SMS unter 16. Service-Nachrichten sind okay.
- **Vapes:** nie in Nachrichten, nie als Aktion, nie im Newsletter. Das ist eine harte Regel im Code.
- **Datenschutz:** Telefonnummer und E-Mail nur im Konto (Supabase, EU). Auftragsverarbeitungs-Vertrag (AVV) mit den Anbietern. Die Datenschutzerklärung nennt die Anbieter.

### 4.5 Technik (Stufe 2)

```
App/Theke ──(Ereignis)──▶ Supabase: sd_events
                              │  Trigger / Cron
                              ▼
                      sd_outbox (Warteschlange)
                      Regeln: Einwilligung, Ruhezeit, Limit, Doppelte, Budget
                              │
                 Edge Function „sd-send“ (alle 1 Min.)
                 ├── E-Mail-Anbieter (API)
                 ├── SMS-Anbieter (API)
                 └── Web-Push (VAPID)
                              │
                      Status zurück: gesendet / zugestellt / Fehler / abgemeldet (Webhook)
```

- **Tabellen:**
  - `sd_contact` (Nutzer, E-Mail bestätigt?, Telefon bestätigt?, Push-Abo)
  - `sd_consent` (Art, Kanal, erteilt/entzogen, Zeitpunkt, Wortlaut-Version)
  - `sd_outbox` (Auslöser, Kanal, Empfänger, Text, Status, Kosten)
  - `sd_msg_rules` (die Schalter aus dem Dashboard)
- **Sicherheit:** Schlüssel der Anbieter nur als Supabase-Secrets, nie in der App. Senden darf nur die Funktion (Service-Rolle). Das Dashboard liest nur Status und Zähler.
- **Anbieter-Vorschlag** (EU-Daten bevorzugt):
  - E-Mail: Brevo (EU) oder Resend (EU-Region). Die vorhandene Funktion spricht schon Resend.
  - SMS: seven.io (Deutschland) oder Twilio. Twilio ist schon vorbereitet.
  - Bird ist ebenfalls möglich (E-Mail und SMS aus einer Hand).
  - Preise vor Vertrag prüfen.
- **Telefonnummer bestätigen:** einmaliger SMS-Code beim Hinterlegen. Verhindert Tippfehler und fremde Nummern.

### 4.6 Kosten-Beispiel (Annahmen)

330 Mitglieder, 30 % mit SMS-Einwilligung, Startwerte aus 4.2:
- Rund 50 SMS pro Monat ≈ **4 €**.
- E-Mails ≈ 0 € (unter der Gratis-Grenze).
- Web-Push 0 €.

Das Dashboard rechnet live mit („SMS-Kosten / Monat“).

---

## 5 · UX & UI: Verbesserungen fürs ganze Dashboard

1. **Ein Knopf pro Karte.** Jede Hinweiskarte führt zu genau einer Handlung (siehe 3).
2. **Befehlszeile (Strg K) überall.** Gibt es schon. Ergänzen: „Nachricht an …“, „SMS-Kosten“, „Auslöser …“.
3. **Mobil zuerst für die Theke:** große Treffer (≥ 44 px), Einkauf in 2 Taps, Ergebnis-Knöpfe groß. Die Theke bleibt eine Spalte.
4. **Desktop für den Inhaber:** zwei Spalten (Liste links, Detail/Editor rechts, klebt beim Scrollen). So ist die Nachrichten-Seite schon gebaut.
5. **Leere Zustände erklären, was zu tun ist**, statt „keine Daten“.
6. **Rückgängig statt Nachfragen.** Gibt es schon (`undoAct`). Für Schalter in Nachrichten ebenso.
7. **Ehrliche Status-Schilder:** „Live“, „Bald“, „Demo-Wert“, „nicht versendet“. Nichts tut so, als wäre es verbunden.
8. **Rollen:**
   - Aushilfe sieht Theke und Heute.
   - Inhaber sieht alles.
   - Wechsel per PIN.
9. **Barrierefreiheit:** Schalter als `role=switch`/`aria-pressed`, Live-Regionen für Zähler, Kontrast ≥ 4,5:1, reduzierte Bewegung respektiert.
10. **Leistung:** Der Händlerteil lädt weiter erst bei Bedarf (`biz.js`). Die Kunden-App wird nicht größer.

---

## 6 · Kennzahlen (woran wir Erfolg messen)

| Ziel | Messgröße | Zielwert |
|---|---|---|
| Weniger verpasste Anfragen | Zeit bis zur Antwort auf eine Challenge-Anfrage | < 2 Std. |
| Weniger No-Shows am Drehtag | Anteil erschienen | > 85 % (mit SMS-Erinnerung) |
| Gutscheine werden genutzt | Einlösequote vor Ablauf | +20 % |
| Rückkehr | Win-back-Quote 30 Tage | > 15 % |
| Kosten im Griff | SMS-Kosten / Monat | < Budget |
| Vertrauen | Abmelderate Werbung | < 2 % pro Monat |

---

## 7 · Fahrplan

| Stufe | Inhalt | Status |
|---|---|---|
| **1** | Nachrichten-Zentrale: Kanäle, Auslöser-Schalter (Kunde/Team, Service/Werbung), Text-Editor mit Platzhaltern, Live-Vorschau SMS/E-Mail/App, SMS-Zähler und Kosten, Regeln (Ruhezeit, Werbe-Limit, Absender, Team-Kontakt), Test-Warteschlange | ✅ umgesetzt |
| **2** | Versand: Tabellen, Edge Function, Anbieter-Anbindung, Einwilligungen in der Kunden-App (Ich → „Benachrichtigungen“), Telefon-Bestätigung, Double-Opt-in | Plan |
| **3** | Auslöser automatisch: Challenge-Termin, Drehtag, Karte voll, Gutschein, Lager, Tagesabschluss | Plan |
| **4** | „Heute“-Inbox, Rollen & PIN, Bestell-Liste für Lieferanten | Inbox + Bestell-Liste ✅ · Rollen & PIN offen |
| **5** | Web-Push, Newsletter-Editor mit Zielgruppen (Segmente aus dem Kundenclub), Berichte zu Öffnungen und Abmeldungen | Plan |

---

## 8 · Offene Entscheidungen

1. Welcher E-Mail- und welcher SMS-Anbieter? (Empfehlung: Brevo + seven.io, oder die schon vorbereiteten Resend + Twilio.)
2. SMS-Monatsbudget? (Vorschlag 10 €.)
3. Welche Handynummer und welche E-Mail bekommen die Team-Nachrichten?
4. Soll es Werbe-Nachrichten (Newsletter) überhaupt geben, oder vorerst nur Service-Nachrichten?

---

## 9 · Umgesetzt: Stufe 1 (Nachrichten-Zentrale)

- **Neue Seite „Nachrichten“** im Händlerbereich (`v3/js/06h-msg.js`, Teil von `biz.js`). Einstieg über die Seitenleiste und, auf dem Handy, über „Mehr“ → Einstellungen → „Nachrichten-Zentrale“.
- **Kanal-Kacheln:** In-App „Live“, E-Mail und SMS „Bald · Stufe 2“.
- **Kennzahlen:** erreichbar per E-Mail/SMS, Werbung erlaubt (als Demo-Werte gekennzeichnet), geschätzte SMS-Kosten pro Monat (live aus den Schaltern).
- **Automationen:**
  - 10 Auslöser (6 an Kundschaft, 4 ans Team), Schilder „Service“ bzw. „Werbung · nur mit Einwilligung“.
  - Pro Auslöser drei Kanal-Schalter (App/E-Mail/SMS).
- **Text-Editor:**
  - Betreff und Nachricht, Platzhalter-Knöpfe ({name}, {datum} …).
  - Live-Vorschau als SMS auf dem Handy, als E-Mail mit Kopf und Abmelde-Zeile bei Werbung, als App-Mitteilung.
  - SMS-Zähler nach GSM-7/Unicode mit Teilen und Kosten.
  - Speichert beim Tippen, „Standardtext“ setzt zurück.
- **Regeln:** SMS-Ruhezeit, Werbe-Limit pro Monat, Absendername (geprüft), Inhaber-E-Mail und -Handy (geprüft).
- **Warteschlange:** „Test in Warteschlange“ zeigt, was rausgehen würde. Jeder Eintrag steht dort als „nicht versendet“.
- Gespeichert wird in `S.settings.msg` auf diesem Gerät. Versendet wird nichts.

## 10 · Umgesetzt: Stufe 1.5 (Nachrichten-Zentrale v2)

- **Profile auf einen Klick:**
  - „Sparsam“: nur App, keine Werbung, 0 €.
  - „Empfohlen“: die Standardwerte.
  - „Volle Reichweite“: Service über alle Kanäle, Werbung nie per SMS.
  - Die Hinweis-Meldung zeigt, wie sich die SMS-Kosten ändern, mit „Rückgängig“.
- **Text-Check** live beim Tippen.
  - Sperrt den Test (rot) bei:
    - Vape-Begriffen (harte Regel),
    - unbekannten Platzhaltern,
    - leerem Text.
  - Hinweise (gelb) bei:
    - fehlendem {name},
    - mehr als 1 SMS-Teil,
    - fehlendem Ladennamen in der SMS,
    - fehlendem Betreff.
- **SMS-Budget** (5/10/20/50 €) mit Balken: grün, ab 80 % gelb, ab 100 % rot mit dem Hinweis „dann nur Team-Alarme per SMS“.
- **Vorschau „So fragt die App die Kundschaft“:**
  - Service-Kanäle sind an.
  - Werbung bleibt aus, bis man selbst zustimmt (Double-Opt-in).
  - Unter 16 keine Werbe-SMS, nie Vapes.
- **Neue Auslöser passend zum 2-€-Club:**
  - Willkommen im Club,
  - Drehtag-Erinnerung (3 Std. vorher),
  - Geburtstag (Werbung, nur mit Einwilligung).
  - Die Texte nennen den {wert}-Gutschein statt Gratis-Snack und erwähnen keine Challenge-Gebühr mehr.
- **Self-Test** +3: SMS-Zähler (GSM/Unicode/€) und Text-Check.

## 11 · Umgesetzt: Stufe 4a („Jetzt erledigen“ + Bestell-Liste)

- **Ganz oben in der Übersicht** (`v3/js/06i-today.js`, Teil von `biz.js`): eine Karte pro Aufgabe, sortiert nach Dringlichkeit, jede mit genau einem Haupt-Knopf.
  - Stufen mit Farbe am Rand: **Jetzt** (rot), **Heute** (gelb), **Bald** (lila), **Info**.
  - Aufgaben aus echten (Demo-)Daten:
    - Kunde an der Theke eingecheckt („Zur Theke“),
    - offene Challenge-Anfragen,
    - Drehtag in den nächsten 2 Tagen mit offenen Anfragen („Plätze vergeben“),
    - Gutschein läuft heute/morgen ab („Erinnerung senden“ legt die Nachricht mit echtem Namen, Code und Datum in die Warteschlange, nicht versendet),
    - Produkt reicht laut Prognose ≤ 3 Tage („Auf Bestell-Liste“ mit der vorgeschlagenen Menge),
    - weitere Produkte unter Mindestbestand,
    - ungewöhnlicher Umsatz,
    - SMS-Kosten über Budget,
    - Mitglieder, die länger nicht da waren.
- **Erledigen:** nach rechts wischen = erledigt (für heute), nach links = später (2 Std.). Dasselbe per Knopf (✓ / Uhr), mit „Rückgängig“.
- Zähler „N offen“ (Live-Region), Ring „heute erledigt“, App-Symbol-Zähler (Badge API, wo unterstützt). Mehr als 4 Aufgaben: „Alle N zeigen“.
- Leerer Zustand: „Alles erledigt. 🎉“ mit Anzahl der heute geschafften Aufgaben.
- **Bestell-Liste:** Mengen mit − / +, „Für Lieferanten teilen“ (Teilen-Menü am Handy, sonst in die Zwischenablage, z. B. für WhatsApp) mit Ladenadresse, „Leeren“ mit Rückgängig.
- Gespeichert in `S.settings.today` auf diesem Gerät; Erledigt von gestern und abgelaufenes „Später“ räumen sich selbst auf.
- **Self-Test** +5: Sortierung, Erledigt, Aufräumen, Lieferanten-Text, Gutschein-Erinnerung mit echten Daten.
