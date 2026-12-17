# Masterplan „Die Wand der Prime Warriors“: Treuesystem und Challenge-Turnier

Grundlage ist das Angebot „Prime Warriors · Angebot“ (12 Seiten, kaufmeinewebsite.de). Dieser Plan setzt es technisch, gestalterisch und rechtlich um. Er ist aus zwei Blickwinkeln geschrieben: als KI-Ingenieur und als Webdesigner und Entwickler.

**Ziel:** Ein Laden bekommt drei Dinge:
- eine eigene Web-App ohne App-Store mit Stempelkarte, Punkten, Levels, Turnier und Sammelkarte;
- ein Händler-Portal, in dem jede Eingabe unter einer Minute dauert;
- einen Bildschirm an der Wand, der neugierig macht.

Alles läuft mit echten Konten, echter Prüfung auf dem Server und echten Daten. Eine Demo darf es geben, aber sie ist klar als Demo beschriftet.

**Nicht Ziel:**
- eine Kassen-Anbindung in Version 1 (Einkäufe trägt das Personal ein, siehe Abschnitt 6);
- Werbung für Tabak, Nikotin oder Vapes (siehe Abschnitt 9);
- Glücksspiel.

---

## 0 · Leitidee: „Erst kaufen, dann kämpfen, dann glänzen“

Das Angebot verspricht vier Wirkungen:
- mehr Stammkunden;
- Produktsteher verkaufen;
- echte Neukunden;
- Gratis-Werbung.

Jede Funktion muss genau eine davon messbar bewegen. Wenn eine Funktion keine bewegt, kommt sie nicht in Version 1.

| Versprechen (Angebot) | Hebel im System | Messgröße |
|---|---|---|
| Mehr Stammkunden | Stempel und Punkte, Käufer-Level, Nachrichten nach 3 bis 45 Tagen | Anteil Kunden mit ≥ 2 Besuchen in 30 Tagen; Wiederkaufrate |
| Produktsteher weg | Doppelte Punkte oder Stempel auf schwache Ware, Vorschlag aus der Absatzprognose | Tage bis Abverkauf, vorher und nachher, je Produkt |
| Echte Neukunden | Empfehlungs-Link; zählt erst ab dem ersten Stempel | Neukunden mit erstem Stempel je Woche; Anteil über Empfehlung |
| Gratis-Werbung | Sammelkarte als Story-Bild, Bonus nur nach Bestätigung durch das Personal | Bestätigte Story-Teilungen je Woche |

Drei Regeln gelten für den ganzen Plan:

| Regel | Bedeutung |
|---|---|
| **Der Server entscheidet** | Stempel, Siege, Level, Rekorde und Gutscheine entstehen nur auf dem Server, mit Prüfung und Protokoll. Das Handy zeigt sie nur an. Ein statischer QR-Code kann keinen Stempel auslösen. |
| **Geheim heißt geheim** | Die Challenges der nächsten Runde verlassen den Server erst, wenn der Kunde qualifiziert ist. Sie stehen nicht im Code und nicht in der API-Antwort, und sie sind nicht „nur ausgeblendet“. |
| **Mensch vor Maschine** | Jede KI-Ausgabe (Challenge-Idee, Skript, Nachrichtentext, Vorschlag für doppelte Punkte) ist ein Vorschlag. Erst nach Freigabe im Portal wird sie wirksam. |

---

## 1 · Was wir aus Sömmerda Drinks wiederverwenden

Sömmerda Drinks ist eine Click-&-Collect-Demo in diesem Repo. Diese Teile sind dort gebaut und getestet und passen direkt:

| Baustein | Wo | Verwendung bei Prime Warriors |
|---|---|---|
| Scanner-Kern (BarcodeDetector, sonst jsQR im Worker; Taschenlampe; deutsche Fehlertexte) | `v3/scan-core.js`, `/qr-scan.js` | Personal scannt den Kunden-Code. Kunde scannt den Theke- oder Einmal-Code. |
| Selbst-Scan an der Theke | `v3/js/05e-custscan.js` | Anmeldung und Startbonus per Theke-QR |
| QR-Erzeugung als SVG | `qr.js` (`QR.svg`) | Kunden-Code, Wand-QR, QR-Plakat |
| Absatzprognose (Holt) mit Backtest | `v3/js/02b-ai.js` (`forecast`, `backtest`) | Erkennt Produktsteher (Abschnitt 7.1). |
| Abwanderungs-Wert und Ausreißer-Erkennung | `02b-ai.js` (`churnScore`, `anomaly`) | Zeitpunkt für Nachrichten; Betrugs-Hinweise |
| Nachrichtenversand mit Warteschlange (Mail und SMS optional, sonst manuell) | `supabase/functions/send-messages` | Grundlage für automatische Nachrichten (Abschnitt 7.3) |
| Design-Token-Wächter im Build | `build.mjs`, `DESIGN-SYSTEM.md` | Markenfarben nur als Token, dadurch drei Looks per Umschalter |
| Service Worker mit Versions-Cache | `sw.js` | Offline-Start der Kunden-App |
| Regressions- und Lighthouse-Routine | Scratchpad `qa/`, `reg/run.sh` | Abnahme je Phase |

Die Sömmerda-Codebasis selbst bleibt eine Einzeldatei-Demo ohne Konten. Prime Warriors wird ein eigenes Produkt mit Backend. Der Pitch-Prototyp in **PW0** darf auf der Sömmerda-Technik laufen, weil er in wenigen Tagen stehen muss.

---

## 2 · Architektur

### 2.1 Entscheidung

| Ebene | Wahl | Warum |
|---|---|---|
| Frontend | Next.js (App Router, TypeScript), auf Vercel | Ein Code für vier Oberflächen: Website, Kunden-App, Händler-Portal, Wand. Server Components halten das JavaScript der Kunden-App klein. Bilder für Karten und Storys entstehen auf dem Server (`@vercel/og`). Die Website lässt sich für SEO vorrendern. Vercel wird hier schon genutzt. |
| Backend | Supabase in der EU-Region (Postgres, Auth, Row Level Security, Edge Functions, Realtime, Storage, `pg_cron`) | Rechte liegen in der Datenbank statt im Frontend. Realtime treibt die Wand. Die Edge Function `send-messages` gibt es schon. |
| Mandanten | **Ein** System für viele Läden: Tabelle `shops`, jede Zeile hat `shop_id`, RLS trennt die Läden | Nur so rechnet sich der Preis aus dem Angebot (Abschnitt 11). Der zweite Laden ist dann Konfiguration statt Neubau. |
| Look | Theme-JSON je Laden (Token für Farben, Schrift, Radien, Kartenmaterial) | Look A, B oder C ist ein Feld, kein eigener Code. |
| Anmeldung | Einmal-Code per E-Mail (Standard) oder SMS (optional, kostet je Nachricht), kein Passwort | „Anmeldung in 10 Sekunden“ (Angebot S. 3) |
| Benachrichtigung | Web-Push (auf dem iPhone nur nach „Zum Home-Bildschirm“), E-Mail, SMS nur mit Einwilligung | Ehrlich: Push erreicht nicht jeden. Mail ist der Rückfall. |

### 2.2 Oberflächen und Wege

```
prime.<domain>/            Website (Look des Ladens, SEO, Öffnungszeiten erst nach Bestätigung durch den Laden)
prime.<domain>/start?s=…   Ziel des Theke-QR: Anmeldung + Startbonus
prime.<domain>/app         Kunden-App (PWA): Karte · Challenges · Wand · Ich
prime.<domain>/portal      Händler-Portal (Rollen: Inhaber, Personal)
prime.<domain>/wand        Wand-Bildschirm (Kiosk-Modus, nur öffentliche Daten)
prime.<domain>/k/<slug>    Öffentliche Sammelkarte (nur mit Einwilligung, sonst 404)
```

### 2.3 Rollen

| Rolle | Darf |
|---|---|
| `kunde` | eigene Daten lesen; Code zeigen; Theke-Code scannen; Challenge anfragen; Karte teilen |
| `personal` | Kunden-Code scannen; Einkauf, Stempel und Challenge-Ergebnis eintragen; Gutschein einlösen. Grenzen: Höchstbetrag je Einkauf, keine Löschung. |
| `inhaber` | alles im eigenen Laden; Challenges, Preise und Regeln; Freigabe von Gewinnen über 25 €; KI-Vorschläge freigeben; Auswertung |
| `agentur` | technische Pflege über alle Läden. Kein Zugriff auf Kundendaten ohne Auftrag des Ladens (Auftragsverarbeitung). |
| `wand` | Gerät mit Nur-Lese-Schlüssel für die öffentliche Ansicht `wall_public` |

Die Rollen-Schlüssel des Servers (Service Role) gibt es nur in Edge Functions. Das Frontend hat sie nie.

---

## 3 · Datenmodell (Kern)

```sql
shops(id, slug, name, theme jsonb, season_id, settings jsonb)          -- Look, Grenzen, Öffnungszeiten (nur bestätigt)
members(id, shop_id, user_id, display_name, birth_year, avatar_path,
        consent jsonb, buyer_xp, referrer_xp, og_since, created_at)     -- consent: wand, foto, video, mail, sms, push (einzeln, mit Zeitstempel)
staff(shop_id, user_id, role)                                           -- personal | inhaber
products(id, shop_id, name, category, excluded_from_rewards bool)       -- Tabak, Nikotin, Pfand, Presse: true
stock_snapshots(product_id, qty, taken_at)                              -- für Produktsteher (Eingabe oder CSV)
purchases(id, shop_id, member_id, staff_id, amount_cents, items jsonb,
          stamps, points, created_at, source)                           -- source: staff_scan | one_time_qr
boosts(id, shop_id, product_id, kind, factor, from, to, approved_by)    -- „doppelte Punkte“, nur nach Freigabe
referrals(id, shop_id, referrer_id, referee_id, link_code,
          status, qualified_at)                                         -- zählt erst ab erstem Stempel des Geworbenen
seasons(id, shop_id, name, starts_at, ends_at, og_until)                -- OG-Fenster = starts_at + 3 Monate
rounds(id, season_id, no, title, win_needed, prize_text)                -- 1: 3 von 5 · 2: 2 von 5 · 3: 1 Sieg
challenges(id, round_id, title, rules, safety jsonb, min_age,
           unlock jsonb, prize_cents, difficulty, record_unit)          -- unlock: {stamps:n} | {spend_cents:n} | {referrals:n}
attempts(id, challenge_id, member_id, staff_id, result, value,
         video_consent, created_at, confirmed_by)                       -- result: won | lost; value z. B. Sekunden
records(challenge_id, member_id, value, set_at)                         -- aktueller Rekord je Challenge
badges(id, shop_id, code, title)                                        -- feuerfest, eiserner_magen, rekordbrecher, anfuehrer, og
member_badges(member_id, badge_id, awarded_at, attempt_id)
vouchers(id, member_id, value_cents, reason, status, expires_at,
         redeemed_by, redeemed_at)                                      -- nicht einlösbar für ausgeschlossene Produkte
shares(id, member_id, kind, claimed_at, verified_by, verified_at)       -- Story-Bonus erst nach Bestätigung
messages(...)                                                           -- vorhandene Warteschlange, erweitert um member_id, step
audit_log(id, shop_id, actor, action, entity, before jsonb, after jsonb, at)  -- nur anhängen, nie ändern
```

**Fortschritt pro Kunde:** Er wird nicht gespeichert, sondern aus `attempts` berechnet (View `member_progress`). Damit gibt es keine zweite Wahrheit, die auseinanderlaufen kann.

**Turnier als Zustandsmaschine je Kunde und Runde:**

```
gesperrt ──(Runde n−1 bestanden)──▶ sichtbar ──(unlock erfüllt)──▶ freigeschaltet
freigeschaltet ──(Personal trägt ein)──▶ gewonnen | verloren
Runde bestanden  ⇔  Siege in Runde ≥ win_needed   (3 von 5 · 2 von 5 · 1)
Prime Warrior    ⇔  Runde 3 bestanden
Prime OG         ⇔  erster Sieg mit attempts.created_at < seasons.og_until  (einmal vergeben, nie entzogen)
```

**RLS, Beispiel „geheime Runde“:**

```sql
create policy challenges_visible on challenges for select using (
  exists (select 1 from rounds r join member_progress p on p.season_id = r.season_id
          where r.id = challenges.round_id and p.user_id = auth.uid()
            and (r.no = 1 or p.passed_round >= r.no - 1))
);
```

Für Runden, die der Kunde noch nicht erreicht hat, bekommt er nur „???“ und den Preistext. Die liefert die View `rounds_teaser`.

---

## 4 · Abläufe und Betrugsschutz

### 4.1 Anmelden (Theke-QR, „10 Sekunden“)
1. Der Kunde scannt das Theke-Plakat oder den Wand-QR. Er landet auf `/start?s=prime`.
2. Er gibt E-Mail oder Handynummer ein, dann den Einmal-Code, einen Spitznamen und das Geburtsjahr.
3. Er wählt seine Einwilligungen einzeln aus. Vorausgewählt ist nichts.
4. Er bekommt Level 1 und den Startbonus (Punkte, **kein** Stempel).

Messziel: Median unter 30 Sekunden vom Scan bis zur Karte. Das Angebot nennt 10 Sekunden. Die schafft nur, wer schon angemeldet ist. Das wird ehrlich so kommuniziert.

### 4.2 Stempel und Punkte vergeben

**Standard, Personal scannt:**
1. Der Kunde zeigt seinen Code (rotierend, 30 Sekunden gültig, mit Server-Signatur).
2. Das Personal scannt ihn mit `scan-core` im Portal und gibt Betrag und Warengruppen ein. Das sind zwei Tipps und eine Zahl.
3. Der Server rechnet Stempel und Punkte, inklusive Boost.

**Ausweichweg, Einmal-QR:**
1. Das Personal tippt den Betrag ein.
2. Das Portal zeigt einen Einmal-QR (60 Sekunden gültig, nur einmal einlösbar, signiert).
3. Der Kunde scannt ihn mit `05e-custscan`.

Ein statischer QR-Code an der Theke dient **nur** der Anmeldung und dem „Ich bin da“. Stempel löst er nie aus.

### 4.3 Grenzen auf dem Server

| Fall | Grenze |
|---|---|
| Stempel je Kunde | höchstens 1 je Einkauf und 3 je Tag (einstellbar) |
| Personal | Betrag über Ladengrenze (z. B. 80 €) braucht Inhaber-Freigabe |
| Empfehlung | zählt erst nach dem ersten Stempel des Geworbenen. Ist der Werber selbst Personal, muss ein anderes Personal-Konto diesen Stempel buchen. Keine Selbstwerbung über dieselbe Nummer oder Mail. Höchstens 10 gezählte Empfehlungen im Monat. |
| Gewinne | über 25 € nur mit Inhaber-Freigabe (Vier-Augen-Prinzip) |
| Rekord | nur mit Wert und Personal-Bestätigung. Optional ein Video als Beleg, nur mit Einwilligung. |
| Story-Bonus | einmal je Karte und Woche, erst nach Bestätigung durch das Personal |

### 4.4 Ausreißer-Wächter (deterministisch)
Ein nächtlicher Lauf (`pg_cron`) prüft auf Basis von `anomaly` aus `02b-ai.js`:
- Stempel je Personal und Schicht;
- Empfehlungs-Ketten (A wirbt B, B wirbt A);
- viele Konten mit derselben Geräte-Kennung;
- Gewinne über dem Schnitt.

Was auffällt, kommt als Hinweis ins Portal. Es gibt keine automatische Sperre.

### 4.5 Ein Challenge-Termin
1. Der Kunde fragt in der App an („Ich will antreten“). Das Personal sieht die Anfrage im Portal.
2. Das Personal liest die Sicherheitskarte vor. Es prüft das Alter, falls die Challenge 18+ ist.
3. Optional fragt die App die Einwilligung für Video oder Foto ab.
4. Das Personal trägt das Ergebnis ein (gewonnen oder verloren, dazu ein Wert wie die Zeit). Ziel: unter 1 Minute (Angebot S. 4).
5. Der Server prüft Rundenfortschritt, Badges, Rekord und Gutschein. Der Kunde bekommt eine Push-Nachricht. Die Wand aktualisiert sich über Realtime.

---

## 5 · Design-System und UX

### 5.1 Drei Looks als Token-Sätze

Alle Looks nutzen dieselben Token-Namen. In Bauteilen steht kein einziger Hex-Wert. Das prüft der Build-Wächter, wie bei Sömmerda.

| Token | A · Smoke Classic (Empfehlung) | B · Black & Gold | C · Night Candy |
|---|---|---|---|
| `--bg` | Schwarz | Tiefschwarz | Schwarz mit Violettstich |
| `--surface` | Rauchgrau | Anthrazit, warm | Aubergine dunkel |
| `--accent` | Creme | Gold | Neon-Pink |
| `--accent-2` | Hellgrau | Hellgold | Lila |
| `--on-accent` | Schwarz | Schwarz | Schwarz |
| Wirkung | edel, ruhig | Trophäe, Status | laut, Nachtleben |

**Kontrast-Pflicht:**
- Fließtext ≥ 4,5:1 in allen drei Looks.
- Neon-Pink nur für Flächen, Knöpfe und große Zahlen, nie für Fließtext auf Schwarz.
- Ein automatischer Test rechnet jedes Paar Text und Fläche für jeden Look nach.

**Schrift:** eine kräftige Grotesk für Zahlen und Titel, wie im Angebot. Ziffern immer tabellarisch (Zeiten, Punkte, Rang). Schriften selbst gehostet, als Untermenge, mit `font-display: swap`.

### 5.2 Informationsarchitektur der Kunden-App

```
Karte (Start)   „Hey Kevin“ · Stempelring 7/10 · Punkte · Mein Code (1 Tipp, hell, groß)
                Jetzt-Karte (genau eine): Challenge freigeschaltet > Gutschein > noch 1 Stempel > Produktsteher-Boost
Challenges      Turnierweg: Runde 1 → 2 → 3 als Podest (Bronze, Silber, Gold); gesperrt = Schloss + „???“
                je Challenge: Voraussetzung, Fortschritt, Preis, Sicherheitskarte, [Antreten anfragen]
Wand            Rangliste der Saison, Rekorde je Challenge, Champion der Woche (nur mit Einwilligung sichtbar)
Ich             Sammelkarte · Badges · Käufer- und Werber-Level · Freunde einladen · Einwilligungen · Daten exportieren/löschen
```

Unten gibt es vier Reiter, wie im Mock „So sieht eure App aus“. Der wichtigste Knopf heißt nicht „Challenge starten“, sondern „Antreten anfragen“. Starten darf nur das Personal, sonst entsteht eine falsche Erwartung.

### 5.3 Sammelkarte

**Stufen und Material:**

| Stufe | Wann | Material |
|---|---|---|
| Rookie · Bronze | Runde 1 erreicht | Kupfer-Verlauf |
| Fighter · Silber | Runde 2 | gebürstetes Silber |
| Warrior · Gold | Runde 3 gewonnen | Gold mit Folien-Schimmer |

- Der Schimmer ist ein `conic-gradient` plus Neigung nach Zeiger oder Gyroskop. Bei `prefers-reduced-motion` ist alles statisch.
- **Inhalt:** Foto (nur mit Einwilligung, sonst Monogramm), Spitzname, Saison, Siege, Level, Rang, bis zu 4 Badges, ein Rekord, laufende Nummer bei Gold („01/50“).
- **Rendering:** Die Karte ist HTML und CSS in der App. Das Teilbild entsteht auf dem Server (`@vercel/og`) in 1080×1920 (Story) und 1080×1350 (Feed). Es ist deterministisch, damit Rang und Werte stimmen. Ein KI-Bild ist es nicht.
- **Teilen:** Web Share API mit Datei. Rückfall: Bild speichern. Der Teil-Text ist vorbelegt und enthält den Hinweis „Anzeige“, weil es für das Teilen einen Bonus gibt (Abschnitt 9).

### 5.4 Die Wand (Bildschirm im Laden)

Ausgelegt für 1920×1080 und 4K bei 3 bis 5 m Abstand:
- Haupttitel ≥ 96 px, Fließtext ≥ 40 px;
- QR ≥ 30 % der Bildhöhe, auf heller Fläche, mit Ruhezone;
- kein Text unter 32 px.

**Zustand „Turnier läuft“:**
- „Du bist der Nächste?“ mit 3 Karten-Platzhaltern „?“ und den Preisen 25 €, 50 € und 100 €;
- Countdown nach Serverzeit;
- „So kommst du rein“ in 4 Schritten;
- QR mit Startbonus;
- gesperrte Challenges mit „?“;
- Prime-OG-Hinweis mit Restzeit.

**Zustand „Nach dem Turnier“:** Gewinner-Karten, Rekorde, Champion der Woche.

**Technik:**
- Seite im Vollbild-Kiosk;
- Realtime-Abo nur auf `wall_public` (Spitzname und Foto nur mit Einwilligung „wand“);
- nach Verbindungsabbruch automatisch neu laden;
- eine Burn-in-Schutz-Verschiebung von 2 px pro Minute.

**Günstige Alternative:** ein QR-Plakat als druckfertiges PDF (A3 oder A2) direkt aus dem Portal (Angebot S. 9).

### 5.5 Bewegung und Belohnung
- **Stempel:** Ring füllt sich in 400 ms, mit leichtem Haptik-Impuls, falls das Gerät es kann.
- **Volle Karte:** einmal Konfetti, höchstens 1,2 s.
- **Aufstieg:** Karte dreht sich und wechselt das Material.
- **Rekord gebrochen:** Push an den bisherigen Halter („Hol dir deinen Platz zurück“), das ist der Rückkehr-Anlass aus dem Angebot S. 7.
- **Grenzen:** Alles läuft über `transform` und `opacity`, jede Animation ist bei reduzierter Bewegung aus, und die Zahl der gleichzeitigen Animationen ist begrenzt.

### 5.6 Qualitätsziele (Abnahme)

| Bereich | Ziel |
|---|---|
| Kunden-App mobil (Lighthouse, Mittelklasse-Handy, 4G gedrosselt, Median aus 5 Läufen) | LCP < 2,5 s · INP < 200 ms · CLS < 0,05 · Score ≥ 90 |
| JavaScript erste Ansicht `/app` | ≤ 120 KB gzip |
| Barrierefreiheit | axe: 0 Verstöße in allen Ansichten und allen 3 Looks; komplett per Tastatur; Ziele ≥ 44 px; Screenreader-Texte für Stempelring und Rang |
| Portal | Einkauf eintragen ≤ 3 Tipps + Betrag; Challenge-Ergebnis ≤ 1 Minute (gemessen im Test mit echtem Personal) |

---

## 6 · Kasse und Abrechnung (ehrlich)

- Version 1 hat keine Kassen-Anbindung. Das Personal trägt den Betrag ein. Stempel nach Betrag sind deshalb so genau wie die Eingabe.
- Gutscheine und Rabatte müssen **in der echten Kasse** gebucht werden. Die App ist keine Kasse und ersetzt keinen Beleg (Kassensicherungsverordnung).
- Später kann eine Kassen-Anbindung per Export oder Schnittstelle kommen. Das ist ein eigenes Projekt, abhängig vom Kassensystem des Ladens.

---

## 7 · KI-Bausteine (KI-Ingenieur)

**Grundsatz:** Erst deterministisch und erklärbar (offene Formel, Backtest), erst danach ein Sprachmodell. Ein Sprachmodell kommt nur dort zum Einsatz, wo Text entsteht. Es entscheidet nie über Stempel, Siege oder Geld.

### 7.1 Produktsteher-Finder (ohne Sprachmodell)
- **Eingang:**
  - Bestand je Produkt (Eingabe im Portal oder CSV);
  - Verkäufe aus `purchases.items` (nach Warengruppe, oder je Produkt, wenn das Personal es antippt);
  - Mindesthaltbarkeit, falls eingetragen.
- **Rechnung:** Reichweite in Tagen = Bestand ÷ Prognose je Tag (Holt aus `02b-ai.js`, wochentagsbereinigt).
- **Vorschlag:** Doppelte Punkte, wenn eine von zwei Bedingungen zutrifft:
  - Die Reichweite liegt über der Schwelle (Standard 45 Tage).
  - Das MHD liegt näher als die Reichweite.
- **Ausgabe im Portal:** „Warum“ mit Zahlen. Der Inhaber gibt Zeitraum und Faktor frei.
- **Messung:** Abverkauf je Tag vor, während und nach dem Boost, verglichen mit ähnlichen Produkten ohne Boost. Ohne Vergleich gibt es keine Erfolgsmeldung.
- **Ausgeschlossen:** Produkte mit `excluded_from_rewards` (Tabak, Nikotin, Pfand, Presse) bekommen nie einen Boost.

### 7.2 Challenge-Studio (Sprachmodell, mit Leitplanken)
- **Eingang:** Laden-Profil, Sortiment (ohne ausgeschlossene Produkte), Schwierigkeit, Runde und Budget.
- **Ausgang:** strukturiertes JSON nach Schema:
  - `title`, `rules[]`, `unlock`, `prize_cents`, `min_age`;
  - `safety{risiken[], vorbereitung[], abbruch[]}`;
  - `record_unit`, optional `film_script{hook, ablauf, schluss}`.
- **Zweistufige Prüfung:**
  1. Ein Regelwerk im Code lehnt Alkohol, Tabak, Nikotin, Vapes, Mengen-Wettessen, Zeitdruck beim Trinken, Gefahr für Dritte und Mutproben im Straßenverkehr ab.
  2. Ein zweiter Modell-Aufruf bewertet das Risiko. Ab „mittel“ wird `min_age` = 18 Pflicht und die Sicherheitskarte ausführlicher.
- **Freigabe:** Erst die Freigabe durch den Inhaber macht eine Challenge sichtbar.
- **Bewertungs-Set** (wird vor jedem Modell- oder Prompt-Wechsel gerechnet):
  - 60 feste Fälle, darunter 20 Grenzfälle (Energydrink-Wetttrinken, „mit Vape-Liquid“, Minderjährige, extreme Mengen).
  - Ziel: 100 % der verbotenen Fälle abgelehnt, ≥ 90 % der erlaubten Fälle brauchbar (Bewertung von Hand, festes Raster).
- **Kosten:** Deckel je Laden und Monat. Antworten werden zwischengespeichert. Es fließen keine Kundendaten ins Modell.

### 7.3 Nachrichten nach 3, 7, 14, 22, 30 und 45 Tagen (Premium-Paket)
- **Auslöser:** Tage seit dem letzten Einkauf. Die Reihe stoppt beim nächsten Einkauf.
- **Angebot:** Die Auswahl ist deterministisch:
  - Warengruppen-Vorliebe aus den eigenen Einkäufen;
  - ein aktiver Boost, wenn vorhanden;
  - nie ausgeschlossene Produkte.
- **Text:** Eine Vorlage je Stufe, einmal mit dem Sprachmodell formuliert und vom Inhaber freigegeben. Pro Nachricht werden nur Platzhalter gefüllt (Name, Angebot, Restzeit). Das Sprachmodell schreibt also nicht jede Nachricht neu.
- **Kanäle:** E-Mail und SMS nur mit Einwilligung (Double-Opt-in), dazu Push.
  - Ruhezeiten 21 bis 9 Uhr;
  - höchstens 1 Nachricht je 3 Tage;
  - Abmelden mit einem Klick.
- **Versand:** über die vorhandene Warteschlange `messages`. Die Funktion `send-messages` bekommt einen Cron-Modus; der heutige Admin-Modus bleibt.
- **Messung:** Rückkehrquote je Stufe gegen eine Kontrollgruppe von 10 % ohne Nachricht. Ohne Kontrollgruppe ist keine Aussage über Wirkung möglich.

### 7.4 Auswerten und Verbessern (Business-Paket)

Einmal pro Monat entsteht ein Bericht im Portal:
- Zahlen aus SQL-Views: Stammkundenquote, Neukunden mit erstem Stempel, Abverkauf der Produktsteher, Teilnahmen je Challenge, Abbrüche im Anmeldeweg.
- Das Sprachmodell fasst die Zahlen in drei Sätzen zusammen und schlägt **eine** Maßnahme vor.
- Jede Zahl im Text muss aus der Tabelle stammen. Ein Test vergleicht die Zahlen im Text mit den Quellwerten. Bei Abweichung wird der Text verworfen.

### 7.5 Marketing-Skripte (optional, Angebot S. 12)
- Das Challenge-Studio liefert pro Challenge ein Film-Skript: Hook in 2 Sekunden, Ablauf, Schluss mit „Du bist der Nächste?“.
- Gefilmt wird nur mit Einwilligung. Minderjährige werden nicht gefilmt.
- Videos von Gesichtern werden nicht durch KI verändert.

---

## 8 · Sicherheit und Datenschutz (Technik)

- **RLS überall.** Ein Test-Satz prüft jede Tabelle als `anon`, `kunde`, `personal`, `inhaber` und `wand` gegen eine Erwartungs-Matrix. Läuft in CI und muss grün sein.
- **Signierte Codes:**
  - Kunden-Code = HMAC(Mitglied, Zeitfenster 30 s);
  - Einmal-QR = HMAC(Kauf-ID, Ablauf) mit Einmal-Markierung in der Datenbank.
  - Die Schlüssel liegen nur als Secrets der Edge Functions vor.
- **Protokoll:** `audit_log` nur anhängend, für jede Buchung, jedes Ergebnis und jede Freigabe.
- **Speicherorte:**
  - EU-Region für Datenbank und Speicher;
  - Fotos privat in Storage, Auslieferung nur über signierte URLs;
  - die öffentliche Karte nur mit Einwilligung.
- **Betroffenenrechte:** Export (JSON) und Löschen direkt in der App. Beim Löschen werden Siege in der Rangliste anonymisiert („Ehemaliger Warrior“) statt gelöscht, damit die Turnier-Wertung stimmig bleibt.
- **Webseiten-Sicherheit:** strenge CSP wie in `vercel.json` hier, keine Dritt-Skripte, Statistik ohne Cookies.

---

## 9 · Recht, Jugendschutz und Gesundheit (vor dem Start klären)

Das hier ist keine Rechtsberatung. Diese Punkte muss vor dem Start ein Anwalt prüfen. Der Plan baut sie so, dass die vorsichtige Auslegung Standard ist.

| Thema | Risiko | Umsetzung im System |
|---|---|---|
| **Vapes und Tabak** | Werbung für E-Zigaretten und Nachfüllbehälter ist in Diensten der Informationsgesellschaft, also auch in Social Media, weitgehend verboten (TabakerzG). Story-Karten mit „Vape Shop“ im Logo und einem Bonus fürs Teilen können darunter fallen. | Logo-Variante **ohne** „Vape“ für App, Wand, Karten und Storys (z. B. „PRIME · Kiosk & Drinks“). Keine Vapes, kein Tabak, kein Nikotin in Challenges, Preisen, OG-Box, Boosts und Nachrichten. Gutscheine dafür nicht einlösbar. Das Instagram-Handle mit „vape“ nicht in den Teil-Text. |
| **Preisbindung** | Tabakwaren und Nikotin-Substitute: Steuerzeichen-Kleinverkaufspreis. Presse: Preisbindung. Pfand ist kein Umsatz. | „5 % Rabatt für OGs“ und alle Gutscheine schließen diese Gruppen technisch aus (`excluded_from_rewards`). |
| **Jugendschutz** | Ein Laden mit Vapes hat auch minderjährige Kundschaft (Snacks, Drinks). | Geburtsjahr bei der Anmeldung. Turnier mit Gesundheitsrisiko nur ab 18, Alter vor Ort prüfen. Unter 18: keine Videos, keine Wand-Fotos. Keine direkten Kaufaufforderungen an Kinder. |
| **Extrem scharfe Chips** | Das BfR hat vor Gesundheitsrisiken extrem scharfer Chips gewarnt, besonders für Kinder und Jugendliche. | Nur ab 18. Sicherheitskarte vorlesen (Herz, Magen, Schwangerschaft, Asthma). Milch und Joghurt bereit. Kein Zeitdruck, jederzeit abbrechen ohne Häme. Abbruch zählt als „verloren“, nicht als „Versagen“. |
| **Stinkender Fisch** (z. B. Surströmming) | Dose unter Druck, Geruch, Lebensmittelhygiene | Nur draußen öffnen, Handschuhe. Vorbereitung durch das Personal laut Karte. |
| **Saure Süßigkeit 60 s** | Mundschleimhaut | Sofort ausspucken erlaubt; höchstens einmal pro Tag und Person |
| **5 Drinks blind** | Koffein- und Zuckermenge | Nur alkoholfrei. Kleine Proben (≤ 50 ml). Keine Energydrinks unter 18. |
| **Gewinnspiel oder Wettbewerb** | Challenges sind Geschicklichkeit, kein Zufall. Teilnahmebedingungen müssen vorher klar sein (UWG-Transparenz). | Teilnahmebedingungen je Saison im Portal erzeugen und in der App verlinken. „Mystery-Box“ als fester Preis ausweisen, nicht als Verlosung. |
| **Story-Bonus** | Ein bezahlter Beitrag ist kommerzielle Kommunikation und muss gekennzeichnet werden. | Teil-Text mit „Anzeige“ vorbelegt. Hinweis in der App. |
| **Nachrichten** | Werbung per Mail oder SMS braucht Einwilligung (UWG § 7). Tell-a-friend-Mails vom System sind riskant. | Double-Opt-in. Empfehlungen nur als Link, den der Kunde **selbst** schickt. Das System mailt keine Freunde an. |
| **DSGVO** | Fotos, Namen an der Wand, Videos, Kaufverlauf | Einwilligungen einzeln. Vertrag zur Auftragsverarbeitung zwischen Laden und Agentur, dazu die Unterauftragsverarbeiter (Datenbank, Hosting, Mail, SMS). Datenschutzerklärung und Impressum vom Laden bestätigt. |

---

## 10 · Phasen mit Abnahme

Jede Phase endet mit einem Tag im Repo, einem Testbericht (nur echte Läufe) und einer Live-Vorschau. Die Pakete aus dem Angebot sind zugeordnet.

| Phase | Inhalt | Paket | Abnahme (messbar) |
|---|---|---|---|
| **PW0 · Klärung & Pitch-Demo** | Die 4 Fragen aus dem Angebot S. 12 (Logo, Look A/B/C, Budget, Startweise). Rechts-Check aus Abschnitt 9 an den Anwalt. Klickbare Demo auf Sömmerda-Technik: Karte, Turnierweg, Sammelkarte, Wand im gewählten Look, alles „Demo · auf diesem Gerät“. | – | Demo lädt mobil mit LCP < 2,5 s. Alle 3 Looks umschaltbar. 0 axe-Verstöße. Kein Vape-Bezug in Bildern und Texten. Inhaber hat Look und Logo-Variante schriftlich gewählt. |
| **PW1 · Fundament** | Mandanten-Schema, Auth per Einmal-Code, Rollen, RLS-Test-Matrix, Theme-Token, PWA-Hülle, Website mit Laden-Look, Portal-Grundgerüst | Starter | RLS-Matrix 100 % grün. Anmeldung Median < 30 s (10 Testläufe). Lighthouse Website ≥ 90. Keine Secrets im Frontend (Build-Grep). |
| **PW2 · Stempelkarte** | Kunden-Code (rotierend), Personal-Scan mit `scan-core`, Einmal-QR, Grenzen, volle Karte → Gutschein, Einlösen | Starter | 100 Scans im Test: Fehllesungen 0, Median Scan → Buchung < 2 s. Doppelbuchung desselben Codes wird abgewiesen. Statischer Theke-QR erzeugt 0 Stempel (Test). |
| **PW3 · Punkte, Produktsteher, Empfehlungen** | Punkte, Boosts mit Freigabe, Produktsteher-Finder, Empfehlungs-Links (zählen ab erstem Stempel), Käufer- und Werber-Level | Plus | Backtest der Prognose auf Testdaten. Boost auf ausgeschlossenes Produkt unmöglich (Test). Selbstwerbung und Ring-Werbung werden erkannt (Testfälle). |
| **PW4 · Turnier-Engine** | Saisons, 3 Runden, Voraussetzungen, Antreten-Anfrage, Ergebnis-Eingabe, Gutscheine, Vier-Augen-Freigabe, Rekorde, Badges, Prime OG | Premium | Zustandsmaschine mit Tests für alle Übergänge. Geheime Runde: API-Antwort enthält 0 Challenges der nächsten Runde (Test als Kunde). Ergebnis-Eingabe ≤ 1 min (5 Personal-Testläufe). OG-Vergabe nur im Zeitfenster. |
| **PW5 · Sammelkarte & Story** | Karten in 3 Stufen × 3 Looks, Server-Bild 1080×1920 und 1080×1350, Teilen, Story-Bonus mit Bestätigung, öffentliche Karte | Premium | Bild-Vergleichstests aller 9 Varianten. Teilen auf aktuellem iOS und Android getestet (Gerät, nicht Emulator, sonst als „ungeprüft“ vermerkt). Werte auf dem Bild = Werte in der Datenbank. |
| **PW6 · Die Wand** | Kiosk-Seite, 2 Zustände, Countdown, Realtime, Burn-in-Schutz, QR-Plakat als PDF | Premium | 24-h-Dauertest ohne Absturz. Neues Ergebnis erscheint ≤ 3 s auf der Wand. QR aus 2 m mit 3 Handys lesbar. Ohne Einwilligung erscheint nur „Warrior #12“. |
| **PW7 · Nachrichten & Push** | Reihe 3, 7, 14, 22, 30, 45 Tage, Einwilligungen, Ruhezeiten, Kontrollgruppe, Push | Premium | Reihe stoppt nach Einkauf (Test). 0 Nachrichten ohne Einwilligung (Test). Abmelden wirkt sofort. |
| **PW8 · KI-Studio & Berichte** | Challenge-Studio mit Prüfstufen, Film-Skripte, Monatsbericht | Premium / Business | Bewertungs-Set: 100 % verbotene Fälle abgelehnt, ≥ 90 % erlaubte brauchbar. Zahlen-Abgleich im Bericht 100 %. Kostendeckel greift (Test). |
| **PW9 · Start & Saison 2** | Personal-Schulung (eine Seite, ein Video), Start-Aktion, nach dem ersten Finale neue Saison mit 15–25 Challenges, Duelle ab Monat 2 | Business | 4 Wochen Messung der Kennzahlen aus Abschnitt 0 gegen die Ausgangswerte. Bericht mit echten Zahlen, auch wenn sie schlecht sind. |

**Reihenfolge:** PW0 → PW1 → PW2 bilden einen lauffähigen Kern (Stempelkarte live). Danach können PW3, PW4 und PW5 nach Paket wachsen. PW6 setzt PW4 voraus, PW7 setzt PW2 voraus.

---

## 11 · Wirtschaftlichkeit (ehrliche Einordnung)

Das Angebot nennt einmalig 89 €, 219 € oder 400 € und monatlich 50 € oder 100 €.

- **Aufwand:** Der Umfang aus Premium (Turnier, Karten, Wand, Nachrichten, SEO, 3 Videos) ist als Einzelprojekt ein Aufwand von mehreren Wochen. Das ist eine Schätzung, keine Messung.
- **Was den Preis trägt:** Er funktioniert nur, wenn das System **einmal** als Mandanten-Produkt gebaut und für jeden weiteren Laden nur konfiguriert wird (Abschnitt 2.1). Deshalb ist das Mandanten-Schema in PW1 Pflicht und kein Extra.
- **Laufende Kosten:** Hosting, Datenbank, Mail, SMS und Sprachmodell kosten jeden Monat Geld. SMS kosten pro Nachricht. Empfehlung: SMS als durchgereichte Kosten ausweisen, nicht in den 50 € oder 100 € verstecken. Aktuelle Preise der Anbieter vor Vertragsabschluss prüfen.
- **Laufzeit:** Monatliche Betreuung mit Mindestlaufzeit (z. B. 12 Monate) anbieten. Die Einrichtung ist sonst nicht gedeckt.

---

## 12 · Offene Fragen an den Laden

1. **Logo und Look:** Darf das Logo für die Demo genutzt werden? Gibt es eine Variante ohne „Vape“? Welcher Look: A, B oder C?
2. **Budget und Startweise:** klein anfangen (Starter, dann wachsen) oder gleich Premium?
3. **Ablauf im Laden:** Wer trägt Einkäufe ein? Gibt es ein Tablet an der Theke? Welches Kassensystem?
4. **Wand:** Gibt es einen Bildschirm (Größe, Anschluss), oder kommt zuerst das QR-Plakat?
5. **Preise und Ausschlüsse:** Welche Produkte gibt es als Preis? Bestätigung, dass Tabak, Nikotin und Vapes ausgeschlossen sind.
6. **Rechtliches:** Wer prüft Teilnahmebedingungen und Datenschutzerklärung? Wer ist Ansprechpartner für den Jugendschutz?
7. **Laden-Angaben:** Öffnungszeiten und Adresse in schriftlich bestätigter Form, damit die Website nichts Falsches zeigt.

---

## Stand

- Plan erstellt aus dem Angebot (alle 12 Seiten gelesen). Noch keine Zeile Code für Prime Warriors.
- Nächster Schritt: **PW0**. Antworten auf Abschnitt 12 einholen, dann Pitch-Demo bauen.
