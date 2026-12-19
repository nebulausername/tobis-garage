"""Ton für „Die Wand ruft“: Sprecher (vo/vo-full.mp3) + Musik (120 BPM) + Soundeffekte, frame-genau.
python3 motion/audio.py  →  motion/out/wand-audio.wav  (48 kHz, Stereo)
Effekt-Zeiten stehen in Szenen-Frames (wie in wand.html) und werden über timeline.js auf die Video-Zeit umgerechnet."""
import numpy as np, wave, os, json, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.loads(open(os.path.join(HERE, 'timeline.js'), encoding='utf-8').read().split('/*JSON*/')[1])
SR, DUR, FPS = 48000, TL['dur'], 30
_TS = np.array([k[0] for k in TL['tmap']]); _TO = np.array([k[1] for k in TL['tmap']], float)
def inv(frame): return float(np.interp(frame, _TO, _TS))   # Szenen-Frame → Video-Sekunde
N = int(SR * DUR)
rng = np.random.default_rng(7)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))
t_ = lambda d: np.arange(int(SR * d)) / SR

def band(x, lo, hi):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR); X[(fr < lo) | (fr > hi)] = 0; return np.fft.irfft(X, len(x))
def noise(d): return rng.standard_normal(int(SR * d))
def dec(d, k): return np.exp(-t_(d) * k)
def att(x, a=0.005):
    n = min(len(x), max(1, int(SR * a))); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def fadeout(x, a=0.02):
    n = min(len(x), int(SR * a)); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return x
def sweep(f0, f1, d, kind='sin', curve=1.0):
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** curve; ph = 2 * np.pi * np.cumsum(f) / SR
    if kind == 'sin': return np.sin(ph)
    if kind == 'sq': return np.sign(np.sin(ph))
    return 2 * ((ph / (2 * np.pi)) % 1) - 1
def saw(fr, d, harm=12):
    t = t_(d); return sum(np.sin(2 * np.pi * fr * k * t) / k for k in range(1, harm + 1)) * 0.6
def put(buf, x, at_s, g=1.0, pan=0.0):
    i = int(at_s * SR)
    if i >= N or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    x = x[: N - i]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x * g * l * 1.414; buf[i:i + len(x), 1] += x * g * r * 1.414
F = inv
def S(name, frame, g=1.0, pan=0.0, **k): put(sfx, SND[name](**k) if k else SND[name](), F(frame), g, pan)

# ---------------- Instrumente ----------------
def kick2():
    k = np.tanh(2.4 * sweep(170, 40, 0.4, curve=0.3) * dec(0.4, 8)); c = band(noise(0.012), 1500, 9000) * dec(0.012, 200) * 0.4; k[: len(c)] += c; return k
def clap():
    x = np.zeros(int(SR * 0.3))
    for o in (0, 0.011, 0.023): n = band(noise(0.25), 900, 6000) * dec(0.25, 22); i = int(o * SR); x[i:i + len(n)] += n[: len(x) - i]
    return x * 0.5
def hat(d=0.06, k=70): return band(noise(d), 7000, 16000) * dec(d, k) * 0.6
def bassnote(fr, d=0.22): return fadeout(att(np.tanh(1.6 * band(saw(fr, d, 10), 20, 700)) * dec(d, 4), 0.004), 0.03)
def sub(fr, d): return fadeout(att(np.sin(2 * np.pi * fr * t_(d)) * dec(d, 1.2), 0.01), 0.05)
def stab(roots, d=0.18): return fadeout(att(band(sum(saw(r, d, 14) for r in roots), 80, 2800) * dec(d, 9), 0.003), 0.02) * 0.35
def crash(): return band(noise(1.8), 3000, 14000) * dec(1.8, 2.6) * 0.5

# ---------------- Soundeffekte ----------------
def whoosh(d=0.35, lo=300, hi=3500, up=True):
    n = noise(d); a = band(n, lo, lo * 3); b = band(n, hi / 3, hi); m = np.linspace(0, 1, len(n)) if up else np.linspace(1, 0, len(n))
    env = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 1.5; return (a * (1 - m) + b * m) * env * 0.9
def hit():
    x = 1.2 * np.tanh(3 * sweep(120, 35, 0.6, curve=0.3) * dec(0.6, 5)); n = band(noise(0.08), 100, 2000) * dec(0.08, 40) * 0.6; x[: len(n)] += n; return x
def pling(f0=1760): return fadeout(sum(np.sin(2 * np.pi * f0 * m * t_(0.7)) * dec(0.7, 5 + 3 * m) / m for m in (1, 1.5, 2, 3)) * 0.5)
def klack(): return band(noise(0.04), 900, 5000) * dec(0.04, 90) * 0.9
def tick(): return band(noise(0.015), 2500, 7000) * dec(0.015, 300)
def plop(f0=650, f1=180): return sweep(f0, f1, 0.09) * dec(0.09, 30) * 0.9
def stamp(): x = kick2() * 0.9; c = clap(); x[: len(c)] += c * 1.2; return x
def thump(): return np.sin(2 * np.pi * 55 * t_(0.25)) * dec(0.25, 14) * 1.2
def heartbeat():
    x = np.zeros(int(SR * 0.5)); th = np.tanh(2 * np.sin(2 * np.pi * 48 * t_(0.18)) * dec(0.18, 22))
    x[: len(th)] += th; i = int(0.16 * SR); x[i:i + len(th)] += th * 0.7; return band(x, 20, 400) * 1.6
def buzzer(): return fadeout(np.tanh(1.5 * (sweep(118, 112, 0.45, 'sq') + 0.5 * sweep(177, 170, 0.45, 'sq'))) * 0.35)
def squeak(): t = t_(0.42); return fadeout(att(np.sin(2 * np.pi * np.cumsum(700 + 1300 * (t / 0.42) ** 0.6 + 60 * np.sin(2 * np.pi * 14 * t)) / SR) * 0.55))
def crunch():
    x = np.zeros(int(SR * 0.28))
    for j in range(11): i = int(rng.uniform(0, 0.24) * SR); n = band(noise(0.02), 1200, 7000) * dec(0.02, 160); x[i:i + len(n)] += n * rng.uniform(0.5, 1.2)
    return x
def crinkle():
    x = np.zeros(int(SR * 0.3))
    for j in range(16): i = int(rng.uniform(0, 0.28) * SR); n = band(noise(0.008), 3000, 10000) * dec(0.008, 400); x[i:i + len(n)] += n * 0.6
    return x
def whistle(d=1.0): t = t_(d); return fadeout(att(np.sin(2 * np.pi * np.cumsum(1700 + 900 * t / d) / SR) * (t / d) * 0.35 + band(noise(d), 2000, 6000) * 0.08 * (t / d), 0.2), 0.1)
def gong(): return fadeout(sum(np.sin(2 * np.pi * fr * t_(2.2)) * dec(2.2, k) * a for fr, k, a in ((196, 1.6, 0.6), (293, 2.2, 0.4), (392, 2.6, 0.35), (523, 3.4, 0.25), (659, 4, 0.2))), 0.2)
def yay(notes=(523, 659, 784, 1047), dt=0.07):
    x = np.zeros(int(SR * (dt * len(notes) + 0.35)))
    for j, fr in enumerate(notes): n = att(band(saw(fr, 0.3, 8), 100, 5000) * dec(0.3, 7), 0.004) * 0.35; i = int(j * dt * SR); x[i:i + len(n)] += n
    return x
def flies(d):
    t = t_(d); x = sum(np.sin(2 * np.pi * (fr + 8 * np.sin(2 * np.pi * 0.7 * t + fr)) * t) for fr in (205, 231, 248)); return band(np.tanh(2 * x), 150, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t)) * 0.08
def creak(): t = t_(0.28); return fadeout(att(np.sin(2 * np.pi * np.cumsum(95 + 40 * np.sin(2 * np.pi * 9 * t)) / SR) * 0.6 + band(noise(0.28), 200, 900) * 0.3, 0.01)) * dec(0.28, 3)
def hiss(): return band(noise(0.8), 3000, 12000) * np.linspace(1, 0, int(SR * 0.8)) ** 2 * 0.7
def boom(): return np.tanh(2 * (band(noise(1.4), 20, 220) * 3 + np.sin(2 * np.pi * np.cumsum(np.linspace(60, 30, int(SR * 1.4))) / SR)) * dec(1.4, 3)) * 1.1
def gag(): t = t_(0.5); return fadeout(att(band(noise(0.5), 80, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t)) * 1.6 + np.sin(2 * np.pi * np.cumsum(150 - 70 * t / 0.5) / SR) * 0.4, 0.02)) * 0.8
def megaphone(): return fadeout(np.tanh(4 * sweep(620, 560, 0.3, 'sq')) * 0.25 * (0.7 + 0.3 * np.sin(2 * np.pi * 30 * t_(0.3))))
def scream(): t = t_(0.45); return fadeout(att(band(np.tanh(3 * np.sin(2 * np.pi * np.cumsum(950 - 450 * t / 0.45 + 40 * np.sin(2 * np.pi * 7 * t)) / SR)), 300, 5000) * 0.35))
def stone(): return (np.sin(2 * np.pi * 170 * t_(0.22)) + 0.5 * np.sin(2 * np.pi * 263 * t_(0.22))) * dec(0.22, 18) * 0.8 + np.pad(band(noise(0.03), 400, 3000) * dec(0.03, 100), (0, int(SR * 0.19)))[: int(SR * 0.22)]
def cluck():
    x = np.zeros(int(SR * 0.4))
    for j, fr in enumerate((720, 900, 760)): n = fadeout(np.tanh(3 * sweep(fr, fr * 1.3, 0.06, 'sq'))) * 0.25; i = int(j * 0.11 * SR); x[i:i + len(n)] += n
    return x
def shutter(): x = np.zeros(int(SR * 0.2)); k = klack(); x[: len(k)] += k; i = int(0.08 * SR); x[i:i + len(k)] += k * 0.8; return x + band(noise(0.2), 1500, 7000) * dec(0.2, 30) * 0.2
def tusch(): return fadeout(att(band(sum(saw(fr, 1.2, 14) for fr in (262, 330, 392, 523)), 100, 4000) * dec(1.2, 2.2), 0.015)) * 0.3
def fanfare(): return yay((523, 659, 784, 1047, 1319), 0.06)
def wahwah():
    x = np.zeros(int(SR * 1.0))
    for j, (fr, d) in enumerate(((392, 0.22), (370, 0.22), (349, 0.5))):
        t = t_(d); n = band(saw(fr, d, 10), 80, 1500) * (0.5 + 0.5 * np.sin(np.pi * t / d)) * 0.35; i = int(j * 0.25 * SR); x[i:i + len(n)] += fadeout(n)
    return x
def riser(d): t = t_(d); return (band(noise(d), 800, 9000) * (t / d) ** 2 * 0.6 + np.sin(2 * np.pi * np.cumsum(200 + 1600 * (t / d) ** 2) / SR) * (t / d) ** 2 * 0.25)
def rumble(d=0.7): return band(noise(d), 20, 160) * np.sin(np.pi * np.linspace(0, 1, int(SR * d))) * 1.4
def beep(fr=1000): return fadeout(np.sin(2 * np.pi * fr * t_(0.05)) * 0.3)
def slide(): return whoosh(0.22, 400, 2500) * 0.6
def gulp(): return plop(380, 110)

SND = dict(whoosh=whoosh, hit=hit, pling=pling, klack=klack, tick=tick, plop=plop, stamp=stamp, thump=thump, heartbeat=heartbeat, buzzer=buzzer, squeak=squeak,
           crunch=crunch, crinkle=crinkle, whistle=whistle, gong=gong, yay=yay, creak=creak, hiss=hiss, boom=boom, gag=gag, megaphone=megaphone, scream=scream,
           stone=stone, cluck=cluck, shutter=shutter, tusch=tusch, fanfare=fanfare, wahwah=wahwah, rumble=rumble, beep=beep, slide=slide, gulp=gulp, crash=crash, clap=clap)

# ---------------- Musik (120 BPM) ----------------
BEAT = 0.5
ROOTS = [55.0, 43.65, 65.41, 49.0]                    # A – F – C – G, je ein Takt (2 s)
CH = {55.0: (220, 261.6, 329.6), 43.65: (174.6, 220, 261.6), 65.41: (261.6, 329.6, 392), 49.0: (196, 246.9, 293.7)}
B = {k: inv(v) for k, v in dict(intro=120, heart0=450, heart1=525, groove=600, full=960, cast=1065, pre=1080, drop=1200).items()}
def section(s):
    if s < B['intro']: return 'intro'
    if B['heart0'] <= s < B['heart1']: return 'heart'
    if s < B['groove']: return 'groove'
    if s < B['full']: return 'full'
    if s < B['cast']: return 'cast'
    if s < B['pre']: return 'pre'
    if s < B['drop']: return 'drop'
    return 'outro'
for b in range(int(DUR / BEAT)):
    s = b * BEAT; sec = section(s); bar = int(s // 2); root = ROOTS[bar % 4]; beat_in_bar = b % 4
    if inv(100) <= s < inv(104): continue            # kurze Stille vor „WELCHE?“
    if sec == 'intro':
        put(mus, sub(41, 0.3), s, 0.9); put(mus, hat(0.03, 120), s + 0.25, 0.25, 0.3)
    if sec == 'heart': continue
    if sec in ('groove', 'full', 'cast', 'drop', 'outro'):
        put(mus, kick2(), s, 0.95 if sec != 'drop' else 1.15)
        if beat_in_bar in (1, 3): put(mus, clap(), s, 0.55 if sec != 'drop' else 0.75, 0.05)
        for h in ((0.25,) if sec in ('groove', 'outro', 'cast') else (0.125, 0.25, 0.375)): put(mus, hat(), s + h, 0.28, -0.25 if h != 0.25 else 0.25)
        for e in range(2):                            # Bass in Achteln
            fr = root * (2 if (beat_in_bar * 2 + e) in (2, 5, 7) else 1); put(mus, bassnote(fr), s + e * 0.25, 0.55 if sec != 'drop' else 0.7)
        if sec in ('full', 'drop', 'cast') and beat_in_bar in (0, 2): put(mus, stab(CH[root]), s + 0.25, 0.8 if sec == 'drop' else 0.55, 0.15)
        if sec == 'drop': put(mus, sub(root, 0.48), s, 0.9)
    if sec == 'pre': put(mus, hat(0.03, 120), s, 0.3); put(mus, hat(0.03, 120), s + 0.25, 0.3)
put(mus, crash(), inv(1080), 0.9)
put(mus, riser(inv(1080) - inv(1045)), inv(1045), 0.9)

# ---------------- Effekte (Frame-Zeiten aus dem Masterplan) ----------------
S('whoosh', 0, 0.6, up=False)
S('hit', 8, 1.0); S('klack', 13, 0.7, -0.4); S('pling', 30, 0.8, -0.4); S('klack', 32, 0.8, -0.4)
for k, (st, d) in enumerate(zip([45, 57, 67, 75, 82, 88, 93, 97], [12, 10, 8, 7, 6, 5, 4, 4])): S('whoosh', st, 0.45 + k * 0.05, (-0.5, 0.5)[k % 2], d=d / FPS + 0.08, lo=300 + k * 80, hi=3000 + k * 500)
S('thump', 102, 1.0); S('hit', 110, 0.7); S('whoosh', 112, 0.6, d=0.35)
for k, fr in enumerate((138, 144, 150, 156)): S('klack', fr, 0.7, (-0.4, 0.4, -0.4, 0.4)[k]); S('thump', fr, 0.5)
S('whoosh', 170, 0.7, d=0.3, lo=500, hi=6000)
S('stamp', 180, 0.8)
for k in range(3): S('plop', 210 + k * 4, 0.6, (-0.5, 0, 0.5)[k])
for k in range(3): S('plop', 240 + k * 3, 0.45, (-0.5, 0, 0.5)[k], f0=900, f1=400)
S('whoosh', 252, 0.5, d=0.45, lo=400, hi=4000); S('thump', 262, 0.6)
for fr in (270, 279, 287, 294, 300, 305, 309): S('tick', fr, 0.7)
S('klack', 312, 0.8, -0.4); S('plop', 315, 0.7, -0.4, f0=300, f1=120); S('wahwah', 318, 0.8, -0.2)
S('pling', 330, 0.55, 0, f0=2200); S('crinkle', 345, 0.8); S('whoosh', 350, 0.6, d=0.3, lo=600, hi=7000)
S('stamp', 360, 0.8); S('yay', 366, 0.45, notes=(110, 164.8, 220, 277), dt=0.03)
S('hit', 390, 0.9); S('crinkle', 405, 0.6, -0.4); S('crinkle', 418, 0.6, -0.4)
for fr in (424, 431, 438): S('whoosh', fr, 0.35, -0.3, d=0.2, lo=800, hi=5000)
S('gulp', 450, 0.8, -0.3)
t = inv(452)
while t < inv(522): put(sfx, heartbeat(), t, 0.6); t += 0.85     # Herzschlag über die ganze Rate-Phase
S('tick', 510, 0.25, -0.3)
S('buzzer', 525, 0.55, 0.4); S('squeak', 540, 0.7, -0.4); S('hit', 540, 0.5); S('yay', 543, 0.5, 0.4)
S('crunch', 588, 0.7, 0.4); S('whoosh', 592, 0.6, d=0.25, lo=500, hi=6000)
S('boom', 600, 0.35); S('stamp', 600, 0.6)
for k, fr in enumerate((630, 637, 645)): S('plop', fr, 0.5, (-0.5, 0, 0.5)[k])
for k, fr in enumerate((636, 651, 662)): S('thump', fr, 0.7 + k * 0.15)
S('crunch', 666, 0.9)
for k, fr in enumerate(range(668, 720, 4)): S('beep', fr, 0.45, 0, fr=900 + k * 40)
S('whistle', 688, 0.55, d=1.05); S('gong', 720, 0.7); S('yay', 722, 0.45); S('slide', 724, 0.6, 0.5)
S('rumble', 760, 0.7, d=0.7)
S('stamp', 780, 0.6); put(sfx, flies(inv(948) - inv(780)), F(780), 0.3, 0.2)
for k, fr in enumerate((810, 817, 824)): S('creak', fr, 0.6 + k * 0.15)
S('hiss', 825, 0.8); S('boom', 825, 0.9)
for fr in range(860, 912, 6): S('tick', fr, 0.45)
S('gag', 875, 0.7); S('plop', 915, 0.7, 0, f0=260, f1=90); S('yay', 917, 0.45); S('slide', 918, 0.6, -0.5)
S('fanfare', 945, 0.5)
for fr in (948, 951, 955): S('plop', fr, 0.3, rng.uniform(-0.6, 0.6), f0=1400, f1=900)
S('hit', 960, 0.7); S('megaphone', 975, 0.6); S('scream', 990, 0.5); S('stone', 1005, 0.9); S('clap', 1020, 1.0); S('cluck', 1035, 0.7)
S('whoosh', 1050, 0.45, d=0.35); S('hit', 1052, 0.5)
S('hit', 1080, 1.1); S('boom', 1080, 0.6); S('shutter', 1096, 0.8, 0.5)
S('pling', 1104, 0.6); S('pling', 1110, 0.5, -0.4, f0=1760); S('pling', 1112, 0.5, 0.4, f0=2349); S('thump', 1112, 0.8)
for k in range(26): S('pling', 1125 + k * 2 + int(rng.integers(0, 2)), 0.12 + 0.06 * rng.random(), rng.uniform(-0.8, 0.8), f0=float(rng.choice([1568, 1760, 2093, 2349, 2637])))
S('whoosh', 1180, 0.6, d=0.35, up=False)
S('hit', 1200, 0.7); S('klack', 1215, 0.6); S('klack', 1230, 0.6)
put(sfx, riser(inv(1255) - inv(1238)), F(1238), 0.35); S('whoosh', 1255, 0.6, up=False)
S('hit', 1263, 0.9); S('plop', 1267, 0.6, -0.5); put(sfx, flies(inv(1290) - inv(1267)), F(1267), 1.0, -0.5); S('plop', 1273, 0.6, 0.5)
S('tusch', 1279, 0.9); S('pling', 1279, 0.6, 0, f0=2093)
S('klack', 1298, 0.7); S('whoosh', 1306, 0.7, d=0.45)

# ---------------- Mischung: Musik weicht den Effekten (Ducking), Stille-Stellen ----------------
# ---------------- Sprecher: Sätze an ihre Stelle, leicht entrauscht/komprimiert ----------------
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'vo', name), '-af',
                          'highpass=f=75,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2',
                          '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float); return x / (np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2)) + 1e-9) * 0.12   # gleiche Lautheit je Datei
SRC = {n: load(n) for n in sorted({v[3] for v in TL['vo']})}
vo = np.zeros(N)
for a, b, at, name in TL['vo']:
    seg = SRC[name][int(a * SR): int(b * SR)].copy(); fl = int(0.012 * SR)
    seg[:fl] *= np.linspace(0, 1, fl); seg[-fl:] *= np.linspace(1, 0, fl)
    i = int(at * SR); seg = seg[: max(0, N - i)]; vo[i: i + len(seg)] += seg

# ---------------- Mischung: Musik weicht Sprecher und Effekten (Ducking) ----------------
def envl(sig, ms): k = int(ms / 1000 * SR); return np.convolve(np.abs(sig), np.ones(k) / k, 'same')
ev = envl(vo, 60)                                                         # Hüllkurve Sprecher
vk = np.clip(ev / 0.06, 0, 1); vk = np.convolve(vk, np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same')  # weich ein/aus
env = envl(sfx.sum(1), 30)
duck = 10 ** ((-4 * np.clip(env / 0.25, 0, 1) - 14 * vk) / 20)
out = mus * duck[:, None] * 0.28 + sfx * (10 ** (-5 * vk / 20))[:, None] * 0.75 + vo[:, None] * 1.0
out = out / (np.abs(out).max() + 1e-9) * 0.89
os.makedirs(os.path.join(os.path.dirname(__file__), 'out'), exist_ok=True)
p = os.path.join(os.path.dirname(__file__), 'out', 'wand-audio.wav')
with wave.open(p, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
print('Ton geschrieben:', p, f'{DUR:.0f} s')
