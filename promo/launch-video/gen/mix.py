import numpy as np, wave
SR=48000;N=30*SR;rng=np.random.default_rng(4)
m=np.fromfile('gen/m48b.raw',np.float32).reshape(-1,2)
# Phase: Beat 1 des Drops liegt bei 16,0 s (120 BPM); Segmente (Ziel, Quelle, Länge, Pegel)
out=np.zeros((N,2));xf=int(.006*SR)
for t,s,d,g in[(0,0,7.75,1.0),(8,8,12,1),(20,38,1.75,.9),(22,32,6,1.06),(28,36,1,1.06),(29,40,1,1.15)]:
    a=int(t*SR);b=int(s*SR);n=int(d*SR);x=m[b:b+n].copy();n=len(x);e=np.ones(n);e[:xf]=np.linspace(0,1,xf);e[-xf:]=np.linspace(1,0,xf);out[a:a+n]+=x*e[:,None]*g*.8
fx=np.zeros((N,2))
def put(t,x,g=1,pan=0):
    a=int(t*SR);x=x[:max(0,N-a)];fx[a:a+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.4;fx[a:a+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.4
def T(d):return np.arange(int(d*SR))/SR
def bp(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4),len(x))
def noise(d,lo,hi):x=bp(rng.standard_normal(int(d*SR)),lo,hi);return x/np.abs(x).max()
def whoosh(d=.75,pk=.55):
    t=T(d)/d;y=0;bands=[200,420,850,1700,3400,6800]
    for i,b in enumerate(bands):
        c=pk*(.45+.75*i/5);y=y+noise(d,b*.7,b*1.5)[:len(t)]*np.exp(-((t-c)/.17)**2)*(.95-.1*i)
    return y*np.sin(np.pi*t)**.7*.5
def boom(d=1.6,f0=130,f1=38):
    t=T(d);p=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*16))/SR;return np.sin(p)*np.exp(-t*3.2)+noise(d,300,7000)*np.exp(-t*13)*.5
def thud(p=1):
    t=T(.28);return np.sin(2*np.pi*np.cumsum(70*p+170*p*np.exp(-t*50))/SR)*np.exp(-t*17)+noise(.28,700,5000)*np.exp(-t*65)*.6
def ping(f,d=.5):
    t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*8)+.25*np.sin(2*np.pi*f*3.98*t)*np.exp(-t*16))*np.exp(-t*9)*np.minimum(1,t*900)
def pop(f=500):
    t=T(.12);return np.sin(2*np.pi*np.cumsum(f+f*1.4*np.minimum(1,t*14))/SR)*np.exp(-t*32)*np.minimum(1,t*700)
def click():t=T(.05);return noise(.05,1500,9000)*np.exp(-t*140)+np.sin(2*np.pi*900*t)*np.exp(-t*110)*.6
def paper():t=T(.2);return noise(.2,1400,8000)*np.exp(-t*24)*(.6+.4*np.sin(2*np.pi*37*t))
def riser(d):t=T(d)/d;return (noise(d,900,9000)*t**2.4*.6+np.sin(2*np.pi*np.cumsum(180+900*t**2)/SR)*t**2*.22)
F=lambda f:f/60
for i in range(22):put(max(0,F(-14+i*7.5+16)),paper(),.2,(rng.random()-.5)*1.2)
for i in range(14):put(F(8+i*4.4),click(),.1)
put(F(121),thud(.8),.75);put(F(128),thud(.6),.8)
for c in(240,480,720,960,1200,1500):put(F(c)-.45,whoosh(),.62,.15 if c%480 else -.15)
for i,h in enumerate((30,45,60,75,90)):put(F(240+h),thud(1+.06*i),.72)
put(F(240+110),whoosh(1.0),.75,.4);put(6.75,riser(1),.55)
put(8,boom(),.95);put(F(480+66),whoosh(.7),.5);put(F(480+206),click(),.6);put(F(480+206),pop(620),.35)
put(F(720+76),whoosh(.7),.35);put(F(720+158),click(),.5);put(F(720+164),pop(700),.6);put(F(720+166),ping(1318),.22)
sc=[523,587,659,784,880,1046,1175,1318,1568,1760,2093,2349,2637,2794,3136,3520]
for i in range(16):put(F(960+14+i*4.2+29),ping(sc[i],.35),.13,(i%3-1)*.5)
put(F(960+88),ping(1046,.9),.3);put(F(960+88),ping(1568,.9),.25);put(F(960+104),whoosh(.7),.4)
for i in range(4):put(F(960+122+i*6),pop(380+i*70),.3,(i-1.5)*.4)
for i,h in enumerate((30,45,60,75,90)):put(F(1200+h),thud(1+.05*i),.75);put(F(1200+h),ping(sc[i+2],.4),.16)
put(20.45,riser(1.3),.5);put(22,boom(2,150,34),1.1);put(22,thud(.7),.8)
for i in range(22):put(22.03+i*.045,ping(1200+rng.random()*2800,.4),.07,rng.random()*1.6-.8)
put(F(1200+146),pop(420),.45);put(F(1200+152),pop(520),.4)
put(F(1500+4),boom(1.2),.6);put(F(1500+84),pop(480),.5);put(F(1500+48),whoosh(.6),.45)
for i in range(18):put(F(1500+60+i*1.9),click(),.16,(i%5-2)*.25)
put(F(1500+96),riser(.5)*np.sin(np.pi*T(.5)/.5),.22);put(F(1500+124),ping(1760,.5),.3);put(F(1500+129),ping(2349,.6),.3);put(29,click(),.5)
put(29,boom(1,120,42),.7);[put(29,ping(f,1),.12) for f in(523,784,1046,1318)]
# --- eigene Drums auf dem Raster: Claps, Hats, Fills, damit sich der Beat steigert ---
def clap():
    t=T(.22);e=sum(np.exp(-np.maximum(0,t-d)*q)*(t>=d) for d,q in((0,220),(.011,220),(.023,24)));return noise(.22,900,7500)*e*.6
def hat(o=0):t=T(.16 if o else .05);return noise(len(t)/SR,6500,15000)*np.exp(-t*(20 if o else 85))
def snare(p=1):t=T(.16);return noise(.16,1200,9000)*np.exp(-t*30)*.7+np.sin(2*np.pi*200*p*t)*np.exp(-t*34)*.7
def crash():t=T(1.6);return noise(1.6,3500,14000)*np.exp(-t*2.6)
dr=np.zeros((N,2));keep=fx;fx=dr
for b in range(60):
    s=b*.5
    drop=(8<=s<20)or(22<=s<29)
    if 2<=s<7.5:put(s+.25,hat(),.10,.3)
    if drop:
        if b%2:put(s,clap(),.42 if s<16 else .5)
        put(s+.25,hat(1),.17 if s<12 else .12)
        if s>=12:
            for q in(.125,.375):put(s+q,hat(),.09,.35 if q<.2 else -.35)
for s in(8,16,22):put(s,crash(),.30)
# Snare-Rolls in die Drops, kurze Stille davor
for i in range(12):put(6.75+i*.0833,snare(1+i*.05),.14+.03*i)
for i in range(16):put(20.75+i*.0625,snare(1+i*.05),.12+.024*i)
for i,x in enumerate((15.5,15.625,15.75,15.875,19.5,19.75,19.875)):put(x,snare(.7+.12*(i%4)),.34,(i%3-1)*.4)
fx=keep
# Musik duckt kurz unter die zwei großen Einschläge
t=np.arange(N)/SR;duck=np.ones(N)
for h in(8,22):duck*=1-.35*np.exp(-np.maximum(0,t-h)*7)*(t>=h)
intro=np.where(t<7.9,.42,np.where((t>20)&(t<21.95),.6,1.0));y=out*duck[:,None]+dr*.8+fx*.62*intro[:,None]
y=np.tanh(y*1.15)/np.tanh(1.15);e=np.ones(N);k=int(.12*SR);e[-k:]=np.linspace(1,0,k);y*=e[:,None];y*=.89/np.abs(y).max()
w=wave.open('gen/pre.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());w.close()
