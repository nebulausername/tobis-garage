# Sömmerda Drinks

| Link | Inhalt |
|---|---|
| `/` | **Sömmerda Drinks** – Kunden-App mit Shop, Mix Studio, Club. Händlerbereich: Laden-Symbol oben rechts, Profil → „Händlerbereich öffnen“ oder direkt **https://tobis-garage.vercel.app/#admin** |
| `/soemmerda` | Sömmerda Drinks Abholpilot (Masterprompt V6), Kundenansicht |
| `/soemmerda/team` | Teambereich des Abholpilots |
| `/vape-am-dom` | Älterer Prototyp „Vape am Dom“ (Erfurt): Kundenkonto über das Personen-Symbol oben, Admin-Login unten im Footer bzw. `/admin` (erste Einrichtung mit einmaligem Code) |

Alte Links `/DOM-DROPS-3` und `/DOM-DROPS-2` leiten auf `/` weiter.

**Türsteher · echte Anmeldung (neu):** Ohne Club-Konto kommt niemand mehr in die App.
1. **Mit Google fortfahren** (ein Knopf für Neu und Bestehend, kein Passwort).
2. **Handynummer per SMS bestätigen** (6-stelliger Code, Autofill auf iPhone, WebOTP auf Android).
3. **+100 Coins** Startbonus, serverseitig gebucht, **1× pro Konto und 1× pro Nummer** (für immer).

Dazu Liquid-Übergänge wie bisher: Am Desktop schwappt die rote Fläche von Schritt zu Schritt, am Handy flutet sie den Bildschirm. Nach dem Bonus gibt es Coin-Regen und einen Zähler bis +100.
- Backend: Supabase-Projekt `vape-am-dom` (Frankfurt), Tabellen `sd_members`, `sd_kk_ledger`, `sd_phone_claims`, Funktionen `sd_me`, `sd_claim_phone_bonus` → `supabase/sd-club-auth.sql`. Client ohne SDK: `dom-drops-src/v3/js/05d-gate.js`.
- Vorführmodus (Demo-Kunde / Demo-Admin) bleibt unter „Nur vorführen?“ auf der Anmeldeseite, rein lokal. `#admin` öffnet den Händlerbereich ohne Gate.
- **Damit es live läuft, im Supabase-Dashboard (einmalig):**
  - *Authentication → Providers → Google* einschalten. Dafür in der Google Cloud Console einen OAuth-Client vom Typ „Web“ anlegen, Redirect-URI `https://ausqirgaghwsnupfoeuv.supabase.co/auth/v1/callback`, Client-ID und Secret eintragen.
  - *Authentication → Providers → Phone* einschalten und einen SMS-Anbieter eintragen (Twilio ist vorausgewählt: Account SID, Auth Token, Message Service SID).
  - *Authentication → URL Configuration*: Site-URL `https://tobis-garage.vercel.app`, Redirect-URLs `https://tobis-garage.vercel.app/**`.
  - **Bot-Schutz (schon deployed):** Edge Function `sd-send-sms` ist der SMS-Versender. Sie nimmt nur signierte Aufrufe von Supabase Auth an und fragt vorher `sd_sms_allow`. Erlaubt sind nur DE, AT, CH, PL, TR und NL. Limits: höchstens 3 SMS pro Konto in 15 Minuten, 6 pro Tag, 5 pro Nummer und Tag, 400 insgesamt pro Tag. Nach 10 Fehlversuchen ist das Konto eine Stunde gesperrt. Eine SMS kann ohnehin nur auslösen, wer mit Google angemeldet ist. Aktivieren: *Authentication → Hooks → Send SMS → HTTPS* mit `https://ausqirgaghwsnupfoeuv.supabase.co/functions/v1/sd-send-sms` und *Generate secret*. Dann unter *Edge Functions → Secrets* eintragen: `SEND_SMS_HOOK_SECRET` (das erzeugte Secret), `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_MESSAGING_SERVICE_SID` (oder `TWILIO_FROM`). Die SMS enthält eine Zeile, mit der Android den Code automatisch einsetzt.
  - **Konto löschen:** im Profil unter „Dein Club-Konto“. Löscht Konto, Nummer und Coins endgültig über `sd_delete_account`. Übrig bleibt nur ein anonymer Prüfwert, damit der Startbonus nicht doppelt kommt.
  - Solange Google aus ist, zeigt die Anmeldung das ehrlich an („noch nicht freigeschaltet“) und verweist auf den Vorführmodus.
- **Einführungsbonus** (`supabase/sd-intro.sql`, Client `dom-drops-src/v3/js/05g-intro.js`): Die ersten 10, die ihre Handynummer bestätigen, bekommen automatisch +50 Coins zusätzlich zu den 100 Start-Coins. Die Vergabe läuft atomar auf dem Server in `sd_claim_phone_bonus` und gilt einmal pro Nummer. Die Anmeldung zeigt live „noch X Plätze“ (`sd_intro_left`). Wer einen Platz hat, bekommt im Konto das Abzeichen „Gründer #N“. Im Händlerbereich → Promocodes zeigt eine Karte die 10 Plätze und wer sie hat. Dort lassen sich Plätze, Coins und Pause einstellen (`sd_intro_admin`, `sd_intro_save`).
- **Schriften & Übergänge:** Anton (laute Headlines), Inter (Lesetext, Zahlen) und neu Bricolage Grotesque (Zwischentitel, Produktnamen, Knöpfe, Navigation; OFL, Lizenz in `dom-drops-src/fonts/OFL-Bricolage.txt`). Bricolage wird als eigene, lang gecachte Datei `/f-head.woff2` geladen, nicht inline; dafür erlaubt die CSP `font-src 'self'`. Beim Seitenwechsel per Tipp kommen Kicker, Headline (Masken-Reveal) und die ersten Blöcke gestaffelt rein.
- **Promocodes** (`supabase/sd-promo.sql`, Client `dom-drops-src/v3/js/05f-promo.js`, Händlerseite `06h-codes.js`):
  - Kunden lösen Codes an zwei Stellen ein. In der Anmeldung wird der Code vorgemerkt und nach der bestätigten Nummer automatisch gebucht (die Feier zeigt dann z. B. „+150“). Im Kundenkonto unter „Ich“ gibt es die Karte „Promocode“.
  - Ein hervorgehobener Code erscheint als Banner an beiden Stellen, z. B. der Code aus dem Instagram-Video.
  - Regeln auf dem Server: je Code einmal pro Handynummer, auch nach Kontolöschung. Einlösen geht nur mit bestätigter Nummer. Nach 10 Fehlversuchen pro Stunde ist Schluss. Dazu kommen Zeitfenster, eine Höchstzahl und der Kanal (überall / nur bei Anmeldung / nur im Kundenkonto).
  - Händlerbereich → **Promocodes**: anlegen, bearbeiten, pausieren, hervorheben, Code kopieren. Löschen geht nur ohne Einlösungen. Auswertung: Einlösungen, ausgegebene Coins, Mitglieder mit Code, Anteil der Neuanmeldungen mit Code (30 Tage), 14-Tage-Verlauf pro Code und Quelle (Anmeldung/Konto).
  - **Live-Codes brauchen ein Admin-Konto:** einmal mit Google anmelden, dann im SQL-Editor `insert into public.admins(user_id) select id from auth.users where email = '<deine Google-Adresse>';` ausführen. Ohne Admin-Konto zeigt die Seite eine klar beschriftete Demo nur auf diesem Gerät. Auf dem Server ist noch kein Code angelegt.

**Demo-Logins (ohne Passwort, nur Beispieldaten im Browser):**
- Startseite `/`: Profil → „Mit Konto anmelden“ → **Demo-Kunde** oder **Demo-Admin** (öffnet den Händlerbereich).
- `/vape-am-dom`: Personen-Symbol → **Demo-Kunde** oder **Demo-Admin**; auf `/admin` zusätzlich „Als Demo-Admin anmelden“. Im Demo-Modus läuft alles über einen lokalen Ersatz im Browser (`vad-demo-v1`), die echte Supabase-Datenbank wird nicht angefragt. Ein gelbes Schild „Demo · …“ zeigt den Modus und beendet ihn.

**Neu in v3.7 (Startseite):**
- Profilbild oben rechts: antippen öffnet das Profil (bzw. die Anmeldung). Im Profil Foto hochladen (wird lokal auf 320 px zugeschnitten) oder Sticker wählen.
- Kunden-Dashboard: Hero mit Stempel-Ring, Stufen (Starter → Stammgast → Legende), Schnellaktionen und **Smart-Picks**. Die Empfehlungen werden lokal aus Favoriten und Bestellungen berechnet, ohne Server und ohne KI-Dienst. Vapes bleiben aus den Empfehlungen heraus.
- Vapes sind im Shop wieder sichtbar (Kategorie „Vape 18+“ und „Alle“). Die Altersabfrage kommt beim Hinzufügen zur Tüte.
- Händlerbereich: neue Benachrichtigungszentrale. Ungelesene sind markiert, „Alle gelesen“, ein Klick öffnet die Bestellung, Esc schließt. Dazu die Karte „Assistent“ mit Bestseller, Reichweite knapper Artikel, Stoßzeit und Umsatztrend. Alles wird lokal aus den Demodaten berechnet.
- Header-Fix für schmale Displays (Logo nicht mehr gestaucht). Dazu ein Ripple-Effekt und Druck-Feedback auf Buttons.

**v3.8 · Einheitliches Design:** Der Händlerbereich nutzt jetzt dieselben Marken-Tokens wie die Kunden-App:

**v4 · Phase 1:**
- Händlerbereich mit Bonbon-Buttons: 3D-Kante, Glanz beim Hover, Ripple.
- „Bezahlt & abgeholt“ muss gedrückt gehalten werden (700 ms).
- Jeder Statuswechsel lässt sich 5 Sekunden lang rückgängig machen.
- Mitteilungskopf bricht nicht mehr um.
- Assistent-Bestseller öffnet direkt das Produkt.
- Kein Fokusrahmen mehr beim Öffnen.
- Typografie-Tokens.
- Plan für v4: `dom-drops-src/PLAN-v4.md`

**v4 · Phase 2 (Coins):**
- Der Mitte-Button unten heißt jetzt „Punkte“: eine Coin-Münze mit Guthaben-Zahl, beim Gutschreiben fliegt „+N“ hoch.
- 10 Coins pro Euro Warenwert nach Rabatt. Vapes und Pfand zählen nicht. Gutschrift erst bei „Bezahlt & abgeholt“; „Rückgängig“ im Händlerbereich nimmt sie wieder weg.
- Prämien ab 150 / 300 / 600 / 1000 mit Einlöse-Code und „Zurückgeben“. Missionen (erste Abholung, Avatar, Favoriten, neue Sorte, drei Abholungen im Monat). Rangstufen Bronze, Silber, Gold und Platin.
- Bestenliste nach Monats-Coins, nur mit Opt-in und Spitzname. Monats-Ziehung „Mystery-Tüte im Wert von 25 €“: Lose aus Abholungen oder ein Gratis-Los ohne Kauf. Der Fingerabdruck (SHA-256) wird vorher angezeigt und lässt sich nachprüfen. Alles ist Demo auf diesem Gerät, die Mitstreiter sind Demo-Namen.
- Das Mix-Studio ist ein Vollbild-Dialog, erreichbar über Entdecken („Eigenen Mix erstellen“) und das Profil.
- Die Startseite zeigt die aktive Abholung, die Coins, die Bestenliste, „Neu & beliebt“ mit Punkten pro Produkt und „So funktioniert Click & Collect“.

**v4 · Phase 4 (Intelligenz & Feinschliff):**
- Alles lokal und erklärbar, kein externer KI-Dienst. Formeln in `dom-drops-src/v3/js/02b-ai.js`, Messwerte in `PLAN-v4.md` Abschnitt 14.
- Produkte: Spalte „Reicht ca.“ aus einer Absatzprognose (Holt + Wochentagsfaktor), im Produkt eine Prognose-Karte mit Bestellvorschlag und „Wareneingang +N buchen“. Backtest im Selbsttest: besser als der 28-Tage-Schnitt.
- Assistent: knappe Produkte laut Prognose, Umsatz im Vergleich zu denselben Wochentagen (Median ± 3 MAD), Zahl der Mitglieder mit Abwanderungs-Risiko.
- Kundenclub: Filter „Abwanderungs-Risiko“, Badge und Erklärung („war 17 Tage nicht da, sonst alle 3 Tage“), Rückhol-Bonus (Demo).
- Befehlszeile mit Strg+K oder „/“: z. B. „Preis Melon Soda 2,79“, „Bestand Sour Cubes +24“, „SD-4829 annehmen“, „Kunden“. Vorschau vor jeder Änderung, Rückgängig danach.
- Kunden-App: Coin-Wert im Produktdetail (nicht bei Vapes), Coin-Vorschau und „Passt dazu“ im Warenkorb, Countdown und „Ich bin da“ auf der Abholkarte (Demo: Hinweis nur im Händlerbereich dieses Geräts).
- Händlerbereich: kurze Einblendung beim Seitenwechsel, aus bei reduzierter Bewegung. Am Handy ist „Live-Demo“ dort über das Menü erreichbar, damit die Kopfzeile auf 320 px passt.

**v4 · Phase 3 (Händler Pro):**
- Bestellkarten zeigen eine Status-Leiste: Neu, Angenommen, Vorbereitung, Abholbereit, Übergeben.
- Nach „Abholbereit“: Banner „Kunde wurde benachrichtigt“ mit Uhrzeit und darunter „Erinnerung geplant“ (15 Min vor der Abholzeit) mit Countdown. Später folgt „Wir warten noch“ (20 Min nach der Abholzeit).
- Zusatzaktionen: „Erinnerung jetzt“, „Abholzeit +15 Min“ (bis Ladenschluss) und ab 30 Min nach der Abholzeit der Vorschlag „Nicht abgeholt“, der den Bestand wieder freigibt. Alles lässt sich rückgängig machen.
- Der Bestell-Drawer listet alle Mitteilungen mit Status (angezeigt, geplant, entfallen, Hinweise aus).
- Kundenclub: In der Liste und im Kunden-Drawer steht die „Nächste Benachrichtigung“ mit Countdown, dazu der Verlauf und ein Schalter für Abhol-Hinweise.
- Ehrlich beschriftet: Es wird nichts per SMS, Push oder E-Mail verschickt. Hinweise erscheinen nur in der App auf diesem Gerät. Für echten Versand braucht es einen angebundenen Dienst.
- Produkte: Foto hochladen (wird lokal auf 400 × 500 px verkleinert), Farbe und Motiv wählen, mit Live-Vorschau als Shop-Karte.
- Produktbild überall direkt änderbar: Bild in der Tabelle oder auf der Handy-Karte antippen (Kamera-Symbol), Vorschau im Produkt-Detail antippen oder ein Bild darauf ziehen, und beim Anlegen eines neuen Produkts gleich ein Foto mitgeben.
- Schnellbearbeitung: Preis in der Tabelle antippen, Bestand mit − und + (gedrückt halten für Zehnerschritte), Mehrfachauswahl für Preise in % oder €, Aktivieren, Deaktivieren und „Neu“.
- Änderungsprotokoll pro Produkt, Warnung bei Marge unter 15 % (Speichern dann erst nach Bestätigung). Offene Tabs übernehmen Änderungen sofort.
- Creme-Hintergrund, Anton-Überschriften und -Kennzahlen, Karten mit 24 px Radius und gleichem Schatten.
- Pillen-Buttons, die dunkle Navigationsfarbe und ein Farbverlauf unter der Kopfzeile.
- Das Profil hat einen Seitenkopf wie Shop, Mix und Club.
- Fix: Wischen auf der Kopfzeile im Händlerbereich hat das Layout verschoben und den Drawer sichtbar gemacht.

# Vape am Dom · Erfurt — Website-Prototyp „Erfurt After Dark“ (älter, unter `/vape-am-dom`)

**Status: interner Prototyp, nicht veröffentlichen.** Freigabe (rechtlich + inhaltlich) steht aus.

- Öffnen: `vape-am-dom.html` im Browser. Die Seite ist statisch; Konto, Vorbestellung und Admin nutzen ein Supabase-Projekt (`vape-am-dom`, Frankfurt) per öffentlichem Anon-Key. Ohne Verbindung bleibt die restliche Seite voll nutzbar.
- Eine einzige Datei (~360 KB, ~116 KB mit Brotli): HTML, CSS, JS, Schriften (Manrope, Instrument Serif, eingebettet) und alle SVG-Illustrationen.
- Konfiguration (Adresse, Links, Öffnungszeiten, Sonderöffnungszeiten, Galerie-Texte) steht oben im Skript unter `CONFIG`.
  Sonderzeiten: `CONFIG.special['JJJJ-MM-TT'] = { open: '10:00', close: '14:00', note: 'Heiligabend' }` bzw. `{ closed: true, note: '…' }`.
- Echte Fotos: in `CONFIG.photos` Pfade eintragen (z. B. `img/aussen.jpg`, Dateien in den Ordner `img/` legen) – sie ersetzen die Illustrationen automatisch, inkl. Lightbox. `img-src 'self'` ist in `vercel.json` bereits erlaubt.
- Google-Bewertungen: `CONFIG.rating` und `CONFIG.reviews` nur mit echten, geprüften Einträgen füllen (Text wird sicher als Text gerendert). Solange beides leer ist, zeigt der Bereich einen Platzhalter mit Link zum Google-Profil.
- **Sortiment & Vorbestellung:** Artikel und Preise legt der Admin unter `/admin` an (nichts ist vorbelegt). Abholrabatt, Vorlaufzeit und Shop-Schalter stehen in den Einstellungen. Preise und Rabatt werden serverseitig berechnet (`place_order`). Altersbeschränkte Artikel sind standardmäßig **nicht** online sichtbar/bestellbar und nie rabattiert; der Schalter bleibt aus, bis die rechtliche Prüfung vorliegt.
- **Konto:** Registrierung mit Name, E-Mail, Telefon, Passwort (E-Mail-Bestätigung ist im Prototyp aus – vor Livegang eigenen SMTP-Dienst einrichten und Bestätigung aktivieren).
- **Admin (`/admin`):** Bestellungen freigeben/ablehnen/bereit melden, Kunden, Produkte, Nachrichten, Einstellungen. Bei jeder Statusänderung werden E-Mail- und SMS-Texte automatisch vorbereitet; die Edge Function `send-messages` sendet sie, sobald Secrets gesetzt sind (`RESEND_API_KEY`+`MAIL_FROM`, `TWILIO_SID`+`TWILIO_TOKEN`+`TWILIO_FROM`). Ohne Secrets: Versand per Ein-Klick-Link (mailto/sms) und „Erledigt“.
- Backend-Quellen: `supabase/schema.sql` (Tabellen, RLS, Funktionen) und `supabase/functions/send-messages/index.ts`.
- Testhilfen per URL: `?intro` (Intro erzwingen), `?lite` / `?full` (Performance-Modus erzwingen).

## Wand: Kampfzeichen und Bestenliste

- **6 Kampfzeichen** (`WK_SIG` in `dom-drops-src/v3/js/04d-wand.js`): Brause-Blitz, Kronkorken-Schild und Gummi-Berserker sind sofort frei. Sauer-Schädel (ab Liga Kämpfer oder Sieg in der Sauer-Hölle), Chili-Drache (ab Liga Krieger oder Sieg in der Schärfe-Leiter) und Fizz-Phönix (ab Liga Held oder Turnier-Runde 1) werden freigeschaltet. Reine Optik: kein Ruhm, keine Coins.
- **Auswahl wie ein Modell-Wähler**: Knopf in der Arena → Popover (Desktop) bzw. Sheet von unten (Handy). Die Markierung gleitet mit, der Haken zeichnet sich. Bedienbar mit Pfeiltasten, Enter und Escape.
- **Bestenliste**: Das Kampfzeichen ist das Bild jedes Kriegers (Podium groß, Platz 1 animiert; die eigene Zeile trägt zusätzlich den Avatar). Filter-Chips „Alle / je Zeichen“ mit Anzahl, Hinweis auf das häufigste Zeichen; gefiltert bleiben die Plätze aus der Gesamtwertung. Außerdem: Balken für den Abstand zur Spitze, Top 10 hervorgehoben, Lichtkegel auf dem Podium. Die Liga-Wappen haben jetzt Rand und Glanz.
- **Bild-Prompts** für gerenderte Versionen (Social Media, Aufkleber): `docs/wand-kampfzeichen-prompts.md`.

## Einführung (Onboarding) und Bestenliste 2

- **Story-Einführung** (`dom-drops-src/v3/js/05h-onb.js`, Dialog `#dlgOnb`): erscheint einmal nach der ersten Anmeldung (auch im Vorführmodus). 4 Kapitel wie Stories: Club-Karte mit echtem Coin-Stand, Ring bis zur nächsten Prämie, Kampfzeichen wählen und optional mit Spitznamen an die Wand, Challenges. Tippen rechts/links, wischen, Pfeiltasten, Überspringen. Kapitel 1–2 laufen selbst weiter (anhalten durch Gedrückthalten). Danach geht es zur Wand.
- **Erste Schritte**: Checkliste auf der Wand (Kampfzeichen, Spitzname, erster Stempel, erste Challenge), ausblendbar; „Einführung nochmal ansehen“ dort und unter „So kommst du an die Wand“.
- **Rivalen-Duell** in der Arena: du gegen die Person direkt vor dir, Abstand als Balken und eine ehrliche Schätzung aus den Ruhm-Regeln (Einkaufstage bzw. Siege in Stufe 1).
- **Krieger-Profil**: Tippen auf eine Zeile oder einen Podiumsplatz öffnet das Profil (Zeichen groß, Liga, Platz, Ruhm, Abstand zu dir). Bei dir selbst: „Kampfzeichen ändern“.

## Nicht erfunden / nicht enthalten
Keine Bewertungen, Preise, Telefonnummern, Auszeichnungen, Rabatte, Kauf-Buttons, Gesundheitsversprechen oder Produktwerbung.
Bilder sind beschriftete Illustrationen („Entwurf“), keine Fotos. Die Standortgrafik ist schematisch, keine echte Karte.

## Vor Veröffentlichung
0. Datenschutz um Verantwortlichen, Auftragsverarbeitung (Supabase, Vercel), Speicherdauer und Rechte ergänzen; Preisangaben-/Fernabsatz-Hinweise prüfen; E-Mail-Bestätigung und eigenen SMTP aktivieren; Supabase-Token rotieren.
1. Impressum und Datenschutz vervollständigen (Felder mit „Vor Veröffentlichung zu ergänzen“) und rechtlich prüfen lassen.
2. Inhalte auf rechtliche Vorgaben für altersbeschränkte Produkte prüfen lassen.
3. Öffnungszeiten gegen das Google-Profil prüfen; Sonderzeiten pflegen.
4. `<meta name="robots" content="noindex,nofollow">` entfernen, Canonical/OG-Daten ergänzen.
5. Illustrationen durch eigene Fotos ersetzen, Logo einsetzen, „Entwurf“-Labels und Prototyp-Hinweis im Footer entfernen.
6. Instagram- und Google-Link sowie die Formulierung zum Dom im Standort-Text bestätigen lassen.

## Konto-Erlebnis (Liquid-Login, Willkommen, Dashboards)

- **Liquid-Login:** Anmelden und Registrieren liegen nebeneinander. Ein goldenes Liquid-Panel gleitet beim Wechsel zur anderen Seite. Seine Kante ist eine gedämpfte Feder-Oberfläche (120 Hz) und schwingt nach. Mobil ist das Panel der Kopfbereich mit Wellenkante, und der Wechsel läuft als Flut-Welle über den Bildschirm.
- **Erfolg:** Nach Registrierung, Anmeldung oder Bestellung kommt eine goldene Welle mit Häkchen, Konfetti und „Willkommen, Vorname!“. Danach geht es automatisch weiter ins Kunden-Dashboard.
- **Kunden-Dashboard:** Übersicht mit Live-Status der Bestellung (Eingegangen → Bestätigt → Abholbereit → Abgeholt) und gesparter Summe, eine Bestellliste mit „Nochmal bestellen“ und Storno, und ein Profil zum Bearbeiten. Mobil gibt es eine Daumen-Navigation unten.
- **Admin-Dashboard:** Mobil gibt es eine Daumen-Navigation unten. Dazu kommen Filter-Chips mit Zählern, eine Suche, der Tagesumsatz und ein Alarm bei neuen Bestellungen (Hinweis, Vibration, Zähler im Tab-Titel). Kund:innen erscheinen mit Bestellanzahl und Umsatz.
- **Sicherheit:** Kund:innen dürfen nur Name, Telefon und Werbe-Einwilligung selbst ändern. Spaltenrechte stehen in `supabase/schema.sql`.
- Mit „Bewegung reduzieren“ fallen alle Animationen auf einfache Überblendungen zurück.

## Design-System „Ice Chrome“ (v4)

- **Farben:** Anthrazit `#08090B`, Flächen `#0E1013` und `#15181D`, Text `#F1F5F9`. Hauptfarbe ist Eisblau `#7DD3FC` (kräftig `#38BDF8`), Zweitfarbe Chrom-Silber `#CBD5E1`. Der metallische Signatur-Verlauf `#F0F9FF → #7DD3FC → #BAE6FD → #CBD5E1 → #F1F5F9` liegt auf Buttons, Liquid-Panel, Akzentwörtern und Fortschrittsbalken.
- **Schrift:** *Bricolage Grotesque* für Überschriften, kräftig, schmal (Breite 76–92 %) und eng gesetzt. *Inter* für Fließtext. Beide sind auf Latein/Deutsch beschnitten und eingebettet, also ohne externe Anfragen und CSP-konform.
- **Akzentwörter** wie „Erfurt.“ oder „AM“ erscheinen im Chrom-Verlauf. Labels sind eisblau.
- Alle Design-Tokens stehen am Anfang der Design-System-Schicht (`--grad`, `--glow`, Schriftgrößen).

## Sömmerda Drinks (früher DOM DROPS 3.6) · Startseite `/` (`index.html`)

**Umbenannt:** Die App heißt jetzt „Sömmerda Drinks – Dein Mix. Dein Drink.“. Alle Erfurt- und Dom-Bezüge sind entfernt: Wortmarke, Tüte, Club-Karte, Händlerbereich, Texte, Seitentitel. Abholcodes beginnen mit `SD-`. Eine Adresse für Sömmerda ist nicht verifiziert. Darum zeigt die Standort-Ansicht nur „Adresse folgt“ und keinen Routen-Link. Der Speicherschlüssel ist neu (`sdrinks.v3`), die Demo startet also frisch. Die App ist die Startseite (`index.html`); `/DOM-DROPS-3` und `/DOM-DROPS-2` leiten dorthin weiter.


Native wirkende, horizontal wischbare Mobile-App „Sömmerda Drinks – Dein Mix. Dein Drink.“ als eine einzige Datei ohne externe Abhängigkeiten (Vanilla HTML/CSS/JS, Inline-SVG, eingebettete Schriften, `localStorage` mit In-Memory-Fallback). Erreichbar unter `/DOM-DROPS-3`; `/DOM-DROPS-2` liefert dieselbe Version aus.

- 5 Seiten per Fingerwisch (Richtungs-Lock, Velocity, Federphysik, unterbrechbar, elastische Ränder), schwebende Navigation mit mitlaufendem Indikator, Hash-Routen `#entdecken #shop #mix #club #profil #admin`, Pfeiltasten
- Entdecken (Tüten-Szene), Shop (Suche, Chips, Filter, Sortierung, Favoriten, Plus→Mengenregler, Produktdetail mit View Transition), Mix Studio (Geschmack, Budget, sperren/tauschen/speichern), Club (holografische Karte mit Tilt/Flip, Stempel), Mein Bereich (aktive Abholkarte, Tracking, Storno, Nachbestellen)
- Tüte & Checkout: Tüte → Abholung → Bestätigung → Abholkarte mit lokal erzeugtem QR-Code
- Regeln: 10 % Abholrabatt ab 15 € Warenwert, Pfand 0,25 € nie rabattiert, Stempel ab 10 € erst nach bestätigter Abholung (max. einer pro Bestellung), Integer-Cent, Reservierung bis Abholung/Storno
- SÖMMERDA DRINKS BUSINESS (`#admin` oder „Händler-Demo öffnen“): Übersicht mit Zeiträumen und Diagrammen, Bestellungen (Karten/Kanban/Tabelle, Code-Prüfung), Produkte & Lager, Kundenclub, Einstellungen, „Heute im Überblick“ und „Als Nächstes zu erledigen“ (klickbare Filter), FLIP-Statuswechsel
- Kennzahlen stammen aus einem reproduzierbar generierten Datensatz („Demodaten · Beispielgeschäft“), Öffnungszeiten sind Beispielwerte
- Selbsttest in der Browser-Konsole: `DD.selfTest()`
- 3.5: Swipe-Engine als Zustandsmaschine (IDLE/PENDING/DRAGGING/SETTLING/CANCELLED), Swipe-Hinweis auf Entdecken, Gutschein-Modell für die Club-Prämie (Erzeugung, Stempel, Feier und Einlösung getrennt; Storno behält die Prämie), Sechster-Stempel-Feier mit Canvas-Konfetti und Reduced-Motion-Variante, Prämienauswahl als eigene Warenkorbposition, Undo-Toasts, adaptive Qualitätsstufe (gemessen, nicht per User-Agent), Lazy-Rendering verdeckter Seiten
- 3.6: „Wisch mich“-Pille oben mittig auf Entdecken mit kurzer Seiten-Vorschau (Peek), die anzeigt, dass man wischen kann; Swipe schneller ansprechend (8 px Aktivierung), Start rendert nur die aktuelle Seite ±1, verdeckte Seiten mit `content-visibility`
- 3.6 Mix Studio: Schnellstart-Stimmungen (Kinoabend, Sauer-Attacke, Feuerprobe, Weltreise, Party-Box), neuer Geschmack „Salzig“, Schätzung „≈ X Teile“ fürs Budget, bewertete Zusammenstellung (Geschmackstreffer, Abwechslung bei Kategorie und Herkunft), Geschmacksprofil, Herkunfts-Chips, aufbauende Animation, Teilen (Share-Sheet oder Zwischenablage)
- 3.6 Vape (Beispielsortiment ohne echte Marken): eigene Kategorie „Vape 18+“ im Shop hinter einer Selbstauskunft „Ich bin 18 oder älter“ (das ist keine Altersprüfung – geprüft wird der Ausweis bei der Abholung, im Business-Bereich muss „Ausweis geprüft“ bestätigt werden), Nikotin-Warnhinweis, nicht auf der Startseite, nicht im Mix Studio, kein Abholrabatt, zählt nicht zur Rabattschwelle und bringt keine Stempel
- Live-Demo („Live-Demo starten“): 6 Szenarien + „Celebration erneut ansehen“; die Demo läuft auf einer Kopie des Ausgangszustands, Reset/Beenden stellt ihn wieder her
- Als App installierbar (PWA): `manifest.webmanifest`, `sw.js`, Icons in `app-icons/`; Schneekugel-Ladebildschirm in 3D nur in der installierten App (Vorschau: `/?splash`); iPhone: Safari → Teilen → „Zum Home-Bildschirm“
- Suche v2: Rangfolge, Tippfehler, Synonyme, Filter im Text („Drinks unter 3 €“, „aus Japan“), Facetten, Tastatur und Spracheingabe; 18+ nie in der Suche
- Master-Plan für Performance, Touch und Händler-Dashboard: `dom-drops-src/MASTERPLAN-v5.md`
- P5.1 Start-Performance: Schnee im Worker (`xm-snow.js`, OffscreenCanvas), Start in Etappen, `content-visibility`, Service Worker mit „Neue Version“-Hinweis; Messwerte in `dom-drops-src/PLAN-v4.md` Abschnitt 19
- Ladebildschirm 2.0: Schneekugel zeichnet im Worker (`spl.js`), Animationen nur auf dem Compositor, kürzerer Wiederholungsstart, iOS-Startbilder (`app-icons/start/`); Messwerte in `dom-drops-src/PLAN-v4.md` Abschnitt 20
- P5.2 Touch: Wisch-Physik mit Wurf und Feder, Parallaxe, Kanten-Zurück in Dialogen, Ziehen zum Aktualisieren (Entdecken, Mein Bereich), Haptik auf Android; Messwerte in `dom-drops-src/PLAN-v4.md` Abschnitt 21
- P5.3 Händlerbereich: öffnet in Etappen (erstes Bild < 110 ms bei 4×), Bestellkarten wischen (rechts nächster Schritt, links Optionen), Board per Finger-Drag, virtuelle Bestell-Tabelle, Umsatzkurve auf Canvas mit Scrubbing und Zwei-Finger-Zoom; Messwerte in `dom-drops-src/PLAN-v4.md` Abschnitt 22
- P5.4 Händlerbereich erweitert: Theke-Modus (Vollbild, Halten zum Übergeben, Bildschirm bleibt an, wo der Browser es erlaubt), Scanner (Kamera mit `BarcodeDetector`, wo verfügbar, sonst Eingabe; nichts wird hochgeladen), Tagesabschluss zum Drucken und als CSV, Tagesziele mit Serie und Vorwochen-Vergleich, Rabatt-Aktionen mit Margen-Vorschau und Banner im Shop (nie für Vapes), Mitteilungen mit Filter, neue Befehle; Details in `dom-drops-src/PLAN-v4.md` Abschnitt 23
- Scanner überall nutzbar: Kamera mit `BarcodeDetector`, sonst QR-Lesen mit jsQR im Worker `qr-scan.js` (wird erst beim Öffnen des Scanners geladen; jsQR 1.4.0, Apache-2.0), Licht-Knopf wo die Kamera es kann, Demo-Scan ohne Kamera; nach dem Übergeben an Theke/Scanner eine Stempel-Feier mit wechselnden Nachrichten; Details in `dom-drops-src/PLAN-v4.md` Abschnitt 24
- Masterplan für die neue Startseite (inkl. All-in-one-Prompt): `dom-drops-src/MASTERPLAN-HOME.md`
- Design-System (Phase H1): alle Tokens in einem `:root`-Block, Build bricht bei Markenfarben außerhalb der Tokens ab, Kontrast-Selbsttest; Doku in `dom-drops-src/DESIGN-SYSTEM.md`
- Startseite H2 „Heute bei uns“: Statuszeile live aus den Öffnungszeiten (geöffnet / schließt bald / öffnet …, nächste Abholung, „Zeiten vorläufig“), Begrüßung mit Stempel-Stand, Szene mit Tiefe (Maus/Finger/Neigung, pausiert außerhalb des Sichtbereichs), einfallende Überschrift; Details in `dom-drops-src/PLAN-v4.md` Abschnitt 26
- Startseite H3 Kontext-Karten: Reihenfolge nach Nutzen (Abholung mit „Ich bin da“, Prämie/Stempel-Ring, Aktionen, Kategorien mit verfügbarer Anzahl, „Nochmal wie letztes Mal“, Neu & beliebt mit „noch X da“), nie Vapes; Reservieren in 4 Tipps; Details in `dom-drops-src/PLAN-v4.md` Abschnitt 27
- Startseite H4 Bewegung: CLS 0 (App erst sichtbar, wenn fertig gebaut), Einblenden per Scroll-Timeline mit IntersectionObserver-Fallback, Gedrückt-Zustand 120 ms, View Transition auch aus der Startseiten-Schiene, Vibration nur mit Haptik-Schalter, alles aus bei „Weniger Bewegung“; Details in `dom-drops-src/PLAN-v4.md` Abschnitt 28
- Startseite H5 Performance: Nachbarseite wird erst nach dem Start vorbereitet (vorher schon nach ~150 ms) – Lighthouse mobil Score 62 → 69, TBT 401 → 187 ms; Speicher nach 2 Min Scrollen stabil; Messwerte und verworfene Versuche in `dom-drops-src/PLAN-v4.md` Abschnitt 29
- Startseite H6 Barrierefreiheit: axe-core 0 Befunde in 9 Ansichten × 2 Breiten, Lighthouse A11y 100, Tastaturpfad ohne Falle mit sichtbarem Fokus (≥ 3 : 1 auch auf dunklen Flächen), Fokus folgt beim Seitenwechsel, Fehlermeldungen mit nächstem Schritt; Details in `dom-drops-src/PLAN-v4.md` Abschnitt 30
- Startseite H7 Abnahme: Screenshot-Set 390/768/1440 px und automatischer Pfad-Check der 5 Aufgaben (22/22) in `dom-drops-src/abnahme/`; Usability-Test mit 5 Personen vorbereitet (`dom-drops-src/abnahme/USABILITY-TEST.md`), noch nicht durchgeführt; Bilanz und offene Punkte in `dom-drops-src/PLAN-v4.md` Abschnitt 31
- W0 (Masterplan „Startseite WOW“): Händlerbereich lädt erst bei Bedarf aus `/biz.js`, Schriften verschlankt → `index.html` 245,9 → 185,9 KB gzip, Lighthouse mobil 66 → 77 (gleiche Sitzung); Details in `dom-drops-src/PLAN-v4.md` Abschnitt 32
- W1–W7 (Masterplan „Startseite WOW“): Glow-System mit genau einem Hauptlicht, Stempel-Anzeige und Ticket-Leiste im Hero, Mini-Tüte (Reservieren ab Detail in 3 statt 5 Tipps, Abholcode und Stempel ohne Scrollen). Kosten: LCP +0,17 s, +4,8 KB gzip. Usability-Test offen; Details in `dom-drops-src/PLAN-v4.md` Abschnitt 33
- Ladebildschirm 3.0: kreisende Motive, Strahlenkranz, sechs Ladesätze, erster App-Start rund 6,7 s. Er ist in `spl-ui.js` ausgelagert und wird nur in der App geladen. Danach `index.html` 180,3 KB gzip; Lighthouse mit W0 gleichauf (Score 76, LCP 3,77 gegen 3,73 s). Details in `dom-drops-src/PLAN-v4.md` Abschnitt 34
- Winterzauber (Advent bis Februar): Schneefall, Lichterkette, Adventskranz nach Datum, Adventskalender mit Demo-Coins; im Profil abschaltbar
- Quellen in `dom-drops-src/v3/` (+ `svg.js`, `data.js`, `qr.js`), Build: einmalig `npm install` in `dom-drops-src` (terser, jsqr), dann `node dom-drops-src/build.mjs`

Alle Daten sind Beispieldaten. Es gibt keine Serververbindung, keine echte Zugriffskontrolle, keine echten Bestellungen oder Zahlungen. Vape-Produkte sind nur zur Abholung nach Ausweiskontrolle vorgesehen und von Rabatten, Rabatt-Aktionen, Stempelkarte, Prämien und Mix Studio ausgeschlossen. Vor einem echten Einsatz sind die rechtlichen Vorgaben (u. a. JuSchG, TabakerzG, Warnhinweise) fachlich zu prüfen.

## SÖMMERDA DRINKS · Abholpilot (Masterprompt V6) · `soemmerda.html`

Eigene, konfigurierbare Abholpilot-App für den Laden in Sömmerda. Die große Sömmerda-Drinks-App liegt auf der Startseite `/`. **Prototyp mit erfundenen Daten. Nicht als offiziellen Auftritt veröffentlichen.**

| Link | Inhalt |
|---|---|
| `/soemmerda` | Kundenansicht: Entdecken · Shop · Punkte · Mein Club · Profil |
| `/soemmerda/team` | Teambereich mit eigenem Link: Abholungen, Bestand, Kundenclub, Einstellungen |

**Bauen und testen**

```bash
node dom-drops-src/sd/build.mjs   # erzeugt soemmerda.html und soemmerda/team.html
node dom-drops-src/sd/test.mjs    # Logiktests ohne Browser (Preise, Zeitfenster, Punkte, Planung, Kasse)
```

Quellen in `dom-drops-src/sd/`: `config.js` (alle Pilotwerte), `core.js` (Logik ohne Oberfläche, Uhr injizierbar, Europe/Berlin, Beträge in Cent), `ui.js` (gemeinsame Bausteine), `shop.*`, `team.*`. Die Seiten sind einzelne HTML-Dateien mit eingebetteten Schriften und laufen ohne Server. Die Teamprüfung braucht HTTPS oder `localhost`.

**Vorführung:** Kunde reserviert → Team nimmt an → packt → schließt an der Kasse mit Abholcode, Zahlungshaken, optionaler Bon-Nummer und Kurzumfrage ab → Punkt erscheint beim Kunden. Zwei Tabs im selben Browser teilen den Datenstand. In „Einstellungen“ springt die Demo-Uhr auf Tag 6, 7, 12, 21, 29, 30, 32, 45 oder 46 nach dem letzten Besuch. Links mit `?quelle=ig01` werden als Quelle gezählt, ohne Person.

**Teamzugang:** Je Mitarbeiter eine 6-stellige PIN, gespeichert nur als gesalzener SHA-256-Hash in `config.js`. Die Sitzung liegt nur im Arbeitsspeicher. Nach 5 Fehlversuchen folgt eine Sperre, nach 3 Minuten ohne Eingabe wird automatisch gesperrt. Die Demo-PINs stehen nicht im Repository und werden getrennt übergeben. Das ist **eine Simulation und kein Schutz für echte Daten**: Jeder mit Zugriff auf die Datei kann Hash und Logik lesen.

**Stand der Teile**

| Bereich | Demo (simuliert) | Für Produktion vorbereitet | Offen / zu prüfen |
|---|---|---|---|
| Anmeldung | E-Mail-Link, Google, Apple als beschrifteter Testablauf | 3 Schritte, keine Vorauswahl, getrennte Einwilligungen | Identitätsanbieter anbinden; Social Login ersetzt keine Altersprüfung |
| SMS / E-Mail | Code und Nachrichten nur auf dem Bildschirm, Versand nur „simuliert“ | Planungsregeln (Tag 7/14/21, 30–45, Abstände, Sendefenster, Pausen) in `core.js` getestet | SMS- und E-Mail-Anbieter, Double-Opt-in, Abmeldelinks, Protokollierung |
| Daten | `localStorage` im Browser | klare Datenstruktur, idempotente Buchungen | Server-Datenbank, Rollen, Backups, Löschfristen |
| Team | PIN-Simulation | Rollen Inhaber/Kasse, Korrektur nur mit Grund, Freigaben nur durch Kunden | echtes Konto mit zweitem Faktor, Prüfung nur auf dem Server |
| Kasse | Bon-Nummer von Hand | ein Punkt je Bon, kein Punkt ohne berechtigten Warenwert | Kassensystem-Schnittstelle |
| Inhalte | Beispielöffnungszeiten, Adresse „folgt nach Freigabe“, gezeichnete Produktbilder | — | Adresse, Öffnungszeiten, Preise, Fotos, Zutaten und Allergene vom Inhaber |
| Recht | Mustertexte aus V6 | — | Prüfung UWG §7, DSGVO, Preisangaben, JuSchG/TabakerzG (Vapes nur neutral, nicht online bestellbar) |

**Laufende Kosten:** noch nicht ermittelt. Anfallen würden Hosting, Datenbank, E-Mail-Dienst, SMS je Nachricht, Domain und Betreuung.
