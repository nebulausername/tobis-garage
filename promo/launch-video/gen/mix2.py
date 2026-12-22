import numpy as np, wave
# Ton fuer Video 2 (Traust du dich?) - 20 s, 120 BPM. Musik: Ausschnitt 12-32 s aus gen/music3.mp3, Drop exakt bei 4,0 s
SR=48000;N=20*SR;rng=np.random.default_rng(7)
m=np.fromfile('gen/m3s.raw',np.float32).reshape(-1,2);x=m[12*SR:12*SR+N];out=np.zeros((N,2));out[:len(x)]=x*.85
g=np.ones(N);a=int(3.8*SR);b=4*SR;g[:a]=1.5;g[a:b]=np.linspace(1,0,b-a)**2;out*=g[:,None]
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
def clap():
    t=T(.22);e=sum(np.exp(-np.maximum(0,t-d)*q)*(t>=d) for d,q in((0,220),(.011,220),(.023,24)));return noise(.22,900,7500)*e*.6
def hat(o=0):t=T(.16 if o else .05);return noise(len(t)/SR,6500,15000)*np.exp(-t*(20 if o else 85))
def snare(p=1):t=T(.16);return noise(.16,1200,9000)*np.exp(-t*30)*.7+np.sin(2*np.pi*200*p*t)*np.exp(-t*34)*.7
def crash():t=T(1.6);return noise(1.6,3500,14000)*np.exp(-t*2.6)
F=lambda f:f/60
def chomp():
    t=T(.5);return np.sin(2*np.pi*np.cumsum(55+260*np.exp(-t*45))/SR)*np.exp(-t*10)+noise(.5,500,5000)*np.exp(-t*45)+noise(.5,2500,9000)*np.exp(-np.abs(t-.02)*160)*.7
def growl(d=1.1):t=T(d);return np.tanh(3*np.sin(2*np.pi*np.cumsum(58+14*np.sin(2*np.pi*5*t))/SR)*(1+.7*np.sin(2*np.pi*23*t)))*np.sin(np.pi*t/d)*.5+noise(d,150,900)*np.sin(np.pi*t/d)*.4
def fire(d):t=T(d);return noise(d,200,3500)*(.6+.4*np.sin(2*np.pi*9*t)*np.sin(2*np.pi*13.7*t))*np.minimum(1,t*8)*np.minimum(1,(d-t)*6)
def bub(f):t=T(.13);return np.sin(2*np.pi*np.cumsum(f*(1+5*t))/SR)*np.exp(-t*26)*np.minimum(1,t*300)
def hiss(d):t=T(d);return noise(d,3000,12000)*np.exp(-t*4)
for i in range(8):put(i*.25,click(),.45 if i%2==0 else .25,.2 if i%2 else -.2)
put(1.0,noise(.12,1200,8000)*np.exp(-T(.12)*40),.5);put(F(68),thud(.7),.95);put(F(68),ping(660,.8),.16)
put(F(104),whoosh(.5),.4);put(F(124),growl(),.55);put(F(138),thud(.8),.6);put(F(148),thud(.65),.75);put(3.0,riser(.85),.5)
for i in range(12):put(3.05+i*.0625,snare(1+i*.05),.12+.03*i)
for c in(240,360,480,600,720,960):put(F(c-1),chomp(),.95 if c>240 else 1.1);put(F(c)-.3,whoosh(.5),.35)
put(4,boom(1.8,150,34),1);put(4,crash(),.3)
# Runde 1: Feuer, drei Stufen
put(4,fire(2),.42)
for i,f in enumerate((240,270,300)):put(F(f),boom(.5,220+60*i,60),.35);put(F(f),ping(523*(1.26**i),.4),.2)
# Runde 2: Bonbons knallen auf jeden Beat
for f in(388,420,450):put(F(f),thud(1.5),.7);put(F(f),pop(700),.4)
put(F(390),pop(420),.6)
# Runde 3: Mischen, dann auf
for i in range(4):put(F(492+i*14),whoosh(.24),.6,(-1)**i*.6)
put(F(554),pop(360),.7)
for i,q in enumerate((784,988,1175,1568,1976)):put(F(556+i*4),ping(q,.6),.2)
# Runde 4: Dose
put(F(627),thud(1.2),.8);put(F(627),hiss(.8),.45)
for i in range(16):put(F(632)+i*.085,bub(160+rng.random()*330),.32,rng.random()*1.4-.7)
for i in range(6):put(F(640+i*13),click(),.35)
for i in range(4):put(F(240+120*i+32),pop(480),.35);put(F(240+120*i+32),ping(1318,.4),.12)
# Payoff
put(F(722),whoosh(.7),.5);put(F(810),click(),.7);put(F(811),ping(1046,.5),.25);put(F(816),ping(1568,.7),.25)
put(F(822),boom(1.1,140,42),.7);put(F(824),pop(420),.5)
for i in range(18):put(F(826)+i*.045,ping(1200+rng.random()*2600,.4),.07,rng.random()*1.6-.8)
# CTA
for i in range(18):put(F(970+i*1.9),click(),.16,(i%5-2)*.25)
put(F(1008),pop(480),.5);put(F(1018),riser(.5)*np.sin(np.pi*T(.5)/.5),.22);put(F(1044),ping(1760,.5),.3);put(F(1049),ping(2349,.6),.3)
put(19,boom(1,120,40),.7);put(19,click(),.5)
y=out+fx*.6;iv=np.ones(N);iv[:4*SR]=np.linspace(.36,.5,4*SR);y*=iv[:,None];y=np.tanh(y*1.1)/np.tanh(1.1);e=np.ones(N);k=int(.12*SR);e[-k:]=np.linspace(1,0,k);y*=e[:,None];y*=.89/np.abs(y).max()
w=wave.open('gen/pre2.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());w.close()
