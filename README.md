# Sömmerda Drinks

| Link | Inhalt |
|---|---|
| `/` | **Sömmerda Drinks** – Kunden-App mit Shop, Mix Studio, Club. Händlerbereich: Laden-Symbol oben rechts, Profil → „Händlerbereich öffnen“ oder direkt **https://tobis-garage.vercel.app/admin** (leitet auf `/#admin`) |
| `/soemmerda` | Sömmerda Drinks Abholpilot (Masterprompt V6), Kundenansicht |
| `/soemmerda/team` | Teambereich des Abholpilots |
| `/vape-am-dom` | Älterer Prototyp „Vape am Dom“ (Erfurt): Kundenkonto über das Personen-Symbol oben, Admin-Login unten im Footer bzw. `/vape-am-dom-admin` (erste Einrichtung mit einmaligem Code) |

Alte Links `/DOM-DROPS-3` und `/DOM-DROPS-2` leiten auf `/` weiter.

**Demo-Logins (ohne Passwort, nur Beispieldaten im Browser):**
- Startseite `/`: Profil → „Mit Konto anmelden“ → **Demo-Kunde** oder **Demo-Admin** (öffnet den Händlerbereich).
- `/vape-am-dom`: Personen-Symbol → **Demo-Kunde** oder **Demo-Admin**; auf `/vape-am-dom-admin` zusätzlich „Als Demo-Admin anmelden“. Im Demo-Modus läuft alles über einen lokalen Ersatz im Browser (`vad-demo-v1`), die echte Supabase-Datenbank wird nicht angefragt. Ein gelbes Schild „Demo · …“ zeigt den Modus und beendet ihn.

**Icons 2.0 (Entdecken & Sortiment):**
- Neue Nav-Icon-Familie: Kompass mit Nadel (Entdecken), Ladenregal (Sortiment), Flamme (Challenges) und Person (Ich). Im aktiven Reiter füllen sie sich in Akzent und Gold und machen eine kurze Geste. Bei reduzierter Bewegung gibt es keine Animation.
- Neue Kategorie-Sticker für Chips, „Stöbern“ und Suche: Bonbon, Dose, Chipstüte, wehende Flaggen, Zitronenscheibe, Chili mit Flamme und NEU-Badge. Vape bleibt schlicht.
- Verfügbarkeit in Grün: Produktkarten zeigen „Im Laden verfügbar“ mit pulsierendem Punkt (gelb bei „Nur noch N da“, grau bei „Gerade weg“). Stöbern-Kacheln haben eine Anzahl-Pille, „● verfügbar“ und eine Kachel „Alle“.
- Bewegung: Stöbern-Kacheln springen gestaffelt auf mit Glanzstreif und hüpfendem Sticker. Die Chips zeigen ihre Anzahl, einen Verlauf am Rand und rücken in die Mitte. Produktbilder wippen beim Einblenden.
- Laden-Kulisse auf Entdecken: Hinter der Seite steht der Laden in mehreren Tiefenebenen (Rückwand, Regale voller Ware, schwingende Lampen, Theke). Beim Scrollen laufen sie unterschiedlich schnell, die Kamera fährt hinein, und am Ende fährt die Theke hoch. Bei „Weniger Bewegung“ steht alles still. Video: `dom-drops-src/abnahme/icons2/laden-kulisse-scroll.mp4`
- Route zum Laden (ganz unten auf Entdecken): Adresse **Lange Straße 64, 99610 Sömmerda**, Ecke Mühlstraße. Animierte Karte nach echter Lage, die Route zeichnet sich und das gewählte Verkehrsmittel fährt sie ab. „Route starten in Google Maps“ öffnet die Navigation, vorher geht nichts an Google.
- Plan für die nächsten Stufen: `dom-drops-src/MASTERPLAN-ENTDECKEN-SORTIMENT.md`
- Masterplan Händler-Dashboard mit E-Mail- und SMS-Benachrichtigungen: `dom-drops-src/MASTERPLAN-ADMIN-DASHBOARD.md`. Stufe 1 ist umgesetzt: neue Seite „Nachrichten“ im Händlerbereich mit Kanälen, Auslösern, Text-Editor, Live-Vorschau (SMS, E-Mail, App) und SMS-Zähler. Versendet wird noch nichts, das kommt in Stufe 2 über den Server.

**Neu in v3.7 (Startseite):**
- Profilbild oben rechts: antippen öffnet das Profil (bzw. die Anmeldung). Im Profil Foto hochladen (wird lokal auf 320 px zugeschnitten) oder Sticker wählen.
- Kunden-Dashboard: Hero mit Stempel-Ring, Stufen (Starter → Stammgast → Legende), Schnellaktionen und **Smart-Picks**. Die Empfehlungen werden lokal aus Favoriten und Bestellungen berechnet, ohne Server und ohne KI-Dienst. Vapes bleiben aus den Empfehlungen heraus.
- Kunden-Dashboard Tab-Leiste 2.0: dunkle Glas-Leiste oben mit 5 Tabs (Karte, Wallet, Erfolge, Einkäufe, Hilfe), nur Symbole; der Name steht nur am aktiven Tab. Eine leuchtende Pille (Kirschrot → Lila) federt zum aktiven Tab, streckt sich dabei kurz und hat einen Glanz-Schimmer. Weniger Text oben: Scan-Knopf ohne Untertitel, Karten-Hinweis „Tippen = dein Club-Code“. Bei „Weniger Bewegung“ ohne Animation.
- Kunden-Dashboard Feinschliff: Tab-Leiste wird beim Runterscrollen schlank (nur Symbole). Eine leuchtende gelbe Zahl zeigt, wo etwas wartet (Wallet: offene Gutscheine, Erfolge: bereite Challenges). Bereiche gleiten beim Scrollen herein (Scroll-Timeline, sonst statisch). Wallet zeigt oben nur den Fortschritt: Ring und „Noch X Stempel bis 2 €“; die Regeln klappen unter „So läuft der 2-€-Club“ auf. Hilfe-Karte gekürzt.
- Tab-Leiste: Namen immer sichtbar (Symbol + Name, aktiver Tab weiß und fett). Beim Scrollen bleiben nur die Namen in einer schlanken, deckenden Leiste mit lila Leuchtrand. Im Winter sitzt die Leiste unter der Lichterkette, damit nichts verdeckt wird.
- Kunden-Dashboard Rest (§81): „Freunde werben“ als leuchtende Drei-Schritte-Kette (Code teilen → Freund kauft ab 10 € → beide +2 €), Bedingungen zum Aufklappen. „Mehr“ als Kachel-Raster mit Leucht-Symbolen (Zahl an der Merkliste), gestaffelt eingeblendet. Verdiente Abzeichen leuchten golden. Kürzere Texte bei Vitrine, „Neu für dich“ und Einstellungen. Knöpfe geben beim Drücken nach. Bei „Weniger Bewegung“ alles ruhig.
- **Live-Update (§82):** Jeder Build stempelt die App mit einer Prüfsumme und schreibt sie nach `/version.json`. Die App vergleicht beim Start, jede Minute (solange sichtbar), beim Zurückkehren und wenn das Netz wiederkommt. Ist online eine neuere Fassung, holt sie die Startseite frisch, prüft, dass diese wirklich die neue Prüfsumme trägt, legt sie in den Zwischenspeicher des Service Workers und lädt neu: im Hintergrund oder kurz nach dem Start sofort, sonst mit leuchtendem Banner und 5-s-Countdown („Jetzt“ / „Später“). Während ein Dialog offen ist oder jemand tippt, wartet sie. Je Fassung höchstens ein automatischer Neustart pro Sitzung (kein Endlos-Laden). Danach: „Aktualisiert – du hast die neueste Version ✨“. Test in der Konsole: `DD.ver.v` (eigene Fassung), `DD.ver.check(true)`.
- Kunden-Dashboard ohne Doppelungen (§83): Der Stempelstand steht nur noch auf der Club-Karte und der 2-€-Club-Karte (vorher fünfmal). Die Chip-Reihe zeigt Serie (Flamme flackert bei laufender Serie) · Gutscheine · Punkte. Unter „Jetzt dran“ steht nur noch ein gebuchter Freitagstermin. Die Wallet zeigt Gutscheine oder „Dein nächster 2-€-Gutschein landet hier.“ Die 2-€-Club-Karte hat eine kurze Überzeile und eine Zeile Untertitel. Der Selbsttest prüft jetzt, dass die Wallet keinen zweiten Stempelring mehr hat.
- Entdecken (§84): Glow-Tab-Leiste wie im Kunden-Dashboard (Spiel · Stöbern · Neu · Mix · Laden). Sie gleitet erst herein, wenn der Hero aus dem Bild ist, springt per Tipp zum Block, die Pille folgt beim Scrollen („Spiel“ gilt für Freitags-Spiel und Mutprobe). Fehlt ein Block (z. B. ohne Marketing-Paket), fehlt auch sein Tab. Weniger Text: Bedingungen des Freitags-Spiels zum Aufklappen, Mutprobe „Fair-Play: niemand muss essen · gratis im Probemonat“, Mix-Karte ohne Untertitel.
- Ich (§85): „Erfolge“ entfernt – kein Tab mehr in der Leiste (jetzt Karte · Wallet · Einkäufe · Hilfe) und keine Fortschritt-Karte (Turnierweg + Vitrine) mehr im Dashboard. Erfolge bleiben auf der Challenges-Seite.
- Tab-Leiste (§86): rot-schwarz wie die Seite – tiefschwarzes Glas, umlaufender roter Lichtrand, Kirsch-Pille mit rotem Leuchten. Beim Wechsel: roter Schockring, gelbe Funken, Symbol hüpft (bei „Bewegung reduzieren“ aus). Gilt auch für die Leiste auf Entdecken.
- Sortiment (§87): Suche bleibt beim Scrollen als schwebende rot-schwarze Leiste (Lichtrand wie die Tabs, Kirsch-Lupe, runde Filter-/Favoriten-Knöpfe), dockt unter der Lichterkette an statt abgeschnitten zu werden; Kategorien darunter kompakt. Aktive Kategorie überall Kirsch-Rot mit Leuchten. „Angedockt“ wird jetzt genau beim Andocken erkannt (statt ab 90 px).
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

**v4 · Phase 2 (Kronkorken):**
- Der Mitte-Button unten heißt jetzt „Punkte“: ein Kronkorken mit Guthaben-Zahl, beim Gutschreiben fliegt „+N“ hoch.
- 10 Kronkorken pro Euro Warenwert nach Rabatt. Vapes und Pfand zählen nicht. Gutschrift erst bei „Bezahlt & abgeholt“; „Rückgängig“ im Händlerbereich nimmt sie wieder weg.
- Prämien ab 150 / 300 / 600 / 1000 mit Einlöse-Code und „Zurückgeben“. Missionen (erste Abholung, Avatar, Favoriten, neue Sorte, drei Abholungen im Monat). Rangstufen Bronze, Silber, Gold und Platin.
- Bestenliste nach Monats-Kronkorken, nur mit Opt-in und Spitzname. Monats-Ziehung „Mystery-Tüte im Wert von 25 €“: Lose aus Abholungen oder ein Gratis-Los ohne Kauf. Der Fingerabdruck (SHA-256) wird vorher angezeigt und lässt sich nachprüfen. Alles ist Demo auf diesem Gerät, die Mitstreiter sind Demo-Namen.
- Das Mix-Studio ist ein Vollbild-Dialog, erreichbar über Entdecken („Eigenen Mix erstellen“) und das Profil.
- Die Startseite zeigt die aktive Abholung, die Kronkorken, die Bestenliste, „Neu & beliebt“ mit Punkten pro Produkt und „So funktioniert Click & Collect“.

**v4 · Phase 4 (Intelligenz & Feinschliff):**
- Alles lokal und erklärbar, kein externer KI-Dienst. Formeln in `dom-drops-src/v3/js/02b-ai.js`, Messwerte in `PLAN-v4.md` Abschnitt 14.
- Produkte: Spalte „Reicht ca.“ aus einer Absatzprognose (Holt + Wochentagsfaktor), im Produkt eine Prognose-Karte mit Bestellvorschlag und „Wareneingang +N buchen“. Backtest im Selbsttest: besser als der 28-Tage-Schnitt.
- Assistent: knappe Produkte laut Prognose, Umsatz im Vergleich zu denselben Wochentagen (Median ± 3 MAD), Zahl der Mitglieder mit Abwanderungs-Risiko.
- Kundenclub: Filter „Abwanderungs-Risiko“, Badge und Erklärung („war 17 Tage nicht da, sonst alle 3 Tage“), Rückhol-Bonus (Demo).
- Befehlszeile mit Strg+K oder „/“: z. B. „Preis Melon Soda 2,79“, „Bestand Sour Cubes +24“, „SD-4829 annehmen“, „Kunden“. Vorschau vor jeder Änderung, Rückgängig danach.
- Kunden-App: Kronkorken-Wert im Produktdetail (nicht bei Vapes), Kronkorken-Vorschau und „Passt dazu“ im Warenkorb, Countdown und „Ich bin da“ auf der Abholkarte (Demo: Hinweis nur im Händlerbereich dieses Geräts).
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
- **Sortiment & Vorbestellung:** Artikel und Preise legt der Admin unter `/vape-am-dom-admin` an (nichts ist vorbelegt). Abholrabatt, Vorlaufzeit und Shop-Schalter stehen in den Einstellungen. Preise und Rabatt werden serverseitig berechnet (`place_order`). Altersbeschränkte Artikel sind standardmäßig **nicht** online sichtbar/bestellbar und nie rabattiert; der Schalter bleibt aus, bis die rechtliche Prüfung vorliegt.
- **Konto:** Registrierung mit Name, E-Mail, Telefon, Passwort (E-Mail-Bestätigung ist im Prototyp aus – vor Livegang eigenen SMTP-Dienst einrichten und Bestätigung aktivieren).
- **Admin (`/vape-am-dom-admin`):** Bestellungen freigeben/ablehnen/bereit melden, Kunden, Produkte, Nachrichten, Einstellungen. Bei jeder Statusänderung werden E-Mail- und SMS-Texte automatisch vorbereitet; die Edge Function `send-messages` sendet sie, sobald Secrets gesetzt sind (`RESEND_API_KEY`+`MAIL_FROM`, `TWILIO_SID`+`TWILIO_TOKEN`+`TWILIO_FROM`). Ohne Secrets: Versand per Ein-Klick-Link (mailto/sms) und „Erledigt“.
- Backend-Quellen: `supabase/schema.sql` (Tabellen, RLS, Funktionen) und `supabase/functions/send-messages/index.ts`.
- Testhilfen per URL: `?intro` (Intro erzwingen), `?lite` / `?full` (Performance-Modus erzwingen).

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
- Masterplan Performance der Kunden-App (Messung, Befund, Maßnahmen, Regeln): `dom-drops-src/MASTERPLAN-PERFORMANCE.md`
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
- Winterzauber (Advent bis Februar): Schneefall, Lichterkette, Adventskranz nach Datum, Adventskalender mit Demo-Kronkorken; im Profil abschaltbar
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
