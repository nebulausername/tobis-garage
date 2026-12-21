# Backup: Wand der Krieger (Stand 21.12.2026)

Die Wand (Bestenliste, Saison, Liga-Pfad, Krieger-Name) wurde als Seite 2 durch den **Punkte-Shop** ersetzt.

## Was liegt hier

| Datei | Inhalt |
|---|---|
| `04d-wand.js` | Kompletter Wand-Code wie er live war (inkl. `renderWand`, Bestenliste, Saison-Szene, Profil-Sheet) |
| `body-wand-section.html` | Seiten-Abschnitt `#pg-punkte` und Navigations-Eintrag „Wand“ |
| `wand.css` | Alle `.wk-*`, `.wkp-*`, `.hm-top`, `.thk-*`, `.wl-*`-Regeln (nur zum Nachschlagen; im Build sind sie weiter drin) |

## Kompletter Stand zum Zurückholen

Git-Commit **`12b03c4`** auf Branch `claude/modest-cray-nsf27a` ist der letzte Stand mit Wand-Seite.

```bash
# nur die Wand-Datei zurückholen
git checkout 12b03c4 -- dom-drops-src/v3/js/04d-wand.js dom-drops-src/v3/body.html
# danach in 01-core.js PAGES[2] wieder auf 'wand' stellen und 04j-shop.js entfernen
node dom-drops-src/build.mjs
```

Die Logik für Punkte, Ligen, Challenges und Bestenlisten-Daten (`wkAdd`, `wkLiga`, `wkBoard` …) läuft weiter –
entfernt wurde nur die Anzeige der Wand als eigene Seite.
