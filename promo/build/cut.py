from PIL import Image,ImageFilter;import numpy as np;from scipy.ndimage import binary_fill_holes,binary_erosion
from rembg import remove,new_session
S=new_session('isnet-general-use');im=Image.open('obj/sheet.png').convert('RGB');W=im.width//4
N='fish chip pepper parcel sick smirk hot yuck cool party trophy gift can gummy fly ramen'.split()
for i,n in enumerate(N):
    c=im.crop((i%4*W,i//4*W-(8 if i//4==0 else 0),i%4*W+W,i//4*W+W)) if 0 else im.crop((i%4*W,i//4*W,i%4*W+W,i//4*W+W))
    big=c.resize((1024,1024),Image.LANCZOS);a=np.asarray(remove(big,session=S,only_mask=True)).astype(float)/255
    a=np.clip((a-.12)/.78,0,1);a=np.where(binary_fill_holes(a>.5),np.maximum(a,binary_erosion(binary_fill_holes(a>.5),iterations=3)),a) if n not in('trophy','gummy','fly') else a;p=np.asarray(big).astype(float);bg=np.median(np.r_[p[:20].reshape(-1,3),p[-20:].reshape(-1,3)],0)
    q=np.where(a[...,None]>.02,(p-bg*(1-a[...,None]))/np.maximum(a[...,None],.02),p).clip(0,255)
    o=Image.fromarray(np.dstack([q,a*255]).astype(np.uint8));o=o.crop(o.getchannel('A').point(lambda v:255*(v>20)).getbbox());o=o.filter(ImageFilter.UnsharpMask(2,60,2));o.save(f'b3/out/{n}.webp',quality=90);print(n,o.size,end=' ')
