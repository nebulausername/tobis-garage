import React from 'react';
import {AbsoluteFill,Easing,interpolate,spring,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {C} from './config';import {IC,P} from './assets';
export const A="'Anton'",B="'Bricolage'";
export const io=Easing.bezier(.65,0,.35,1),outE=Easing.bezier(.16,1,.3,1),inE=Easing.bezier(.55,0,.9,.3);
export const lerp=(f:number,a:number[],b:number[],easing=io)=>interpolate(f,a,b,{easing,extrapolateLeft:'clamp',extrapolateRight:'clamp'});
export const sp=(f:number,d=0,damping=14,stiffness=170,mass=.8)=>f<d?0:spring({frame:f-d,fps:60,config:{damping,stiffness,mass}});
export const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const useV=()=>{const {width,height}=useVideoConfig();return height>width};
/** zentriertes Element, x/y ab Bildmitte */
export const At:React.FC<{x?:number;y?:number;s?:number;r?:number;o?:number;z?:number;tf?:string;style?:React.CSSProperties;children?:React.ReactNode}>=({x=0,y=0,s=1,r=0,o=1,z,tf='',style,children})=>
 o<=0||s<=0.001?null:<div style={{position:'absolute',left:'50%',top:'50%',zIndex:z,opacity:Math.min(1,o),transform:`translate(-50%,-50%) translate(${x}px,${y}px) ${tf} rotate(${r}deg) scale(${s})`,...style}}>{children}</div>;
/** Beat-Kick: 120 BPM = alle 30 Frames, alle Szenen starten auf einem Beat */
export const beat=(f:number)=>{const b=((f%30)+30)%30;return b<2?b/2:Math.exp(-(b-2)/6)};
export const Cam:React.FC<{bt?:number;k:[number,number,number,number,number?][];children:React.ReactNode}>=({k,bt=0,children})=>{const f=useCurrentFrame();const t=k.map(a=>a[0]);
 const g=(i:number)=>k.length<2?(k[0][i] as number):lerp(f,t,k.map(a=>(a[i]??0) as number));
 const s=g(1)*(1+f*.00006)*(1+bt*beat(f));return <AbsoluteFill style={{transform:`scale(${s}) translate(${-g(2)+Math.sin(f/41)*3}px,${-g(3)+Math.cos(f/53)*3}px) rotate(${g(4)}deg)`}}>{children}</AbsoluteFill>};
/** Buchstaben fahren maskiert von unten rein, raus nach oben (schneller) */
export const Head:React.FC<{t:string;at:number;out?:number;size:number;color:string;stroke?:string;shadow?:string;st?:number}>=({t,at,out=1e9,size,color,shadow,st=1.6})=>{const f=useCurrentFrame();
 return <div style={{display:'flex',whiteSpace:'pre',fontFamily:A,fontSize:size,lineHeight:1,color,letterSpacing:size*.005}}>
 {[...t].map((c,i)=>{const p=sp(f,at+i*st,15,190,.7),q=lerp(f,[out+i*.7,out+i*.7+16],[0,1],inE);
  return <span key={i} style={{overflow:'hidden',display:'inline-block',padding:`${size*.2}px 0 ${size*.06}px`,margin:`${-size*.2}px 0 ${-size*.06}px`}}><span style={{display:'inline-block',transform:`translateY(${(1-p)*125-q*130}%) rotate(${(1-p)*14}deg)`,transformOrigin:'0 100%',textShadow:shadow}}>{c}</span></span>})}</div>};
export const Fade:React.FC<{at:number;out?:number;children:React.ReactNode;dy?:number}>=({at,out=1e9,children,dy=34})=>{const f=useCurrentFrame();const p=sp(f,at,15),q=lerp(f,[out,out+16],[0,1],inE);
 return <div style={{opacity:Math.min(1,p*1.4)*(1-q),transform:`translateY(${(1-p)*dy-q*30}px) scale(${.94+.06*p})`}}>{children}</div>};
export const Svg:React.FC<{h:string;w:number;hh?:number;style?:React.CSSProperties}>=({h,w,hh,style})=><div className="sv" style={{width:w,height:hh??w,...style}} dangerouslySetInnerHTML={{__html:h}}/>;
export const Prod:React.FC<{id:string;w:number;style?:React.CSSProperties}>=({id,w,style})=><Svg h={P[id].svg} w={w} hh={w*180/140} style={style}/>;
export const Bg:React.FC<{base:string;blobs:[string,number,number,number][];rays?:string;dots?:string}>=({base,blobs,rays,dots})=>{const f=useCurrentFrame();
 return <AbsoluteFill style={{background:base,overflow:'hidden'}}>
  {blobs.map(([c,x,y,r],i)=><div key={i} style={{position:'absolute',left:`${x+Math.sin(f/70+i*2)*3}%`,top:`${y+Math.cos(f/60+i)*4}%`,width:r*2,height:r*2,margin:-r,background:`radial-gradient(closest-side,${c},transparent)`}}/>)}
  {rays&&<div style={{position:'absolute',left:'50%',top:'50%',width:2900,height:2900,margin:-1450,transform:`rotate(${f*.12}deg)`,background:`repeating-conic-gradient(${rays} 0 9deg,transparent 9deg 18deg)`,maskImage:'radial-gradient(closest-side,transparent 8%,#000 40%,transparent)'}}/>}
  {dots&&<div style={{position:'absolute',inset:-60,backgroundImage:`radial-gradient(${dots} 2px,transparent 2.6px)`,backgroundSize:'46px 46px',backgroundPosition:`${f*.2}px ${f*.12}px`}}/>}
 </AbsoluteFill>};
export const Grain=()=>{const f=useCurrentFrame();const k=Math.floor(f/2);return <AbsoluteFill style={{pointerEvents:'none',opacity:.05,mixBlendMode:'overlay',backgroundImage:`url(${staticFile('noise.png')})`,backgroundPosition:`${rnd(k)*300}px ${rnd(k+9)*300}px`}}/>};
export const Dust:React.FC<{n?:number;c?:string}>=({n=26,c='#fff'})=>{const f=useCurrentFrame();return <AbsoluteFill>{Array.from({length:n},(_,i)=>{const d=.3+rnd(i)*.9;return <div key={i} style={{position:'absolute',left:`${rnd(i+40)*104-2}%`,top:`${(((rnd(i+80)*110-f*.045*d)%110)+110)%110-5}%`,width:3+6*d,height:3+6*d,borderRadius:99,background:c,opacity:(.12+.3*rnd(i+7))*(.6+.4*Math.sin(f/18+i))}}/>})}</AbsoluteFill>};
export const Confetti:React.FC<{at:number;n?:number;x?:number;y?:number;pow?:number}>=({at,n=90,x=0,y=0,pow=1})=>{const f=useCurrentFrame()-at;if(f<0||f>200)return null;const cs=[C.yellow,C.cherry,C.pink,C.mint,'#8B6BFF','#fff'];
 return <>{Array.from({length:n},(_,i)=>{const a=-Math.PI/2+(rnd(i)-.5)*3.6,v=(500+rnd(i+200)*1250)*pow,t=f/60,dr=(1-Math.exp(-2.6*t))/2.6;const px=x+Math.cos(a)*v*dr*1.5,py=y+Math.sin(a)*v*dr*1.25+330*t*t;
  return <div key={i} style={{position:'absolute',left:'50%',top:'50%',width:14+rnd(i+3)*14,height:9+rnd(i+5)*12,borderRadius:i%4===0?99:3,background:cs[i%6],opacity:lerp(f,[120,190],[1,0]),transform:`translate(${px}px,${py}px) rotate(${rnd(i)*360+f*(4+rnd(i+1)*9)*(i%2?1:-1)}deg) scaleY(${Math.cos(f/7+i)})`}}/>})}</>};
export const Ring:React.FC<{at:number;x?:number;y?:number;c:string;r?:number;w?:number}>=({at,x=0,y=0,c,r=520,w=26})=>{const f=useCurrentFrame();const p=lerp(f,[at,at+34],[0,1],outE);if(f<at||p>=1)return null;return <At x={x} y={y}><div style={{width:r*2*p,height:r*2*p,borderRadius:'50%',border:`${w*(1-p)+.5}px solid ${c}`,opacity:1-p*.6}}/></At>};
/** Finger-Tipp: läuft im Bogen, landet mit kleinem Überschwinger */
export const Finger:React.FC<{from:[number,number];to:[number,number];at:number;tap:number;out:number}>=({from,to,at,tap,out})=>{const f=useCurrentFrame();if(f<at)return null;
 const p=lerp(f,[at,tap-8],[0,1],Easing.bezier(.6,0,.2,1.12));const dx=to[0]-from[0],dy=to[1]-from[1],cx=(from[0]+to[0])/2-dy*.15,cy=(from[1]+to[1])/2+dx*.15,q=1-p;
 const x=q*q*from[0]+2*q*p*cx+p*p*to[0],y=q*q*from[1]+2*q*p*cy+p*p*to[1];const pr=lerp(f,[tap-5,tap,tap+7],[1,.72,1]);const r=lerp(f,[tap,tap+26],[0,1],outE);
 return <div style={{position:'absolute',left:x,top:y,opacity:lerp(f,[at,at+8,out,out+10],[0,1,1,0]),zIndex:99}}>
  {r>0&&r<1&&<div style={{position:'absolute',width:130*r,height:130*r,margin:-65*r,borderRadius:99,border:`${7*(1-r)}px solid ${C.yellow}`}}/>}
  <div style={{width:46,height:46,margin:-23,borderRadius:99,background:'rgba(255,255,255,.55)',border:'3px solid #fff',boxShadow:'0 8px 20px rgba(0,0,0,.4),inset 0 0 0 2px rgba(34,14,24,.25)',transform:`scale(${pr})`}}/></div>};
/** Schräge Farbbahnen, komplett deckend genau am Schnitt (at) */
export const Stripes:React.FC<{at:number;cs:string[];dir?:1|-1}>=({at,cs,dir=1})=>{const f=useCurrentFrame();if(f<at-26||f>at+32)return null;
 return <AbsoluteFill style={{overflow:'hidden'}}>{cs.map((c,i)=>{const a=lerp(f,[at-25+i*4,at-5+i*2],[-170,0],Easing.bezier(.5,0,.2,1)),b=lerp(f,[at+2+(cs.length-1-i)*4,at+20+(cs.length-1-i)*3],[0,170],Easing.bezier(.6,0,.5,1));
  return <div key={i} style={{position:'absolute',left:'-30%',width:'160%',top:'-5%',height:'110%',background:c,transform:`translateX(${dir*(a+b)*.8}%) skewX(${-14*dir}deg)`}}/>})}
  <At s={lerp(f,[at-14,at-1],[0,1],outE)*lerp(f,[at+5,at+16],[1,0],inE)} r={(f-at)*9*dir}><svg width="420" height="420" viewBox="-15 -15 30 30"><circle r="13" fill={C.cherry} stroke={C.ink} strokeWidth="1.300"/><circle r="11" fill="none" stroke={C.cream} strokeWidth="1"/><path transform="translate(-33 -28)" d="M33 19.600l2.200 5 5.400.5-4.100 3.600 1.200 5.300-4.700-2.800-4.700 2.800 1.200-5.300-4.100-3.600 5.400-.5z" fill={C.yellow} stroke={C.ink} strokeWidth=".5"/></svg></At></AbsoluteFill>};
/** Wortmarke; Teile bauen sich einzeln auf */
export const Logo:React.FC<{w:number;at?:number;dark?:boolean;card?:boolean}>=({w,at=-999,dark})=>{const f=useCurrentFrame();const fg=dark?C.ink:C.cream,hi=dark?C.cherry:C.yellow;
 const L=(t:string,x:number,tl:number,i:number,c:string)=>{const p=sp(f,at+i,13,190,.7);return <g key={x} style={{transform:`translateY(${(1-p)*46}px)`,opacity:Math.min(1,p*2)}}><text x={x} y="41" textLength={tl} lengthAdjust="spacingAndGlyphs" fill={c}>{t}</text></g>};
 const o=sp(f,at+4,10,150,.9),s=sp(f,at+34,9,200,.6);
 return <svg viewBox="0 -2 246 48" width={w} height={w*48/246} style={{overflow:'visible',display:'block'}}><defs><radialGradient id="lgO" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FF8BB0"/><stop offset=".45" stopColor="#FF3F6C"/><stop offset="1" stopColor="#C0122F"/></radialGradient></defs>
 <g fontFamily="Anton" fontSize="34">{L('S',1,17,0,fg)}
 <g style={{transform:`translate(33px,28px) scale(${o}) rotate(${(1-o)*-260}deg) translate(-33px,-28px)`}}><circle cx="33" cy="28" r="12.5" fill="url(#lgO)" stroke={fg} strokeWidth="2.2"/><path d="M33 19.6l2.2 5 5.4.5-4.1 3.6 1.2 5.3-4.7-2.8-4.7 2.8 1.2-5.3-4.1-3.6 5.4-.5z" fill={C.yellow} stroke={C.cream} strokeWidth="1.2" strokeLinejoin="round"/><path d="M25.8 21.4a10.4 10.4 0 0 1 5-3.4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity=".7"/></g>
 {[27.6,38.4].map((x,i)=>{const p=sp(f,at+16+i*4,9,220,.6);return <circle key={x} cx={x} cy={7.6-(1-p)*20} r={2.7*Math.min(1,p)} fill={fg}/>})}
 {L('MMERDA',48,94,8,fg)}{L('DRINKS',150,80,14,hi)}</g>
 <g style={{transform:`translate(237px,10px) scale(${s}) rotate(${(1-s)*180}deg) translate(-237px,-10px)`}}><path d="M237 3c.7 4.3 2.7 6.3 7 7-4.3.7-6.3 2.7-7 7-.7-4.3-2.7-6.3-7-7 4.3-.7 6.3-2.7 7-7z" fill={C.yellow} stroke={fg} strokeWidth="1.2" strokeLinejoin="round"/></g></svg>};
export const Arrow:React.FC<{s:number;c?:string}>=({s,c='currentColor'})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>;
export const Heart:React.FC<{s:number;on?:boolean}>=({s,on})=><svg width={s} height={s} viewBox="0 0 24 24" fill={on?C.cherry:'none'} stroke={C.ink} strokeWidth="2" strokeLinejoin="round"><path d="M12 20.5C5 15.500 3 12 3 8.700 3 6 5 4 7.500 4 9.500 4 11.200 5.200 12 7c.8-1.800 2.500-3 4.500-3C19 4 21 6 21 8.700c0 3.300-2 6.800-9 11.800z"/></svg>;
export const de=(n:number)=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'.');
export {IC,P};
