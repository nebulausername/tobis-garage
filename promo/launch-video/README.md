# App-Launch-Video (Remotion)

30 s, 60 fps, 120 BPM. Kompositionen: `Launch169` (1920 × 1080) und `Launch916` (1080 × 1920). Ablauf: `STORYBOARD.md`.

Texte, Zahlen, Farben und Szenenlängen stehen in `src/config.ts`.

```
npm install
npx remotion studio src/index.ts                       # Vorschau
npx remotion render src/index.ts Launch169 out/169.mp4 --crf=16
npx remotion render src/index.ts Launch916 out/916.mp4 --crf=16
```

Ton: `gen/music.mp3` (ElevenLabs Music, Plan in `gen/plan.json`), Effekte und Schnitt in `gen/mix.py`, fertig gemischt in `public/mix.wav`.
`src/assets.ts` enthält die Produkt- und Symbol-SVGs aus der App.
