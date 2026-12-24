# Masterplan · Admin-Dashboard 2.0 (ohne Lager)

Stand: Dezember 2026 · Ersetzt die Lager-Teile aus `MASTERPLAN-ADMIN-DASHBOARD.md`. Alles dort zu Nachrichten und „Jetzt erledigen“ gilt weiter.
Umgesetzt in diesem Schritt: **Phase 0** (Lager raus, Sortiment neu). Alles ab Phase 1 ist Plan.

## 0 · Leitidee

**Ein kleiner Laden braucht keine Warenwirtschaft in der App.** Bestand zählen, Mindestbestand pflegen und Wareneingang buchen kostet jeden Tag Zeit. Die Zahlen stimmen trotzdem nie, weil niemand jeden Verkauf einzeln einscannt.
Das Dashboard beantwortet nur noch drei Fragen:

1. **Was muss ich jetzt tun?** Anfragen, Gutscheine, Warteliste, Kunden an der Theke.
2. **Läuft der Laden?** Umsatz, Einkäufe, Club-Wachstum.
3. **Was sehen die Kunden?** Sortiment, Preise, Aktionen.

Regel: Jeder Bildschirm hat **eine Hauptaktion**. Alles andere ist zweitrangig oder liegt hinter „Mehr“.

---

## 1 · Was rausgeflogen ist (Phase 0, umgesetzt)

| Weg | Ersatz |
|---|---|
| Bestand, Verfügbar, Mindestbestand (Tabelle, Karten, Formular) | Ein Schalter pro Produkt: **Da / Gerade weg** |
| −/+‑Bestandsknöpfe mit Gedrückt-halten | Schalter antippen |
| Prognose-Karte, Nachbestell-Vorschlag, „Wareneingang buchen“ | – |
| Hinweis „X Produkte erreichen Mindestbestand“ | Leiste „X Produkte gerade weg. Wieder da?“ |
| Benachrichtigungen „Lager“ und „Prognose“, Nachrichten-Vorlage „Lager wird knapp“ | – |
| Tagesabschluss „Lagerwarnungen“, CSV-Spalte „Lagerwarnung“ | – |
| „Jetzt erledigen“: Reichweiten- und Mindestbestand-Karten | Info-Karte „X Produkte als Gerade weg markiert“ |
| Befehle „Bestand … +24“, „Lager … auf 40“ | „Melon Soda weg“, „Melon Soda ist wieder da“ |
| Shop: „Nur noch 3 da“, Story „Live-Bestand“ | Shop zeigt nur noch „Im Laden verfügbar“ oder „Gerade weg“ |
| Einkauf und Gutschein buchen Bestand ab | Einkauf ändert das Sortiment nicht |

Navigation: „Produkte & Lager“ / „Lager“ heißt jetzt **Sortiment**. Die Zahl am Menüpunkt zeigt, wie viele Produkte gerade weg sind.

## 2 · Sortiment: das Modell

Jedes Produkt hat **genau einen Status**:

| Status | Shop | Vorschläge, Mix, Prämien |
|---|---|---|
| **Da** | sichtbar, „Im Laden verfügbar“ | ja |
| **Gerade weg** | sichtbar, ausgegraut, „Gerade weg“ | nein |
| **Ausgeblendet** | nicht sichtbar | nein |

- Liste (Handy): Foto · Name · Preis · Status-Etikett · großer Schalter rechts (52 × 30 px, Daumen-Zone).
- Tabelle (ab 900 px): Häkchen · Foto · Produkt/SKU · Kategorie · Herkunft · Preis (antippen = ändern) · EK · **Marge** · Schalter.
- Filter: Alle · Da · Gerade weg · Ausgeblendet · Neu, jeweils mit Zahl.
- Produkt-Detail: Status als 3er-Auswahl mit Erklärsatz, darunter Preis, EK, Marge, Aussehen, Foto, Änderungsprotokoll.
- Mehrfachauswahl: Preise ändern, Da, Gerade weg, Ausblenden, als „Neu“.
- Jede Änderung kommt mit „Rückgängig“.

## 3 · Informationsarchitektur (Ziel)

```
Unten (Handy)        Seitenleiste (Desktop)
─────────────        ──────────────────────
Heute                Heute (Jetzt erledigen + Kennzahlen)
Theke                Theke (Einkauf buchen, Gutscheine, Challenges)
Sortiment            Sortiment
Kunden               Kundenclub (+ Warteliste, Empfehlungen)
Mehr                 Nachrichten · Tagesabschluss · Einstellungen · Wand-Bildschirm
```

- **Heute** ersetzt „Übersicht“: oben die Jetzt-erledigen-Liste, darunter 3 Kennzahlen (Umsatz heute, Einkäufe, neue Mitglieder). Diagramme wandern in „Tagesabschluss“.
- **Theke** bleibt die schnellste Seite: Code scannen → Betrag → fertig. Ziel: unter 10 Sekunden pro Einkauf.
- **Kundenclub** bekommt Reiter: Mitglieder · Warteliste (Challenges) · Empfehlungen.
- **Mehr** ist eine ruhige Liste mit großen Zeilen statt einer langen Einstellungen-Seite.

## 4 · Phasen

| Phase | Inhalt | Aufwand | Messbar an |
|---|---|---|---|
| **0 ✅** | Lager raus, Sortiment mit Da/Gerade weg, Texte, Tests | erledigt | 0 Lager-Begriffe im Händlerbereich, axe 0 bei 320/390/1440 px |
| **1** | „Heute“ statt Übersicht: Erledigen-Liste oben, 3 Kennzahlen, Diagramme nach unten/Tagesabschluss | 1 Tag | Zeit bis zur ersten Aktion < 5 s |
| **2** | Kundenclub-Reiter: Warteliste (Server, §78) und Empfehlungen an einem Ort | 1 Tag | Warteliste mit 1 Tipp erreichbar |
| **3** | „Mehr“-Seite: Einstellungen in Gruppen (Laden, Club, Challenges, Nachrichten, Konto) mit Suche | 1 Tag | jede Einstellung in ≤ 2 Tipps |
| **4** | Theke-Turbo: zuletzt genutzte Beträge als Chips, Betrag-Tastatur groß, Erfolg mit Haptik | 0,5 Tag | Einkauf buchen < 10 s |
| **5** | Sortiment Feinschliff: Ziehen zum Sortieren der Startseite, „Gerade weg“ automatisch nach 7 Tagen nachfragen | 0,5 Tag | – |
| **6** | Rollen: Inhaber vs. Aushilfe (Aushilfe sieht nur Theke + Sortiment-Schalter) | braucht Server-Rechte | erst mit echter Anmeldung |

## 5 · UX/UI-Regeln fürs ganze Dashboard

- **Ein Haupt-Knopf pro Karte**, Farbe nur für die Hauptaktion.
- **Schalter statt Formulare**, wo es nur Ja/Nein gibt.
- **Zahlen nur, wenn sie zu einer Handlung führen.** Keine Statistik ohne „Was jetzt?“.
- Tippflächen ≥ 44 px, Daumen-Zone unten rechts, Text ≥ 4,5 : 1 Kontrast.
- Jede Änderung: sofort sichtbar + „Rückgängig“ im Toast.
- Leere Zustände sagen, was gut ist („Alles da.“) statt „Keine Daten“.
- Bewegung kurz (≤ 320 ms), bei „Bewegung reduzieren“ aus.
- Demo-Daten bleiben gekennzeichnet; nichts tut so, als käme es vom Server, wenn es lokal ist.

## 6 · Offene Entscheidungen

1. Soll „Gerade weg“ nach X Tagen automatisch nachfragen („Wieder da?“) – oder nie von selbst?
2. Sollen Kunden sich bei „Gerade weg“-Produkten melden lassen können („Sag mir, wenn’s wieder da ist“)? Das bräuchte Server und Einwilligung.
3. Bleibt der Einkaufspreis (EK) im Sortiment, oder reicht die Marge im Produkt-Detail?

## 7 · Prüfung Phase 0 (durchgeführt)

- Selbsttest im Browser: 225/225, darunter neue Tests: aktives Produkt verfügbar, „Gerade weg“ und ausgeblendet nicht; Einkauf und Gutschein-Einlösen ändern das Sortiment nicht; Befehle „… weg“, „… ist ausverkauft“, „… ist wieder da“, „Sortiment“.
- 8 Regressions-Abläufe ohne Fehler.
- Sortiment-Ablauf bei 320, 390 und 1440 px: Schalter → Status „Gerade weg“, Zähler am Menü 1, Hinweisleiste, Detail-Auswahl zurück auf „Da“, Shop-Karte zeigt „Gerade weg“. axe 0 Verstöße auf Seite und Detail, keine Konsolenfehler.

## 8 · §88 · Bedienung im Alltag (umgesetzt, Dezember 2026)

- **Übersicht (Handy):** Ganz oben steht die nächste offene Aufgabe mit ihrer Aktion („Ansehen“) und „Alle ansehen“ springt zur Jetzt-erledigen-Liste. Auf dem Desktop bleibt die Liste neben den Kennzahlen, deshalb dort kein Streifen.
- **Theke:** Der Buchen-Knopf bleibt beim Scrollen im Daumenbereich und zeigt, was gebucht wird („Buchen · 14,90 €“, abzüglich Gutschein). Solange Betrag oder Name fehlen, ist er blass und heißt „Einkauf buchen“.
- **Einstellungen:** Die Speichern-Leiste erscheint erst, wenn etwas geändert ist, und nennt die Zahl der Änderungen. Alle Felder werden beim Seitenwechsel gemerkt (vorher nur Name, Adresse, Öffnungszeiten); beim Verlassen kommt ein Hinweis mit „Zurück“.
- Geprüft bei 390 und 1280 px: Aufgabe öffnen, Sprung zur Liste, Einkauf buchen, Änderung merken → Seitenwechsel → zurück → speichern, Verwerfen. Selbsttest 252/252, keine Konsolenfehler.

## 9 · §89 · Einstellungen durchsuchen, Kundenclub mit Warteliste (umgesetzt, Dezember 2026)

- **Einstellungen:** Suchfeld über den Bereichen. Es zeigt nur passende Felder („Öffnung“ findet auch „Geöffnet ab/bis“). Passt die Überschrift eines Bereichs, bleibt der ganze Bereich sichtbar. Ohne Treffer kommt ein Vorschlag. Damit ist jede Einstellung mit Tippen statt Scrollen erreichbar (Phase 3, Teil Suche).
- **Kundenclub:** Reiter „Mitglieder · Warteliste“ oben auf beiden Seiten, mit Zahl neuer Anmeldungen. Auf der Warteliste leuchtet unten „Kunden“ statt „Mehr“ (Phase 2).
- Geprüft bei 390 und 1280 px: Suche „stempel“, „offnung“, „Gutschein“, ohne Treffer, leer; Reiterwechsel. Selbsttest 252/252, Regressionsabläufe ohne Fehler.

## 10 · §90 · Neuer Name: DEIN CANDYSHOP (Dezember 2026)

- Name überall „DEIN CANDYSHOP“ (App, Ladebildschirm, Händlerbereich, Nachrichten-Vorlagen, App-Name auf dem Handy, Produktbilder).
- Adresse ist ein Platzhalter: „Musterstraße 1, 12345 Musterstadt“ – in den Einstellungen durch die echte ersetzen.
- Neues Logo: Wortmarke mit Lolli-O, Rundlogo und App-Symbole mit Lolli (keine Vape mehr im Logo).
- Alte gespeicherte Ladendaten werden beim Start automatisch umgestellt.
- Unverändert (technisch nötig): das Server-Probe-Konto und die interne Kennung bei der Registrierung.
