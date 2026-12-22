import numpy as np, wave
# Ton fuer Video 3 (Abflug) - 30 s, 120 BPM. Version 3: Musik gen/music5.mp3 neu arrangiert, Durchsage gen/vo/*.mp3
SR=48000;N=30*SR;rng=np.random.default_rng(11)
m=np.fromfile('gen/m5s.raw',np.float32).reshape(-1,2);out=np.zeros((N,2));fx=np.zeros((N,2));vo=np.zeros((N,2))
def seg(at,src,dur,g=1.):
    a=int(at*SR);b=int(src*SR);n=min(int(dur*SR),N-a,len(m)-b);x=m[b:b+n]*g;e=np.ones(n);k=240;e[:k]=np.linspace(0,1,k);e[-k:]=np.linspace(1,0,k);out[a:a+n]+=x*e[:,None]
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
for c in(300,960,1290):flaps(F(c-22),F(c+22),95,.5);put(F(c)-.05,thud(.7),.5)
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
put(18.55,riser(.9),.5)
# Wand + Boarding-Pass + Flug + Landung
c3=np.fromfile('gen/vo_c.raw',np.float32)
def turbine(d):
    """Triebwerk zieht hoch: Pfeifton plus Rauschen, wird lauter und heller"""
    t=T(d);u=t/d;f0=170*(9**(u**1.3));p=2*np.pi*np.cumsum(f0)/SR;w=sum(np.sin(p*k)/k**1.2 for k in(1,2,3,4.02))
    return (w*.22+noise(d,250,1600)*.45+noise(d,2200,9000)*u*.55)*u**1.6
def flyby(d=.9):t=T(d);u=t/d;return (noise(d,150,1500)+.6*noise(d,1500,7000))*np.exp(-((u-.45)/.2)**2)+.25*np.sin(2*np.pi*np.cumsum(520-300*u)/SR)*np.exp(-((u-.45)/.22)**2)
for f in(660,1170):put(F(f)-.42,flyby(),.5,-.3 if f==660 else .3)
put(19.5,boom(1.6,150,36),1);put(19.5,crash(),.4);put(F(1186),whoosh(.6),.35)
put(F(1292),whoosh(.6),.5);put(F(1318),thud(.8),.45);put(F(1336),whoosh(.2),.4);put(F(1345),thud(1.3),1);put(F(1345),boom(.8,120,44),.4);put(F(1349),ping(1568,.6),.22)
put(F(1374),turbine(2.65),.95);put(F(1384),whoosh(.8),.7,.3)
for i in range(4):put(F(1440+i*30),ping(1046*2**([0,3,5,7][i]/12),.4),.16,(-1)**i*.5)
put(26,boom(1.9,170,32),1.25);put(26,crash(),.5);put(26,thud(1.2),.9);put(F(1566),pop(420),.5)
for i in range(18):put(F(1564)+i*.045,ping(1200+rng.random()*2600,.4),.07,rng.random()*1.6-.8)
put(F(1572),whoosh(.4),.4,.4);put(F(1594),click(),.6);put(F(1595),ping(1046,.5),.2);put(F(1601),pop(480),.5)
put(F(1710),click(),.5);put(29,boom(1,120,40),.8)
put(21.75,b/np.abs(b).max(),.8,0,vo);put(26.75,c3/np.abs(c3).max(),.95,0,vo)
# ---- Musik v2: G = Versatz des Tracks zum 120er-Raster ----
G=.022
def tape(at,src,d,g=1.):
    """Bandstopp: Tempo faellt auf null"""
    n=int(d*SR);p=np.cumsum((1-np.arange(n)/n)**1.3);b=int((src+G)*SR);x=np.stack([np.interp(p,np.arange(n+2),m[b:b+n+2,c]) for c in(0,1)],1);e=np.linspace(1,0,n)**.4;a=int(at*SR);out[a:a+n]+=x*e[:,None]*g
def stut(at,src,parts,g=1.):
    """Stotterer: dasselbe Stueck in kuerzer werdenden Haeppchen"""
    t=at
    for d in parts:seg(t,src+G,d*.92,g);t+=d
def lowp(a,b,f0,f1):
    """Filterfahrt auf der Musikspur"""
    i,j=int(a*SR),int(b*SR);x=out[i:j].copy();q=1024;w=np.hanning(2*q+1)[:-1];y=np.zeros((len(x)+4*q,2));X=np.pad(x,((q,3*q),(0,0)));fr=np.fft.rfftfreq(2*q,1/SR)
    for s in range(0,len(X)-2*q,q):
        u=min(1,s/len(x));fc=f0*(f1/f0)**u;y[s:s+2*q]+=np.fft.irfft(np.fft.rfft(X[s:s+2*q]*w[:,None],axis=0)/(1+(fr/fc)**4)[:,None],axis=0)
    out[i:j]=y[q:q+len(x)]
seg(0,22+G,7,.8);stut(7,28,[.125]*4+[.0625]*4,.85)            # Aufbau, Stotterer, dann Stille
seg(8,0+G,2.5);stut(10.5,2.5,[.125,.125,.0625,.0625,.0625,.0625])   # Drop 1
seg(11,4+G,3);seg(14,8+G,1.5);tape(15.5,9.5,.5)
seg(16,18+G,2,.75);seg(18,10+G,1);stut(19,11,[.125,.125,.0625,.0625],.95)     # Pass, Anlauf
lowp(0,7,350,7000);lowp(18,19.375,700,9000)
seg(19.5,8+G,4,1.06)                                                            # Drop 2, haerter
seg(23.5,12+G,2,1.0);lowp(23.5,25.5,600,12000);tape(25.5,14,.3,.8)              # Anflug, dann Stille
seg(26,4+G,2.5,.95);stut(28.5,6.5,[.125,.125]+[.0625]*4)                        # gelandet
seg(29,30+G,1,1.15)
def kick():t=T(.32);return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(46+190*np.exp(-t*42))/SR)*np.exp(-t*9))*.8+noise(.32,2500,9000)*np.exp(-t*220)*.35
def sub(f=46.25,d=.9):t=T(d);return np.tanh(2.4*np.sin(2*np.pi*np.cumsum(f*(1+.9*np.exp(-t*30)))/SR)*np.exp(-t*2.6))*np.minimum(1,(d-t)*30)
dr=np.zeros((N,2));pump=np.ones(N)
def K(t,g=.62,dip=.45):
    put(t,kick(),g,0,dr);i=int(t*SR);n=int(.2*SR);e=1-dip*np.exp(-np.arange(n)/SR*16);pump[i:i+n]=np.minimum(pump[i:i+n],e[:len(pump[i:i+n])])
def groove(a0,b0,full=1):
    for n in range(int(round((b0-a0)*8))):
        t=a0+n*.125;q=n%16
        if q%4==0:K(t)
        if q==14 and full:K(t,.4,.3)
        if q%8==4:put(t,clap(),.42,0,dr);put(t,snare(.9),.2,0,dr)
        if q%4==2:put(t,hat(1),.2,.25,dr)
        elif full:put(t,hat(),.07+.05*(q%4==3),-.3 if q%2 else .3,dr)
for a0,b0 in((8,10.5),(11,15.5),(18,19),(19.5,23.5),(26,28.5)):groove(a0,b0,a0!=18)
# Drop 2: Bass antwortet auf die Offbeats, Becken auf jedem Takt
for n in range(8):put(19.75+n*.5,np.tanh(3*sub([46.25,46.25,55,46.25,46.25,61.7,55,41.2][n],.22)),.34,0,dr)
put(21.5,crash(),.28,0,dr)
# Anflug: Kick bleibt, Wirbel verdichtet sich
for n in range(4):K(23.5+n*.5,.5)
for n in range(8):put(23.5+n*.125,snare(.85+n*.02),.08+.012*n,0,dr)
for n in range(16):put(24.5+n*.0625,snare(1+n*.03),.12+.016*n,0,dr)
for k2 in range(8):put(18.875+k2*.0625,snare(.9+k2*.05),.06+.03*k2,0,dr)
# 808 auf Fis passend zum Track: Drops und jeder Passstempel
for t in(8,16.03,19.5,26,29):put(t,sub(46.25,1.4 if t!=29 else .95),.6,0,dr)
for i,f in enumerate((32,47,62,77,92)):put(F(960+f),sub([46.25,46.25,55,46.25,41.2][i],.24),.62,0,dr)
for t in np.arange(1,7,1.):put(t,sub(46.25,.3),.16+.03*t,0,dr)
# neue Bildeffekte
for i in range(7):put(F(300+60+i*11),pop(520+i*70),.3,.3)
put(F(558),whoosh(.5),.5);put(F(606),whoosh(.45),.5)
for i in range(7):put(11+i*.5-.05,whoosh(.28),.32,(-1)**i*.5)
duck=np.ones(N)
for a0,l0,d in((1.2,len(a)/SR-.35,.15),(21.7,len(b)/SR+.05,.42),(26.7,len(c3)/SR+.05,.38)):
    i,j=int(a0*SR),int((a0+l0)*SR);r=int(.12*SR);duck[i:j]=d;duck[i-r:i]=np.linspace(1,d,r);duck[j:j+r]=np.linspace(d,1,r)
y=(out*.8*pump[:,None]+dr*.62)*duck[:,None]+fx*.55*np.where(duck<1,.5,1)[:,None];iv=np.ones(N);iv[:8*SR]=1.35;iv[8*SR:16*SR]=.94;y=y*iv[:,None]+vo*1.5
y=np.tanh(y*1.1)/np.tanh(1.1);e=np.ones(N);k=int(.12*SR);e[-k:]=np.linspace(1,0,k);y*=e[:,None];y*=.89/np.abs(y).max()
w=wave.open('gen/pre5.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());w.close()
if __import__('os').environ.get('CHECK'):
    F_=lambda x:np.sqrt(np.mean(bp(x,300,4000)**2))
    bed=(out*.8*pump[:,None]+dr*.62)*duck[:,None]*iv[:,None]+fx*.55*np.where(duck<1,.5,1)[:,None]*iv[:,None]
    for a0 in np.arange(1.5,8,1):
        i,j=int(a0*SR),int((a0+1)*SR);print('Stimme ueber Musik',a0,'s:',round(20*np.log10(F_(vo[i:j,0]*1.5)/F_(bed[i:j,0])),1),'dB')
    for t0,t1 in((21.8,23),(26.8,28.6)):i,j=int(t0*SR),int(t1*SR);print('Stimme',t0,round(20*np.log10(F_(vo[i:j,0]*1.5)/F_(bed[i:j,0])),1),'dB')
