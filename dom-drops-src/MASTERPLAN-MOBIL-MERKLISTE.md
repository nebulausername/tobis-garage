# Masterplan · Mobil-Tauglichkeit + Merkliste 2.0

Grundsatz: **In der App wird nichts bestellt, reserviert oder bezahlt.**
Kund:innen merken sich Produkte mit Menge, gekauft wird an der Theke.
Bestand/Lager ist für Kund:innen unsichtbar und wird nur noch im Händlerbereich gepflegt.

---

## 1 · Mobil-Audit (Ergebnis)

Geprüft mit Playwright auf 320 · 360 · 390 · 412 · 430 · 480 · 540 px (Touch, isMobile).

| Befund | Ursache | Fix | Status |
|---|---|---|---|
| Startseite rechts abgeschnitten auf iPhone Pro Max (430 px) und großen Androids (412–480 px) | Header-Breakpoint griff erst ≤ 419 px → Header 500 px breit, `#vp` wuchs auf 519 px | Breakpoints der Kopfzeile auf ≤ 559 px angehoben | ✅ |
| Logo und Buttons überlappen auf 320 px (iPhone SE 1, kleine Androids) | feste Größen | Logo 22 px, Header-Buttons 40 px unter 360 px | ✅ |
| Merkliste: Zeilen brechen dreizeilig um, Namen abgeschnitten | lange Untertitel | Kurztext mit Auslassung, kompaktere Bilder ≤ 359 px | ✅ |
| Merkliste-Summe/Buttons gequetscht auf 320 px | 2-spaltiges Grid | ≤ 359 px einspaltig | ✅ |
| Horizontales Scrollen der Seite | – | keins (nur gewollte Karussells) | ✅ |
| Safe Areas (Notch, Home-Balken) | – | schon vorhanden (`viewport-fit=cover`, `--safe-b`) | ✅ |
| Reduzierte Bewegung | – | neue Animationen respektieren `prefers-reduced-motion` | ✅ |

---

## 2 · Bestand raus (Kundenseite)

Entfernt: „ausverkauft“, „nur noch N da“, „auf Lager“-Filter/Chip, Lager-Ranking in der Suche,
ausgegraute Karten, Bestandszeile auf der Produktseite, Bestandsprüfung bei Belohnungen und Mix.

Bleibt: Bestandsverwaltung im **Händlerbereich** (Inventur, Warnungen, Gutschein-Einlösung an der Theke prüft weiter den Bestand).
Produkte, die nicht mehr geführt werden, blendet der Händler über „aktiv“ aus.

---

## 3 · Merkliste 2.0 (umgesetzt)

**ML1 · Menge wählen**
- Produktseite: Mengen-Stepper (1–20) + Button „3× merken“ / „3× gemerkt“
- Karten zeigen ein Mengen-Badge am Herz („2×“)
- „+“ in Suche und Vorschlägen erhöht die Menge

**ML2 · Liste**
- Nach Kategorie sortiert (Drinks → Candy → Snacks)
- Stepper in jeder Zeile, bei 1 wird „–“ zum Papierkorb, mit **Rückgängig**-Toast
- „Liste leeren“ mit Rückgängig
- Unten: ungefährer Preis inkl. Pfand, ≈ Coins, wie viel bis zum nächsten Stempel
- Klarer Hinweis: „Hier wird nichts bestellt oder reserviert“
- Leere Liste: 3 Vorschläge + „Zum Sortiment“

**ML3 · Im Laden abhaken (Shop-Modus)**
- Dunkler Vollbild-Einkaufszettel mit großen Häkchen, Fortschrittsbalken
- Bildschirm bleibt an (Wake Lock), solange der Zettel offen ist
- „Alles im Korb!“ + Club-Karten-Nummer für die Theke
- „Gekauft“ entfernt die abgehakten Produkte von der Liste

**ML4 · Teilen**
- Liste als Text teilen (WhatsApp usw. über das Teilen-Menü, sonst Zwischenablage)

Technik: alles lokal pro Gerät (`S.favs`, `S.favQ`, `S.favChk`), kein Server-Aufruf, Supabase unberührt.
Selbsttest: 9 neue Prüfungen, gesamt 161/161 grün.

---

## 4 · Nächste Ideen (noch offen)

1. **Merkliste in der Cloud** für eingeloggte Mitglieder (gleiche Liste auf Handy + Tablet)
2. **„Wieder da“-Hinweis** ohne Bestandszahl: Händler markiert Neuheiten/Rückkehrer, Merkliste zeigt ein „Neu da“-Label
3. **Listen-QR an der Theke**: Personal scannt den Zettel und sieht, was gesucht wird (nur zum Zeigen, kein Bestellen)
4. **Mehrere Listen** („Zocker-Abend“, „Geburtstag“) mit Emoji
5. **Mission „Liste komplett gekauft“** → Bonus-Coins nach Kassen-Scan
6. **Haptik** beim Abhaken auf Android verstärken, iOS über Animation
7. **Offline-Test** des Shop-Modus im Laden mit schlechtem Netz (PWA-Cache prüfen)

---

## 5 · Offene Frage

Die App rechnet aktuell **5 Coins pro Euro** (`KK_PER_EURO = 5`), das Werbevideo sagt **10 Coins pro Euro**.
Eins von beiden muss angepasst werden.
