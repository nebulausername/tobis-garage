import json,subprocess,base64,sys
from concurrent.futures import ThreadPoolExecutor
L='t0Y4hGP9K8xPIGau5ZuH'; Z='XcorKvP1KdIM2TL5vtZ1'
lines=[('h1',Z,'[mischievous] Würdest du DEN hier essen? Für fünfundzwanzig Euro?'),
('h2',L,'[disgusted] Iiih, nein! [short pause] [playful] Okay... doch.'),
('s1',Z,'[confident] Willkommen bei Sömmerda Drinks. Dein Laden, jetzt als App!'),
('s2',L,'[upbeat] Club-Karte? Dreißig Sekunden. Kein Passwort. Kein Formular.'),
('s3',Z,'[excited] Japan! Korea! USA! Und du siehst live, was da ist.'),
('s4',L,'[excited] Zehn Euro, ein Stempel. Und jeder Stempel bringt dir einen Euro!'),
('b1',Z,'[curious] Und wenn die Karte voll ist?'),
('b2',L,'[very excited] Dann gibt\'s was gratis! Geht aufs Haus!'),
('s5',Z,'[confident] Dein Kumpel lädt dich ein? Zum ersten Stempel zwei Euro drauf. Macht drei Euro!'),
('c1',L,'[curious] Und freitags?'),
('c2',Z,'[intense] Wird\'s wild! Der schärfste Chip der Welt. Der stinkendste Fisch der Welt. Oder: Errate die richtige Box! Bis zu fünfundzwanzig Euro!'),
('c3',L,'[playful] Neue Challenges? Frag an! Sind genug dabei, geht\'s los.'),
('s7',Z,'[confident] Punkte sammeln, aufsteigen, ab an die Wand!'),
('e1',L,'[warm] Sömmerda Drinks. Lange Straße vierundsechzig.'),
('e2',Z,'[mischievous] Und? Traust du dich?')]
H=['-H','xi-api-key: proxy-injected']
def g(x):
    k,v,t=x
    r=subprocess.run(['curl','-s',*H,'-H','Content-Type: application/json','-d',json.dumps({'text':t,'model_id':'eleven_v3','voice_settings':{'stability':0.5}}),f'https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128'],capture_output=True,text=True).stdout
    try: open(k+'.mp3','wb').write(base64.b64decode(json.loads(r)['audio_base64']))
    except Exception: return k+' FEHLER '+r[:200]
    s=json.loads(subprocess.run(['curl','-s',*H,'-F','model_id=scribe_v1','-F','language_code=de','-F','timestamps_granularity=word','-F','file=@'+k+'.mp3','https://api.elevenlabs.io/v1/speech-to-text'],capture_output=True,text=True).stdout)
    w=[(a['text'],a['start'],a['end']) for a in s.get('words',[]) if a['type']=='word']; json.dump(w,open(k+'.json','w'))
    return k+' '+' '.join(f'{a}@{b:.2f}' for a,b,c in w)+f' |{w[-1][2]:.2f}'
sel=sys.argv[1:]
with ThreadPoolExecutor(3) as e:
    for r in e.map(g,[l for l in lines if not sel or l[0] in sel]): print(r)
