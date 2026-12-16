// Hand-drawn compositions, rendered once at build time. All texture, stipple,
// hatching, and landscape silhouettes are seeded; no randomness at page load.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { spreads } from './print-composition.mjs';

const { abs, cos, sin, PI } = Math;
const n = x => Number(x.toFixed(2));
const many = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');
const rect = (x,y,w,h,c,o=1) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${c}" opacity="${o}"/>`;
const dot = (x,y,r,c,o=1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" opacity="${o}"/>`;
const fill = (d,c,o=1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
const ink = (d,c,w=1,o=1,extra='') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" ${extra}/>`;
const line = (a,b,x,y,c,w=1,o=1) => ink(`M${n(a)} ${n(b)}L${n(x)} ${n(y)}`,c,w,o);
const group = (transform,art,o=1) => `<g transform="${transform}" opacity="${o}">${art}</g>`;
const move = (x,y,art,o=1) => group(`translate(${n(x)} ${n(y)})`,art,o);
const stops = colors => colors.map((c,i)=>`<stop offset="${n(i/(colors.length-1))}" stop-color="${c}"/>`).join('');
const wash = (id,colors,dir='y') => `<linearGradient id="${id}" x2="${dir==='x'?1:0}" y2="${dir==='y'?1:0}">${stops(colors)}</linearGradient>`;
const glow = (id,c) => `<radialGradient id="${id}"><stop stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const haze = (x,y,w,h,id,o) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#${id})" opacity="${o}"/>`;
const url = id => `url(#${id})`;
const hatch = (id,c,tilt,gap,weight=1) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${gap}" height="${gap}" patternTransform="rotate(${tilt})"><path d="M1 0V${gap}" stroke="${c}" stroke-width="${weight}"/></pattern>`;
const ring = (x,y,r,c,w=1,o=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" opacity="${o}" stroke-width="${w}"/>`;
const defs = `<defs>${glow('gold','#ffc365')}${glow('shade','#080f16')}${glow('azure','#5abdc8')}${hatch('ivory','#ffebbc',42,4)}${hatch('cut','#081722',-53,4)}${hatch('cross','#f9cca2',-48,7)}</defs>`;
function random(seed) {
  return (low=0,high=1) => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return low+(high-low)*seed/4294967296;
  };
}
function etchedCloud(x,y,s,tone,light,opacity) {
  const arch = 'M-188 0Q-159 -6 -131 -7C-136 -23 -113 -40 -93 -30C-95 -69 -56 -91 -24 -73C-7 -143 99 -123 89 -56C121 -73 149 -49 146 -24C178 -31 189 -17 198 -8L246 0Z';
  return group(`translate(${x} ${y}) scale(${s})`,fill(arch,tone)+fill(arch,url('ivory'),.18)+
    ink(arch,light,1.6,.85)+many(10,i=>ink(`M${-122+i*7} ${-2-i*2.6}h${319-i*18}`,light,.85,.55))+
    ink('M-94 -31Q-86 -76 -38 -68M-26 -70C-12 -115 67 -129 83 -61M-35 -36C14 -80 78 -56 63 -29M92 -41Q118 -64 136 -24',light,1.2,.65),opacity);
}
function relay({strand}) {
  const r = random(63), copper='#ecac69', blue='#bce6f3';
  let art = `<defs>${wash('pcb',['#58321b','#28372a','#152a29','#1c3444','#163054','#204660','#287786'],'x')}</defs>`+rect(0,0,1600,500,url('pcb'));
  art += haze(208,385,460,450,'gold',.33)+haze(1440,50,520,370,'azure',.43);
  // A silk screen of vias and parallel copper pours becomes a halftone sky.
  art += many(41,j=>many(134,i=>{
    const x=i*12,y=j*12;
    const a=(sin(x/124+y/45)+1)*.5;
    return dot(x,y,n(.45+a*1.25),x<791?copper:blue,.23);
  }));
  for(const [x,y,k] of [[0,0,1],[0,500,-1]]) {
    art += group(`translate(${x} ${y}) scale(1 ${k})`,many(20,i=>{
      const offset=i*9, run=70+offset*.42, rise=145-offset*.6, via=run+rise+35+(i%6)*27;
      const d=`M-10 ${35+offset}H${run}l${rise} ${rise}H${via}`;
      return ink(d,copper,i%4===0?3.6:1.5,.68)+dot(via,35+offset+rise,4,copper,.8)+dot(via,35+offset+rise,2,'#282822');
    }));
  }
  art += many(22,i=>{
    const y=56+i*17, x=540+sin(i*.65)*42;
    const d=`M${x-260} ${y+62}H${x}l62 -62H${713+cos(i)*32}l33 33h${n(r(15,65))}`;
    return ink(d,copper,i%5?1.5:4,.49)+dot(x,y+62,3.5,copper,.7);
  });
  art += many(9,i=>{
    const x = [67,198,237,580,710,771,141,628,442][i], y=[235,65,421,56,389,129,367,449,69][i];
    return ring(x,y,20,copper,1,.48)+ring(x,y,14,copper,4,.68)+dot(x,y,6,'#091c1a')+ring(x,y,6,copper,1,.7);
  });
  art += haze(413,226,381,315,'shade',.96);
  for(const [x,y,s] of [[1254,133,1.4],[1506,154,.96],[975,188,.79],[1695,235,1.35],[1174,426,1.68],[1517,455,1.42],[891,404,.72]]){
    art+=etchedCloud(x,y,s,'#316989','#98d7db',.8);
  }
  art+=many(130,i=>{
    const x=r(793,1640),y=r(10,476),size=r(.6,2.1);
    return line(x,y,x+r(11,165),y,blue,n(size),n(r(.08,.28)));
  });
  art+=haze(1197,227,416,320,'shade',.98);
  art+=many(215,i=>{
    const x=r(718,1000),y=r(18,475),w=r(2,11);
    return rect(x,y,w,w,x<848?copper:blue,n(r(.12,.81)));
  });
  art+=many(6,i=>move(0,(i-3)*10,ink(strand,i<3?copper:blue,i===3?1:1.3,.52)));
  return art;
}
function birds(x,y,r,count,scale,color) {
  return many(count,i=>{
    const a=i*31, s=n(r(.35,1.2)*scale);
    return group(`translate(${x+a} ${n(y+sin(i*1.6)*12+r(-8,8))}) scale(${s}) rotate(${n(r(-18,12))})`,fill('M-15 -5Q-6 -6 0 0Q6 -9 15 -8Q7 -6 0 4Q-6 -3 -15 -5Z',color));
  });
}
function ridge(r,y,amp,freq,color,shade,phase) {
  let noise=0;
  const pts=Array.from({length:405},(_,i)=>{
    const x=4*i-8;
    noise=noise*.85+r(-2.6,2.6);
    return [x,n(y+noise+amp*(.72*sin(x/freq+phase)+.19*sin(x/21+phase)+.12*cos(x/12)+.07*cos(x/6)))];
  });
  const d=`M${pts.join(' ')}L1610 510H-10Z`;
  return fill(d,color)+fill(d,url('cut'),.17)+pts.map(([x,y],i)=>{
    const downhill=(pts[i+1]?.[1]??y)-y;
    return downhill>0?line(x,y,x-r(7,26),y+r(15,66),shade,n(r(1,3)),.33):'';
  }).join('');
}
function orbit({strand}) {
  const r=random(131), milk='#ffedcd';
  let art=`<defs>${wash('sky',['#10112d','#20204b','#495883','#e78b71','#ffcf8c'])}</defs>`;
  art+=rect(0,0,1600,500,url('sky'))+haze(1360,340,795,434,'gold',.72)+haze(311,178,814,590,'shade',.84);
  // A polar chart registered with the clock. Missing sections let the
  // constellation lines escape the dial and turn into flight paths.
  const dial='#e9c398';
  art+=many(51,i=>{
    const radius=144+i*7.2;
    return ring(400,246,n(radius),dial,i%9?.8:1.4,i%9?.29:.52);
  });
  art+=many(360,i=>{
    const a=i*PI/180, height=i%10===0?18:i%5===0?10:5;
    return line(400+211*cos(a),246+211*sin(a),400+(211+height)*cos(a),246+(211+height)*sin(a),dial,i%5?.9:1.9,.8);
  });
  art+=many(24,i=>group(`rotate(${i*15} 400 246)`,ink('M400 88V-220',dial,1,.52,'stroke-dasharray="2 5"')));
  art+=many(1570,i=>{
    const x=r(0,1610),y=r(0,360),size=r(.22,1.33)*(x<872?1:.66);
    return dot(x,y,size,milk,n(r(.13,.98)));
  });
  art+=many(47,i=>{
    const x=r(0,1130),y=r(8,352),size=r(.2,.8);
    return group(`translate(${n(x)} ${n(y)}) scale(${n(size)})`,fill('M0 -12L1.5 -2L9 0L1.5 2L0 12L-1.5 2L-9 0L-1.5 -2Z',milk));
  });
  art+=ink('M32 215L116 267L159 231L135 199L95 205L58 154M641 112L759 63L798 116L862 78L941 114L981 104',milk,1,.5);
  for(const [x,y] of [[32,215],[116,267],[159,231],[135,199],[95,205],[58,154],[641,112],[759,63],[798,116],[862,78],[941,114],[981,104]]){
    art+=dot(x,y,3,milk)+ring(x,y,6,milk,.9,.64);
  }
  art+=haze(112,96,95,95,'gold',.2)+dot(112,96,39,'#f4dca5')+dot(126,85,36,'#172038')+ring(112,96,49,dial,1,.68);
  art+=many(4,i=>move(0,-i*6,ink(strand,milk,1.2,i?.36:.64,i%2?'stroke-dasharray="9 4"':'')));
  art+=haze(885,308,228,215,'gold',.78)+dot(885,308,63,'#ffd19c');
  art+=etchedCloud(1550,198,1.41,'#a56d78','#ffce96',.75)+etchedCloud(1452,240,.76,'#d28876','#ffe2af',.85)+etchedCloud(980,262,.55,'#e49d78','#ffdfab',.74);
  art+=many(54,i=>{const x=r(658,1600),y=r(166,357);return line(x,y,x+r(30,228),y,'#ffdbb4',n(r(.35,1.95)),n(r(.12,.54)));});
  art+=ridge(r,331,46,94,'#7a5768','#f6a976',.9)+ridge(r,358,30,81,'#423d5b','#b9847d',3.78);
  for(let j=0;j<3;j++) {
    let x=-10;
    while(x<1600) {
      const w=r(13,54),h=r(14,89)*(x>1250?1.2:.8),y=394+j*47-h;
      const wall=['#2f304e','#1c243e','#101929'][j];
      art+=rect(x,y,w+1,520-y,wall);
      if(r()<.47) art+=rect(x+3,y-6,w*.55,8,wall)+line(x+6,y,x+6,y-r(10,41),wall,1.2);
      art+=line(x,y,x+w,y,'#ffba82',1,.5);
      for(let dx=4;dx<w-4;dx+=5) for(let dy=6;dy<h+22;dy+=9) if(r()<.4) art+=rect(x+dx,y+dy,2.6,r(2,5),'#ffd090',n(r(.2,.94)));
      x+=w;
    }
  }
  art+=haze(421,284,359,290,'shade',.84)+haze(1200,247,319,223,'shade',.56);
  return art;
}

function pine(x,y,h,c) {
  const twigs=many(10,i=>{
    const w=(i+1)*1.55, t=i*7.7;
    return `M0 ${n(t-14)}L${n(-w)} ${n(t+10)}l${n(w*.6)} -3l${n(-w*.5)} 6L0 ${n(t+9)}L${n(w)} ${n(t+14)}l${n(-w*.5)} -9l${n(w*.4)} 3Z`;
  });
  return group(`translate(${n(x)} ${n(y-h)}) scale(${n(h/100)})`,fill(`M-1.6 100L0 -7L2 100Z${twigs}`,c));
}
function valley({strand}) {
  const r=random(274), gold='#ffdc89';
  let art=`<defs>${wash('horizon',['#b55640','#ec9559','#ffdf97','#f7ce8f'])}${wash('lake',['#9fa892','#438281','#14535f','#0b303f'])}${wash('bank',['#81782d','#364e26','#283c25','#0f241d'])}</defs>`;
  art+=rect(0,0,1600,288,url('horizon'))+haze(862,133,395,255,'gold',.84);
  art+=many(26,i=>ring(862,135,84+8*i,gold,1.1,.5)) + dot(862,135,69,'#fff1be');
  art+=many(125,i=>{
    const x=r(-200,1600),y=r(0,195),w=r(30,335);
    return fill(`M${x} ${y}l${w*.54} -${r(.6,4)}l${w*.46} 3Z`,'#fff1bc',n(r(.18,.77)));
  });
  art+=ridge(r,155,51,163,'#c77954','#ffd38f',.9)+ridge(r,184,43,101,'#935451','#ffc382',2.1)+ridge(r,223,48,154,'#454444','#d2855b',4);
  art+=birds(600,61,r,6,.88,'#422a28')+birds(1436,68,r,4,.64,'#422a28');
  art+=rect(0,254,1600,271,url('lake'));
  for(let i=0;i<1200;i++) {
    const y=r(254,500),x=r(540,1630),w=r(7,83),reflection=abs(x-874)<r(15,138)*(1+(y-254)/600);
    art+=line(x,y,x+w,y+r(-1,1),reflection?gold:r()<.52?'#082b3b':'#b6d7bb',n(r(.44,2.25)),n(r(.08,reflection?.86:.32)));
  }
  art+=fill('M1350 259Q1474 250 1640 157V261Z','#23373c')+many(110,i=>{
    const x=1360+i*2.4;return pine(x,261-(x-1360)**2*.0012,r(10,48),'#213739');
  });
  art+=many(14,i=>{
    const x=1470+i*12;return pine(x,292+10*cos(i*.66),r(20,121),'#112e31');
  });
  art+=fill('M1396 281Q1555 260 1625 256V297L1440 289Z','#132f30');
  const hill='M-30 200C196 131 324 261 491 240S720 229 775 277Q834 308 776 330C708 356 919 418 1060 510H-30Z';
  art+=fill(hill,url('bank'))+`<defs><clipPath id="land"><path d="${hill}"/></clipPath></defs><g clip-path="url(#land)">`;
  for(let i=0;i<25;i++) {
    const x=202+i*23;
    art+=ink(`M${x} 157Q${x+34} 236 ${i*51-300} 384`,'#c79939',i%3?2:5,.56);
  }
  for(let i=0;i<12;i++) {
    const d=`M-60 ${n(226+i*15)}C122 ${182+i*18} 408 ${370+i*13} 673 ${267+i*14}Q804 ${229+i*12} 923 ${326+i*14}`;
    art+=ink(d,'#152e25',12+i*.5)+ink(d,'#c39c45',3.3,.85)+move(0,5,ink(d,'#f1cd74',.98,.75));
  }
  art+=fill('M-12 308C170 236 371 472 722 340Q847 347 1030 500H-12Z','#172d22');
  art+=many(54,i=>{
    const x=i*36-820;
    const d=`M${260+(x-250)*.08} 336Q${x*.45+96} 392 ${x} 520`;
    return ink(d,i%4?'#86923e':'#e8be56',3.3,.77)+move(7,0,ink(d,'#c6b664',1.3,.47));
  });
  art+='</g>';
  art+=many(24,i=>pine(14+i*5,306+sin(i)*11,r(63,154),'#172b21'))+many(18,i=>pine(686+i*6,302-6*sin(i/4),r(35,96),'#162b26'));
  art+=ink('M620 291Q770 273 824 312L948 311Q794 315 701 300','#152c29',6,.8);
  art+=haze(392,267,328,234,'shade',.76)+haze(1225,259,317,236,'shade',.46)+ink(strand,gold,2,.75);
  return art;
}
function loom({strand}) {
  const r=random(679), gold='#f6c071', linen='#ffdba0';
  let art=`<defs>${wash('fiber',['#9b3225','#641e29','#8b3524','#412239','#22172b','#593039'],'x')}${hatch('warp','#0c1225',0,3)}${hatch('weft','#d9a272',90,4)}</defs>`+rect(0,0,1600,500,url('fiber'));
  const motif = fill('M-39 0L0 -39L39 0L0 39Z','#280f1e')+ink('M-39 0L0 -39L39 0L0 39ZM-29 0L0 -29L29 0L0 29Z',gold,4)+
    fill('M-17 0L0 -17L17 0L0 17Z',linen)+fill('M-8 0L0 -8L8 0L0 8Z','#841f27')+
    many(4,i=>group(`rotate(${90*i})`,ink('M-9 -28H-16V-21H-23V-14H-30',linen,2.5)+fill('M-38 -38H-18L-38 -18Z','#c74829')));
  art+=many(12,i=>{
    const x=i*63;
    return many(8,j=>group(`translate(${x} ${j*67+27}) scale(.76)`,motif,n((.3+.4*abs(cos(i*.52)))*(1-i/17))));
  });
  art+=rect(0,0,780,500,url('warp'),.36)+rect(0,0,817,500,url('weft'),.24);
  art+=many(2,i=>move(0,i*390,rect(0,36,762,37,'#40202b')+many(36,j=>group(`translate(${j*21} 55) scale(.24)`,motif))+many(6,j=>rect(0,32+j*8,767,1.5,gold,.53))));
  art+=many(92,i=>{
    const x=632+r(-51,191),y=r(-20,525);
    return fill(`M${x} ${y}l6 -6l6 6l-6 6Z`,i%4?gold:linen,n(r(.15,.9)));
  });
  art+=haze(384,245,400,290,'shade',.95)+haze(1208,247,429,286,'shade',.9);
  art+=many(79,i=>ring(1234,262,n(95+i*4),i%6?'#c46664':gold,i%6?.85:1.3,.37));
  art+=many(36,i=>{
    const y=i*11-180;
    return ink(`M555 ${288+y}C738 ${288+y} 693 ${111+.45*y} 864 ${111+.45*y}S1148 ${288+1.3*y} 1301 ${288+1.3*y}S1543 ${152+y*.44} 1640 ${152+y*.44}`,i%4?gold:'#ffa169',i%4?1.2:2,n(r(.13,.46)));
  });
  art+=many(5,i=>move(0,(i-2)*13,ink(strand,linen,1.5,.75)));
  for(const [x,y,angle] of [[686,224,-39],[747,157,-33],[797,116,-12],[884,138,19],[948,146,29],[1388,290,-28],[1459,214,-39],[1518,191,-22],[1571,148,3]]){
    art+=group(`translate(${x} ${y}) rotate(${angle})`,group('rotate(-20) scale(1.44 1)',dot(0,0,6,linen))+ink('M8 0V-41Q25 -34 22 -22',linen,2.6));
  }
  return art;
}

function signal() {
  const r=random(75);
  let art=`<defs>${wash('field',['#151d15','#1d2917','#1e301b','#274024','#183527'],'x')}${glow('lime','#b1ef5d')}</defs>`+rect(0,0,1600,500,url('field'));
  art+=haze(896,211,453,390,'lime',.33)+haze(1471,484,416,401,'lime',.21);
  for(let i=0;i<96;i++) {
    const t=i/95;
    const d=`M-40 ${369+141*t}C523 ${250+411*t} 557 ${693-479*t} 823 ${205+61*t}S1163 ${-75+711*t} 1420 ${190+151*t}S1660 ${439-701*t} 1740 245`;
    art+=ink(d,'#ceff7b',n(.7+.6*t),n(.19+t*.32));
  }
  art+=many(670,i=>dot(r(480,1600),r(10,490),r(.4,1.6),'#edffc5',n(r(.15,.64))));
  return art+haze(1202,239,393,333,'shade',.96);
}

const printers={relay, orbit, valley, loom, signal};
async function print(plate) {
  const {id}=plate;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="750" viewBox="0 0 1600 500">${defs}${printers[id](plate)}</svg>`;
  const {data,info}=await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const {width,height,channels}=info;
  // A darkened foot for the live type, never baked-in text.
  for(let y=0;y<height;y++) {
    const v=y/height, foot=1-.77*Math.pow(v,10)-.14*Math.pow(1-v,9);
    for(let x=0;x<width;x++) {
      const start=(y*width+x)*channels;
      for(let j=0;j<3;j++) data[start+j]=data[start+j]*foot;
    }
  }
  const pixels={raw:{width,height,channels}};
  const webp=await sharp(data,pixels).webp({quality:81,effort:5,smartSubsample:true}).toBuffer();
  await writeFile(new URL(`../assets/print-${id}.webp`,import.meta.url),webp);
  console.log(`${id}: ${Math.round(webp.length/1024)} KiB`);
}
// Print the paper grain separately: it runs over the models too, and needn't
// be encoded as millions of independent speckles in five full-size images.
const r = random(5913);
const tooth = Buffer.from(Array.from({ length: 160 * 160 }, () => (r()+r()) * 127.5));
const grain = await sharp(tooth, { raw: { width: 160, height: 160, channels: 1 } }).webp({ quality: 78 }).toBuffer();
await writeFile(new URL('../assets/print-grain.webp', import.meta.url), grain);
for(const plate of [{ id:'signal' }, ...spreads]) await print(plate);
