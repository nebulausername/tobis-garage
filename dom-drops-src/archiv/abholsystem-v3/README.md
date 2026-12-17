# Archiv: Abholsystem (Click & Collect), Stand vor dem Umbau zur „Wand der Sömmerdaer Krieger“

- Git-Stand: Commit `b64f18e` auf `claude/ecstatic-dijkstra-4hihqt` (letzter Stand mit Abholsystem).
- `src-v3/`: Quellen (`dom-drops-src/v3`), dazu `build.mjs`, `qr.js`, `data.js`, `svg.js`.
- `built/`: die damals ausgelieferten Dateien (`index.html`, `biz.js`, …).
- Wiederherstellen: `git checkout b64f18e -- dom-drops-src/v3 index.html biz.js spl.js spl-ui.js scan-core.js qr-scan.js xm-snow.js sw.js`, dann `node dom-drops-src/build.mjs`.
- Dieser Ordner wird nicht ausgeliefert (`.vercelignore` schließt `dom-drops-src` aus).
