import json,subprocess
t=json.load(open('tl.json')); SC=t['SC']; W=t['W']; T=t['T']
I=[];F=[];V=[];X=[]
def add(f,st,vol=1,tp=1,L=None):
    n=len(I)//2; I.extend(['-i',f]); at=f'atempo={tp},' if tp!=1 else ''
    F.append(f'[{n}:a]{at}aresample=44100,aformat=channel_layouts=stereo,volume={vol},adelay={int(st*1000)}:all=1[x{n}]'); L.append(f'[x{n}]')
for f,st,tp in t['VO']: add(f+'.mp3',st,1,tp,V)
for k,(s,d) in SC.items():
    if s: add('sfx_whoosh.mp3',max(0,s-.12),.3,1,X)
add('sfx_squish.mp3',W['h1'][2]-.05,.5,1,X); add('sfx_squish.mp3',W['c2'][8],.5,1,X)
for i in range(5): add('sfx_stamp.mp3',W['s4'][2]+i*.28,.55,1,X)
for x in [W['s4'][9]-.1,W['s5'][5]+.2,W['s5'][8]+.2,W['s5'][12],W['c2'][19],W['s7'][3]+.2]: add('sfx_coin.mp3',x,.45,1,X)
add('sfx_box.mp3',W['b2'][3]-.1,.6,1,X); add('sfx_box.mp3',W['c2'][16],.35,1,X)
for x in [W['s1'][6],W['s2'][1],W['s2'][3]+.3,W['s2'][5]+.3,W['s3'][6],W['c3'][7],W['e2'][1]]: add('sfx_pop.mp3',x,.5,1,X)
n=len(I)//2; I+=['-i','music.mp3']
F.append(f'{"".join(V)}amix={len(V)}:normalize=0,apad=whole_dur={T}[v]'); F.append(f'{"".join(X)}amix={len(X)}:normalize=0,apad=whole_dur={T}[x]')
F.append(f'[{n}:a]atrim=start=1.74,asetpts=PTS-STARTPTS,volume=0.62,apad=whole_dur={T},atrim=0:{T},afade=t=out:st={T-.8}:d=0.8[m]')
F.append('[v]asplit[v1][v2];[m][v2]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=220[md];[md][x][v1]amix=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:%s[o]'%T)
subprocess.run(['ffmpeg','-v','error','-y',*I,'-filter_complex',';'.join(F),'-map','[o]','-ar','44100','mix.wav'],check=True)
