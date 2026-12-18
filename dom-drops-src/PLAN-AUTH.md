# Plan: Echtes Konto-System – rein nur mit Registrierung

## 1. Ist-Stand (geprüft im Code)

- **Anmeldung/Registrierung** (`v3/auth.html`, `v3/js/05-cart.js`): Liquid-Dialog mit Anmelden, Registrieren (Name, E-Mail, Handy optional, Passwort mit Stärke-Anzeige, Demo-Hinweis) und „Demo-Login“ ohne Passwort.
- **Speicherung:** nur im Browser (`S.users`, `S.session`), Passwort als SHA-256 mit Salt. Kein Server, keine E-Mail-Bestätigung, kein Passwort-Reset.
- **Gast-Modus:** Ohne Konto ist die ganze App offen (Sortiment, Wand, Challenges, Ich mit Demo-Profil).
- **Theke/Händler:** Demo-PIN im Browser, ebenfalls keine echte Zugriffskontrolle.
- **Vorhanden:** Supabase-Projekt `vape-am-dom` (Frankfurt) mit Auth und RLS für die andere Seite; CSP erlaubt bereits `ausqirgaghwsnupfoeuv.supabase.co`.

Wichtig: Eine Sperre nur im Frontend ist **keine echte Zugriffskontrolle** – jeder kann sie im Browser umgehen. Echt wird es erst mit Server-Auth und Rechten in der Datenbank (RLS). Der Plan baut deshalb in zwei Stufen: erst das Erlebnis (Tür), dann die echte Absicherung.

## 2. Zielbild

Wer die App öffnet, steht vor der **Club-Tür**: Registrieren ist der große Knopf, Anmelden der kleine. Drinnen ist alles persönlich – Club-Karte, Stempel, Coins, Punkte, Wand. Stempel und Punkte vergibt nur die Theke, nie das Handy selbst.

Öffentlich bleiben nur Dinge, die öffentlich sein müssen: Standort & Zeiten (als vorläufig), FAQ, Datenschutz, Impressum.

## 3. Phasen

### A0 · Entscheidungen (vor dem Bau)
1. **Backend:** eigenes Supabase-Projekt `soemmerda-club` (EU/Frankfurt, sauber getrennt von `vape-am-dom` – auch damit keine Vape-Daten im Club landen) oder vorerst nur Demo-Tür.
2. **Strenge der Tür:** komplett zu, oder Sortiment als Vorschau sichtbar und alles Persönliche zu.
3. **E-Mail-Bestätigung** Pflicht (empfohlen) und Absender-Adresse des Ladens.
4. **Demo-Zugang** für Pitches: nur noch über `?demo` bzw. den Händlerbereich, nicht auf der Tür.

### A1 · Die Club-Tür (Gate)
- Vollbild-Screen nach dem Splash, wenn keine Sitzung besteht: Marke, ein Satz Nutzen („6 Stempel = Gratis-Snack · Challenges · Wand der Krieger“), drei unscharfe Vorschau-Karten (Club-Karte, Wand, Challenge) mit Glow.
- Knöpfe: **„Jetzt registrieren – kostenlos“** (groß, gelb), „Ich hab schon ein Konto“.
- Fußzeile: Standort & Zeiten · FAQ · Datenschutz · Impressum (ohne Konto erreichbar).
- **Routen-Wächter:** `Pager.go`, Hash-Links (`#wand`, `#ich` …) und Deep-Links landen ohne Sitzung auf der Tür; das Ziel wird gemerkt und nach dem Login geöffnet.
- Abmelden führt zurück zur Tür; Glocke, Merkliste, Scanner nur mit Sitzung.
- Barrierefrei: Fokus startet auf „Registrieren“, Tür ist ein eigener Bereich (kein Dialog, den Escape schließt), reduzierte Bewegung respektiert.

### A2 · Registrierung 2.0 (in 3 Schritten statt einem langen Formular)
1. **Du:** Vorname, Nachname (optional: Krieger-Name gleich vorschlagen).
2. **Zugang:** E-Mail, Passwort (Stärke-Anzeige bleibt), „Angemeldet bleiben“.
3. **Regeln:** Alter bestätigen (Club ab 16, Altersware nur mit Ausweis an der Theke), Datenschutz zustimmen, Werbung optional (eigene Checkbox, nicht vorausgewählt).
- Fortschrittsbalken, Zurück-Knopf, Fehler pro Feld, Eingaben bleiben beim Zurückgehen erhalten.
- Danach: **„Bestätige deine E-Mail“-Screen** mit Animation und „Erneut senden“ (Countdown), dann Feier + Club-Nummer + Willkommen in der Glocke.
- **Passwort vergessen** und **E-Mail ändern** über Supabase-Mails.

### A3 · Echtes Backend (Supabase)
- **Auth:** E-Mail + Passwort, E-Mail-Bestätigung, Reset-Link, Sitzung im Browser (Supabase-JS oder schlanker Fetch-Client, um die Bundle-Größe zu halten).
- **Tabellen:** `profiles` (id = auth.uid, Name, Krieger-Name, Club-Nummer, Avatar, Einwilligungen), `stamps`, `coins_ledger`, `points_ledger`, `vouchers`, `challenge_attempts`, `staff` (Rollen `staff`/`owner`).
- **RLS:** Kunde liest nur eigene Zeilen; Wand liest nur eine öffentliche Sicht (Krieger-Name, Punkte, Liga – keine E-Mail, kein Klarname).
- **Schreiben nur über Server-Funktionen** (`security definer`, prüfen Rolle): `book_purchase(club_no, betrag)` vergibt Stempel/Coins/Punkte (max. 1 Stempel pro Tag), `redeem_voucher`, `challenge_result`. Das Handy kann sich so keine Stempel selbst geben.
- **Bestehende Demo-Daten:** werden nicht übernommen (sonst könnte man sich Stempel „mitbringen“); Hinweis auf der Tür: „Neuer Club – deine Demo-Daten bleiben nur auf diesem Gerät“.

### A4 · Theke mit echten Personal-Konten
- Personal meldet sich mit eigenem Konto an; Rolle in `staff`. Die Demo-PINs entfallen im Echtbetrieb.
- Inhaber lädt Personal per E-Mail ein und kann es sperren.
- Jede Buchung wird mit Personal-ID protokolliert (Nachvollziehbarkeit bei Fair-Deal und Challenges).

### A5 · Sicherheit & Recht
- Rate-Limits und Captcha (z. B. Turnstile) bei Registrierung/Login gegen Fake-Konten.
- Datenschutzerklärung (Verantwortlicher, Supabase/Vercel als Auftragsverarbeiter, Speicherdauer), Impressum.
- **Konto löschen** in „Ich“ (löscht Profil und Verlauf per Server-Funktion), **Daten herunterladen** (JSON).
- Nur der öffentliche Anon-Key im Frontend; Service-Key und Tokens nie im Repo.

### A6 · Feinschliff
- Sitzung bleibt offline erhalten: Club-Karte mit QR funktioniert ohne Netz.
- Nach Registrierung: Mini-Tour (3 Karten) und erste Mission „Hol dir deinen ersten Stempel“.
- Tür-Animationen nur mit transform/opacity; Lighthouse-Grundlinie halten.

### A7 · Abnahme
- E2E: Tür → Registrieren → Bestätigen → Login → Deep-Link-Ziel; Abmelden → Tür; direkter Aufruf `#ich` ohne Sitzung → Tür.
- RLS-Tests per SQL: fremde Profile/Stempel nicht lesbar, Kunde kann `book_purchase` nicht aufrufen.
- axe 0 Verstöße auf Tür und allen Schritten, Lighthouse 7× gegen Grundlinie, Secrets-Grep.

## 4. Reihenfolge und Aufwand (grob)

| Phase | Ergebnis | Hängt ab von |
|---|---|---|
| A1 + A2 | Tür + neue Registrierung (zunächst lokal, klar als Demo gekennzeichnet) | – |
| A3 | Echte Konten, E-Mail-Bestätigung, Daten in der DB | A0: Supabase-Projekt |
| A4 | Theke mit Personal-Konten | A3 |
| A5–A7 | Sicherheit, Recht, Abnahme, Deploy | A3/A4 |

## 5. Umgesetzt (Stand 18.12.2026)

- **Backend:** Supabase-Projekt `ausqirgaghwsnupfoeuv` (EU, Frankfurt). Das Projekt teilt sich die Anmeldung mit der Vape-am-Dom-Seite (gleiche `auth.users`). Der vorhandene Trigger legt für jedes neue Konto eine Zeile in `sd_members` mit echter 8-stelliger Club-Nummer an. Eine Zeile in `profiles` (Vape-Seite) entsteht nur mit Telefonnummer unter dem Schlüssel `phone`. Der Club sendet `tel`, deshalb entsteht dort keine.
- **Club-Tür (A1):** Ohne Konto ist die App gesperrt (`inert`). Davor liegt eine Tür mit Lichtstrahl, 3 gesperrten Vorschau-Karten, „Jetzt Mitglied werden“ und „Anmelden“. Beim Eintritt öffnen sich die Türflügel. Standort, FAQ und Kontakt gehen auch ohne Konto.
- **Registrierung, Login, Logout, Konto löschen** laufen echt über Supabase. Die Sitzung wird beim Start erneuert. Stempel, Coins und Punkte liegen pro Konto getrennt auf dem Gerät.
- **Demo:** nur über `/?demo` (bleibt gemerkt). `/?demo=0` beendet den Demo-Modus. Die Theke („Für Händler“) gibt es nur in der Demo.
- **Bewusst noch nicht:**
  - Keine E-Mail-Bestätigung: Der Standard-Mailversand von Supabase schickt nur an Team-Adressen. „Passwort vergessen?“ führt deshalb zu „Uns kontaktieren“.
  - Stempel und Coins liegen noch nicht auf dem Server.
  - Keine Personal-Konten.
- **Geprüft:**
  - Ende-zu-Ende gegen den echten Server: Tür → Registrierung (echte Club-Nummer) → Neu laden (bleibt angemeldet) → Logout (Tür) → falsches Passwort („E-Mail oder Passwort stimmt nicht.“) → Login (gleiche Karte) → Konto löschen (Tür, Meldung).
  - Einzige Netzwerkfehler: der erwartete 400 beim falschen Passwort.
  - Alle Testkonten sind wieder gelöscht (0 Konten).
  - axe auf der Tür: 0 Verstöße bei 360, 390 und 1440 px, kein Überlauf.
- **Sicherheitshinweise von Supabase (unverändert, betreffen die Vape-Seite):** 9 Tabellen haben RLS ohne Policy. Das ist gewollt und heißt: kein Zugriff von außen. Dazu kommen Hinweise zu SECURITY-DEFINER-Funktionen. Nicht geändert, damit die Vape-Seite weiterläuft.
- **Nächste Schritte:**
  - eigener Mailversand (SMTP) für Bestätigung und Passwort-Reset
  - Stempel und Coins serverseitig über eine Theke-Funktion
  - Personal-Konten mit Rollen
