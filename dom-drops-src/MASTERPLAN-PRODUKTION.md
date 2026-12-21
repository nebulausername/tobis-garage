# Masterplan · Sömmerda Drinks App produktionsreif

Stand: 20.12.2026 · Commit nach „Glocke 2.0“ · Ziel: vom Demo-Probemonat zur echten App, auf die sich Laden und Kunden verlassen können – mit UX/UI, die sich hochwertig anfühlt.

---

## 0. Wo wir stehen (gemessen, nicht geschätzt)

| Bereich | Stand |
|---|---|
| Selbsttest | 179/179 grün |
| Barrierefreiheit (axe, WCAG 2.x AA) | 0 Verstöße auf Challenges, Drehtage, Postfach, Ich, Theke (320/390/1440 px) |
| Startpaket | `index.html` 748 KB, gzip 258 KB (+ `late.js`, `biz.js` nachgeladen) |
| Server (Supabase) | 21 Tabellen; echt: Konto/Login, Mitglieder, Drehtage (Anfrage, Zusage, Sperre), Promo, SMS-Log |
| Nur auf dem Gerät (Demo) | **Stempel, Gutscheine, Coins, Punkte/Wand, Challenge-Ergebnisse, Postfach, Bestand, Einstellungen** |
| Rechtliches in der App | **Kein Impressum, keine Datenschutzerklärung** (nur in `soemmerda.html`) |
| Support-Adresse | Demo-Adresse `hallo@soemmerda-drinks.example` |

**Ehrliche Kurzfassung:** Oberfläche und Abläufe sind weit. Produktionsreif ist die App erst, wenn die Werte (Stempel, Gutscheine, Punkte) auf dem Server liegen, die Theke echt angemeldet ist und das Rechtliche drin ist. Vorher ist alles, was der Kunde sieht, auf seinem Handy fälschbar.

---

## Phase 1 · Blocker vor dem echten Start (P0) · ca. 3–4 Wochen

### 1.1 Rechtliches (muss vor dem ersten echten Kunden stehen)
- [ ] **Impressum** (DDG § 5) und **Datenschutzerklärung** (DSGVO Art. 13) in der App, von jeder Seite in max. 2 Klicks erreichbar (Fußzeile, Ich → Rechtliches, Anmeldung).
- [ ] **Teilnahmebedingungen** Club, Gutscheine („nicht für Vapes, Alkohol oder Energy-Drinks“, Gültigkeit, kein Barauszahlung), Challenges/Drehtage (freiwillig, Abbruch jederzeit, Allergie, Alter 16+ bei Chip/Fisch).
- [ ] **Video-Einwilligung** als gespeicherter Datensatz (wer, wann, welche Plattformen, Widerruf) – nicht nur Häkchen im Browser. Unter 16: nur Hände, Eltern-OK dokumentiert.
- [ ] **Glücksspiel-Check (GlüStV):** Box und Bonbon bleiben ohne Einsatz. Vor jeder Gebühr: anwaltlich prüfen lassen.
- [ ] **Jugendschutz:** Altersabfrage für Vapes bleibt; Vapes nie in Punkten, Coins, Challenges, Preisen (heute schon so – als Test im Selbsttest).
- [ ] Echte Adresse, Öffnungszeiten, Support-E-Mail in den Einstellungen (heute „vorläufig“/Demo).
- [ ] Rechtstexte von einer Fachperson prüfen lassen (nicht selbst erfinden).

### 1.2 Werte auf den Server (größter Hebel gegen Betrug)
- [ ] Tabellen + RPCs: `sd_stamps` (1 pro Tag, ab Mindestumsatz), `sd_vouchers` (Wert fest gespeichert, nicht aus Einstellung abgeleitet), `sd_points` (Ruhm-Ledger), `sd_ch_results`, `sd_inbox`.
- [ ] **Nur die Theke vergibt:** Stempel/Ergebnis nur über RPC mit Theke-Rolle; Kunde kann nur lesen. RLS: jede Zeile `member_id = auth.uid()` lesend, schreibend nur `security definer`-Funktionen mit Rollenprüfung.
- [ ] Gutschein einlösen = Server-Transaktion (Status `available → redeemed`, doppelt unmöglich, mit Kassen-Kürzel und Uhrzeit).
- [ ] Migration der Gerätedaten: einmaliger „Karte übernehmen“-Schritt an der Theke (Personal bestätigt Stand), danach zählt nur der Server.
- [ ] Drehtage: `p_stamps/p_cards` nicht mehr vom Gerät melden lassen, sondern serverseitig aus `sd_stamps` zählen.

### 1.3 Theke/Kasse echt
- [ ] Rollen über `admins`: Inhaber, Kasse. Login mit eigenem Konto + Geräte-PIN (PIN nur als zweiter Faktor auf freigegebenem Gerät).
- [ ] Protokoll (Audit-Log) für jede Theke-Aktion: Stempel, Einlösung, Zusage, Absage, Sperre – mit Rückgängig innerhalb 5 Min.
- [ ] Offline-Warteschlange an der Theke: Aktionen puffern, sobald wieder online senden, Konflikte anzeigen.

### 1.4 Sicherheit & Betrieb
- [ ] **Supabase-Zugangstoken erneuern** (wurde in Arbeits-Chats verwendet) und alle Schlüssel rotieren; nur Anon-Key im Frontend.
- [ ] Supabase Advisors (Security + Performance) auf 0 Warnungen; RLS auf jeder Tabelle prüfen.
- [ ] Ratenbegrenzung für Login, SMS, Promo, Drehtag-Anfrage (teilweise schon vorhanden: `sd_promo_fails`, `sd_sms_log`).
- [ ] Backups: tägliches Backup + Wiederherstellung einmal testen.
- [ ] Fehler-Monitoring im Client (eigene Tabelle oder Dienst, ohne personenbezogene Daten) + Alarm bei Fehlerspitzen.
- [ ] Eigene Domain + E-Mail-Versand für Konto-Mails (SPF/DKIM), damit Bestätigungsmails nicht im Spam landen.

**Abnahme Phase 1:** Ein Kunde kann sich anmelden, bekommt an der Theke einen Stempel, sieht ihn auf zwei Geräten, löst nach 6 Stempeln einen 2-€-Gutschein ein – und nichts davon lässt sich am eigenen Handy fälschen.

---

## Phase 2 · UX/UI auf Premium-Niveau (P1) · ca. 3–4 Wochen

Leitlinie: **Jeder Bildschirm hat eine Hauptaktion, eine Belohnung und einen klaren nächsten Schritt.**

### 2.1 Postfach & Glocke (heute erledigt, weiter ausbauen)
- [x] Glocke ruhig statt Glow, Zähler-Badge, Ring-Welle nur bei neuer Meldung (respektiert „weniger Bewegung“).
- [x] Postfach mit Gruppen (Neu · Heute · Diese Woche · Früher), Filter (Club · Challenges · Punkte), jede Meldung führt zur passenden Seite; Desktop als Seitenleiste.
- [ ] Meldungen vom Server (`sd_inbox`) statt nur auf dem Gerät.
- [ ] **Web-Push** (mit Einwilligung) für: „Du bist dran!“, „Gutschein bereit“, „Drehtag morgen“. Abstellbar je Kategorie.

### 2.2 Kern-Flows
- [ ] **Erster Stempel in 30 Sekunden:** Anmeldung → Club-Karte als QR → an der Theke scannen → Konfetti. Messen: Zeit bis 1. Stempel.
- [ ] **Wallet-Pass** (Apple/Google Wallet) für die Club-Karte – Karte immer griffbereit, ohne App zu öffnen.
- [ ] **Challenges + Drehtage zusammenführen:** eine Seite „Challenges“ mit 4 Karten; pro Karte „Jetzt im Laden“ oder „Freitag mit Video“. Heute sind es zwei Bereiche mit denselben 4 Challenges.
- [ ] **Theke im Ein-Hand-Modus:** große Ziele (≥ 56 px), Scan → Ergebnis in max. 2 Taps, laute Bestätigung (Ton + Vibration).
- [ ] Gutschein-Moment: Karte voll → Animation → Code → „An der Theke zeigen“ mit Bildschirm-Helligkeit hoch.

### 2.3 Design-System
- [ ] Tokens zentral (Farben nur in `:root` – heute schon Regel), Abstände 4/8-Raster, 3 Schriftgrößen-Stufen für Fließtext.
- [ ] Komponenten-Katalog (Buttons, Chips, Karten, Sheets, Listen, Leer-/Fehler-/Offline-Zustände) als eigene Seite für Abnahme.
- [ ] Bewegung: 1 Kurve, 3 Dauern (Mikro 120 ms, Sheet 320 ms, Belohnung 900 ms); alles mit `prefers-reduced-motion`.
- [ ] Saison-Dekor (Lichterkette/Schnee) über einen Schalter, nicht fest im Code.

### 2.5 Startseite & Kunden-Dashboard („Ich“)
**Heute erledigt**
- [x] Startseite: erste Karte ist jetzt „Spiel um bis zu 25 €“ (Freitags-Challenges, 4 Challenges mit Höchstgewinn, eigener Status, „Jetzt mitspielen“ + „Zur Wand“). Unterzeile im Kopf: „… und jeden Freitag Challenges um bis zu 25 €“. Die Mutprobe der Woche rückt nach „Neu & beliebt“.
- [x] Veraltete Texte korrigiert: Stempelkarte auf der Startseite sagte noch „Gratis-Snack“ (jetzt 2-€-Gutschein); die Club-Tür für Nicht-Mitglieder sagte „Challenges 3-€-Gutschein“ (jetzt „bis 25 € Gutschein“).
- [x] Ich: Die drei „Heute“-Kacheln waren auf eine 48 px schmale Spalte gequetscht („1…“, „n…“). Ursache: ein übrig gebliebener Merge-Marker `=======` in `app.css` machte die Regel ungültig. Entfernt; die 3. Kachel zeigt jetzt „bis 25 € · Freitag 17–19“.

**Startseite – als Nächstes**
- [ ] Kurz statt lang: heute ≈ 4.570 px auf 390 px Breite (≈ 5,4 Bildschirme) bis zum Seitenende. Ziel: Laden-Karte nach ≤ 3,5 Bildschirmen. Stöbern + „Neu & beliebt“ zu einem Abschnitt, Coins + Wand-Top-3 in eine Zeile.
- [ ] Kopf für Mitglieder persönlich: großer Stempel-Ring, nächste Belohnung und Freitags-Anmeldung in einem Blick statt „Dein Mix. Dein Drink.“.
- [ ] Streifen „Heute im Laden“: geöffnet/geschlossen, freie Freitags-Plätze, Neuheiten – sobald die Daten vom Server kommen.
- [ ] Echte Momente: Clip vom letzten Freitag und „Gewinner der Woche“ (nur mit Einwilligung, nur Spitznamen).

**Kunden-Dashboard – als Nächstes**
- [ ] Ein Kopf statt drei Blöcke: Club-Karte, 3 Zahlen und „Jetzt dran“ zu einer Karte zusammenfassen.
- [ ] Reiter-Leiste von 5 auf 4 (Karte · Wallet · Erfolge · Einkäufe); Hilfe ins Kopf-Menü.
- [ ] Wallet: offene Gutscheine ganz oben mit Ablaufdatum; Coins-Prämien als Leiste zum Wischen.
- [ ] Freitags-Anmeldung als eigene Karte mit Countdown („noch 2 Tage · 17 Uhr“) und Absage-Knopf direkt dort.
- [ ] Einkäufe: Monatssumme, Stempel und Coins je Einkauf, „so viel hast du zurückbekommen“.
- [ ] Ich-Seite rendert heute ≈ 4.050 px auf einmal; Abschnitte unterhalb des Bildschirms erst beim Hinscrollen aufbauen.

**Abnahme 2.5:** 5 Kund:innen finden ihren Gutschein-Code in ≤ 2 Taps und die Freitags-Anmeldung in ≤ 1 Tap von der Startseite.

### 2.6 Profitabilität & Verständnis (§73, erledigt)
- [x] Einfach-Modus als Schalter (seit §74 sind Coins wieder standardmäßig an) → eine Treue-Währung (Stempel) + Freitags-Challenges. Auszahlung sinkt grob von ~10 % auf ~3–4 % vom Club-Umsatz zzgl. Challenge-Topf (gedeckelt).
- [x] Inhaber-Karte „Rechnet sich der Club?“ mit Quote, Ampel, Break-even und Wiederkehr; Marge in den Einstellungen.
- [ ] Echte Zahlen 4–8 Wochen messen (Wiederkehr, Bon-Höhe Mitglieder vs. Laufkundschaft). Erst dann ist eine Bewertung „10/10“ belegbar.
- [ ] Danach entscheiden: Wand/Punkte durch „Snack-Pass – Weltreise“ ersetzen (Länder-Stempel statt Punkte).

### 2.4 Zustände & Texte
- [ ] Jede Liste hat Leer-, Lade-, Fehler- und Offline-Zustand mit einer Aktion.
- [ ] Einheitliche Sprache: „Gutschein“, „Stempel“, „Punkte“, „Coins“ – ein Glossar, keine Synonyme.
- [ ] Alle Demo-Hinweise verschwinden automatisch, sobald die Daten vom Server kommen.

**Abnahme Phase 2:** 5 echte Kund:innen testen 3 Aufgaben (anmelden, Stempel holen, Challenge anfragen) ohne Hilfe; Erfolgsquote ≥ 80 %, keine Aufgabe > 60 s.

---

## Phase 3 · Leistung & Barrierefreiheit (P1) · ca. 1–2 Wochen

- [ ] Startpaket von gzip 258 KB auf **≤ 150 KB**: Seiten-Code nachladen (Wand, Challenges, Ich), Bilder als AVIF/WebP, Schriften subsetten.
- [ ] Lighthouse mobil ≥ 90 in Performance, 100 in Barrierefreiheit, Best Practices ≥ 95 (auf echter Domain messen).
- [ ] Interaktion < 200 ms (INP) auf Mittelklasse-Handy; kein Ruckeln beim Scrollen (Dekor pausieren außerhalb des Sichtfelds).
- [ ] axe 0 Verstöße als Pflicht-Test für jede Seite in 3 Breiten; Tastatur-Durchgang und Screenreader-Stichprobe (VoiceOver/TalkBack) je Release.
- [ ] Service Worker: Offline-Start, Update-Hinweis „Neue Version – neu laden“.

---

## Phase 4 · Qualität & Auslieferung (P1) · ca. 1 Woche

- [ ] CI bei jedem Push: Build, Geheimnis-Scan, Selbsttest, axe in 3 Breiten, Playwright-Abläufe (Einkauf, Theke, Drehtag, Postfach).
- [ ] **Staging** (Vorschau-Deployment + Supabase-Branch) – nichts geht ungetestet in Produktion; Produktion nur nach grünem CI.
- [ ] Versionsnummer in der App (Ich → Über), Änderungsliste, Rückroll-Anleitung.
- [ ] Laden-Handbuch (1 Seite): Stempel geben, Gutschein einlösen, Drehtag-Ablauf, was tun bei Fehlern.

---

## Phase 5 · Wachstum (P2) · laufend

- [ ] 2‑€‑Club (PLAN-v4 §75) serverseitig: Gutscheine, Deckel und Comeback auf dem Server statt nur auf dem Gerät.
- [ ] Datenschutzfreundliche Statistik (ohne Cookies): Anmeldungen, Stempel/Woche, Einlösequote, Drehtag-Anfragen, Video-Aufrufe.
- [ ] Inhaber-Cockpit mit echten Zahlen statt Beispieldaten; Wochenbericht per E-Mail.
- [ ] Einladungen serverseitig prüfen (erste echte Einkäufe), Belohnung erst danach.
- [ ] Probemonat auswerten: Challenges mit den meisten Anfragen bleiben, 2 neue kommen dazu (siehe PLAN-v4 §69).
- [ ] Content-Ablauf: Dreh → Freigabe → Posting-Plan → Link zurück in die App („Dein Video ist online“).

---

## Reihenfolge auf einen Blick

| Woche | Schwerpunkt | Ergebnis |
|---|---|---|
| 1 | Rechtstexte, Domain, Schlüssel rotieren | Impressum/Datenschutz live, sichere Basis |
| 2–3 | Stempel + Gutscheine + Punkte auf Server, Theke-Rollen | Nicht mehr fälschbar |
| 4 | Migration „Karte übernehmen“, Audit-Log, Backups | Echtbetrieb möglich |
| 5–6 | Kern-Flows, Push, Wallet-Pass, Challenges zusammenführen | Premium-Gefühl |
| 7 | Leistung + Barrierefreiheit | Lighthouse ≥ 90, axe 0 |
| 8 | CI, Staging, Laden-Handbuch | Sichere Releases |

## Definition „produktionsreif“
1. Keine Kundenwerte nur auf dem Gerät.
2. Impressum, Datenschutz, Teilnahmebedingungen in der App.
3. Theke mit echten Rollen und Protokoll.
4. Backups getestet, Monitoring aktiv, Schlüssel rotiert.
5. CI grün (Selbsttest, axe, Abläufe) vor jedem Deploy.
6. Usability-Test mit echten Kund:innen bestanden.
