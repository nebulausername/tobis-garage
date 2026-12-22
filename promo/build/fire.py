import numpy as np
from PIL import Image
rng=np.random.default_rng(3);W,H,N=360,300,20
def noise(px,py,X,Y):
    g=rng.random((py,px));xi=np.floor(X).astype(int);yi=np.floor(Y).astype(int);fx=X-xi;fy=Y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);G=lambda a,b:g[b%py,a%px]
    return (G(xi,yi)*(1-fx)+G(xi+1,yi)*fx)*(1-fy)+(G(xi,yi+1)*(1-fx)+G(xi+1,yi+1)*fx)*fy
x,y=np.meshgrid(np.arange(W)/W,np.arange(H)/H)
S=np.zeros((H,W*N,4),np.uint8)
seeds=[(5,4,1),(10,7,1),(22,14,1),(44,28,1)]
gs=[int(rng.integers(1e9)) for _ in seeds];gw=int(rng.integers(1e9))
for n in range(N):
    t=n/N;h=1-y
    rng=np.random.default_rng(gw);wx=(noise(6,5,x*6,y*3+t*5)-.5)*.16*(h+.2)
    v=0;amp=1;tot=0
    for (px,py,_),s in zip(seeds,gs):
        rng=np.random.default_rng(s);v=v+amp*noise(px,py,(x+wx)*px,y*py*.55+t*py);tot+=amp;amp*=.55
    v=v/tot;f=np.clip((v*1.9-h*1.05-.52)*1.5,0,1)
    r=np.clip(f*2.2,0,1);g=np.clip(f*1.5-.2,0,1)**1.3;b=np.clip(f*1.5-1.05,0,1);al=np.clip(f*2.2,0,1)**1.3*np.clip(h*9+.35,0,1)
    S[:,n*W:(n+1)*W]=(np.dstack([r,g,b,al])*255).astype(np.uint8)
Image.fromarray(S).save('out/fire.webp',quality=82)
