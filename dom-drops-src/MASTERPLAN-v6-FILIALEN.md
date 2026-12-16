# Master-Plan-Prompt v6 · Mehrere Läden, Start-Kampagne, Marketing-Portal

> Arbeitsauftrag für einen Entwickler oder Claude („Setze Phase P6.1 um“). Jede Phase ist einzeln lieferbar, getestet und dokumentiert. Reihenfolge = Priorität. P6.1–P6.3 müssen vor dem Pilot fertig sein.

## Rolle und Ziel

Du bist Senior Full-Stack-Engineer (Vanilla JS, Supabase, Edge Functions) und Produktdesigner für Händler-Software. Du machst aus **Sömmerda Drinks** eine App, die ein Inhaber mit **mehreren Läden** unter seiner eigenen Marke betreibt. Ziel des Inhabers: aus Einzelkunden Stammkunden machen, die jede Woche wiederkommen, und neue Kunden über Social Media in die Läden holen.

## Feste Regeln (alle Regeln aus v5 gelten weiter, zusätzlich:)

1. **Vapes nie bewerben.** Nicht in Kampagnen, Challenges, Videos, Prämien, Push, Bestenliste, Voranmeldung. Kein Rabatt und keine Punkte auf Vapes.
2. **Kein Alkohol in Challenges.** Alterscheck (18+) bei Alkohol, Vapes und jeder Teilnahme an Ess-Challenges.
3. **DSGVO:** Double-Opt-In für E-Mail, Einwilligung getrennt für „Konto“ und „Werbung“, Daten löschbar im Profil, Datenschutzerklärung und Impressum je Marke.
4. Demo-Funktionen bleiben als „Demo · auf diesem Gerät“ gekennzeichnet; echte Funktionen laufen über Supabase mit Row Level Security.
5. Nur über tatsächlich durchgeführte Tests berichten.

---

## Phase P6.0 · Mehrere Marken, ein System (vor P6.1)

**Start mit 2 Marken:** Sömmerda Drinks (Sömmerda) und Vape am Dom (Erfurt). Später kommen weitere Läden dazu, jeder mit eigener Domain und eigenem Design, aber nach demselben Prinzip.

1. **Eine Codebasis, ein Vercel-Projekt, eine Supabase-Datenbank.** Jede Marke ist ein Eintrag `brands` (id, slug, domains[], name, logo, farben, schriften, punkte_name, rechtstexte, funktionen{}). Alle Tabellen bekommen `brand_id`; RLS trennt die Marken.
2. **Domain entscheidet die Marke:** Alle Domains zeigen auf dasselbe Vercel-Projekt. Beim Start liest die App `location.hostname` → lädt die Marke (Design-Tokens als CSS-Variablen, Logo, Texte, Manifest, App-Icon). Lokal/Preview: `?brand=soemmerda`.
3. **Funktionen je Marke schaltbar** (`funktionen{}`): Mix Studio, Challenges, Bestenliste, App-Preise, Versand. Für **Vape am Dom** standardmäßig: Abholung mit Ausweis-Check bei Abholung, **keine** Punkte/Rabatte/Prämien auf Vapes und Liquids, keine Challenges mit Vape-Bezug, keine Werbe-Push zu Vape-Produkten.
4. **Kundenkonten:** je Marke getrennt (eigene Punkte, eigene Bestenliste). Optional später: ein Login für alle Marken des Inhabers.
5. **Inhaber-Bereich:** eine Übersicht über alle Marken und Läden; Team-Zugänge pro Laden.
6. **Neuen Laden hinzufügen = Konfiguration, kein Code:** Marke anlegen, Domain in Vercel eintragen, Logo/Farben hochladen, Produkte importieren. Ziel: neuer Laden in unter 1 Stunde.

**Abnahme:** Beide Domains (bzw. `?brand=`) zeigen dieselbe App mit unterschiedlichem Design und getrennten Daten; ein Konto aus Marke A existiert in Marke B nicht.

---

## Phase P6.1 · Filialen (wichtigste Phase)

1. **Datenmodell:** Tabelle `stores` (id, name, adresse, öffnungszeiten, aktiv, sortierung). `orders.store_id`, `products`-Bestand je Filiale (`store_stock`). Rollen: `owner` (alle Filialen), `staff` (eine oder mehrere Filialen). RLS: Team sieht nur Bestellungen der eigenen Filiale.
2. **Kunde:** wählt beim ersten Start seinen Stamm-Laden (änderbar), beim Checkout den Abhol-Laden. Öffnungszeiten und „Jetzt geöffnet“ je Laden. Kronkorken und Stempel gelten **in allen Läden**.
3. **Team-Zugang je Filiale:** eigener Login, Stempel scannen oder Code eingeben, Bestellungen der Filiale, „Bezahlt & abgeholt“.
4. **Inhaber-Übersicht:** alle Filialen nebeneinander (Bestellungen heute/Woche, Umsatz App, neue Kunden, wiederkehrende Kunden), Filter je Filiale.
5. **Selbsttests:** Bestellung landet nur in der richtigen Filiale; Staff von Laden A sieht Laden B nicht.

**Abnahme:** 3 Demo-Filialen, kompletter Ablauf Kunde → Team → Inhaber auf dem Handy durchgespielt.

## Phase P6.2 · Eigene Marke (White-Label)

1. Zentrale Konfiguration `settings.brand`: Name, Logo, Farben, Name der Punkte (Standard „Kronkorken“), Slogan, Instagram-Handle, Rechtstexte.
2. Alle Texte und Farben lesen daraus; Manifest/App-Icon werden aus dem Logo erzeugt.
3. Einstellungen im Inhaber-Bereich: Rabatt für Abholung (Standard 10 % ab 15 €), App-Preise (Preis normal / Preis mit App je Produkt), Punkte pro Euro, Prämienstufen.

**Abnahme:** Marke in unter 5 Minuten umstellbar, ohne Code.

## Phase P6.3 · Voranmeldung & Verifizierung

1. Seite `/start` mit Countdown bis zum Launch, Vorteile („App-Preise“, „Startbonus 100 Kronkorken“), Formular: Name, Handynummer, E-Mail, Stamm-Laden, Einwilligungen.
2. Verifizierung per **SMS-Code** und **E-Mail-Link** über die Edge Function `send-messages`. Erst nach beiden Bestätigungen wird der Platz gezählt. Schutz: Rate-Limit je Nummer/IP, Wegwerf-E-Mail-Domains blocken, eine Nummer = ein Konto.
3. **Herkunft messen:** Link-Parameter `?ref=` (z. B. `insta-story`, `laden-plakat`, `video-fisch`) wird gespeichert. QR-Code-Plakat für die Läden mit eigenem `ref` je Filiale.
4. Zähler „Schon X Leute vorangemeldet“ für Instagram-Stories.
5. Beim Launch: Voranmeldungen werden automatisch zu Konten mit Startbonus.
6. Kosten-Hinweis im Inhaber-Bereich: Anzahl gesendeter SMS im Monat.

**Abnahme:** Voranmeldung mit echter Nummer und E-Mail durchgespielt; doppelte Anmeldung wird abgewiesen.

## Phase P6.4 · Kampagnen-Portal (Marketing)

1. Tabelle `campaigns` (titel, format, beschreibung, skript, drehtermin, filiale, status: vorgeschlagen / angenommen / abgelehnt / gedreht / veröffentlicht, ref-code).
2. Inhaber/Team sehen Ideen als Karten mit Skript-Vorschau und zwei großen Knöpfen **Ja** / **Nein** (optional Kommentar). Bei „Ja“ bekommt der Marketing-Partner eine Benachrichtigung.
3. Kalender-Ansicht: 4–8 Videos pro Monat, Drehtermine, Status.
4. Auswertung je Kampagne: Aufrufe (manuell eintragen), Voranmeldungen/Neukunden über `ref`, Bestellungen der Teilnehmer.
5. Format-Ranking des Monats → Grundlage, welche Formate weiterlaufen.

**Abnahme:** Idee anlegen → Ja drücken → erscheint im Kalender → Neukunden per `ref` gezählt.

## Phase P6.5 · Challenge-Anmeldung in der App

1. Aktuelle Challenge als Karte auf der Startseite: Datum, Laden, Preis, freie Plätze.
2. Anmeldung nur mit verifiziertem Konto, Alter 18+ bestätigt, Teilnahmebedingungen und **Einverständniserklärung** (Gesundheit, Filmaufnahmen, Veröffentlichung) digital bestätigt.
3. Zusatzlose: „Story teilen und @Laden markieren“ → Team bestätigt im Team-Bereich.
4. Warteliste und Erinnerung am Vortag.

## Phase P6.6 · Inhaber-Statistik

1. Kennzahlen je Woche und Filiale: neue Kunden, wiederkehrende Kunden (≥ 2 Abholungen in 30 Tagen), Abholungen, Durchschnittsbon, eingelöste Prämien, Kosten der Rabatte/Prämien.
2. Pilot-Bericht als Seite: „4 Wochen in Zahlen“ zum Zeigen beim Inhaber.

## Phase P6.7 · Bestenliste mit Budget & Filial-Duell

1. Belohnungen frei einstellbar (Platz 1–5 Gutscheine, 6–20 kleine Rabatte) mit **Monats-Deckel in Euro**.
2. Bestenliste gesamt und je Filiale; monatliches **Filial-Duell** (welcher Laden sammelt mehr Kronkorken?) als Video-Aufhänger.
3. Monatsende: Gewinner-Karte zum Teilen in der Story.

## Phase P6.8 · Erinnerungen (Push / E-Mail)

„Deine Bestellung ist fertig“, „Dir fehlen 2 Stempel“, „Du bist auf Platz 23 – noch 40 Kronkorken bis Top 20“, „Neue Challenge in deinem Laden“. Häufigkeitsgrenze: höchstens 2 Werbe-Nachrichten pro Woche, abbestellbar.

## Später (nicht vor dem Pilot)

Versand deutschlandweit, Kassenanbindung, Geschenkgutscheine, Empfehlungsprogramm („Freund bringt Freund“).
