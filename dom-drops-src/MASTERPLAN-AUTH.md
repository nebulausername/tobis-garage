# Masterplan „Türsteher“: Anmeldung, Registrierung und 100 Gratis-Kronkorken

> **Auftrag:** „Juicy Auth-System. Registrieren und Anmelden zuerst mit Gmail und Apple, als 3. Option eigene E-Mail. Danach Handynummer eingeben für 100 Gratis-Punkte direkt zum Start. Ohne das kommt man nicht in die App. Master-Plan, Experten-Niveau UX und UI.“
> **Grundlage:** Stand nach Commit `28df850`. Heute: `v3/auth.html` (Liquid-Dialog) und `v3/js/05-cart.js` (`doLogin`, `doReg`, `demoLogin`) speichern Konten **nur lokal** in `localStorage`. Willkommensbonus heute: 50 Kronkorken (`kkInit` in `01-core.js`).
> **Regeln bleiben:**
> - Es wird keine Serververbindung oder echte Anmeldung vorgetäuscht. Darum braucht dieser Plan ein **echtes Backend** (Supabase Auth), sonst ist „Mit Google anmelden“ eine Lüge.
> - Vapes bekommen nie Punkte. Der Bonus ist Kronkorken-Guthaben, kein Rabatt auf 18+-Artikel.
> - Grundlinie aus PLAN-v4 Abschnitt 37 (Ladezeit, Größe) darf nicht schlechter werden.

---

## 0 · Leitidee: der Türsteher

Der Club hat einen Eingang, und der ist **ein Erlebnis, kein Formular**.

| Schritt | Frage an den Nutzer | Dauer (Ziel) | Gefühl |
|---|---|---|---|
| 1 · **Tür** | „Wie willst du rein?“ (Google, Apple, E-Mail) | 3 s | ein Tipp, fertig |
| 2 · **Name** | „Wie sollen wir dich nennen?“ (nur wenn er fehlt) | 5 s | persönlich |
| 3 · **Nummer** | „Deine Nummer = 100 Kronkorken.“ | 20 s | Belohnung in Sicht |
| 4 · **Jackpot** | – (Kronkorken regnen, Zähler läuft auf 100) | 3 s | Dopamin |

**Gesamt unter 45 Sekunden**, keine Passwörter im Standardweg, kein Schritt ohne sichtbaren Gewinn.

Kernsatz für jeden Bildschirm: **„Noch X Schritt(e) bis zu deinen 100 Kronkorken.“** Die Belohnung wird nicht am Ende versteckt, sie ist vom ersten Bildschirm an sichtbar (Ziel-Gradient-Effekt).

---

## 1 · Befund heute

| # | Befund | Beleg | Folge |
|---|---|---|---|
| B-1 | Konten liegen nur im Browser (`S.users`, Passwort-Hash lokal). | `05-cart.js` `doReg` | Gerät weg = Konto weg. Kein Login auf zweitem Gerät. |
| B-2 | Kein Google/Apple. Registrierung braucht 4 Felder + Passwort + Haken. | `auth.html` | Hohe Absprungrate, vor allem am Handy. |
| B-3 | Telefonnummer optional und unbestätigt. | `#rgTel` | Kein Schutz gegen Mehrfachkonten, Bonus wäre beliebig oft abholbar. |
| B-4 | App ist ohne Konto voll nutzbar, Anmeldung erscheint erst bei Aktionen. | `openAuth(...)` in `07-app.js` | Widerspricht dem neuen Ziel „ohne Konto kein Zutritt“. |
| B-5 | Demo-Kunde / Demo-Admin stehen prominent im Login. | `.demo-login` | Muss bleiben (Vorführung), darf aber den echten Eingang nicht verwässern. |

---

## 2 · Architektur-Entscheidung

### 2.1 Backend: Supabase Auth

- Supabase ist schon im Projekt (CSP erlaubt `ausqirgaghwsnupfoeuv.supabase.co`, Region Frankfurt, DSGVO-tauglich).
- Supabase Auth kann alles Nötige: **Google**, **Apple**, **E-Mail-Code (OTP)**, **SMS-Code** und Nummer an bestehendes Konto hängen (`phone_change`).
- **Empfehlung:** eigenes Projekt `soemmerda-drinks` statt `vape-am-dom` mitzubenutzen (getrennte Nutzer, getrennte Datenschutz-Zwecke). → Offene Entscheidung E-1.

### 2.2 Client: kein 50-KB-SDK, eigener Mini-Client

Die App ist eine einzige, stark optimierte Datei. `supabase-js` (~45 KB gz) sprengt das Budget. Stattdessen **`v3/js/01b-auth.js` (~3 KB gz)** direkt gegen die GoTrue-REST-Schnittstelle:

| Aufgabe | Endpunkt |
|---|---|
| Google / Apple starten | `GET /auth/v1/authorize?provider=google\|apple&redirect_to=…&code_challenge=…` (PKCE, S256) |
| Rückkehr einlösen | `POST /auth/v1/token?grant_type=pkce` |
| E-Mail-Code anfordern | `POST /auth/v1/otp` `{ email, create_user: true }` |
| E-Mail-Code prüfen | `POST /auth/v1/verify` `{ type: 'email', email, token }` |
| Nummer anhängen | `PUT /auth/v1/user` `{ phone }` → SMS |
| SMS-Code prüfen | `POST /auth/v1/verify` `{ type: 'phone_change', phone, token }` |
| Sitzung verlängern | `POST /auth/v1/token?grant_type=refresh_token` |
| Abmelden | `POST /auth/v1/logout` |

- Tokens: Access-Token nur im Speicher, Refresh-Token in `localStorage` (Schlüssel `sd.auth.v1`), Erneuerung 60 s vor Ablauf und bei `visibilitychange`.
- Mehrere Tabs: `BroadcastChannel('sd-auth')`, damit nur ein Tab erneuert.
- Offline: gültige Sitzung → App öffnet trotzdem (Daten aus Cache). Ohne Sitzung → Tür mit Hinweis „Du bist offline. Zum Anmelden brauchst du kurz Netz.“

### 2.3 Datenmodell (Migration `supabase/auth-club.sql`)

```sql
create table public.members (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 40),
  nick text unique check (nick ~ '^[A-Za-z0-9ÄÖÜäöüß_.-]{3,16}$'),
  avatar text,                       -- Sticker-Key oder Storage-Pfad
  card_no text unique not null,      -- 8-stellige Club-Kartennummer, serverseitig erzeugt
  marketing_ok boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.kk_ledger (            -- Kronkorken-Buchungen, nur serverseitig schreibbar
  id bigint generated always as identity primary key,
  member_id uuid not null references public.members(id) on delete cascade,
  points int not null,
  kind text not null check (kind in ('welcome_phone','order','mission','redeem','refund','bonus')),
  ref text,
  created_at timestamptz not null default now()
);
create unique index kk_one_welcome on public.kk_ledger(member_id) where kind = 'welcome_phone';

create table public.phone_bonus_claims (   -- 1 Bonus pro Nummer, für immer (auch nach Konto-Löschung)
  phone_hash text primary key,             -- sha256(pepper || E.164), keine Klartextnummer
  claimed_at timestamptz not null default now()
);
```

- **RLS:** `members` nur eigene Zeile lesen/ändern (ohne `card_no`). `kk_ledger` nur eigene lesen, **niemand** schreibt direkt.
- **RPC `claim_phone_bonus()`** (`security definer`): prüft `auth.users.phone_confirmed_at is not null`, rechnet den Hash, legt Claim + Buchung `+100` in **einer** Transaktion an. Gibt `{ granted: true, balance }` oder `{ granted: false, reason: 'already_claimed' }` zurück. Idempotent: zweiter Aufruf schadet nicht.
- Trigger `on auth.users insert` → `members`-Zeile mit Name aus Google/Apple-Metadaten und neuer `card_no`.
- Der bisherige lokale Willkommensbonus (50) entfällt für echte Konten. Demo-Profil behält ihn.

---

## 3 · Ablauf (Zustandsautomat)

Die App fragt beim Start **nicht** „bist du angemeldet?“, sondern „**was fehlt noch?**“. So landet jeder genau dort, wo er aufgehört hat, auch nach App-Neustart oder Rückkehr von Google.

```
             ┌──────────────┐
 Start ─────▶│ Sitzung da?  │── nein ──▶ [TÜR] ──Google/Apple/E-Mail──┐
             └──────┬───────┘                                         │
                    ja ◀──────────────────────────────────────────────┘
                    ▼
            Name vorhanden? ── nein ──▶ [NAME]
                    ▼ ja
          Nummer bestätigt? ── nein ──▶ [NUMMER] ──▶ [CODE]
                    ▼ ja
          Bonus abgeholt?  ── nein ──▶ [JACKPOT] (claim_phone_bonus)
                    ▼ ja
                 [ APP ]
```

- Umsetzung: `Gate.next()` liest `session`, `members`, `user.phone_confirmed_at`, Ledger-Eintrag `welcome_phone` und rendert genau einen Schritt.
- **Harte Sperre:** Solange `Gate` nicht „APP“ meldet, wird `#app` mit `inert` gesperrt und nicht gerendert (kein Durchblitzen, kein Zugriff per Tastatur). Deep Links (`#produkt/…`, `#wand`) werden gemerkt und **nach** dem Jackpot geöffnet.
- **Ausnahmen ohne Sperre:** `#admin` (eigener Händler-Login), Impressum, Datenschutz, „So funktioniert’s“ (Info-Seite, damit man weiß, worauf man sich einlässt).
- Nummer schon an einem anderen Konto → Bonus `already_claimed` → freundlich weiter in die App (kein Endlos-Riegel), siehe 6.3.

---

## 4 · Bildschirme im Detail

Gestaltung: Vollbild statt Dialog. Die bestehende **Liquid-Fläche** (rote SVG-Welle, `#lqA`) wird zur Bühne: oben die Flüssigkeit mit Marke und Kronkorken, unten das helle Karten-Panel. Überschriften Anton, Text Inter, Creme-Hintergrund, Tokens aus `DESIGN-SYSTEM.md`.

**Fortschritt:** drei Kronkorken oben rechts (○ ○ ○). Jeder erledigte Schritt „ploppt“ einen Korken zu (Rot, kurzer Drehwurf). Der dritte ist golden und trägt „100“.

### 4.1 Tür (Welcome)

```
┌─────────────────────────────────┐
│  ~~~~~ rote Liquid-Welle ~~~~~  │
│   SÖMMERDA DRINKS CLUB          │
│   [Kronkorken-Stapel, wippt]    │
│                                 │
│   REIN IN DEN CLUB.             │  ← Anton 40 px
│   Konto holen = 100 Kronkorken  │  ← goldene Pille, glänzt 1×
├─────────────────────────────────┤
│ [  Mit Apple fortfahren  ]   │  ← schwarz, 52 px
│ [ G  Mit Google fortfahren ]    │  ← weiß, Rand, 52 px
│ ───────────── oder ──────────── │
│ [ ✉  Mit E-Mail fortfahren ]    │  ← Ghost-Button
│                                 │
│ Mit dem Fortfahren akzeptierst  │
│ du AGB und Datenschutz.         │  ← 13 px, Links
│ Schon Konto? Einfach oben wählen│
└─────────────────────────────────┘
```

- **Ein Bildschirm für Anmelden UND Registrieren.** Kein „Login vs. Konto erstellen“-Umschalter mehr. Das Backend weiß, ob das Konto existiert. Bekannte Nutzer überspringen Name/Nummer automatisch (Zustandsautomat).
- **Reihenfolge nach Gerät:** iPhone/iPad/Mac → Apple oben. Android/Windows → Google oben. E-Mail immer dritte.
- **Marken-Regeln:** Apple-Button nach Apple HIG (schwarz, Apple-Logo, „Mit Apple fortfahren“, Mindesthöhe 44 px, gleiche Größe wie Google). Google nach Branding-Guidelines (weiß, farbiges G, „Mit Google fortfahren“). Beide Logos als Inline-SVG (keine fremden Skripte nötig).
- Klick → Button zeigt Spinner im Button, Rest wird `aria-busy`, dann Weiterleitung. Rückkehr landet auf `/#auth-callback` → Liquid-Welle „schwappt“ hoch und wieder runter → nächster Schritt.
- Unten klein und versteckt: „Vorführmodus“ (öffnet Demo-Kunde / Demo-Admin, klar gelb markiert „Demo · auf diesem Gerät“). Nur sichtbar mit `?demo` oder 3× Tipp auf das Logo.

### 4.2 E-Mail (dritte Option, ohne Passwort)

**Schritt A:** ein Feld „Deine E-Mail“ (`type=email`, `autocomplete=email`, Tippfehler-Hilfe: „Meintest du **gmail.com**?“ bei `gmial.com`, `gmx.dee` usw.). Button „Code schicken“.

**Schritt B:** „Wir haben dir einen 6-stelligen Code an **m…@gmx.de** geschickt.“
- 6 einzelne Kästchen (siehe 4.5 Code-Eingabe).
- Knopf „E-Mail-App öffnen“ (Gmail/Outlook/Apple Mail per Deep Link, je nach Domain).
- „Nichts gekommen? Spam-Ordner prüfen · Neu senden in 0:30 · Andere Adresse“.
- E-Mail-Vorlage in Supabase auf Deutsch, Code **groß** im Betreff („482 913 ist dein Club-Code“), damit er in der Benachrichtigung lesbar ist.

Warum kein Passwort: weniger Felder, keine „Passwort vergessen“-Strecke, kein Passwort-Leck. Wer später ein Passwort will, kann es im Profil setzen (Phase A8, optional).

### 4.3 Name (nur wenn er fehlt)

- Bei Google/Apple meist schon da → Schritt wird **übersprungen**, Name kommt vorbefüllt und ist später im Profil änderbar.
- Apple liefert den Namen nur beim ersten Mal und oft „Privat-Relay“-E-Mail → Name speichern, sobald er kommt.
- Felder: „Vorname“ (Pflicht) + „Spitzname für die Wand“ (optional, Live-Prüfung auf Verfügbarkeit, Vorschlag aus Vorname + Zahl).
- Live-Vorschau: kleine Club-Karte mit dem Namen, der beim Tippen „hineingeschrieben“ wird.

### 4.4 Nummer = 100 Kronkorken

```
┌─────────────────────────────────┐
│ ○● ○ ◎100                       │
│  [großer goldener Kronkorken,   │
│   dreht sich langsam, „100“]    │
│                                 │
│  DEINE NUMMER.                  │
│  DEINE 100 KRONKORKEN.          │
│  Das sind schon ⅓ von „Gratis-  │
│  Drink“ (300). Ein Bonus pro    │
│  Nummer – darum fragen wir.     │
│                                 │
│ [🇩🇪 +49 ▾][ 151 2345 6789   ]  │
│ ☐ Club-Angebote per SMS (opt.) │
│ [   Code per SMS holen   ]      │
│ Keine Werbung ohne dein Ja.     │
│ Nummer bleibt bei uns.          │
└─────────────────────────────────┘
```

- **Ländervorwahl** vorbelegt `+49`, Auswahl DE/AT/CH/PL/TR/… (kurze Liste, Suche). Eingabe tolerant: „0151…“, „+49151…“, „0049…“ → wird zu E.164 normalisiert und **beim Tippen gruppiert** (`151 2345 6789`).
- Prüfung vor dem Senden: Länge/Präfix (Mobilfunk-Vorwahlen 015x/016x/017x für DE). Festnetz → „Das sieht nach Festnetz aus – SMS kommt nur aufs Handy.“
- **Warum fragen wir?** steht direkt dabei (Vertrauen): ein Bonus pro Nummer, Sicherheit für dein Konto, keine Werbung ohne Haken.
- Marketing-Haken ist **aus** voreingestellt (DSGVO/UWG).
- Kein „Überspringen“-Knopf: Das ist die Zutrittsregel. Stattdessen sichtbarer Ausweg: „Anderes Konto verwenden“ (abmelden) und „Hilfe“ (Theke/WhatsApp-Kontakt).

### 4.5 Code-Eingabe (E-Mail und SMS gleich)

- 6 Kästchen, aber technisch **ein** `<input inputmode="numeric" autocomplete="one-time-code" maxlength="6">` (Kästchen sind nur Optik) → iOS-Autofill aus SMS, Einfügen aus Zwischenablage, Screenreader-tauglich.
- **WebOTP** auf Android Chrome: `navigator.credentials.get({ otp: { transport: ['sms'] } })`. SMS-Text endet mit `@tobis-garage.vercel.app #123456`, damit der Code automatisch eingesetzt wird.
- Bei 6 Ziffern **automatisch absenden**, kein Button nötig.
- Juicy-Feedback: jede Ziffer ploppt (Scale 0.8→1.08→1, 120 ms) mit leichtem `navigator.vibrate(8)`. Falsch → Kästchen werden rot, **Schütteln** 300 ms, Feld leert sich, Fokus zurück. Richtig → Kästchen werden grün, fließen zu einem Haken zusammen.
- Neu senden: Countdown 30 s → 60 s → 120 s (wachsend). Nach 3 Fehlversuchen: „Code neu anfordern“. „Nummer ändern“ immer sichtbar.
- Code-Gültigkeit 10 min (Supabase-Einstellung).

### 4.6 Jackpot

1. Liquid-Welle flutet den Bildschirm (bestehendes `#flood`).
2. 100 kleine Kronkorken **regnen** (Canvas, Physik leicht, wie `celeFx`), sammeln sich in einem Glas.
3. Zähler zählt 0 → 100 (Anton 96 px, `font-variant-numeric: tabular-nums`, 1,2 s, Ease-Out).
4. Text: „**100 Kronkorken sind deine.** Noch 200 bis zum Gratis-Drink.“
5. Club-Karte fliegt ein mit Name und Kartennummer.
6. Knopf „Rein in den Club →“ (öffnet gemerkten Deep Link oder Startseite). Zweiter Knopf klein: „Club-Karte zum Home-Bildschirm“ (PWA-Install, wenn verfügbar).

- `prefers-reduced-motion`: kein Regen, kein Schwappen, Zähler springt direkt auf 100, kurzer Farbwechsel.
- Ton: kein Sound ohne Nutzeraktion; optional „Plopp“ wenn der Nutzer den Knopf drückt.
- Wichtig: Der Jackpot startet erst **nachdem** `claim_phone_bonus()` `granted: true` liefert. Animation läuft bereits an (Welle), Zahl erscheint erst mit Serverantwort (max. 2 s, sonst Wiederholen-Knopf). Nie einen Bonus zeigen, den der Server nicht gebucht hat.

---

## 5 · Mikrotexte (Du-Form, kurz)

| Stelle | Text |
|---|---|
| Tür, Titel | REIN IN DEN CLUB. |
| Tür, Pille | Konto holen = 100 Kronkorken |
| E-Mail gesendet | Code ist unterwegs an {maske}. |
| Code falsch | Passt nicht. Nochmal? |
| Code abgelaufen | Der Code ist abgelaufen. Wir schicken dir einen neuen. |
| Zu viele Versuche | Kurz durchatmen – in {mm:ss} geht’s weiter. |
| Nummer ungültig | Die Nummer sieht nicht vollständig aus. |
| Nummer belegt | Diese Nummer gehört schon zu einem Club-Konto. Mit dem anmelden? |
| Bonus schon genutzt | Für diese Nummer gab’s den Startbonus schon. Kronkorken sammelst du ab jetzt im Laden. |
| Google abgebrochen | Kein Problem – such dir einfach einen Weg aus. |
| Offline | Du bist offline. Zum Anmelden brauchst du kurz Netz. |
| Jackpot | 100 Kronkorken sind deine. |

---

## 6 · Sonderfälle und Sicherheit

### 6.1 Konten zusammenführen
- Gleiche bestätigte E-Mail über Google und E-Mail-Code → Supabase verknüpft automatisch (Identity Linking). Ein Konto, mehrere Wege rein.
- Apple „E-Mail verbergen“ → eigene Relay-Adresse, wird nicht zusammengeführt. Das ist korrekt und wird im Profil unter „Anmeldewege“ angezeigt.

### 6.2 Missbrauch des Bonus
- **1 Bonus pro Nummer, für immer** (`phone_bonus_claims`, gehasht, bleibt nach Löschung als Hash bestehen; im Datenschutztext erklärt).
- **CAPTCHA** (Cloudflare Turnstile, unsichtbar) vor SMS- und E-Mail-Versand → Supabase „Bot and Abuse Protection“. Schützt auch die SMS-Kosten.
- **Rate-Limits** in Supabase: SMS 3/Stunde pro Nummer, 30/Stunde gesamt am Anfang; E-Mail-OTP 3/Stunde pro Adresse.
- Optional: Nummern-Prüfung vor dem SMS-Versand (Typ „mobile“, keine VoIP-/Wegwerfnummern) über einen Lookup-Dienst.
- Ländersperre: SMS nur an freigegebene Vorwahlen (Kostenschutz gegen SMS-Pumping).

### 6.3 Nummer schon vergeben
Supabase lehnt `phone_change` ab, wenn die Nummer an einem anderen Konto hängt → Bildschirm „Diese Nummer gehört schon zu einem Club-Konto“ mit zwei Wegen: „Mit dem anderen Konto anmelden“ (abmelden → Tür) oder „Andere Nummer“. Kein Zutritt ohne bestätigte Nummer, aber auch keine Sackgasse.

### 6.4 Sitzung und Geräte
- Sitzung 30 Tage rollierend. Abmelden im Profil. „Überall abmelden“ (`scope=global`).
- Konto löschen im Profil (DSGVO Art. 17, außerdem Apple-Pflicht): löscht `auth.users` per Edge Function → Kaskade.

### 6.5 Datenschutz
- Datenschutzerklärung ergänzen: Zwecke (Konto, Bonus-Schutz, optional Werbung), Empfänger (Supabase EU, SMS-Anbieter, Google/Apple als Anmeldedienst), Speicherdauer.
- Keine Google-/Apple-Skripte auf der Seite (nur Weiterleitung) → keine Cookie-Einwilligung dafür nötig.
- CSP bleibt streng: nur `connect-src` um das neue Supabase-Projekt und Turnstile (`challenges.cloudflare.com` in `script-src`/`frame-src`) erweitern.

---

## 7 · Einrichtung außerhalb des Codes (Checkliste)

| # | Was | Wer | Kosten |
|---|---|---|---|
| S-1 | Supabase-Projekt (neu oder bestehend, E-1) | Inhaber | 0 € (Free) |
| S-2 | Google Cloud: OAuth-Client „Web“, Redirect `https://<ref>.supabase.co/auth/v1/callback`, Zustimmungsbildschirm mit Logo + Datenschutz-Link | Inhaber | 0 € |
| S-3 | Apple Developer Program: Services-ID, Domain-Verifikation, Sign-in-Key (.p8) → Supabase. Secret läuft alle 6 Monate ab (Erinnerung setzen!) | Inhaber | 99 $/Jahr |
| S-4 | SMS-Anbieter in Supabase (Twilio, MessageBird/Bird, Vonage). Absendername „SDrinks“ | Inhaber | ca. 0,07–0,10 € pro SMS in DE |
| S-5 | Eigener SMTP (z. B. Resend) für E-Mail-Codes; Supabase-Standard-Mail ist auf wenige Mails/Stunde begrenzt | Inhaber | 0 € bis 3.000/Monat |
| S-6 | Cloudflare Turnstile Site-Key | Inhaber | 0 € |
| S-7 | Redirect-URLs in Supabase: `https://tobis-garage.vercel.app/*`, Vorschau-Domains | Inhaber | – |

Ohne S-3 läuft alles außer Apple. Der Apple-Button wird dann **ausgeblendet** (nicht ausgegraut), bis er freigeschaltet ist (`AUTH_PROVIDERS` in der Konfiguration).

---

## 8 · Bewegung und „Juice“ (verbindlich)

| Moment | Effekt | Dauer | Reduced Motion |
|---|---|---|---|
| Tür erscheint | Welle schwappt von oben, Buttons gleiten gestaffelt (40 ms) ein | 500 ms | Einblenden 150 ms |
| Button-Druck | Scale 0.97 + Ripple (bestehend) | 120 ms | nur Farbe |
| Schrittwechsel | Liquid-Morph (Pfad aus `Liq`), Inhalt slidet 24 px | 380 ms | Überblenden |
| Fortschritts-Korken | Korken dreht sich 180° und ploppt zu | 300 ms | sofort gefüllt |
| Ziffer | Pop + Vibration 8 ms | 120 ms | keine Skalierung |
| Fehler | Schütteln 3× 6 px + Vibration [20,40,20] | 300 ms | roter Rand |
| Jackpot | Flut, Kronkorken-Regen, Zähler, Karte | 2,5 s | Zahl sofort |

Alles nur mit `transform`/`opacity`, Canvas nur im Jackpot, danach entladen.

---

## 9 · Barrierefreiheit

- Jeder Schritt ist eine eigene `<main>`-Region mit `h1`; Fokus springt beim Wechsel auf die Überschrift.
- Fehler über `aria-live="assertive"`, Status („Code gesendet“) über `polite`.
- Code-Feld ist **ein** echtes Eingabefeld mit Label „6-stelliger Code“.
- Kontrast ≥ 4,5:1 auch auf der roten Welle (Text dort weiß, Schatten).
- Ziele ≥ 44 × 44 px, Tastatur vollständig, `Esc` schließt nur Unterdialoge (Ländervorwahl), nie das Gate.
- Funktioniert bis 320 px Breite und bei 200 % Schriftgröße.

---

## 10 · Leistungsbudget

- `01b-auth.js` + Gate-CSS ≤ 6 KB gz zusätzlich. Logos als Pfad-SVG (< 1 KB).
- Jackpot-Canvas und Länderliste **nachladen** (in `late.js`), nicht im ersten Bild.
- Bekannter Nutzer mit gültiger Sitzung: Gate entscheidet **synchron** aus `localStorage`-Cache (`sd.gate.v1 = 'app'`), App rendert sofort; Prüfung beim Server läuft im Hintergrund. Kein zusätzlicher Ladebildschirm für Stammkunden.

---

## 11 · Phasen mit Abnahme

| Phase | Inhalt | Abnahme |
|---|---|---|
| **A0** | Entscheidungen E-1 bis E-4, Einrichtung S-1, S-2, S-4, S-5, S-6 | Google-Login im Supabase-Dashboard testbar |
| **A1** | Migration `auth-club.sql` (members, kk_ledger, phone_bonus_claims, RLS, Trigger, `claim_phone_bonus`) | SQL-Tests: Bonus doppelt → 1×; fremde Zeilen unlesbar; Advisor ohne Warnungen |
| **A2** | Mini-Client `01b-auth.js` (PKCE, OTP, Refresh, Tabs, Offline) | Selbsttest im Build: Token-Erneuerung, Callback, Fehlerfälle |
| **A3** | Zustandsautomat `Gate` + harte Sperre (`inert`), Deep-Link-Merker, Ausnahmen `#admin` | Ohne Konto ist keine App-Seite erreichbar (auch nicht per URL/Tab-Taste) |
| **A4** | UI Tür + Google + E-Mail-Code | Neues und bestehendes Konto in < 15 s drin |
| **A5** | UI Name + Nummer + Code (WebOTP, Autofill, Länder) | iPhone-Autofill und Android-WebOTP getestet |
| **A6** | Jackpot + Anbindung Kronkorken: Guthaben kommt aus `kk_ledger` statt lokal | Saldo identisch auf zwei Geräten |
| **A7** | Apple (nach S-3) | Login auf iPhone Safari und Mac |
| **A8** | Profil: Anmeldewege, Nummer ändern, Abmelden überall, Konto löschen, optional Passwort | Löschung entfernt alle Daten außer Bonus-Hash |
| **A9** | Turnstile, Rate-Limits, Datenschutztext, README, Usability-Test mit 5 Personen | Alle Zielwerte aus 12 erreicht oder begründet |

Demo-Modus bleibt durchgehend funktionsfähig (Vorführungen), läuft komplett lokal und ist klar gelb markiert.

---

## 12 · Zielwerte

| Messwert | Ziel |
|---|---|
| Tür → App (Google/Apple, inkl. SMS) | Median < 45 s |
| Abschlussrate Tür → Jackpot | > 70 % |
| Abbruch beim Nummern-Schritt | < 15 % |
| SMS-Zustellung bis Code eingegeben | Median < 20 s |
| Doppelte Boni | 0 |
| Stammkunde: Start bis App sichtbar | nicht langsamer als heute |

Gemessen ohne Tracking-Dienst: Zähler pro Schritt in einer eigenen Tabelle `auth_funnel` (nur Schritt + Zeit, keine Personendaten).

---

## 13 · Offene Entscheidungen

| # | Frage | Empfehlung |
|---|---|---|
| E-1 | Eigenes Supabase-Projekt oder `vape-am-dom` mitbenutzen? | **Eigenes Projekt** `soemmerda-drinks` |
| E-2 | SMS-Anbieter | Twilio (am einfachsten in Supabase) oder Bird/MessageBird |
| E-3 | Apple-Entwicklerkonto (99 $/Jahr) vorhanden? | Ja, sonst Apple-Button vorerst ausgeblendet |
| E-4 | Dürfen Gäste ohne Konto wenigstens Shop und Preise sehen? | Laut Auftrag **nein**. Hinweis: kostet Neukunden, die erst schauen wollen. Kompromiss möglich: Tür zeigt drei Produkt-Teaser als Hintergrund |
| E-5 | Was passiert mit lokalen Demo-Konten? | Nicht übernehmen (Demo-Punkte sind nicht echt). Einmaliger Hinweis beim ersten echten Login |

---

## Stand

**Entschieden (Inhaber):** E-1 bestehendes Projekt `vape-am-dom`. Nur **Google** (kein Apple, keine eigene E-Mail), dazu **SMS**. Liquid-Übergänge wie im Referenzvideo, aber im eigenen Design (Kirschrot, Anton, Creme).

**Umgesetzt:**
- A1: Migration `sd_club_auth` (Datei `supabase/sd-club-auth.sql`), Bonus-Logik getestet. Dabei behoben: `handle_new_user` hätte jede Anmeldung ohne Telefon abgelehnt.
- A2: Mini-Client in `v3/js/05d-gate.js` (PKCE, Refresh, SMS, RPC).
- A3: Gate mit harter Sperre (Esc und Klick daneben schließen nicht, `#app` bleibt bis zur Entscheidung `inert`). Deep Link wird gemerkt.
- A4–A6: Tür (nur Google), Nummer (+49 vorbelegt, Gruppierung, Festnetz-Hinweis), Code (6 Kästchen, Autofill, WebOTP, automatisches Absenden, Schütteln bei Fehler, wachsende Wartezeit), Jackpot (+100-Zähler, Kronkorken-Regen, Navigations-Kronkorken fliegt +100). Echtes Konto bekommt eine eigene Club-Karte mit frischem Stand.

- A8: Profil „Dein Club-Konto“ (Google-Adresse, Nummer maskiert, Kartennummer, Abmelden, **Konto löschen** mit Bestätigung → `sd_delete_account`).
- A9: **Bot-Schutz auf dem Server** statt Captcha. Edge Function `sd-send-sms` als Send-SMS-Hook mit Signaturprüfung, Länder-Freigabe und Limits über `sd_sms_allow`. Getestet: 4. SMS in 15 Minuten wird abgelehnt, US-Nummer wird blockiert, Aufruf ohne Signatur bekommt 401.
- Liquid: Spritz-Tropfen beim Schwappen (Desktop) und bei der Flut (Handy), nur transform/opacity. Pause bei verstecktem Tab, weniger DOM-Schreibzugriffe.
- Performance: Der Weichzeichner hinter der Tür kostete bei 1280 px 67 ms pro Frame. Ohne ihn sind es 16,7 ms (60 fps). App-Animationen und Schnee ruhen, solange die Tür offen ist.

**Offen:** Im Dashboard Google-Provider, Phone-Provider und SMS-Hook samt Secrets eintragen (README). Datenschutztext.
