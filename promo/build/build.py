import json,re,random
P='/home/user/tobis-garage/promo/'
old=open(P+'app-praesentation.html').read() if 'V3' not in open(P+'app-praesentation.html').read() else open('css_src.html').read()
open('css_src.html','w').write(old)
css=old[old.index('<style>')+7:old.index('</style>')]
SC=dict(h1=(0,3.5),h2=(3.5,3),s1=(6.5,3),s2=(9.5,5),s3=(14.5,4),s4=(18.5,5),bx=(23.5,4),s5=(27.5,5),c0=(32.5,1),c1=(33.5,2.5),c2=(36,2),c3=(38,2.5),c4=(40.5,1.5),c5=(42,4.5),s7=(46.5,3),en=(49.5,5.5))
TOTAL=55
# Sprecher: Datei, Start, Tempo, Untertitel (gleich viele Wörter wie erkannt)
VO=[('h1','h1',.1,1,'Würdest du DEN hier essen? Für 25 Euro?','z'),('h2','h2c',3.6,1,'Iiih, nein! Okay… doch.','l'),
('s1','s1_a',6.55,1,'Willkommen bei Sömmerda Drinks! Dein Laden, jetzt als App.','z'),
('s2','s2',9.55,1,'Club-Karte? 30 Sekunden. Kein Passwort. Kein Formular.','l'),
('s3','s3',14.55,1,'Japan! Korea! USA! Und du siehst live, was da ist.','z'),
('s4','s4',18.5,1.03,'10 Euro, ein Stempel. Und jeder Stempel bringt dir 1 Euro!','l'),
('b1','b1',23.55,1,'Und wenn die Karte voll ist?','z'),('b2','b2',24.95,1,'Dann gibt’s was gratis! Geht aufs Haus!','l'),
('s5','s5',27.6,1.06,'Dein Kumpel lädt dich ein? Zum ersten Stempel 2 Euro drauf. Macht 3 Euro!','z'),
('c1','c1',32.4,1,'Und freitags?','l'),('c2','c2',33.35,1.12,"Wird's wild! Der schärfste Chip der Welt. Der stinkendste Fisch der Welt. Oder errate die richtige Box! Bis zu 25 Euro!",'z'),
('c3','c3',42.15,1.04,"Neue Challenges? Frag an! Sind genug dabei, geht's los.",'l'),
('s7','s7',46.6,1,'Punkte sammeln, aufsteigen, ab an die Wand!','z'),
('e1','e1z',49.75,1,'Sömmerda Drinks. Lange Straße 64.','z'),('e2','e2l',52.75,1,'Und? Traust du dich?','l')]
W={}; cap=''
for k,f,st,tp,tx,sp in VO:
    j=json.load(open(f+'.json')); ws=tx.split(); assert len(ws)==len(j),(k,len(ws),[a[0] for a in j])
    T=[(st+a[1]/tp,st+a[2]/tp) for a in j]; W[k]=[t[0] for t in T]
    ch=[];cur=[]
    for i,w in enumerate(ws):
        cur.append(i)
        if w[-1] in '.!?…,' or len(cur)>=4: ch.append(cur);cur=[]
    if cur: ch.append(cur)
    for n,c in enumerate(ch):
        a=T[c[0]][0]-.04; b=T[ch[n+1][0]][0]-.04 if n+1<len(ch) else T[-1][1]+.25
        cap+=f'<div class="cap {sp}" style="--s:{a:.2f}s;--d:{b-a:.2f}s"><p>'+' '.join(f'<b style="--t:{T[i][0]:.2f}s">{ws[i]}</b>' for i in c)+'</p></div>'
json.dump(dict(VO=[(f,st,tp) for _,f,st,tp,_,_ in VO],SC=SC,W=W,T=TOTAL),open('tl.json','w'))
def sec(k,cls,tr,body,xs=''):
    s,d=SC[k]; return f'<section class="sc {cls} {tr}" style="--s:{s}s;--d:{d}s;{xs}">{body}</section>\n'
def o(k,t): return f'--o:{max(0,t-SC[k][0]):.2f}s'
def co(k,t,ic,tx,pos,c=''): return f'<div class="co {c} a pop" style="{o(k,t)};{pos}"><span class="ic">{ic}</span><span>{tx}</span></div>'
def ph(img,cls='',st=''): return f'<div class="ph {cls}" style="--o:.05s;{st}"><div class="scr"><i class="notch"></i>{img}</div></div>'
def im(n,k=None,t=None): return f'<img src="shots/{n}.jpg" alt=""'+(f' class="a" style="{o(k,t)}"' if k else '')+'>'
def h(k,rows,sz=74): return f'<h1 style="font-size:{sz}px">'+''.join(f'<span class="ln a slam" style="{o(k,t)}">{x}</span>' for x,t in rows)+'</h1>'
def ob(n,c='',st=''): return f'<img class="ob {c}" src="obj/{n}.webp" alt="" style="{st}">'
def sp(n,N,w,h,d,st=''): return f'<i class="sp" style="width:{w}px;height:{h}px;background-image:url(obj/{n}.webp);background-size:{N*100}% 100%;animation-duration:{d}s;animation-timing-function:steps({N},jump-none);{st}"></i>'
def fly(k,L): return ''.join(f'<span class="fly" style="--fx:{x}px;--fy:{y}px;--fd:{d}s;--o:{t}s">{ob("fly")}</span>' for x,y,d,t in L)
def smell(L): return ''.join(f'<i class="stink" style="left:{x}px;--o:{t}s"></i>' for x,t in L)
random.seed(4)
cf=''.join(f'<i class="cf" style="--x:{random.randint(-300,300)}px;--y:{random.randint(-520,-120)}px;background:{random.choice(["#D91E3A","#FFDC45","#6236E8","#BDF5D0","#fff"])}"></i>' for _ in range(60))
its=''.join(f'<span class="it" style="--x:{x}px;--y:{y}px;--r:{r}deg;--o:{d}s;width:{z}px;margin-left:{-z/2}px">{ob(e)}</span>' for e,x,y,r,d,z in [('chip',-180,-120,-22,.04,130),('gummy',-150,-265,-8,.08,190),('can',5,-330,6,.14,125),('ramen',165,-270,10,.08,185),('pepper',185,-120,16,.04,130)])
w=W; B=''
# 1 Hook
B+=sec('h1','hk','',f'<i class="sun"></i><div class="fish a slam" style="{o("h1",w["h1"][2]-.05)}"><span class="wob">{ob("fish")}</span></div>'
 +smell([(80,.9),(250,1.2),(390,1.5)])+fly('h1',[(150,330,.9,1.0),(330,300,.7,1.3),(400,470,1.1,1.6)])
 +f'<h1 class="hq"><span class="ln a slam" style="{o("h1",w["h1"][0])}">Würdest du</span><span class="ln a slam" style="{o("h1",w["h1"][2])}"><em>den</em> essen?</span></h1><div class="pr25 a slam" style="{o("h1",w["h1"][5])}">Für 25 €?</div>')
B+=sec('h2','ih','t-z',f'<div class="fc a slam" style="--o:.12s"><span class="wob2">{ob("sick")}</span></div><h1 class="hq"><span class="ln a slam" style="--o:.12s;font-size:190px">Iiih!</span></h1>'
 f'<div class="ok" style="--s:{w["h2"][2]-.05:.2f}s"><i class="okb"></i><div class="fc a slam" style="--o:0s"><span class="wob">{ob("smirk")}</span></div><h1 class="hq"><span class="ln a slam" style="--o:0s;font-size:120px">Okay …</span><span class="ln a slam" style="--o:{w["h2"][3]-w["h2"][2]:.2f}s;font-size:190px;color:var(--cherry)">doch.</span></h1></div>')
# 2 Marke
B+=sec('s1','s1','t-u','<i class="orb" style="width:420px;height:420px;left:-120px;top:380px;background:var(--cherry);opacity:.8"></i>'+h('s1',[('Sömmerda',w['s1'][2]),('<em>Drinks.</em>',w['s1'][3])],112)+ph(im('entdecken-2'),'','top:320px;')+co('s1',w['s1'][6],'','Dein Laden<small>jetzt als App</small>','left:24px;top:560px','y'))
# 3 Club
B+=sec('s2','s2','t-l',h('s2',[('Mitglied in',w['s2'][0]),('<em>30 Sekunden.</em>',w['s2'][1])])+ph(im('tour-0'),'r')
 +f'<div class="clk a pop" style="{o("s2",w["s2"][1])}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/><circle class="rg" cx="50" cy="50" r="42"/></svg><b>30</b></div>'
 +f'<div class="nope a slam" style="{o("s2",w["s2"][3])};top:490px"><span>Passwort</span><i></i></div><div class="nope a slam" style="{o("s2",w["s2"][5])};top:580px"><span>Formular</span><i></i></div>')
# 4 Sortiment
B+=sec('s3','s3','t-l',h('s3',[('Japan.',w['s3'][0]),('Korea.',w['s3'][1]),('<em>USA.</em>',w['s3'][2])],82)+''.join(f'<span class="fg a slam" style="{o("s3",w["s3"][i])};top:{44+i*82}px">{sp(f,12,133,95,1.1)}</span>' for i,f in enumerate(['flagjp','flagkr','flagus']))
 +ph(im('sortiment-0')+im('sortiment-1','s3',w['s3'][1])+im('sortiment-3','s3',w['s3'][2]),'','top:330px;')+co('s3',w['s3'][6],'<i class="dot"></i>','Live im Laden<small>verfügbar</small>','right:22px;top:520px'))
# 5 Stempel
T=[w['s4'][2]+i*.28 for i in range(5)]; Z=w['s4'][9]
B+=sec('s4','s4','t-u',h('s4',[('Jeder Stempel',18.6),('<em>bringt 1 €.</em>',Z-.35)])+'<div class="kart"><b>Club-<em>Karte</em></b><div class="stamps">'+''.join(f'<i class="st" style="{o("s4",t)}"><u style="--o:{Z-SC["s4"][0]-.3+i*.12:.2f}s">+1 €</u></i>' for i,t in enumerate(T))+'</div></div>'
 +'<div class="sum">'+''.join(f'<div style="--o:{Z-SC["s4"][0]-.3+i*.12:.2f}s;--h:.12s">{i+1} €</div>' for i in range(5))+f'</div><p class="sl a pop" style="{o("s4",w["s4"][0]+.1)};top:626px" id="z10">10 € Einkauf = 1 Stempel</p>')
# 6 Goldene Box
op=w['b2'][3]
B+=sec('bx','sb','t-z',f'<i class="rays"></i><i class="glow"></i>'+h('bx',[('Karte voll?',w['b1'][3])],88)+f'<h1 class="gb a slam" style="{o("bx",w["b2"][0])}">Was<em class="a slam" style="{o("bx",op-.05)}">gratis!</em></h1>{its}{cf}<div class="gift"><span>{ob("gift")}</span></div><div class="haus a slam" style="{o("bx",w["b2"][4])}">Geht aufs Haus</div>',f'--op:{op-.1:.2f}s;')
# 7 Freund
B+=sec('s5','s5','t-l',h('s5',[('Dein Kumpel',w['s5'][0]),('<em>lädt dich ein?</em>',w['s5'][2])],82)
 +f'<div class="pp l">{ob("cool")}</div><div class="pp r a cr" style="{o("s5",w["s5"][2])}">{ob("party")}</div>'
 +f'<div class="eq"><span class="a cl" style="{o("s5",w["s5"][5])}">{sp("coin1",12,180,180,1.3)}<small>1. Stempel</small></span><b class="a pop" style="{o("s5",w["s5"][8]-.1)}">+</b><span class="a cr" style="{o("s5",w["s5"][8])}">{sp("coin",12,180,180,1.3)}<small>vom Kumpel</small></span></div>'
 +f'<div class="drei" style="--s:{w["s5"][11]:.2f}s"><i class="rays r2"></i><h1 class="hq" style="top:190px"><span class="ln a slam" style="--o:0s;font-size:90px">Macht</span><span class="ln a slam" style="--o:{w["s5"][12]-w["s5"][11]:.2f}s;font-size:330px"><em>3 €</em></span><span class="ln a slam" style="--o:.55s;font-size:62px">zum Start!</span></h1><p class="sl a fade" style="--o:.5s;top:735px;font-size:22px">Erster Einkauf ab 10 €<br>Dein Kumpel bekommt auch 2 €</p></div>')
# 8 Challenges in Einzelschnitten
B+=sec('c0','c0','t-z','<h1 class="hq" style="top:330px"><span class="ln a slam" style="--o:.05s;font-size:116px">Freitags?</span></h1>')
B+=sec('c1','ch1','t-z',f'<i class="fire"></i>'+sp('fire',20,540,640,.9,'position:absolute;left:0;bottom:-10px')+sp('fire',20,700,880,1.2,'position:absolute;left:-90px;bottom:-10px;opacity:.5;scale:-1 1')+''.join(f'<i class="emb" style="left:{random.randint(10,530)}px;--o:{random.random()*1.4:.2f}s;--x:{random.randint(-60,60)}px"></i>' for _ in range(34))+f'<div class="fc a slam" style="{o("c1",w["c2"][4]-.1)}"><span class="wob">{ob("chip")}</span>{ob("pepper","pep")}</div><h1 class="hq"><span class="ln a slam" style="{o("c1",w["c2"][3])}">Schärfster</span><span class="ln a slam" style="{o("c1",w["c2"][4])}"><em>Chip der Welt</em></span></h1><span class="face a pop" style="{o("c1",w["c2"][6])}">{ob("hot")}</span>')
B+=sec('c2','ch2','t-l','<i class="sun"></i>'+smell([(70,0),(230,.25),(390,.5)])+fly('c2',[(130,360,.8,.1),(350,330,.7,.3),(400,520,1,.5)])+f'<div class="fc a slam" style="--o:.05s"><span class="wob">{ob("fish")}</span></div><h1 class="hq"><span class="ln a slam" style="{o("c2",w["c2"][8])}">Stinkendster</span><span class="ln a slam" style="{o("c2",w["c2"][9])}"><em>Fisch der Welt</em></span></h1><span class="face a pop" style="{o("c2",w["c2"][11])}">{ob("yuck")}</span>')
bb=''.join(f'<span class="mb" style="left:{x}px;top:{y}px;--o:{.25+i*.18:.2f}s">{ob("parcel")}</span>' for i,(x,y) in enumerate([(60,360),(210,360),(360,360),(135,510),(285,510)]))
B+=sec('c3','ch3','t-l',f'<h1 class="hq"><span class="ln a slam" style="{o("c3",w["c2"][13])}">Errate die</span><span class="ln a slam" style="{o("c3",w["c2"][15])}"><em>richtige Box</em></span></h1>{bb}<span class="win a slam" style="{o("c3",w["c2"][16])}">{ob("gift")}</span><p class="sl a fade" style="--o:.4s;top:680px">1 von 5 gewinnt</p>')
B+=sec('c4','c4','t-z',f'<i class="rays r2"></i><h1 class="hq" style="top:250px"><span class="ln a slam" style="--o:.02s;font-size:96px">Bis zu</span><span class="ln a slam" style="{o("c4",w["c2"][19]-.1)};font-size:270px"><em>25 €</em></span></h1>')
B+=sec('c5','s6','t-u',h('c5',[('Neue Challenge?',w['c3'][0]),('<em>Frag an!</em>',w['c3'][2])],66)+ph(im('challenges-5'),'','top:300px;')
 +f'<div class="lock a up" style="{o("c5",w["c3"][4]-.2)};bottom:200px"><div class="h"><span class="lk"><i class="l0"></i><i class="l1" style="--s:{w["c3"][7]:.2f}s"></i></span><span>Genug Anfragen = freigeschaltet</span></div><div class="bar"><i style="{o("c5",w["c3"][4])}"></i></div></div><span class="note" style="left:50%;translate:-50% 0;bottom:24px;white-space:nowrap">Altersgrenze je Challenge · ab 16</span>')
# 9 Wand
B+=sec('s7','s7','t-u',h('s7',[('Punkte sammeln.',w['s7'][0]),('Aufsteigen.',w['s7'][2]),('<em>An die Wand!</em>',w['s7'][3])],64)+ph(im('wand-0')+im('wand-2','s7',w['s7'][2]),'','top:330px;')+f'<span class="tro a spin" style="{o("s7",w["s7"][3])}">{ob("trophy")}</span>')
# 10 Schluss
B+=sec('en','en','t-z',f'<i class="orb" style="width:420px;height:420px;left:-120px;top:60px;background:var(--yellow);opacity:.35"></i><i class="orb" style="width:360px;height:360px;right:-100px;bottom:100px;background:var(--purple);opacity:.5"></i><h1 class="hq" style="top:150px"><span class="ln a slam" style="{o("en",w["e1"][0])};font-size:110px">Sömmerda</span><span class="ln a slam" style="{o("en",w["e1"][1])};font-size:150px"><em>Drinks.</em></span></h1><p class="sl a up" style="{o("en",w["e1"][2])};top:465px;font-size:28px">{ob("pin","pin")}Lange Straße 64 · Sömmerda<br><span style="font-size:20px">Mo–Sa 12–20 Uhr</span></p><div class="btn a pop" style="{o("en",w["e2"][1])};position:absolute;left:50%;width:380px;margin-left:-190px;top:590px;text-align:center">App öffnen &amp; mitmachen</div><span class="fc a slam" style="{o("en",w["e2"][1])};top:680px;font-size:110px"><span class="wob">{ob("fish")}</span></span><span class="note" style="left:50%;translate:-50% 0;bottom:24px;white-space:nowrap">Screens aus der Demo-Version · Beispieldaten</span>')
add='''
/* ===== V3: Schnitte im 120-BPM-Takt ===== */
.sc { opacity: 1; visibility: hidden; padding: 56px 40px; animation: on calc(var(--d) + .3s) linear var(--s) forwards; }
@keyframes on { 0%, 99.9% { visibility: visible; } 100% { visibility: hidden; } }
.t-l { animation: on calc(var(--d) + .3s) linear var(--s) forwards, tl .26s cubic-bezier(.2, .9, .2, 1) var(--s) both; } @keyframes tl { from { transform: translateX(100%) skewX(-10deg); } to { transform: none; } }
.t-u { animation: on calc(var(--d) + .3s) linear var(--s) forwards, tu .26s cubic-bezier(.2, .9, .2, 1) var(--s) both; } @keyframes tu { from { transform: translateY(100%); } to { transform: none; } }
.t-z { animation: on calc(var(--d) + .3s) linear var(--s) forwards, tz .3s cubic-bezier(.3, .7, .3, 1) var(--s) both; } @keyframes tz { from { clip-path: circle(0 at 50% 50%); } to { clip-path: circle(80% at 50% 50%); } }
#beat { position: absolute; inset: 0; animation: beat .5s ease-out 6.5s infinite; } @keyframes beat { from { transform: scale(1.018); } to { transform: none; } }
.ln { display: block; transform-origin: 0 60%; } .slam { animation-duration: 260ms; } h1 { font-size: 78px; margin-top: 8px; }
h1 em { display: inline; }
.hq { position: absolute; left: 0; right: 0; top: 70px; margin: 0; text-align: center; font-size: 92px; } .hq .ln { transform-origin: 50% 60%; }
.ph { top: 270px; animation: phIn .55s var(--e) calc(var(--s) + var(--o)) both, phDrift 4s ease-in-out calc(var(--s) + .6s) infinite alternate; }
.scr::after { animation-delay: calc(var(--s) + .5s); animation-duration: .9s; } .scr img.a { animation-duration: 260ms; }
.hk { --bg: #9fc24a; --bg2: #2f4a12; } .ih { --bg: #7fae2e; --bg2: #24380c; } .ch2 { --bg: #9fc24a; --bg2: #2f4a12; --ac: #1d2b08; } .hk { --ac: var(--yellow); }
.c0 { --bg: var(--purple); --bg2: #1B0B33; } .ch1 { --bg: #ff6a1f; --bg2: #8a0a10; --ac: var(--yellow); } .ch3 { --bg: var(--purple); --bg2: var(--purple-d); --ac: var(--yellow); } .c4 { --bg: var(--cherry); --bg2: #5a0814; --ac: var(--yellow); } .en { --bg: var(--cherry); --bg2: #4a0612; --ac: var(--yellow); }
.sun { position: absolute; left: 50%; top: 50%; width: 1500px; height: 1500px; margin: -750px; background: repeating-conic-gradient(rgba(255, 255, 255, .1) 0 10deg, transparent 10deg 20deg); animation: ray 20s linear 0s infinite; }
.fish, .fc { position: absolute; left: 0; right: 0; top: 330px; text-align: center; font-size: 270px; line-height: 1; } .fc { top: 370px; font-size: 240px; }
.wob { display: inline-block; animation: wob .5s ease-in-out var(--s) infinite alternate; } @keyframes wob { from { transform: rotate(-9deg) scale(.97); } to { transform: rotate(9deg) scale(1.05); } }
.wob2 { display: inline-block; animation: wob2 .1s linear var(--s) infinite alternate; } @keyframes wob2 { from { transform: translateX(-7px); } to { transform: translateX(7px); } }
.stk { position: absolute; top: 470px; font-size: 54px; animation: stk 1.3s ease-out calc(var(--s) + var(--o)) infinite; opacity: 0; } @keyframes stk { 0% { opacity: 0; transform: none; } 25% { opacity: 1; } 100% { opacity: 0; transform: translate(26px, -210px) rotate(35deg); } }
.pr25 { position: absolute; left: 90px; right: 90px; top: 640px; text-align: center; background: var(--cherry); border-radius: 26px; padding: 14px; font: 84px/1 D; rotate: -4deg; box-shadow: 0 24px 50px -14px #000; }
.ok { position: absolute; inset: 0; z-index: 5; } .okb { position: absolute; inset: 0; background: radial-gradient(circle at 50% 45%, #fff3b0, var(--yellow)); animation: tz .25s ease-out var(--s) both; } .ok .hq { color: var(--ink); text-shadow: none; }
.clk { position: absolute; left: 34px; top: 280px; width: 150px; height: 150px; z-index: 9; display: grid; place-items: center; } .clk svg { position: absolute; inset: 0; rotate: -90deg; } .clk circle { fill: var(--ink); stroke: rgba(255, 255, 255, .2); stroke-width: 9; } .clk .rg { fill: none; stroke: var(--yellow); stroke-dasharray: 264; animation: rg 2.6s linear calc(var(--s) + 1.4s) both; } @keyframes rg { from { stroke-dashoffset: 264; } to { stroke-dashoffset: 0; } } .clk b { position: relative; font: 64px/1 D; }
.nope { position: absolute; left: 24px; z-index: 9; background: #fff; color: var(--ink); border-radius: 16px; padding: 14px 18px; font: 800 26px/1 B; box-shadow: 0 18px 36px -12px #000; } .nope i { position: absolute; left: 8px; right: 8px; top: 50%; height: 7px; margin-top: -3px; border-radius: 9px; background: var(--cherry); rotate: -5deg; transform-origin: 0 50%; animation: strk .22s ease-out calc(var(--s) + var(--o) + .3s) both; } @keyframes strk { from { transform: scaleX(0); } to { transform: none; } }
.fg { position: absolute; right: 46px; font-size: 66px; line-height: 1; z-index: 4; }
.kart { top: 280px; height: 270px; animation-duration: .55s; animation-delay: calc(var(--s) + .05s); } .st::after { animation-duration: 240ms; } .st u { animation-duration: 450ms; animation-delay: calc(var(--s) + var(--o)); } .sum { top: 590px; } .sum div { font-size: 190px; }
#z10 { animation: pop .4s var(--sp) calc(var(--s) + var(--o)) both, fadeO .15s linear calc(var(--s) + 3.35s) forwards; } @keyframes fadeO { to { opacity: 0; } }
.gb { position: absolute; left: 0; right: 0; top: 48px; margin: 0; text-align: center; font-size: 110px; background: none; } .gb em { display: block; font-size: 170px; } .sb > h1:not(.gb) { text-align: center; animation: fadeO .1s linear var(--op) forwards; margin-top: 60px; } .sb > h1:not(.gb) .ln { transform-origin: 50%; }
.rays { animation: ray 24s linear var(--s) infinite, rayIn .4s ease-out var(--op) both; } .r2 { top: 400px; --op: var(--s); } .glow { animation: rayIn .35s ease-out var(--op) both; } .box { animation: bxIn .45s var(--sp) calc(var(--s) + .1s) both, bxSh .45s linear calc(var(--s) + .65s) 2 both; } .lid { animation: lid .5s ease-out var(--op) both; } .it { animation-duration: .7s; animation-delay: calc(var(--op) + var(--o)); } .cf { animation-delay: var(--op); }
.pp { position: absolute; top: 300px; font-size: 165px; line-height: 1; } .pp.l { left: 50px; animation: wob .5s ease-in-out var(--s) infinite alternate; } .pp.r { right: 50px; } .cl, .cr, .spin { animation-duration: 480ms; }
.fire { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(255, 220, 69, .55), transparent 45%); } .fl1 { position: absolute; bottom: 10px; font-size: 110px; animation: flm .5s ease-in-out calc(var(--s) - var(--o)) infinite alternate; transform-origin: 50% 100%; } @keyframes flm { from { transform: scale(.85, .8) rotate(-5deg); } to { transform: scale(1.1, 1.3) rotate(5deg); } }
.face { position: absolute; right: 44px; top: 600px; font-size: 150px; line-height: 1; }
.mb { position: absolute; font-size: 116px; line-height: 1; width: 120px; text-align: center; animation: hop .3s ease-out calc(var(--s) + var(--o)) 2; } @keyframes hop { 40% { transform: translateY(-46px) scale(1.15); filter: brightness(1.5) drop-shadow(0 0 20px #FFDC45); } }
.win { position: absolute; left: 0; right: 0; top: 330px; text-align: center; font-size: 300px; line-height: 1; filter: drop-shadow(0 0 50px #FFDC45); z-index: 5; }
.lk { position: relative; width: 30px; height: 28px; } .lk i { position: absolute; left: 0; top: 0; font-style: normal; } .lk i + i { animation: pop .3s var(--sp) var(--s) both; background: #fff; } .bar i { animation-duration: 1.1s; } 
.ob { display: block; width: 100%; height: auto; filter: drop-shadow(0 26px 26px rgba(0, 0, 0, .42)); } .sp { display: block; background-repeat: no-repeat; animation: spr 1s infinite; } @keyframes spr { from { background-position: 0 0; } to { background-position: 100% 0; } }
.fish { left: 25px; right: 25px; top: 390px; } .fc { left: 130px; right: 130px; top: 350px; } .fc .wob, .fc .wob2, .fish .wob { display: block; } .ch2 .fc { left: 25px; right: 25px; top: 390px; } .en .fc { left: 150px; right: 150px; top: 700px !important; } .ih .fc { left: 105px; right: 105px; top: 320px; }
.fly { position: absolute; left: var(--fx); top: var(--fy); width: 74px; z-index: 6; animation: flyIn .3s ease-out calc(var(--s) + var(--o)) both, flyR var(--fd) ease-in-out calc(var(--s) + var(--o)) infinite alternate; } @keyframes flyIn { from { opacity: 0; } to { opacity: 1; } } @keyframes flyR { 0% { transform: none; } 30% { transform: translate(46px, -52px) rotate(16deg); } 60% { transform: translate(-30px, -24px) rotate(-14deg); } 100% { transform: translate(28px, 40px) rotate(9deg); } } .fly .ob { filter: drop-shadow(0 8px 6px rgba(0, 0, 0, .4)); animation: buz .06s linear infinite alternate; } @keyframes buz { from { transform: translateY(-2px); } to { transform: translateY(2px); } }
.stink { position: absolute; top: 330px; width: 90px; height: 190px; border-radius: 50%; background: radial-gradient(ellipse, rgba(214, 255, 120, .75), rgba(150, 200, 40, .25) 55%, transparent 70%); filter: blur(12px); animation: stnk 1.7s ease-out calc(var(--s) + var(--o)) infinite; opacity: 0; } @keyframes stnk { 0% { opacity: 0; transform: translateY(90px) scale(.5); } 35% { opacity: 1; transform: translate(22px, 10px) scale(.9) skewX(12deg); } 70% { transform: translate(-18px, -60px) scale(1.15) skewX(-12deg); } 100% { opacity: 0; transform: translateY(-140px) scale(1.5); } }
.fg { right: 26px; } .fg .sp { filter: drop-shadow(0 14px 14px rgba(0, 0, 0, .35)); } .dot { display: block; width: 20px; height: 20px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #b6ffd0, #19b75a 60%); box-shadow: 0 0 14px #19d466; }
.st::after { content: ''; inset: -7px; background: url(obj/star.webp) center/118% no-repeat; box-shadow: none; filter: drop-shadow(0 8px 8px rgba(0, 0, 0, .5)); }
.gift { position: absolute; left: 50%; top: 520px; width: 290px; margin-left: -145px; z-index: 4; animation: bxIn .45s var(--sp) calc(var(--s) + .1s) both; } .gift span { display: block; animation: gsh .16s linear calc(var(--s) + .7s) 6 alternate, gpop .5s var(--sp) var(--op) both; } @keyframes gsh { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } } @keyframes gpop { 0% { transform: none; } 30% { transform: scale(1.22, .82); } 60% { transform: scale(.94, 1.1); } 100% { transform: none; } }
.haus { position: absolute; z-index: 9; left: 80px; right: 80px; top: 735px; text-align: center; background: var(--cherry); border-radius: 22px; padding: 12px; font: 56px/1 D; text-transform: uppercase; rotate: -3deg; box-shadow: 0 24px 50px -14px #000; } .it { top: 590px; }
.pp { width: 190px; top: 270px; } .pp.r { width: 172px; top: 252px; } .eq { position: absolute; left: 26px; right: 26px; top: 530px; display: flex; align-items: center; justify-content: space-between; } .eq span { text-align: center; } .eq small { display: block; font: 800 24px/1 B; margin-top: 10px; } .eq b { font: 110px/1 D; color: var(--yellow); }
.drei { position: absolute; inset: 0; z-index: 12; background: radial-gradient(circle at 50% 42%, #1f9d5b, #06301b); animation: tz .25s ease-out var(--s) both; } .drei .hq em { color: var(--yellow); }
.pep { position: absolute; width: 170px; right: -70px; bottom: -90px; } .emb { position: absolute; bottom: 40px; width: 7px; height: 7px; border-radius: 50%; background: #ffd76a; box-shadow: 0 0 12px 3px #ff7a1a; animation: emb 1.4s ease-out calc(var(--s) - var(--o)) infinite; } @keyframes emb { 0% { opacity: 0; transform: none; } 20% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x), -640px) scale(.3); } }
.face { width: 190px; right: 24px; top: 590px; } .mb { width: 122px; } .win { left: 115px; right: 115px; top: 320px; } .s7 .tro { left: 130px; right: 130px; top: 430px; } .ch2 .hq { font-size: 82px; } .pin { display: inline-block; width: 40px; vertical-align: -10px; filter: none; }
.lk i { width: 34px; height: 34px; background: url(obj/lock.webp) 0 0/200% 100%; scale: 1.5; } .lk i + i { background: #fff url(obj/lock.webp) 100% 0/200% 100%; }
@keyframes bar { to { width: 100%; } }
.tro { position: absolute; left: 0; right: 0; top: 480px; text-align: center; font-size: 230px; line-height: 1; z-index: 9; filter: drop-shadow(0 20px 40px rgba(0, 0, 0, .6)); }
/* Untertitel: Lina gelb, Zayn weiß */
.cap { position: absolute; left: 0; right: 0; top: 832px; z-index: 50; text-align: center; visibility: hidden; animation: on var(--d) linear var(--s) forwards; } .cap p { display: inline-block; padding: 12px 20px; border-radius: 18px; background: rgba(20, 6, 12, .88); font: 800 32px/1.15 B; box-shadow: 0 14px 30px -10px rgba(0, 0, 0, .6); } .cap b { display: inline-block; opacity: .45; animation: wrd .14s ease-out var(--t) both; } @keyframes wrd { from { opacity: .45; transform: scale(1); } 60% { transform: scale(1.14); } to { opacity: 1; transform: none; } } .cap.l p { color: var(--yellow); }
.pg { position: absolute; left: 0; top: 0; height: 6px; width: 100%; background: var(--yellow); transform-origin: 0 0; z-index: 60; animation: prog TOTs linear both; }
'''.replace('TOT',str(TOTAL))
open(P+'app-praesentation.html','w').write('<!DOCTYPE html>\n<!-- V3 · 3D-Objekte · erzeugt mit promo/build/build.py -->\n<html lang="de"><head><meta charset="utf-8"><title>Sömmerda Drinks · App-Präsentation</title>\n<style>'+css+add+'</style></head>\n<body><div class="v"><div id="beat">\n'+B+'</div>\n<i class="grain"></i>'+cap+'<i class="pg"></i></div></body></html>\n')
