# Masterplan: Beispieldaten, „Erfolgreich angemeldet“ und Onboarding

Ziel: Der Weg vom ersten Blick bis zum ersten Stempel soll sich wie ein Event anfühlen. Konkret heißt das: schnell, verständlich, mit Wow-Effekt und ohne zu nerven. Jeder Schritt lässt sich überspringen. Am Ende weiß jedes Mitglied, wo es Hilfe bekommt: FAQ, Support-E-Mail oder direkt im Laden.

Leitplanken (gelten wie bisher):
- Nichts vortäuschen: Beispieldaten sind immer als „Beispiel“ gekennzeichnet und werden nie einem echten Konto gutgeschrieben.
- Vapes kommen nirgends vor.
- „Weniger Bewegung“ bekommt eine ruhige Variante.
- axe: 0 Verstöße.
- Das neue Material lädt später nach (`late.js`), damit der Start nicht langsamer wird.

---

## O1 · Beispieldaten – „So sieht dein Club aus“

Problem: Ein neues Mitglied sieht nach der Anmeldung lauter Nullen (0/6 Stempel, 0 Coins, keine Punkte). Das wirkt leer.

Vorschlag (Entscheidung offen, siehe Fragen unten):
- **A · Vorschau-Schicht (empfohlen):** Solange ein Bereich leer ist, zeigt er eine gekennzeichnete Beispiel-Ansicht. Das gilt für angemeldet und nicht angemeldet.
  - Inhalt zum Beispiel: Karte mit 4/6 Stempeln, 180 Coins, Platz 12 an der Wand.
  - Darüber das Band „Beispiel – so sieht’s nach ein paar Einkäufen aus“.
  - Ein Schalter „Meine echten Daten“ blendet die Beispiele aus.
  - Nach dem ersten echten Stempel verschwinden die Beispiele von selbst.
- **B · Formulare vorausfüllen:** Registrierung und Login sind mit Beispieldaten vorausgefüllt, etwa Name „Max Muster“ und E-Mail `max@beispiel.de`. Ein Tipp auf „Anmelden“ funktioniert sofort, zum Beispiel über ein gemeinsames Gast-Konto. Risiko: Alle teilen sich ein Konto, und echte Daten landen versehentlich im Gast-Konto.
- **C · Echtes Probekonto pro Gerät:** „Ohne Registrierung reinschauen“ legt ein anonymes Supabase-Konto an (anonymous sign-in). Es enthält Beispieldaten und lässt sich später in ein richtiges Konto umwandeln.

Umsetzung für A:
- `exampleState()` erzeugt Beispielwerte.
- Die Anzeige-Funktionen von Karte, Wand und Challenges bekommen eine Kennzeichnung `ex: true`.
- Das Beispiel-Band ist eine eigene Komponente.
- Kein Schreiben in `S`, also nichts davon wird gespeichert.

---

## O2 · „Erfolgreich angemeldet“ – der Moment mit Juice

Ablauf nach erfolgreichem Login oder Registrierung (ca. 2,4 s, jederzeit per Tipp abbrechbar):

| Zeit | Was passiert |
|---|---|
| 0 ms | Button wird zum Häkchen (Morph). Leichte Vibration (`buzz(12)`). |
| 150 ms | Die Tür-Flügel öffnen sich. Lichtstrahl und Flare (gibt es schon), dazu ein Bloom über das ganze Bild. |
| 400 ms | **Konfetti-Kanone:** 2 Kanonen von links und rechts unten, ca. 140 Teilchen in Markenfarben (Kirsche, Gelb, Lila, Mint, Creme). Formen: Streifen, Kreise, Sterne, Mini-Kronkorken. Physik: Schwerkraft, Luftwiderstand, Drehung, Flattern. Ein Canvas, 60 fps, nach 2,2 s automatisch aus. |
| 600 ms | Die **Club-Karte fliegt ein** (3D-Kippen, Glanz läuft drüber). Die Club-Nummer zählt hoch, wie bei einem Spielautomaten. |
| 900 ms | Headline mit flüssigem Verlauf: „Willkommen im Club, *Name*!“ (neu) oder „Schön, dass du zurück bist, *Name*!“ (Login). Die Wörter fallen einzeln ein. |
| 1 400 ms | Chips poppen auf: „+50 Willkommens-Coins“ (nur wenn wirklich gutgeschrieben), „Deine Nummer: 1234 5678“. |
| 2 000 ms | CTA „Los geht’s“ und Link „Kurze Tour (30 s)“, der zum Onboarding O3 führt. |

Details:
- **Liquid:** Übergänge zwischen Tür, Karte und Onboarding als weiche Flüssigkeit. Technik: SVG-Goo-Filter auf zwei Blobs oder `clip-path`-Morph.
- **Sound:** aus. Optional ein kurzer „Pop“, wenn der Nutzer Sound eingeschaltet hat.
- **Weniger Bewegung:** Kein Konfetti und kein Flug. Die Karte blendet ein, die Headline steht.
- **Fehlerfall:** Meldung direkt im Formular, kein Konfetti. Der Button schüttelt kurz.
- **Performance:** Konfetti per `requestAnimationFrame` auf einem Canvas mit `devicePixelRatio` ≤ 2. Teilchen werden wiederverwendet (kein Garbage Collection). Messung: kein Frame über 50 ms bei 4× gedrosselter CPU.

---

## O3 · Onboarding – kurz, überspringbar, verständlich

Startet einmal nach der ersten Registrierung, über „Kurze Tour“ oder unter „Ich → So funktioniert’s → Tour“. Der Merker gilt pro Konto (`seenTour`).

**Aufbau:**
- Vollbild-Karten.
- Wischen oder „Weiter“ führt durch die Schritte. Fortschrittsbalken oben, flüssig gefüllt.
- **„Überspringen“ steht oben rechts in jedem Schritt.**
- Höchstens 5 Schritte mit je einem Satz Erklärung und einer kleinen Mitmach-Animation:

| # | Thema | Text (Entwurf) | Mini-Interaktion |
|---|---|---|---|
| 1 | Deine Karte | „Das ist deine Club-Karte. Zeig sie an der Theke.“ | Karte antippen: sie dreht sich, der QR-Code leuchtet. |
| 2 | Stempel → Snack | „Ab Mindesteinkauf gibt’s 1 Stempel. 6 Stempel = Gratis-Snack.“ | 6 Felder tippen, beim letzten platzt ein Snack heraus. |
| 3 | Coins & Prämien | „Jeder Euro bringt Coins. Tausch sie gegen Prämien.“ | Münzen regnen in eine Dose, der Zähler läuft hoch. |
| 4 | Wand & Challenges | „Sammle Punkte, steig auf und hol dir deinen Platz an der Wand.“ | Dein Avatar klettert die Liga-Leiter hoch. |
| 5 | Fertig | „Du bist startklar!“ | Konfetti in klein. |

**Schluss-Karte (Pflichtinhalt):**
„Bei weiteren Fragen: lies die **FAQ**, schreib uns an den **Support (E-Mail)** oder frag uns direkt **im Laden**.“ Dazu 3 große Kacheln:
- FAQ öffnet `openFaq()`.
- E-Mail öffnet `openContact()` mit der Adresse aus den Einstellungen.
- Im Laden öffnet Standort und Zeiten (`data-open-loc`).

CTA: „Los geht’s“.

**Bedienung:**
- Tastatur: Pfeile und Escape (= Überspringen).
- Screenreader: „Schritt 2 von 5“ (`aria-live`).
- Der Fokus bleibt im Dialog.

**Texte:** Du-Form, Sätze unter 15 Wörtern, ohne Fachbegriffe.

---

## O4 · Design- und Motion-System (Expertenniveau)

- **Tokens:** Bewegungsdauern (`--d-pop` 220 ms, `--d-scene` 600 ms) und Kurven (Feder `--spring`, `--ease-x`) zentral festlegen. Alle neuen Animationen nutzen nur `transform` und `opacity`.
- **Liquid:** Eine Komponente `liquidReveal(el)` für Übergänge (SVG-Goo oder `clip-path`). Der Tropfen beim Antippen von Buttons ist schon gebaut (§47).
- **Typografie:**
  - Anton für Momente (Headlines, Zahlen).
  - Bricolage für Text.
  - Zahlen mit festen Ziffernbreiten (`tabular-nums`).
- **Konfetti-Engine:** Klein und wiederverwendbar (Aufstieg, Prämie, Login). Höchstens 3 KB gzip, lädt nach.

---

## O5 · Phasen

| Phase | Inhalt | Prüfung |
|---|---|---|
| P1 | Konfetti-Engine und Erfolgsmoment O2 (Login und Registrierung, echt und Demo) | Ende-zu-Ende gegen Supabase, Frame-Messung, axe |
| P2 | Onboarding O3 mit 5 Schritten und Schluss-Karte | Überspringen in jedem Schritt, Tastatur, axe 360/390/1440 |
| P3 | Beispieldaten O1 (nach Entscheidung A/B/C) | Kennzeichnung überall sichtbar, nichts wird gespeichert |
| P4 | Feinschliff: Liquid-Übergänge, Texte, „Weniger Bewegung“ | Lighthouse 7× Median ohne Verschlechterung, Regressionssuite |

**Abnahme:**
- selfTest grün.
- Alle Flows ohne Fehler.
- axe: 0 Verstöße.
- CLS: 0.
- Kein langer Task über 50 ms in der Animation (4× CPU).
- Bericht nur mit gemessenen Werten.

## Status
O1–O3 und die Beispiel-Vorschau sind gebaut (siehe PLAN-v4 §48). Entschieden: Vorschau-Beispiele, echte 50 Coins, Onboarding automatisch nach Registrierung und Login. SMS bleibt Vorschau, bis ein SMS-Anbieter eingerichtet ist.

## Offene Entscheidungen

1. **Beispieldaten:** A (Vorschau-Schicht), B (vorausgefüllte Formulare / Gast-Konto) oder C (anonymes Probekonto)?
2. **Willkommens-Coins im echten Modus:** wirklich 50 Coins gutschreiben (wie in der Demo) oder nur zeigen?
3. **Onboarding:** automatisch nach der ersten Registrierung oder nur auf Wunsch („Kurze Tour“)?
