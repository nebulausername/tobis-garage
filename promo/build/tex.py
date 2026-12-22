from PIL import Image,ImageDraw
import math
def star(d,x,y,r,c): d.polygon([(x+math.sin(i*math.pi/5)*(r if i%2==0 else r*.382),y-math.cos(i*math.pi/5)*(r if i%2==0 else r*.382)) for i in range(10)],fill=c)
j=Image.new('RGB',(1200,800),'#fff');d=ImageDraw.Draw(j);d.ellipse((360,160,840,640),fill='#BC002D');j.save('flagjp_t.png')
u=Image.new('RGB',(1200,800),'#fff');d=ImageDraw.Draw(u);h=800/13
for i in range(0,13,2):d.rectangle((0,i*h,1200,(i+1)*h),fill='#B22234')
d.rectangle((0,0,520,7*h),fill='#3C3B6E')
for r in range(9):
    for c in range(6 if r%2==0 else 5):star(d,43+c*87+(43 if r%2 else 0),45+r*42.5,17,'#fff')
u.save('flagus_t.png')
S=2;k=Image.new('RGBA',(1200*S,800*S),'#fff');a=math.degrees(math.atan2(2,3));cx,cy=600*S,400*S;R=200*S
t=Image.new('RGBA',k.size,(0,0,0,0));d=ImageDraw.Draw(t);b=(cx-R,cy-R,cx+R,cy+R)
d.pieslice(b,180,360,fill='#CD2E3A');d.pieslice(b,0,180,fill='#0047A0')
d.ellipse((cx-R,cy-R/2,cx,cy+R/2),fill='#CD2E3A');d.ellipse((cx,cy-R/2,cx+R,cy+R/2),fill='#0047A0')
k.alpha_composite(t.rotate(-a,resample=Image.BICUBIC,center=(cx,cy)))
def tri(p,sx,sy):
    g=Image.new('RGBA',(200*S,134*S),(0,0,0,0));e=ImageDraw.Draw(g)
    for i,f in enumerate(p):
        y=i*50*S
        if f:e.rectangle((0,y,200*S,y+33*S),fill='#000')
        else:e.rectangle((0,y,91*S,y+33*S),fill='#000');e.rectangle((109*S,y,200*S,y+33*S),fill='#000')
    ang=90-a if sx*sy>0 else -(90-a); 
    g=g.rotate(ang,expand=True,resample=Image.BICUBIC);l=366*S;x=cx+sx*l*math.cos(math.radians(a));y=cy+sy*l*math.sin(math.radians(a));k.alpha_composite(g,(int(x-g.width/2),int(y-g.height/2)))
tri((1,1,1),-1,-1);tri((0,1,0),1,-1);tri((1,0,1),-1,1);tri((0,0,0),1,1)
k.convert('RGB').resize((1200,800)).save('flagkr_t.png')
