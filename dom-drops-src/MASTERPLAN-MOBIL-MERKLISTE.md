# Masterplan · Mobil-Tauglichkeit + Favoriten + Glocke

Grundsatz: **In der App wird nichts bestellt, reserviert oder bezahlt.**
Kund:innen liken Produkte (Favoriten), gekauft wird an der Theke.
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

## 3 · Favoriten (Likes) – ersetzt die Merkliste

Entscheidung: **keine Menge, kein Einkaufszettel** – einfach nur Favoriten / Likes.

- Herz auf Karte, Produktseite und in der Suche = Like an/aus, mit Pop-Animation und „Zurück“
- **Doppeltipp aufs Produktbild** = Like mit großem Herz (wie bei Insta)
- Produktseite: großer Button „Zu Favoriten“ / „In deinen Favoriten“ + Link zur Liste
- Favoriten-Fenster: Kacheln (2 Spalten, ab Tablet 3), neueste zuerst,
  Filter „Alle · 🔥 Angebot · Drinks · Candy · Snacks“, Aktionspreis mit Streichpreis
- „Favoriten teilen“ (WhatsApp usw.), leerer Zustand mit 4 Vorschlägen zum Liken
- Hinweis: nur zum Liken, nichts wird bestellt oder reserviert
- Entfernt: Mengenwähler, Summe, Ladenmodus/Abhaken

## 3b · Glocke 2.0

- Meldungen nach **Heute · Gestern · Diese Woche · Früher** gruppiert
- Filter **Alle · Neu · Belohnungen · Challenges · Favoriten**
- Antippen springt direkt zum Ziel („Zu ‚Ich‘“, „Zu den Challenges“, „Zu deinen Favoriten“)
- Einzeln löschen (×) mit „Zurück“, „Aufräumen“ mit „Zurück“
- **„Dein Favorit im Angebot“**: liegt ein gelikter Artikel in einer Aktion, kommt einmal pro Aktion eine Meldung
- „Neu“ bleibt sichtbar, solange die Glocke offen ist – gelesen erst beim Schließen
- Schalter „Pop-up-Hinweise an/aus“ direkt in der Glocke
- Zahl an der Glocke pulsiert sanft, solange es Ungelesenes gibt

Selbsttest: 162/162 grün.

---

## 4 · Nächste Ideen (noch offen)

1. **Favoriten in der Cloud** für eingeloggte Mitglieder (gleiche Liste auf Handy + Tablet)
2. **„Wieder da“-Hinweis** ohne Bestandszahl: Händler markiert Neuheiten/Rückkehrer, Favoriten zeigen ein „Neu da“-Label
3. **„Beliebt in Sömmerda“**: anonyme Like-Zahlen pro Produkt als Ranking
4. **Push-Benachrichtigungen** (PWA) für „Favorit im Angebot“, wenn die App zu ist
5. **Offline-Test** im Laden mit schlechtem Netz (PWA-Cache prüfen)

---

## 5 · Offene Frage

Die App rechnet aktuell **5 Coins pro Euro** (`KK_PER_EURO = 5`), das Werbevideo sagt **10 Coins pro Euro**.
Eins von beiden muss angepasst werden.

## Update: Icons, Profil bearbeiten, nur registrierte Kunden

- **Icons:** 19 Kern-Icons (Suche, Herz, Profil, Glocke, Navigation, Karte, QR, Kamera, Geschenk, Pokal, Schloss, Schild, Mail, Zahnrad …) im Duotone-Stil: Kontur plus zarte Füllfläche.
- **Profil bearbeiten:** Live-Vorschau oben, Tabs Bild / Rahmen / Name. Foto, Initiale oder Sticker; Rahmen mit Freischalt-Hinweis; Krieger-Name und „An der Wand zeigen“ direkt speicherbar; Konto-Daten (Name, E-Mail, Club-Nummer) nur lesbar.
- **Nur registrierte Kunden:** Die Club-Tür (Gate) steht immer vor der App, auch im Demo-Modus. Abmelden führt zurück zur Tür. Das Profil-Menü öffnet ohne Login direkt die Tür.
- **Icon-Animationen:** Aktiver Tab in der Navigation zeichnet sein Icon neu (Kompass dreht, Kacheln ploppen, Flamme flackert, Profil nickt). Antippen: Glocke läutet, Herz schlägt, Lupe wackelt, Stift kritzelt. Glocke mit Ungelesenem läutet alle paar Sekunden kurz an. Profil-Menü: Icons ploppen gestaffelt rein. Bei „Bewegung reduzieren“ ist alles aus.
- **Club-Pass statt Theken-QR:** Kunden scannen nichts mehr. „Jetzt deinen QR-Code zeigen“ öffnet den Club-Pass (QR, Club-Nummer, Liga, Stempel, Coins, Punkte, Gutschein-Hinweis, Bildschirm bleibt an). Die Theke scannt den Pass. Der Theken-QR auf dem Wand-Bildschirm ist durch eine 3-Schritte-Anleitung ersetzt; alte Theken-Aufkleber erkennt der Händler-Scanner und weist freundlich auf den Club-Pass hin.
- **Club-Pass 2:** QR antippen = Großansicht auf Weiß (scannt sicherer), Club-Nummer antippen = kopieren, Buchung während der Pass offen ist → „Gebucht! +1 Stempel · +45 Coins“ mit Funken. Club-Karte im Profil-Menü öffnet direkt den Pass.
- **Fix:** Zwei offene Tabs speicherten sich gegenseitig endlos an (Wand-Rang) – Übernahme aus anderem Tab schreibt jetzt nicht mehr zurück.
- **Profilbild 2:** Foto → Zuschneiden (Kreis-Maske, ziehen, Pinch/Regler/Mausrad zoomen, drehen, Doppeltipp zurück, 5 Filter), Ergebnis 384 px nur auf dem Gerät. Bildwechsel: Pop-Animation mit Funken in Editor und Kopfleiste. Rahmen glühen, Sticker schweben, gewählter Sticker hüpft, Initiale mit Liga-Farbverlauf.
- **Sticker-Studio:** 84 Motive in 8 Kategorien (Beliebt, Süß, Drinks, Snacks, Tiere, Krieger, Gesichter, Liga), 12 Hintergründe, 5 Muster (Punkte, Streifen, drehende Strahlen, Glanz), Würfeln für Zufallskombi. 8 Liga-Exklusive (ab Kämpfer/Krieger/Held/Legende) mit Hinweis, wie viele Punkte fehlen. Alte Sticker bleiben gültig.
- **Zusammengeführt:** Wand 2.0 + Abzeichen-Namen (ecstatic-dijkstra) und Route-Karte + Kategorie-Sticker (elegant-meitner) sind in diesem Stand. Bestand bleibt aus der Kunden-App raus (Merge-Überbleibsel „Nur noch … da“/„Ausverkauft“ entfernt).
- **Icons 3:** Aktives Tab-Icon mit Füllung in Tab-Farbe und Schein, Flamme mit gelbem Kern; Duotone jetzt auch für Flamme, Stern, Pin, Tasche, Funkeln, Uhr, Blitz, Etikett, Kalender.
