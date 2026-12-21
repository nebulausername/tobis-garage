# Masterplan · Automaten-Punkte v3 – profitabel & sicher

Als Seite mit Gewinnrechner: `plaene/automaten.html`.

> **Update: Es gibt keine Theke.** Eingelöst wird deshalb direkt am Automaten, nicht im Laden:
> 1. **Am Automaten** als Guthaben oder Gratis-Code, wenn das Bezahlsystem das kann (vollautomatisch).
> 2. **Belohnungs-Box** mit Code-Schloss neben dem Automaten: Die App zeigt einen Einmal-Code (10 Min.), der genau ein Fach öffnet; die Box wird beim normalen Auffüllen mitgefüllt.
> 3. **Digitale Extras** ohne Warenwert (Wunsch-Fach-Stimme, Gewinnspiel-Los, Name auf einem Fach).
>
> Der Gewinnhebel ist damit nicht „Automat → Laden“, sondern **Wiederkäufe** (Punkte holen Kunden zurück an die eigenen Automaten) und **Combo-Bonus** (2 Artikel in 5 Min. = doppelte Punkte). Überall unten, wo „nur im Laden“ oder „Theke“ steht, gilt dieser Abschnitt. Schutz bei Weg 2: Code nur vom Server, gilt einmal, 10 Minuten, ein Fach.


**Zuerst entscheiden: Weg A (Automat hat Kartenleser mit Verkaufsliste → Abgleich, kein Video, du prüfst nur Stichproben) oder Weg B (ohne Kartenleser → 8-s-Video mit Einmal-Code).** Weg A ist sicherer und macht fast keine Arbeit.

Ziel: Käufe am **Automaten** bringen Punkte, aber nur so, dass
1. **jeder Punkt sich rechnet**: das Programm kostet weniger, als es an Mehrverkauf bringt, und lenkt Leute in den Laden (dort ist der Bon größer);
2. **Betrug sich nicht lohnt**: Punkte gibt nur der Server, jeder Verkauf zählt nur einmal, und eingelöst wird nur im Laden, wo ein Mensch die Person sieht;
3. **es rechtlich sauber bleibt**: Jugendschutz, Gewinnspiel, Datenschutz.

Kurz gesagt: **QR scannen → kurz filmen → Prüfung (später fast automatisch) → Punkte, die man nur im Laden ausgibt.**

> Alle Zahlen unten sind **Beispiel-Annahmen** zum Rechnen. Vor dem Start mit echten Zahlen des Automaten ersetzen (Pilot, Abschnitt 8).

---

## 1 · Die Rechnung: Wann lohnt sich das?

### 1.1 · Kosten pro bestätigtem Automaten-Kauf (Beispiel)

| Posten | Annahme | Kosten |
|---|---|---|
| Punkte | 15 P, 500 P = 1 € Rabatt | 0,03 € |
| Glücksrad (Erwartungswert, gedeckelt) | höchstens 0,04 € pro Dreh | 0,04 € |
| Prüfzeit Inhaber | 5 s bei 20 €/h | 0,03 € |
| Speicher/Upload | 1–2 MB, nach Prüfung gelöscht | ≈ 0 € |
| **Summe** | | **≈ 0,10 €** |

### 1.2 · Was ein Kauf bringt (Beispiel)
- Ø Automaten-Kauf 2,80 €, Wareneinsatz 45 % → **Rohertrag ≈ 1,54 €** pro Kauf.
- Programmkosten ≈ 0,10 € → **6–7 % vom Rohertrag**.
- **Break-even:** Wenn von 15 gefilmten Käufen nur **1 Kauf zusätzlich** entsteht (der ohne Punkte nicht passiert wäre), ist das Programm bei null. Alles darüber ist Gewinn.

### 1.3 · Der eigentliche Gewinnhebel: Automat → Laden
- Punkte und Preise werden **nur im Laden eingelöst**. Wer sie nutzen will, kommt rein, und im Laden liegt der Bon deutlich über einem Automatenkauf.
- Ein „Gratis-Snack“ kostet den Laden nur den **Einkaufspreis** (z. B. 0,80 €), nicht den Verkaufspreis.
- Messgröße: **Wie viele Automaten-Kunden kommen innerhalb von 14 Tagen in den Laden?** (Ziel: mindestens 25 %.)

### 1.4 · Profit-Regeln, fest eingebaut
1. **Mindestkauf:** Punkte erst ab **2,50 €** pro Video, damit sich Mini-Käufe nicht lohnen.
2. **Kosten-Deckel:** Programmkosten pro Monat höchstens **3 % vom Automaten-Umsatz**. Wird der Deckel erreicht, gibt es bis Monatsende kein Glücksrad mehr, nur noch die normalen Punkte. Die App rechnet das selbst aus.
3. **Bonus-Fächer statt Rabatt auf alles:** Doppelte Punkte nur auf Fächer, die der Inhaber wählt: hohe Marge, Ladenhüter oder kurz vor Mindesthaltbarkeit. So bewegen die Punkte die Ware, die raus muss.
4. **Punkte verfallen** nach 12 Monaten ohne Kauf, damit der offene Rabatt nicht unbegrenzt wächst.
5. **Wunsch-Fach liefert Daten:** Abstimmen kostet Punkte und zeigt, was gekauft würde. Weniger tote Fächer, weniger Ausschuss.

---

## 2 · Ablauf für die Kundschaft

```
[„Am Automaten gekauft?“] → [QR-Aufkleber scannen] → [Video max. 8 s, startet sofort]
      → [Status-Karte] → [Push: bestätigt, +Punkte] → [Einlösen nur im Laden]
```

- **QR-Aufkleber** pro Automat. Der Scan holt beim Server einen **Einmal-Code** (60 s gültig), der groß im Sucher steht und mitgefilmt wird.
- **Nur Live-Aufnahme** in der App, kein Hochladen aus der Galerie.
- Im Sucher: **„Nur Automat, Fach und Display filmen – keine Gesichter.“** Zu zeigen sind Fachnummer, Bezahl-Display und Ausgabe.
- **Status-Karte:** hochgeladen → in Prüfung → bestätigt. Bei Ablehnung ein Grund mit Tipp.
- Offline: Das Video wartet verschlüsselt auf dem Handy, höchstens 2 Stunden. Danach verfällt es (der Einmal-Code wäre sowieso abgelaufen).

---

## 3 · Prüfung: so wenig Inhaber-Zeit wie möglich

### 3.1 · Drei Stufen von Vertrauen

| Stufe | Wer | Prüfung |
|---|---|---|
| **Neu** | die ersten 5 Videos | jedes Video, Inhaber wischt |
| **Geprüft** | 5 saubere Freigaben, kein Treffer bei den Betrugsregeln | nur jedes 5. Video zufällig, der Rest geht nach 30 Min. automatisch durch |
| **Gesperrt** | 2 Ablehnungen wegen Betrug | keine Automaten-Punkte mehr, Freischalten nur persönlich im Laden |

Wird bei einer Stichprobe ein Betrug gefunden, fällt die Person auf **Neu** zurück, und die Punkte der letzten 7 Tage werden zurückgebucht.

### 3.2 · Abgleich mit der Verkaufsliste (beste Lösung)
- Hat der Automat einen **Kartenleser mit Verkaufsliste** (Zeit, Betrag, Fach), gleicht der Server jedes Video damit ab: gleiche Zeit ± 2 Min., passender Automat, Betrag ≥ 2,50 €.
- **Jeder Verkauf kann nur einmal beansprucht werden.** Damit sind „Fremden Kauf filmen“ und „Zwei Leute, ein Kauf“ erledigt.
- Mit Abgleich braucht es das Video eigentlich nur noch bei Barzahlung. Kartenzahlung geht automatisch durch, das spart am meisten Prüfzeit.

### 3.3 · Prüfbildschirm (Händlerbereich)
- Ohne Kartenleser (Weg B): Video max. **8 s**.
- Video in doppelter Geschwindigkeit, rechts wischen = freigeben, links = ablehnen mit Schnellgrund.
- Grüne Häkchen vom Server: QR, Einmal-Code, Länge, Uhrzeit, Abgleich-Treffer, Vertrauensstufe.
- **Protokoll:** Jede Freigabe speichert, **wer** sie gegeben hat. Mitarbeitende können sich selbst und ihren Freunden nichts freigeben, und es gibt ein Tageslimit pro Prüfer. Auffällige Häufungen meldet die App dem Inhaber.

---

## 4 · Punkte-Regeln

| Was | Punkte |
|---|---|
| Bestätigter Kauf ab 2,50 € | **+15** |
| Bonus-Fach (vom Inhaber gewählt) | **×2** |
| Nachtschicht 22–6 Uhr | **+10** (nur wenn der Kosten-Deckel noch Luft hat) |
| Erster Kauf an einem neuen Automaten | **+25** |
| Neu im Club über den Automaten (Neukunden-Magnet) | **+100**, nur im Laden einlösbar |
| „Fach leer“ gemeldet und es stimmt | **+5** (du füllst schneller nach) |
| Obergrenze | 2 Videos pro Tag · 8 pro Woche · 1 Video pro Verkauf |

- **Nie Punkte** für Vapes, Alkohol, Energy-Drinks und Pfand, genau wie im Laden. Solche Fächer sind beim Server gesperrt und werden auch ohne Prüfer abgelehnt.

---

## 5 · Belohnungen, sortiert nach Gewinn-Wirkung

| Belohnung | Was es bringt | Kosten |
|---|---|---|
| **Laden-Gutschein** (500 P = 1 €, wie bisher) | holt die Leute in den Laden | gering, nur im Laden einlösbar |
| **Bonus-Fach** | verkauft Marge, Ladenhüter, MHD-Ware | nur Punkte |
| **Wunsch-Fach** (Stimme 50 P) | echte Nachfrage-Daten, weniger tote Fächer | 0 € |
| **Sammelalbum** (volle Reihe = Gratis-Snack im Laden) | probieren statt immer dasselbe kaufen | Einkaufspreis, selten |
| **Glücksrad** (1 Dreh pro Freigabe) | Spaß, Wiederkommen | gedeckelt (Abschnitt 1.4) |
| **Fach-Taufe** (Monats-Bester benennt ein Fach) | Stolz, Mundpropaganda | ein Aufkleber |
| **„Frisch aufgefüllt“-Push** | Verkauf genau dann, wenn Ware da ist | 0 € |
| **Neukunden-Magnet** (QR am Automaten öffnet die App, +100 für den ersten Kauf) | Nacht- und Laufkundschaft landet im Club und muss zum Einlösen in den Laden | 0,20 € pro Neukunde |
| **Fach-leer-Meldung** (+5 wenn es stimmt) | weniger leere Fächer = weniger verpasster Umsatz, weniger Kontrollfahrten | sehr gering |

**Glücksrad, sicher gebaut:** keine Einsätze, keine Geldpreise, keine Preise mit Altersgrenze, Wahrscheinlichkeiten offen in der App, Gewinne nur im Laden einlösbar. Gibt der Rechtscheck (Abschnitt 6.3) kein Okay, wird es durch eine feste **Sammelleiste** ersetzt („jede 5. Freigabe = Extra“). Die hat denselben Spaß, ist aber kein Zufall.

---

## 6 · Sicherheit

### 6.1 · Betrug

| Trick | Schutz |
|---|---|
| Altes oder fremdes Video | Einmal-Code vom Server im Bild (60 s), nur Live-Aufnahme |
| Fremden Kauf filmen / ein Kauf, zwei Leute | Abgleich mit der Verkaufsliste, jeder Verkauf nur einmal |
| QR-Foto zu Hause scannen | grober Standort im Moment des Scans (±150 m, wird nicht gespeichert) + Einmal-Code; QR kann jederzeit neu gedruckt werden |
| Viele Konten | 1 Konto pro Telefonnummer, Einlösen nur im Laden mit Club-Karte (Personal sieht die Person) |
| Mini-Käufe farmen | Mindestkauf 2,50 €, Tages- und Wochen-Limit |
| Mitarbeitende geben Freunden Punkte | Protokoll, wer freigibt; keine Selbstfreigabe; Tageslimit pro Prüfer |
| Gefälschte App oder Anfragen | Punkte bucht **nur der Server** (Abschnitt 6.2), die App kann keine Punkte schreiben |

### 6.2 · Technik (Supabase)
- **Punkte nur per Server-Funktion** (RPC), die Prüfung, Limits, Abgleich und Vertrauensstufe selbst kontrolliert. Zeilenrechte (RLS): Kundschaft darf eigene Anträge lesen, aber **nie** Punkte oder Status schreiben.
- **Einmal-Code** wird vom Server erzeugt und signiert, ist an Konto und Automat gebunden und kann nur einmal benutzt werden.
- **Upload** nur über eine kurzlebige, signierte Upload-Adresse. Größe (max. 4 MB), Dateityp und Länge prüft der Server.
- **Privater Speicher** `automat-videos`, nur Inhaber und Prüfer lesen. Automatisch gelöscht nach Entscheidung, spätestens nach 7 Tagen.
- **Protokoll-Tabelle** für jede Freigabe, Ablehnung und Rückbuchung (wer, wann, warum). Sie kann nicht geändert werden.
- **Rate-Limits** pro Konto und Gerät. Verdächtige Muster (viele Videos zur selben Minute, gleiche Geräte-Kennung bei mehreren Konten) setzen automatisch eine Prüf-Pflicht.

### 6.3 · Recht (vor dem Start prüfen lassen)
- **Jugendschutz:** Für Fächer mit Altersgrenze gibt es keine Punkte, keine Werbung in der App und keine Preise. Das Programm darf nie zu altersbeschränkter Ware hinführen.
- **Gewinnspiel / Glücksrad:** ohne Einsatz, ohne Geldpreise, mit Teilnahmebedingungen. Kurz von einer Fachperson absegnen lassen, sonst die Sammelleiste nehmen.
- **Datenschutz (DSGVO):**
  - Einwilligung vor dem ersten Video;
  - Zweck nur Punkte-Nachweis, nie Werbung;
  - keine Gesichter, und Videos mit Gesichtern werden abgelehnt und sofort gelöscht;
  - Speicherung in der EU, Vertrag zur Auftragsverarbeitung mit dem Anbieter;
  - Löschfrist 7 Tage;
  - Datenschutzerklärung ergänzen.
- **Punkte als Rabatt:** Bedingungen (Verfall, kein Barauszahlen, Rückbuchung bei Betrug) in die Club-Bedingungen schreiben.

---

## 7 · Kennzahlen im Händlerbereich

- Automaten-Umsatz pro Woche (vorher/nachher)
- Anteil Automaten-Kunden, die in 14 Tagen in den Laden kommen
- Programmkosten in % vom Automaten-Umsatz (Deckel 3 %)
- Prüfzeit pro Woche in Minuten
- Betrugsquote (abgelehnt wegen Betrug / alle Videos)
- Verkauf der Bonus-Fächer und MHD-Ware

---

## 8 · Pilot mit Stopp-Regeln

- **4 Wochen, 1 Automat**, nur Stufe 1. Vorher 2 Wochen den normalen Umsatz als Vergleich messen.
- **Weitermachen**, wenn der Automaten-Umsatz um mehr als 5 % steigt **oder** mehr als 25 % der Teilnehmenden in den Laden kommen, und die Kosten unter dem Deckel bleiben.
- **Stoppen oder ändern**, wenn die Betrugsquote über 5 % liegt, die Prüfzeit über 30 Min./Woche, oder der Kosten-Deckel 2 Wochen hintereinander erreicht wird.

## 9 · Stufen

| Stufe | Inhalt | Aufwand |
|---|---|---|
| **1 · Sicherer Start** | QR + Einmal-Code, Video, Server-Punkte mit Limits, Prüfbildschirm mit Protokoll, Mindestkauf, Datenschutz-Text, Einlösen nur im Laden | ca. 3–4 Tage |
| **2 · Weniger Arbeit** | Vertrauensstufen mit Stichproben, Kennzahlen, Kosten-Deckel automatisch | ca. 2 Tage |
| **3 · Mehr Umsatz** | Bonus-Fächer, „Frisch aufgefüllt“-Push, Wunsch-Fach, Sammelalbum | ca. 3 Tage |
| **4 · Spaß** | Glücksrad oder Sammelleiste (nach Rechtscheck), Fach-Taufe | ca. 2 Tage |
| **5 · Automatisch** | Abgleich mit der Verkaufsliste → Kartenzahlung ohne Video | hängt vom Automaten ab |

## 10 · Was der Inhaber vorher klären muss

1. Hat der Automat einen **Kartenleser mit Verkaufsliste** (Export oder Schnittstelle)? Das ist der größte Hebel für Sicherheit **und** weniger Arbeit.
2. Echte Zahlen: Verkäufe pro Tag, Ø Bon, Wareneinsatz. Damit wird die Rechnung in Abschnitt 1 ersetzt.
3. Welche Fächer haben Ware mit Altersgrenze oder ohne Punkte?
4. Wer prüft, und wer darf freigeben (Rollen)?
5. Rechtscheck für Glücksrad und Datenschutz-Text: wer macht das?
