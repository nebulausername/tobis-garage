(async()=>{const t=require('topojson-client'),{geoContains}=await import('d3-geo');const w=require('world-atlas/land-110m.json');const land=t.feature(w,w.objects.land);const o=[];
for(let la=-58;la<=82;la+=2.6){const n=Math.max(1,Math.round(360/2.6*Math.cos(la*Math.PI/180)));for(let i=0;i<n;i++){const lo=-180+360*i/n;if(geoContains(land,[lo,la]))o.push([+lo.toFixed(1),+la.toFixed(1)])}}
require('fs').writeFileSync('src/land.ts','export const LAND:[number,number][]='+JSON.stringify(o)+';');console.log(o.length,'Punkte')})()
