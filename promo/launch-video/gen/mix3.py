import numpy as np, wave
# Ton fuer Video 3 (Abflug) - 30 s, 120 BPM. Musik gen/music4.mp3 neu arrangiert, Durchsage gen/vo/*.mp3
SR=48000;N=30*SR;rng=np.random.default_rng(11)
m=np.fromfile('gen/m4s.raw',np.float32).reshape(-1,2);out=np.zeros((N,2));fx=np.zeros((N,2));vo=np.zeros((N,2))
def seg(at,src,dur,g=1.):
    a=int(at*SR);b=int(src*SR);n=min(int(dur*SR),N-a,len(m)-b);x=m[b:b+n]*g;e=np.ones(n);k=240;e[:k]=np.linspace(0,1,k);e[-k:]=np.linspace(1,0,k);out[a:a+n]+=x*e[:,None]
seg(0,0,7.75,1.5)
seg(8,16,6);seg(14,16,1.75)
seg(16,12,3.75,.75)
seg(20,16,6);seg(26,18,2);seg(28,20,1);seg(29,24,1,1.6)
def put(t,x,g=1,pan=0,bus=None):
    B=fx if bus is None else bus;a=int(t*SR);x=x[:max(0,N-a)];B[a:a+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.4;B[a:a+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.4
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
def clack():
    t=T(.035);return (noise(.035,1800,7000)*np.exp(-t*170)+np.sin(2*np.pi*330*t)*np.exp(-t*140)*.5)
def flaps(a,b,rate,g):
    for _ in range(int((b-a)*rate)):put(a+(b-a)*rng.random()**1.1,clack(),g*(.4+.6*rng.random()),rng.random()*1.4-.7)
def gong(f):t=T(1.6);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))*np.exp(-t*2.6)*np.minimum(1,t*200)
def stampit():return thud(1.35)
# Tafel
flaps(.07,.95,46,.32);flaps(1.05,2.25,46,.32);flaps(3.05,3.95,70,.42)
for i,f in enumerate((659,523,587,392)):put(.35+i*.27,gong(f),.13,0,vo)
a=np.fromfile('gen/vo_a.raw',np.float32);b=np.fromfile('gen/vo_b.raw',np.float32)
put(1.3,a/np.abs(a).max(),.62,0,vo)
put(F(224),thud(.8),.6)
for c in(300,960,1380):flaps(F(c-22),F(c+22),95,.5);put(F(c)-.05,thud(.7),.5)
# Globus
put(5,whoosh(.8),.45)
for i in range(7):put(F(314+i*11),whoosh(.4),.22,(-1)**i*.6);put(F(314+i*11+44),pop(420+i*60),.34,(-1)**i*.2);put(F(314+i*11+44),ping(784*2**(i/12*2),.5),.09)
put(6.9,riser(.95),.42)
# Drop + Handy
put(8,boom(1.8,150,34),1);put(8,crash(),.35);put(F(514),whoosh(.4),.4);put(F(596),click(),.8);put(F(597),ping(1046,.5),.25);put(F(601),ping(1568,.7),.25);put(F(630),riser(.48),.3)
# 7 Laender
for i in range(7):
    t=11+i*.5;flaps(t-.12,t+.1,60,.4);put(t,thud(1.1),.6);put(t+.15,whoosh(.2),.35,-.3);put(t+17/60,pop(330*2**(i*2/12)),.6,-.3);put(t+17/60,ping(784*2**([0,2,4,5,7,9,12][i]/12),.5),.2,-.2)
put(F(874),boom(1.4,150,38),.85);put(F(874),crash(),.3)
for i in range(16):put(F(878)+i*.045,ping(1200+rng.random()*2600,.4),.07,rng.random()*1.6-.8)
put(F(894),pop(520),.5);put(F(895),ping(2093,.7),.22)
# Pass
put(F(966),whoosh(.5),.5)
for i,f in enumerate((30,45,60,75,90)):put(F(960+f+2),stampit(),1.0);put(F(960+f+2),clack(),.9)
for i in range(6):put(F(1055)+i*.0625,snare(1+i*.05),.12+.04*i)
put(F(1082),boom(1.8,150,34),1);put(F(1082),crash(),.35);put(F(1086),pop(420),.5)
for i in range(18):put(F(1086)+i*.045,ping(1200+rng.random()*2600,.4),.07,rng.random()*1.6-.8)
put(19.1,riser(.85),.5)
# Wand + Boarding-Pass
put(20,boom(1.6,150,36),.9);put(20,crash(),.35);put(F(1236),whoosh(.6),.35)
flaps(F(1388),F(1428),55,.42);put(F(1404),whoosh(.7),.5);put(F(1440),thud(.8),.45)
for i in range(18):put(F(1430+i*1.9),click(),.14,(i%5-2)*.25)
put(F(1484),pop(480),.5);put(F(1492),riser(.45)*np.sin(np.pi*T(.45)/.45),.2);put(F(1518),ping(1760,.5),.28);put(F(1523),ping(2349,.6),.28)
put(26.05,b/np.abs(b).max(),.8,0,vo)
put(F(1710),click(),.5);put(29,boom(1,120,40),.7)
# eigene Drums in den Drops
for a0,b0 in((8,15.75),(20,29)):
    t=a0
    while t<b0-.01:
        n=round((t-a0)/.5)
        if n%2:put(t,clap(),.3)
        put(t+.25,noise(.05,7000,14000)*np.exp(-T(.05)*70),.16,.2);t+=.5
duck=np.ones(N)
for a0,l0,d in((1.2,len(a)/SR+.1,.45),(26,len(b)/SR+.1,.5)):
    i,j=int(a0*SR),int((a0+l0)*SR);r=int(.12*SR);duck[i:j]=d;duck[i-r:i]=np.linspace(1,d,r);duck[j:j+r]=np.linspace(d,1,r)
y=out*.74*duck[:,None]+fx*.55*np.where(duck<1,.75,1)[:,None];iv=np.ones(N);iv[:8*SR]=1.35;y=y*iv[:,None]+vo*1.05
y=np.tanh(y*1.1)/np.tanh(1.1);e=np.ones(N);k=int(.12*SR);e[-k:]=np.linspace(1,0,k);y*=e[:,None];y*=.89/np.abs(y).max()
w=wave.open('gen/pre3.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());w.close()
