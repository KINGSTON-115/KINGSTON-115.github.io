// An engraved landscape for Field Notes. The book and sails move separately in CSS.
import sharp from 'sharp';
import { entries } from './notebook-data.mjs';

import { fileURLToPath } from 'node:url';
const asset = name => fileURLToPath(new URL('../assets/' + name + '.webp', import.meta.url));
let seed = 1458;
const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const n = x => Math.round(x*10)/10;
const many = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('');
const stroke = (d, color, width, opacity) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${n(opacity)}"/>`;
const star = r => `M0 -${r}Q0 0 ${r*.72} 0Q0 0 0 ${r}Q0 0 -${r*.72} 0Q0 0 0 -${r}`;
const stars = many(950,i=>{
  const x=n(rand()*1440),y=n(rand()*312);
  return i%29 ? `<circle cx="${x}" cy="${y}" r="${n(.15+rand()**3*.94)}" opacity="${n(.26+rand()*.65)}"/>` :
    `<path transform="translate(${x} ${y})" d="${star(n(2+rand()*5))}"/>`;
});
const halos = [82,86,114,129,132,181,242].map((r,i)=>`<circle r="${r}" opacity="${i<4?.5:.24}"/>`).join('');
const ticks = many(180,i=>`<path transform="rotate(${2*i})" d="M0 -129v${i%5?3:8}"/>`);
const clouds = [[1230,191,1],[928,247,.74],[1178,249,.58],[734,226,.45],[1410,122,.56],[497,299,.7]].map(([x,y,k])=>
  `<g transform="translate(${x} ${y}) scale(${k})">${many(12,i=>stroke(`M-76 ${i*.9}h190q20 0 35 -11t37 -11h50q14 0 25 -8t33 -9h131`,'#ffdfa0',.65,.58-i*.035))}</g>`).join('');

// Subdivide each skyline, then hatch the facets on the side facing the moon.
function ridge(points,fill,light,density) {
  let outline='',shading='';
  for(let j=1;j<points.length;j++){
    const [x0,y0]=points[j-1], [x1,y1]=points[j];
    const count=Math.ceil((x1-x0)/1.45);
    const face=(y1-y0)*(x0<1124?1:-1)>0;
    let dy=0;
    for(let i=0;i<count;i++){
      const t=i/count,x=n(x0+t*(x1-x0));
      dy=dy*.88+(rand()-.5)*4;
      const y=n(y0+(y1-y0)*t+dy*Math.sin(Math.PI*t));
      outline+=`L${x} ${y}`;
      if(rand()<density) {
        const direction=x<1124?1:-1;
        const len=(face?34:21)*(1+rand()*1.5);
        shading+=stroke(`M${x} ${y}l${n(direction*len*(face?.29:-.72))} ${n(len)}`,light,n(.4+rand()*.9),rand()*(face?.45:.15));
      }
    }
  }
  const d='M0 330'+outline+'L1440 330Z';
  return `<clipPath id="ridge${fill.slice(1)}"><path d="${d}"/></clipPath><path fill="${fill}" d="${d}"/><g clip-path="url(#ridge${fill.slice(1)})">${shading}</g>${stroke(d,light,.75,.65)}`;
}
const mountains = [
  ridge([[0,161],[250,309],[517,312],[655,272],[689,293],[791,213],[846,261],[889,239],[941,283],[978,256],[1012,277],[1068,250],[1114,284],[1171,230],[1194,250],[1266,184],[1340,245],[1440,148]],'#405766','#ffda9c',.87),
  ridge([[0,100],[66,188],[133,176],[237,296],[430,321],[640,300],[742,236],[761,258],[782,246],[871,298],[919,269],[1054,316],[1150,284],[1168,295],[1260,228],[1281,248],[1368,152],[1405,193],[1440,160]],'#143750','#9ec1ba',.98),
  ridge([[0,194],[60,168],[160,273],[301,320],[520,320],[663,280],[702,254],[805,316],[843,288],[932,319],[1142,325],[1247,293],[1350,218],[1389,248],[1440,196]],'#09283c','#7898a4',.73),
].join('');
function pines(x0,x1,h,color) {
  return `<g fill="${color}">${many(Math.abs(x1-x0)*1.2,()=>{
    const u=rand(),x=n(x1+(x0-x1)*u),k=n((.2+u*u*h)*(.4+rand()*.9));
    return `<path transform="translate(${x} 325) scale(${k})" d="M0 -19L-1.2 -13L-.6 -13.4L-2.3 -8L-1 -9L-3.2 -3L-1.8 -4L-4 0H4L1.8 -4L3.2 -3L1 -9L2.3 -8L.6 -13.4L1.2 -13Z"/>`;
  })}</g>`;
}
const water = many(2700,i=>{
  const y=rand()**1.6,x=i%4?n(rand()*1440):n(1124+(rand()-.5)*(48+y*260));
  const glow=Math.abs(x-1124)<(24+y*119)*rand();
  return stroke(`M${x} ${n(323+y*157)}h${n((1+rand()*26)*(.4+y))}`,glow?'#ffe39f':'#7fc7d7',n(.32+rand()*.96),(.15+rand()*.8)*(glow?1:.44));
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2880" height="960" viewBox="0 0 1440 480">
<defs>
  <radialGradient id="sky" cx="78%" cy="70%" r="75%" gradientTransform="translate(0 .41) scale(1 .42)"><stop stop-color="#fcbd72"/><stop offset=".18" stop-color="#3d8290"/><stop offset=".45" stop-color="#184364"/><stop offset="1" stop-color="#081727"/></radialGradient>
  <radialGradient id="mist"><stop stop-color="#ffe294" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd381" stop-opacity=".35"/><stop offset="1" stop-color="#ffca82" stop-opacity="0"/></radialGradient>
  <linearGradient id="moon" x2="0" y2="1"><stop stop-color="#fffad5"/><stop offset="1" stop-color="#ffcb78"/></linearGradient>
  <linearGradient id="lake" x2="0" y2="1"><stop stop-color="#387381"/><stop offset=".36" stop-color="#15415a"/><stop offset="1" stop-color="#071521"/></linearGradient>
</defs>
<path fill="url(#sky)" d="M0 0H1440V480H0Z"/><g fill="#ffe6ba">${stars}</g>
<g transform="translate(1124 202)"><circle r="208" fill="url(#mist)"/><g fill="none" stroke="#ffdfa0" stroke-width=".7">${halos}${ticks}</g><circle r="75" fill="url(#moon)"/></g>
${clouds}${mountains}${pines(1440,1171,6,'#071c2c')}${pines(0,320,9,'#071c2c')}${pines(653,902,1.6,'#071c2c')}
<path fill="url(#lake)" d="M0 322H1440V480H0Z"/><ellipse cx="1124" cy="323" rx="138" ry="192" fill="url(#mist)" opacity=".67"/>${water}
<path fill="#071521" d="M0 315Q147 323 284 346T582 382L696 430L0 480ZM1440 317Q1417 339 1301 350L1223 368L1440 359Z"/>
</svg>`;
await sharp(Buffer.from(svg)).webp({quality:91}).toFile(asset('notes-lake'));
// Only fetch full-size prints after opening a page.
for(const {cover} of entries) {
  await sharp(asset(cover)).resize(496,280).webp({quality:86}).toFile(asset('notes-'+cover));
}
