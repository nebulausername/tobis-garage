import subprocess,sys,numpy as np
for p in sys.argv[1:]:
    w,h=(96,54) if '169' in p or '16x9' in p else (54,96)
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-vf',f'scale={w}:{h}:flags=area','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w).astype(float)
    bad=[]
    for n in (1,2,3):
        for i in range(1,len(a)-n):
            x,y=a[i-1],a[i+n]
            if abs(x-y).mean()>5: continue
            for j in range(i,i+n):
                d=np.minimum(abs(a[j]-x),abs(a[j]-y))-abs(x-y)
                if (d>10).mean()>.04: bad.append(j)
    print(p,len(a),'Bilder, Ausreisser:',sorted(set(bad)))
