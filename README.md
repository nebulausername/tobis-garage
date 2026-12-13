# Vape am Dom · Erfurt — Website-Prototyp „Erfurt After Dark“

**Status: interner Prototyp, nicht veröffentlichen.** Freigabe (rechtlich + inhaltlich) steht aus.

- Öffnen: `index.html` direkt im Browser (kein Build, kein Backend, keine externen Ressourcen, keine API-Keys).
- Eine einzige Datei (~360 KB, ~116 KB mit Brotli): HTML, CSS, JS, Schriften (Manrope, Instrument Serif, eingebettet) und alle SVG-Illustrationen.
- Konfiguration (Adresse, Links, Öffnungszeiten, Sonderöffnungszeiten, Galerie-Texte) steht oben im Skript unter `CONFIG`.
  Sonderzeiten: `CONFIG.special['JJJJ-MM-TT'] = { open: '10:00', close: '14:00', note: 'Heiligabend' }` bzw. `{ closed: true, note: '…' }`.
- Echte Fotos: in `CONFIG.photos` Pfade eintragen (z. B. `img/aussen.jpg`, Dateien in den Ordner `img/` legen) – sie ersetzen die Illustrationen automatisch, inkl. Lightbox. `img-src 'self'` ist in `vercel.json` bereits erlaubt.
- Google-Bewertungen: `CONFIG.rating` und `CONFIG.reviews` nur mit echten, geprüften Einträgen füllen (Text wird sicher als Text gerendert). Solange beides leer ist, zeigt der Bereich einen Platzhalter mit Link zum Google-Profil.
- Testhilfen per URL: `?intro` (Intro erzwingen), `?lite` / `?full` (Performance-Modus erzwingen).

## Nicht erfunden / nicht enthalten
Keine Bewertungen, Preise, Telefonnummern, Auszeichnungen, Rabatte, Kauf-Buttons, Gesundheitsversprechen oder Produktwerbung.
Bilder sind beschriftete Illustrationen („Entwurf“), keine Fotos. Die Standortgrafik ist schematisch, keine echte Karte.

## Vor Veröffentlichung
1. Impressum und Datenschutz vervollständigen (Felder mit „Vor Veröffentlichung zu ergänzen“) und rechtlich prüfen lassen.
2. Inhalte auf rechtliche Vorgaben für altersbeschränkte Produkte prüfen lassen.
3. Öffnungszeiten gegen das Google-Profil prüfen; Sonderzeiten pflegen.
4. `<meta name="robots" content="noindex,nofollow">` entfernen, Canonical/OG-Daten ergänzen.
5. Illustrationen durch eigene Fotos ersetzen, Logo einsetzen, „Entwurf“-Labels und Prototyp-Hinweis im Footer entfernen.
6. Instagram- und Google-Link sowie die Formulierung zum Dom im Standort-Text bestätigen lassen.
