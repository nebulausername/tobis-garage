# Masterplan „Mein Bereich 2.0“: Kunden-Dashboard mit QR-Code anzeigen und scannen

Nachfolger von `MASTERPLAN-HOME-WOW.md` (W0–W7; Bilanz in `PLAN-v4.md` Abschnitte 33–34).

**Ziel:** „Mein Bereich“ (`#pg-profil`, `renderMe()` in `v3/js/04-pages.js`) wird das persönliche Cockpit der Kundin. Sie sieht auf einen Blick, was jetzt zu tun ist. Ihre Codes (Abholung, Club-Karte, Gutschein) zeigt sie mit einem Tipp. Mit der Handykamera scannt sie QR-Codes im Laden.

**Nicht Ziel:**
- Händlerbereich, Shop oder Startseite neu gestalten;
- echte Konten, echter Versand oder echte Zahlung.

Die App bleibt eine Demo auf diesem Gerät. Alles, was in der Wirklichkeit einen Server bräuchte, ist im Text als „Demo · auf diesem Gerät“ beschriftet.

---

## 0 · Leitidee: „Dein Code, ein Tipp“

Ein Kunden-Dashboard beantwortet in dieser Reihenfolge drei Fragen:

1. **Was ist jetzt dran?** Abholung, Prämie bereit, Aktion läuft ab.
2. **Was zeige ich an der Theke?** Den richtigen Code, groß, hell, ohne Suchen.
3. **Was habe ich davon?** Stempel, Kronkorken, gespart, Stufe.

Daraus folgen vier Regeln:

| Regel | Bedeutung |
|---|---|
| **Eine Hauptkarte oben** | Die „Jetzt-Karte“ wechselt nach Zustand: Abholbereit > In Vorbereitung > Prämie bereit > Gutschein > Aktion > leer (Vorschlag). Es gibt nie zwei Hauptkarten. Das ist dieselbe Rangfolge wie beim Hauptlicht auf der Startseite. |
| **Ein Code-Sheet für alle Codes** | Abholcode, Club-Karte und Gutschein öffnen dieselbe Vollbild-Ansicht mit Wischen zwischen den Codes. Es gibt nicht drei verschiedene Dialoge. |
| **Scannen ist ein Werkzeug, kein Spielzeug** | Der Scan-Knopf sitzt an einer festen Stelle: in der Kopfzeile von „Mein Bereich“ und im Code-Sheet. Jeder Scan endet in einer klaren Handlung oder einer klaren Erklärung. |
| **Ehrlich** | Ein Scan im Laden kann in der Demo keinen Stempel „echt“ buchen. Statische Codes sind fälschbar. Was ein Server prüfen müsste, steht dabei. |

---

## 1 · Ausgangslage (aus dem Code gelesen)

| Thema | Stand | Wo |
|---|---|---|
| Aufbau | Profil-Hero (Avatar mit Stempelring, Stufe, 3 Kennzahlen), 4 Schnellaktionen, 2 Spalten: aktive Abholung, Smart-Picks, Bestellungen · Vorteile, Einstellungen, Händler | `renderMe()` |
| QR anzeigen | Abholcode-QR im Ticket (`SD DEMO <Code>`), Club-QR auf der Club-Karte (`SD CLUB <Nr>`). Beides an verschiedenen Stellen, unterschiedlich groß, keine Hell-Ansicht. | `05-cart.js` (Ticket), `04-pages.js` (`cardBack`) |
| QR scannen | Nur im Händlerbereich: BarcodeDetector, sonst jsQR im Worker (`/qr-scan.js`, 46 KB gzip, lädt erst beim Öffnen). Kamera-Fehler werden verständlich erklärt. | `06g-scan.js` |
| Gutscheine | Datenmodell `S.vouchers` (available/reserved/redeemed). Im Profil nicht sichtbar. | `01-core.js` |
| Bestellungen | Liste mit 6 Einträgen, „Nochmal“ nur für die letzte | `renderMe()` |
| Händler-Einträge | Stehen im Kunden-Dashboard („Für Händler“). Das stört Kundinnen. | `renderMe()` |

Messwerte (Lighthouse, Tastatur, axe, Wege in Tipps) werden in **K0** frisch erhoben und nicht geschätzt.

---

## 2 · Informationsarchitektur (neu)

```
Mein Bereich
├─ Kopfzeile: Avatar · „Hallo, Darius“ · [Scannen] [Meine Codes]
├─ Jetzt-Karte (genau eine, nach Rang)
├─ Wallet-Leiste: Abholcode · Club-Karte · Gutscheine (wischbar, je ein Tipp → Code-Sheet)
├─ Fortschritt: Stempelring · Kronkorken · Stufe · gespart (eine Zeile, antippbar)
├─ Bestellungen: Zeitachse (offen oben), je „Nochmal“, „Code“, „Details“
├─ Für dich: Smart-Picks · Favoriten · gespeicherte Mixe
└─ Einstellungen & Hilfe (eingeklappt)
    └─ Händlerbereich → nur hier, klein, unten
```

**Daumenzone (390 px):** Scannen und „Code zeigen“ liegen im unteren Drittel. Dafür gibt es eine schwebende Leiste über der Navigation, sobald die Kopfzeile aus dem Bild scrollt.

---

## 3 · Phasen

### K0 · Grundlinie und Aufräumen
- Messen und als Grundlinie festhalten:
  - Lighthouse 7× abwechselnd mit dem aktuellen Stand;
  - gzip;
  - axe;
  - Tastaturweg;
  - Tipps bis „Code an der Theke zeigen“ aus jedem Tab.
- „Für Händler“ und „Demo zurücksetzen“ in den eingeklappten Bereich „Einstellungen & Hilfe“ verschieben.
- Gemeinsame Bausteine anlegen:
  - `codeSheet()` für alle Codes;
  - `scanCore` aus `06g-scan.js` herausgelöst (Kamera, Engine, Fehlertexte), damit Händler und Kunde denselben Scanner nutzen. Keine zweite Kopie.
- **Abnahme:**
  - Händler-Scanner verhält sich unverändert (`p55cam` 14/14);
  - gzip ≤ Grundlinie + 0,5 KB.

**Stand (K0 erledigt, angepasst):**
- Scanner-Kern `/scan-core.js` (1,5 KB gzip) für Händler und Kunde.
- Grundlinie gemessen (`PLAN-v4.md` Abschnitt 35).
- „Für Händler“ bleibt auf Wunsch des Inhabers, wie es war.
- `codeSheet()` kommt in K1.

### K1 · Code-Sheet: QR-Code anzeigen auf Expertenniveau
Vollbild-Sheet (Dialog mit Fokusfalle), wischbar zwischen bis zu drei Karten:

| Karte | Inhalt | Kodierung |
|---|---|---|
| Abholcode | großer QR + `SD-4827` in Mono, 40 px, Status, Abholzeit, „18+ Ausweis“, falls nötig | `SD DEMO SD-4827` (wie heute) |
| Club-Karte | QR + Kundennummer, Stempel x/6 | `SD CLUB 4711 0827` (wie heute) |
| Gutschein | QR + Prämie, gültig bis | neu: `SD RW <id>` |

**Theke-tauglich:**
- QR auf reinem Weiß, Ruhezone ≥ 4 Module, Fehlerkorrektur M, mindestens 240 px breit.
- Der Code ist darunter immer zusätzlich als Text lesbar.
- **Helligkeit:** Die Seite zeigt das Sheet weiß auf Weiß, der Rest wird abgedunkelt. Den Bildschirm aufzuhellen kann eine Web-App nicht steuern; der Hinweis „Bildschirm heller stellen“ erscheint einmalig.
- **Bildschirm an:** Wake Lock, solange das Sheet offen ist (wie im Theke-Modus). Wo das nicht geht, steht es ehrlich dabei.

**Zugang:**
- ein Tipp aus der Jetzt-Karte, der Wallet-Leiste, dem Ticket;
- lange auf das Profil-Tab drücken;
- App-Kurzbefehl „Code zeigen“ im Manifest (`shortcuts`) → `/#code`.

**Offline:** Der Code ist im Zustand gespeichert und funktioniert ohne Netz. Das wird mit `sploff`-artigem Test geprüft.

**Bewegung:** Das Sheet fährt per `transform` hoch. Ein dezenter Glanzlauf über den Rand läuft einmal, nie über den QR selbst (Lesbarkeit). Bei „Weniger Bewegung“ ist alles statisch.

**Abnahme:**
- Der Händler-Scanner liest den angezeigten QR in der Demo bei 390 px. Gemessen wird die Zeit vom Öffnen bis zur Erkennung.
- Kontrast Text ≥ 7 : 1.
- „Code zeigen“ aus jedem Tab in ≤ 2 Tipps.

### K2 · Scanner für Kunden: QR-Code scannen
Gleicher Kern wie der Händler-Scanner. Eigenes Kunden-Overlay mit Sucher, Taschenlampe (wo `torch` geht), „Code eintippen“ als gleichwertigem Weg und Haptik bei Treffer.

**Was ein Kunde scannen kann:**

| QR im Laden | Inhalt | Ergebnis in der App |
|---|---|---|
| **Ich-bin-da** an der Tür/Theke | `SD HERE` | Markiert die offene Abholung als „Ist da“ (gibt es schon über `data-here`). Der Laden sieht das an der Theke. Demo · auf diesem Gerät. |
| **Regal-/Produkt-QR** | `SD P <produkt-id>` | Öffnet die Produktseite mit „In die Tüte“. Vapes: nur mit Altersabfrage, keine Werbung, keine Empfehlung. |
| **Aktions-Plakat** | `SD PROMO <id>` | Zeigt die Aktion, wenn sie gültig ist. Abgelaufene Aktionen werden erklärt, nicht still ignoriert. |
| **Freundes-Club-Karte** | `SD CLUB …` | Erklärt: „Das ist eine Club-Karte. Codes von anderen kannst du nicht übernehmen.“ Kein Datenleck. |
| Fremder QR / URL | alles andere | „Kein Code von Sömmerda Drinks.“ Fremde Links werden nie automatisch geöffnet. |

- **Kein Stempel per Scan.** Ein statischer Laden-QR ließe sich fotografieren und beliebig oft nutzen. Stempel gibt es weiter nur bei der Übergabe an der Theke. Das steht im Plan als bewusste Entscheidung mit Begründung.
- **Datenschutz:** Kamerabilder bleiben im Gerät (Worker), nichts wird gespeichert oder gesendet. Der Satz steht im Overlay.
- **Laden der Engine:** `/qr-scan.js` erst beim ersten Tipp auf „Scannen“. Bei Absicht (Finger auf dem Knopf) wird sie vorgewärmt wie beim Händlerbereich. Startseite und LCP bleiben unberührt.
- **Abnahme:**
  - Je Code-Typ ein Playwright-Test mit Fake-Kamera (`--use-file-for-fake-video-capture`).
  - Fehlerfälle wie beim Händler: Kamera verweigert, keine Kamera, belegt, kein QR-Support.
  - INP beim Öffnen < 200 ms bei 4× CPU.

**Stand (vorgezogen, nur Theke-Code):**
- Die Theke zeigt `SD HERE`; die Kundin scannt selbst → „Ist da“ + eigener Abholcode groß.
- Getestet mit `k2scan` 21/21 (Fake-Kamera 864 ms).
- Produkt- und Aktions-QR noch offen.

### K3 · Jetzt-Karte und Wallet-Leiste
- **Jetzt-Karte:**
  - Rangfolge siehe Regel 1.
  - Eine Zeile Status, eine Handlung.
  - Bei „Abholbereit“: grüne Karte, Puls (einzige Dauerschleife), Code direkt darauf.
- **Wallet-Leiste:**
  - Karten im Kreditkarten-Format (85,6 : 54), Scroll-Snap.
  - Die Club-Karte nutzt den vorhandenen Kippeffekt (`tiltCard`).
  - Gutscheine aus `S.vouchers` erscheinen hier erstmals für die Kundin.
- **Leerzustand:** „Noch nichts zum Zeigen“ mit genau einem Vorschlag („Tüte packen“ oder Smart-Pick).
- **Abnahme:**
  - Für jeden Zustand ein Bild bei 390/768/1440 (hell und „Weniger Bewegung“).
  - Genau 1 Hauptkarte (Test analog `pw1`).

### K4 · Bestellungen als Zeitachse
- Offen oben mit Fortschrittsband: Eingegangen → Angenommen → Vorbereitet → Abholbereit. Die Zeiten kommen aus `history`.
- Jede Bestellung: „Nochmal“ (prüft Bestand, meldet Fehlendes), „Code“, „Details“ (Positionen, Pfand, Rabatt).
- Filter: Offen · Abgeholt · Storniert. Monatsgruppen ab 7 Einträgen.
- Beleg als druckbare Ansicht. Ausdrücklich keine Rechnung, sondern „Demo-Beleg“.

### K5 · Fortschritt und Belohnung
- Eine Zeile mit vier Kacheln: Stempel (Ring), Kronkorken, Stufe, gespart. Jede führt zu ihrer Seite.
- Stempel-Ring füllt sich beim ersten Sichtbarwerden einmal. Neue Stempel seit dem letzten Besuch werden einmal gefeiert (es gibt schon `stampWhenVisible`).
- „Prämie bereit“ wird Jetzt-Karte, mit Weg zur Auswahl und danach zum Gutschein-Code (K1).

### K6 · Persönlich und Einstellungen
- **Profil:** Avatar, Spitzname, Lieblingsabholzeit (füllt die Abholzeit vor).
- **Benachrichtigungen:** Abhol-Hinweise, Erinnerung, Aktionen. Jeweils mit dem Hinweis „Demo: nur Hinweise in der App“.
- **Datenschutz:** „Meine Daten“ zeigt, was gespeichert ist (Bestellungen, Favoriten, Fotos). Dazu „Alles löschen“ mit Rückfrage und Export als JSON.
- Barrierefreiheit:
  - Schriftgröße folgt dem System;
  - Code-Sheet mit großer Schrift;
  - alle Knöpfe ≥ 44 px;
  - Screenreader liest den Code buchstabiert vor (`aria-label="S D 4 8 2 7"`).

### K7 · Abnahme und Bericht
- Lighthouse 7× gegen K0, gzip, axe 0, Tastaturweg, Frames 1×/4× CPU.
- Pfadtest gegen K0:
  - „Code zeigen“ ≤ 2 Tipps aus jedem Tab;
  - „Ich bin da“ per Scan ≤ 3 Tipps;
  - „Nochmal bestellen“ ≤ 2 Tipps.
- Scanner-Tests für alle Code-Typen und Fehler; Händler-Scanner liest Kunden-Codes.
- Videos: Code an der Theke zeigen, Laden-QR scannen, Prämie → Gutschein.
- Usability-Test (5 Personen), neue Aufgabe: „Zeig an der Theke deinen Abholcode“. Wird von Menschen gemacht; ohne Protokoll keine Aussage.
- Bericht in `PLAN-v4.md`: umgesetzt, gemessen, offen.

---

## 4 · Erfolgskriterien (Definition of Done)

| Kriterium | Ziel |
|---|---|
| Tipps bis Code an der Theke (aus jedem Tab) | ≤ 2 |
| QR vom Händler-Scanner gelesen (Demo, 390 px) | 100 % der Karten-Typen |
| Hauptkarten je Bildschirm | genau 1 |
| Lighthouse gegen K0 | Score ≥, LCP ≤ +50 ms, CLS 0 |
| `index.html` gzip | ≤ K0 + 3 KB (Scanner-Engine bleibt ausgelagert) |
| Tastatur und axe | alle Wege, 0 Verstöße |
| Kamera-Fehlerfälle | jeder mit verständlichem Text und „Code eintippen“ |
| Vapes | keine Werbung, keine Empfehlung, Altersabfrage beim Produkt-Scan |
| Ehrlichkeit | jede Server-Funktion als „Demo · auf diesem Gerät“ beschriftet |

---

## 5 · Später (braucht echten Server)

- **Signierte Codes:** Abholcode und Gutschein mit Ablauf und Signatur, damit ein Foto nicht reicht.
- Stempel per Laden-QR nur mit einmaligem, zeitlich begrenztem Code von der Kasse.
- Wallet-Pässe (Apple Wallet / Google Wallet) für die Club-Karte.
- Echte Push-Nachrichten bei „Abholbereit“.

---

## 6 · Reihenfolge und Abhängigkeiten

`K0 → K1 → K2` ist der Kern: Codes zeigen und scannen.

`K3–K6` bauen auf dem Code-Sheet auf und sind untereinander unabhängig.

`K7` am Ende. Jede Phase wird einzeln getestet, committet und deployt (Push = Produktion).
