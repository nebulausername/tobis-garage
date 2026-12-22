# App-Launch-Video (Remotion)

30 s, 60 fps, 120 BPM. Kompositionen: `Launch169` (1920 × 1080) und `Launch916` (1080 × 1920). Ablauf: `STORYBOARD.md`.

Texte, Zahlen, Farben und Szenenlängen stehen in `src/config.ts`.

```
npm install
npx remotion studio src/index.ts                       # Vorschau
npx remotion render src/index.ts Launch169 out/169.mp4 --crf=16
npx remotion render src/index.ts Launch916 out/916.mp4 --crf=16
```

Ton: `gen/music2.mp3` (ElevenLabs Music, Plan in `gen/plan2.json`), Arrangement, eigene Drums und Effekte in `gen/mix.py`, fertig gemischt in `public/mix.wav`.
QR-Code: Ziel-Adresse in `gen/qr.cjs` ändern, `node gen/qr.cjs` ausführen, dazu `url` in `src/config.ts` anpassen.
`src/assets.ts` enthält die Produkt- und Symbol-SVGs aus der App.

## Video 2 „Traust du dich?“

20 s, Kompositionen `Traust169` und `Traust916`, Ablauf: `STORYBOARD-2.md`. Szenen und Texte (`TX`) stehen in `src/traust.tsx`.

```
ffmpeg -i gen/music3.mp3 -ac 2 -ar 48000 -f f32le gen/m3s.raw && python3 gen/mix2.py
ffmpeg -i gen/pre2.wav -af "volume=2dB,alimiter=limit=0.84:level=false:attack=3:release=60" -ar 48000 -t 20 public/mix2.wav
```

`gen/flicker.py <video>` sucht nach einzelnen Aussetzer-Bildern im fertigen Video.

## Video 3 „ABFLUG“ (Pre-Launch)

30 s, Kompositionen `Abflug169` und `Abflug916`, Ablauf: `STORYBOARD-3.md`. Szenen und Texte (`X`) stehen in `src/abflug.tsx`. Steht der Starttermin fest: `date` und `e` in `X` ändern und neu rendern.

```
ffmpeg -i gen/music4.mp3 -ac 2 -ar 48000 -f f32le gen/m4s.raw
for i in a b; do ffmpeg -i gen/vo/$i.mp3 -af "highpass=f=280,lowpass=f=5200,acompressor=threshold=-20dB:ratio=3:makeup=2,aecho=.8:.5:55|120:.22|.12" -ac 1 -ar 48000 -f f32le gen/vo_$i.raw; done
python3 gen/mix3.py
ffmpeg -i gen/pre3.wav -af "volume=2dB,alimiter=limit=0.84:level=false:attack=3:release=60" -ar 48000 -t 30 public/mix3.wav
```

Die Durchsage ist eine Computerstimme (ElevenLabs). Der Globus kommt aus `gen/globe.cjs` (Landpunkte aus `world-atlas`).
