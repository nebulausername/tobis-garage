import React from 'react';import {AbsoluteFill,Audio,Composition,Sequence,continueRender,delayRender,staticFile} from 'remotion';import {C,FPS,SCENES} from './config';import {Grain,IC,Stripes} from './lib';import {S1,S2,S3,S4,S5,S6,S7} from './scenes';
const h=delayRender('fonts');
Promise.all([['Anton','anton-latin-400-normal.woff2','400'],['Inter','inter-latin-wght-normal.woff2','100 900'],['Bricolage','bricolage-grotesque-latin-wght-normal.woff2','200 800']].map(([n,f,w])=>new FontFace(n,`url(${staticFile(f)}) format('woff2')`,{weight:w}).load().then(x=>document.fonts.add(x)))).then(()=>document.fonts.ready).then(()=>continueRender(h));
const CMP=[S1,S2,S3,S4,S5,S6,S7];const L=Object.values(SCENES);const S=L.map((_,i)=>L.slice(0,i).reduce((a,b)=>a+b,0));const TOTAL=L.reduce((a,b)=>a+b,0);
if(TOTAL!==1800)throw new Error('Storyboard-Summe stimmt nicht: '+TOTAL);
export const Film:React.FC=()=><AbsoluteFill style={{background:C.inkX}}><style>{'.sv>svg{width:100%;height:100%;display:block;overflow:visible}*{box-sizing:border-box}'}</style><div style={{position:'absolute'}} dangerouslySetInnerHTML={{__html:IC.defs}}/>
 {CMP.map((X,i)=><Sequence key={i} from={S[i]} durationInFrames={L[i]}><X/></Sequence>)}
 <Stripes at={S[1]} cs={[C.cherry,C.yellow,'#E9C79B']}/><Stripes at={S[2]} cs={[C.ink,C.yellow,C.cherry]} dir={-1}/><Stripes at={S[3]} cs={[C.purple,C.cream,C.yellow]}/><Stripes at={S[4]} cs={[C.cherry,C.cream,C.purple]} dir={-1}/><Stripes at={S[5]} cs={[C.yellow,C.cherry,C.inkX]}/><Stripes at={S[6]} cs={[C.yellow,C.cream,C.cherry]} dir={-1}/>
 <Grain/><Audio src={staticFile('mix.wav')}/></AbsoluteFill>;
export const Root=()=><><Composition id="Launch169" component={Film} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080}/><Composition id="Launch916" component={Film} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920}/></>;
