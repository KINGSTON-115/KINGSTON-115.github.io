// Four backgrounds for one continuously registered drawing board. The moving
// sun, thread, response, and paper leaves live in the browser, not these inks.
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { n, many, rect, dot, fill, ink, line, group, move, wash, glow, haze, url, hatch, ring, defs, random, birds, ridge, pine } from './print-ink.mjs';

const { sin, cos, PI, exp } = Math;
const gold = '#ffc879', cream = '#fff2c6';
const ground = colors => `<defs>${wash('sky',colors)}${glow('fire','#fd763e')}${glow('jade','#a9ef96')}</defs>` + rect(0,0,1600,960,url('sky'));
function sky(r, height, count) {
  const star='M-9 0Q-1 -1 0 -14Q1 -1 9 0Q1 1 0 14Q-1 1 -9 0Z';
  return many(count,()=>dot(r(0,1600),r(0,height),r(.3,1.48),cream,n(r(.17,.91)))) +
    many(34,()=> group(`translate(${n(r(420,1600))} ${n(r(80,height))}) scale(${n(r(.22,.92))})`,fill(star,cream)+dot(0,0,2,cream)));
}
const distant = (r,y,amplitude,tone,lit,phase) => move(0,y-214,ridge(r,214,amplitude,89,tone,lit,phase));
const cut = (d,tone,light) => fill(d,tone)+fill(d,url('cut'),.31)+ink(d,light,1,.65);
// On each broken ridge, run the graver away from the valley. Wider strokes
// catch the light on the near face; narrow parallel cuts fall into shadow.
function mountains(r,points,tone,lit,vanish) {
  let flank='', crown='';
  for(let i=1;i<points.length;i++) {
    const [x,y]=points[i-1], [u,v]=points[i];
    const count=Math.ceil((u-x)/3);
    for(let j=0;j<count;j++) {
      const a=x+(u-x)*j/count, b=y+(v-y)*j/count+r(-4,4);
      const sunward=(v-y)*(vanish-a)>0, h=r(.23,1)*(sunward?142:106);
      const dx=h*(r(.12,.45)*Math.sign(a-vanish)+(a-vanish)/2200);
      crown+=`${n(a)} ${n(b)} `;
      flank+=fill(`M${n(a)} ${n(b)}l${n(dx*.44)} ${n(h*.4)}l${n(dx*.5)} ${n(h*.6)}L${n(a+(sunward?5:2))} ${n(b+3)}Z`,lit,n(r(.25,1)*(sunward?.93:.34)));
    }
  }
  return cut(`M${crown}L1610 980H-12Z`,tone,lit)+flank;
}
function valley() {
  const r=random(7731);
  let a=ground(['#09151a','#112853','#18465d','#468968','#e8bb6a','#174042']);
  a+=haze(1210,590,595,676,'jade',.55)+haze(1340,262,344,315,'gold',.47)+haze(958,542,508,350,'shade',.92);
  // Pleated aurora, two separate veils. The live orbit threads travel through them.
  a+=many(136,i=>{
    const t=i/135;
    return ink(`M-50 ${422-364*t}C372 ${-356+t*787} 592 ${942-t*705} 868 ${341-t*173}S1412 ${-134+538*t} 1660 ${399-323*t}`, i%8?'#98e5a5':cream,i%8?1:1.45,.13+.27*t);
  });
  a+=many(460,i=>{
    const t=i/460, x=425+t*1220, y=88+118*cos(t*9+1.4)+190*t;
    return line(x,y,x+45,y+r(60,290),'#a0eb9f',r(.6,3.8),r(.04,.15));
  });
  a+=impasto(random(52))+sky(r,660,810);
  // Broken arcs of a star chart and a string of small constellations.
  a+=many(10,i=>ring(1180,497,416+i*13,cream,i===2?1.7:.76,i===2?.42:.17));
  for(const points of [[[509,308],[613,286],[725,178],[822,207],[854,157],[953,139]],[[641,568],[733,491],[817,524],[860,473]],[[1388,603],[1472,562],[1553,599],[1590,495]]]) {
    a+=ink(`M${points.join(' ')}`,cream,1,.46)+points.map(([x,y])=>ring(x,y,6,cream,.85,.7)+dot(x,y,2.4,cream)).join('');
  }
  a+=birds(1013,244,r,6,.69,cream)+haze(1176,488,441,245,'shade',.9);
  a+=many(143,()=>{const x=r(100,1600),y=r(571,785);return line(x,y,x+r(18,212),y,cream,r(.36,1.64),r(.15,.63));});
  a+=distant(r,690,78,'#566b58','#e6cf87',1)+distant(r,715,54,'#28504a','#ffd587',2);
  a+=mountains(r,[[-10,696],[283,514],[561,685],[688,526],[755,590],[794,561],[897,700],[941,655],[1003,706],[1047,678],[1128,767],[1194,712],[1254,744],[1373,630],[1386,652],[1470,572],[1494,606],[1565,495],[1612,547]],'#163636','#ffda83',1130);
  a+=distant(r,768,49,'#122e2c','#8bb38b',.5);
  a+=`<defs>${wash('water',['#608370','#284946','#102524','#0b191d'])}</defs>`+rect(0,769,1600,196,url('water'));
  a+=many(1550,()=>{
    const x=r(525,1620),y=r(768,967), mid=1120+(y-768)*.64, w=y-767;
    const bright=Math.abs(x-mid)<r(9,42+w*.78);
    return line(x,y,x+r(2,78),y,bright?gold:cream,r(.35,bright?2.1:1.4),r(.07,bright?.88:.29));
  });
  a+=many(235,i=>pine(438+i*5,782+8*sin(i/30),r(8,55)*(1-exp(-(((i-141)/30)**2))),'#0d2321'));
  for(const side of [-1,1]) {
    let wood=fill('M0 0Q114 4 320 -61L1160 -164V194H470Z','#091818');
    wood+=many(110,i=>pine(135+i*4.6,-i*.7+sin(i/18)*12,r(29,51+1.76*i),'#0a1b1a'));
    wood+=many(55,i=>pine(248+i*6.1,31-i*1.25,r(33,100+i*3.4),'#071112'));
    a+=group(`translate(${side<0?1048:1248} 800) scale(${side} 1)`,wood);
  }
  return a;
}

function circuit() {
  const r=random(139);
  let a=ground(['#0b171e','#392737','#b95431','#fba24a','#773524','#1f171b']);
  a+=haze(923,361,451,348,'gold',.83)+haze(1380,498,510,623,'fire',.55)+sky(r,420,496);
  for(let i=0;i<63;i++) {
    const x=r(260,1650), y=r(88,476),w=r(61,367);
    a+=many(4,j=>line(x+8*j,y+j*3,x+w*r(.5,1),y+j*3, i%2?gold:'#7c3231',r(.7,2.8),r(.1,.47)));
  }
  a+=distant(r,443,55,'#974932','#ffbd5e',3)+distant(r,491,61,'#613439','#e9935d',1);
  a+=mountains(r,[[-10,294],[420,380],[716,484],[746,456],[820,527],[895,498],[1014,551],[1130,499],[1235,530],[1351,411],[1390,438],[1470,357],[1502,364],[1610,279]],'#3d2931','#ea8d45',923);
  // Terraced grandstand with perspective ribs and banks of floodlights.
  const rail=(y,slope,x)=>y-slope*(x-1140);
  a+=cut('M748 578L1140 525L1630 293V691H738Z','#27222a',gold);
  a+=many(32,i=>line(1140,525+i*3.3,1630,293+i*9.3, i%6?'#97614a':gold,1.65,.73));
  a+=many(63,i=>{
    const x=1140+490*(exp(i/50)-1)/2.46, y=rail(525,.475,x);
    return line(x,y,x,629,'#191821',i%3?1:4,.74)+many(43,()=>dot(x+r(-2,2),r(y+9,622),r(.42,1.5),gold,r(.19,.8)));
  });
  a+=many(16,i=>{
    const k=(i+1)/16,x=966+655*k*k,y=rail(530,.43,x),h=26+155*k*k;
    return move(x,y,line(0,0,0,-h,'#22141a',k*5)+line(2,0,2,-h,gold,1)+group(`translate(0 ${-h}) skewY(-18) scale(${k})`,rect(-30,-22,60,26,'#241a20')+many(14,j=>dot(-23+j%7*7.6,-15+Math.floor(j/7)*10,2.9,cream))+haze(0,-10,107,82,'gold',.53)));
  });
  a+=bridge(random(224));
  a+=haze(1190,502,577,303,'shade',.98)+haze(1178,573,419,294,'shade',.79);
  // A banked turn, cut as nested paths so all lanes share a vanishing point.
  const lane = t=>`M420 ${593+4*t}C552 ${615+17*t} ${887+480*t} ${515+t*55} ${905+571*t} ${609+t*136}S${571+495*t} ${658+345*t} ${366+1240*t} 1030`;
  a+=fill(lane(1.63)+'H-50V598Z','#241d21');
  a+=many(152,i=>ink(lane(.01+i/97),i%14?'#c28e69':gold,i%14?.82:2.9,i%14?r(.14,.47):.78));
  for(const t of [.12,.29,.32,.47,.95,1.21,1.3,1.41]) {
    a+=ink(lane(t),'#f57439',9,.39)+ink(lane(t),t>.48?'#ffcf7c':'#fff4c2',2.8,.92);
  }
  a+=ink(lane(.52),'#150f17',15)+ink(lane(.52),cream,10,.78,'stroke-dasharray="8 6 12 9 12 12 16 18 24 22 34 35 45 45 58 65 84 89 109 135 164 194"');
  return a+many(84,i=>line(1016+i*6,646-i*1.6,1670,507-i*4.9,i%6?gold:cream,r(.6,2),r(.08,.46)));
}

function resonance() {
  const r=random(771), mint='#a1dfd3';
  let a=ground(['#0d2538','#346278','#132f42','#486d70','#c69253','#092133']);
  a+=haze(794,575,411,599,'jade',.32)+sky(r,956,1115);
  a+=many(22,i=>ring(1178,495,345+i*17,mint,i%6?.73:1.8,.42));
  a+=many(240,i=>group(`rotate(${1.5*i} 1178 495)`,line(1178,158,1178,i%6?148:132,cream,i%6?1:2,.68)));
  // The gap in this sound field is for the real, legible step response.
  for(const side of [-1,1]) {
    const silk=many(76,i=>{
      const t=i/75;
      return ink(`M-30 ${288*t}C412 ${-427+684*t} 515 ${962-638*t} 736 ${331+132*t} S914 ${-239+547*t} 1212 ${112+36*t} S1443 ${339-380*t} 1685 ${95+313*t}`,i%12?mint:cream,i%12?.95:1.45,.32+.32*t);
    });
    a+=group(`translate(0 ${side===1?0:973}) scale(1 ${side})`,silk,side===1?1:.5);
  }
  a+=many(80,i=>{
    const x=605+i*13,y=287-58*sin(i*.29),h=18+46*cos(i*.13);
    return line(x,y,x,y+h,mint,1,.41)+dot(x,y,2,cream,.7);
  });
  a+=breaker(r,725,534,1.15,1)+breaker(r,1560,789,.96,-1)+breaker(r,978,882,.62,1);
  return a+rect(0,0,1600,960,'#0c1b1a',.12)+haze(1251,497,503,382,'shade',1)+haze(1211,506,431,307,'shade',.94);
}

function cloudBank(r,y,scale,tone,light) {
  let bank='';
  for(let x=226;x<1740;) {
    const w=r(66,164)*scale,h=w*r(.5,1.13),top=y+r(-48,54);
    const arc=`M${x-w} ${top}a${w} ${h} 0 0 1 ${w*2} 0`;
    const edge=arc+'V984H'+(x-w)+'Z';
    bank+=fill(edge,tone)+fill(edge,url('bank'),.22)+ink(arc,light,1.2,.88);
    bank+=many(7,j=>ink(`M${x-w+4*j} ${top}a${w-4*j} ${h-3*j} 0 0 1 ${(w-4*j)*2} 0`,light,.86,.46-.052*j));
    x+=w*r(1.1,1.8);
  }
  return bank;
}
function archive() {
  const r=random(2265);
  let a=ground(['#0c1525','#244b68','#488399','#eeaf64','#213854','#102539']);
  a+=`<defs>${hatch('bank','#97cadd',42,5)}${wash('library',['#224256','#0d2335'])}</defs>`+sky(r,650,1530)+haze(1340,247,387,349,'gold',.8);
  a+=many(54,i=>line(r(240,1430),145+8*i,r(865,1610),145+8*i,cream,.68,.27));
  a+=cloudBank(r,558,1.3,'#42728a','#ffd490');
  // An arcade of illuminated stacks, with a vault and a ladder in each bay.
  function bay(t) {
    const x=t*124-62,y=604+Math.sin(t*.57+.2)*71;
    let b=rect(0,0,124,372,url('library'))+rect(0,0,124,372,url('cut'),.28);
    b+=many(4,i=>rect(-4,-7+5*i,132,2,gold,.81-.16*i));
    b+=fill('M12 343V74a50 50 0 0 1 100 0V343Z','#0f1f2f');
    b+=many(4,i=>ink(`M${7+3*i} 306V75a${55-3*i} ${55-3*i} 0 0 1 ${110-6*i} 0V306`,cream,1,.6));
    b+=dot(62,58,11,gold)+haze(62,58,65,66,'gold',.85)+ring(62,58,17,cream,1.6,.85);
    b+=many(9,j=>{
      const y=102+j*23;
      return line(16,y,108,y,gold,1.5,.84)+many(16,i=>{
        const h=r(10,20),x=17+i*5.6;
        return rect(x,y-h,4,h,r()<.42?'#83bdcd':gold,r(.26,.96))+line(x,y-h+4,x+4,y-h+4,cream,.8,.68);
      });
    });
    if(t%3===0) b+=group('translate(25 125) skewX(13)',line(0,0,0,188,cream,2)+line(21,0,21,188,cream,2)+many(13,i=>line(0,i*14,21,i*14,cream,2)));
    return move(x,y,b);
  }
  a+=vault()+many(14,bay)+haze(1158,488,648,383,'shade',1)+haze(1174,510,526,286,'shade',.73);
  a+=cloudBank(r,810,1.17,'#22435c','#ffc980')+cloudBank(r,882,1,'#132c43','#82c5d8')+cloudBank(r,955,1.46,'#0d1e31','#76a2b7');
  return a+many(260,()=>dot(r(626,1600),r(600,960),r(.5,2.2),cream,r(.35,.8)));
}

export async function printOverture(only) {
  for(const draw of [valley,circuit,resonance,archive]) {
    if (only && only!==draw.name) continue;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="2160" height="1296" viewBox="0 0 1600 960">${defs}${draw()}</svg>`;
    const bytes=await sharp(Buffer.from(svg)).webp({quality:82,effort:5,smartSubsample:true}).toBuffer();
    const path=new URL(`../assets/overture-${draw.name}.webp`,import.meta.url);
    await writeFile(path,bytes);
    console.log(`${draw.name}: ${Math.round(bytes.length/1024)} KiB`);
  }
}

// A night sky built out of short curved brush cuts. A single long Bézier
// smears into a ribbon; the individual dabs keep the two vortices legible.
function impasto(r) {
  const pigments=['#295277','#3d87a1','#7ca9bc','#a0d7cb','#f4e6a0','#74baaf','#19506c'];
  function dab(x,y,angle,length,width,c) {
    return group(`translate(${n(x)} ${n(y)}) rotate(${n(angle*180/PI)}) scale(${n(length/20)} ${n(width/4)})`,fill('M-10 0Q-4 -3 9 -1L7 0L11 0Q-3 3 -10 0',c),n(r(.47,1)));
  }
  function vortex(x,y,radius,spin) {
    let a=haze(x,y,radius*1.3,radius*1.16,'shade',.77);
    for(let i=0;i<22;i++) {
      const phase=i/22;
      for(let t=0;t<12.7;t+=r(.12,.23)) {
        const b=phase*3.3+t, k=t/12.7, u=(k+.09)*radius, v=u*.73;
        a+=dab(x+u*cos(b),y+v*sin(b)*spin,Math.atan2(spin*(.73*cos(b)+sin(b)/t),cos(b)/t-sin(b)),r(8,18)+k*23,r(4,11),pigments[(Math.floor(r(0,3))+Math.floor(phase*6))%7]);
      }
    }
    return a;
  }
  let a=vortex(878,269,179,1)+vortex(1106,188,80,-1);
  a+=many(36,i=>{
    let path='';
    for(let x=374+r(-112,0);x<1670;x+=r(14,32)) {
      const y=292+95*sin(x/167+.8)+62*cos(x/91-1)+i*3+38*sin(x/95+i/18);
      const slope=.57*cos(x/167+.8)-.68*sin(x/91-1)+.4*cos(x/95+i/18);
      path+=dab(x,y,Math.atan(slope),r(16,52),r(3,9),pigments[Math.floor(r(0,7))]);
    }
    return path;
  });
  for(const [x,y,radius] of [[592,234,29],[728,383,23],[974,136,19],[1191,292,24],[1491,163,33],[1552,383,26],[646,103,15]]) {
    a+=haze(x,y,radius*2.4,radius*2.4,'gold',.86)+dot(x,y,radius*.44,'#ffda64');
    a+=many(72,i=>{
      const d=r(.4,1.46)*radius,b=i*2.4;
      return dab(x+d*cos(b),y+d*sin(b),b+PI/2,r(6,17),r(2,6),d>radius?r()>.45?'#b6d9cc':'#63a9ba':r()>.5?cream:'#ffce62');
    });
    a+=dot(x,y,radius*.25,cream);
  }
  return a;
}

// An arched timber viaduct seen side-on, with the bend coming out towards
// the viewer below it. The upper and lower rails share the parapet profile.
function bridge(r) {
  const profile=x=>433+.00118*(x-815)**2;
  let a='';
  for(let x=403;x<1240;x+=32) {
    const y=profile(x),v=profile(x+32);
    a+=line(x,y,x+50,696,'#180f1b',11)+line(x+5,y,x+55,694,'#de8342',2.4)+line(x,y,x-76,686,'#281821',9);
    a+=line(x,y,x+32,v,'#201524',39)+line(x,y-13,x+32,v-13,'#fc803e',9)+line(x,y-18,x+32,v-18,cream,1.65);
    a+=line(x,y+12,x+32,v+12,'#bd6432',2)+line(x,y-57,x,y-12,'#271526',7)+line(x+2,y-57,x+2,y-19,gold,1.68);
    a+=dot(x,y-59,4.5,gold)+line(x,y-48,x+32,v-48,'#632023',6)+line(x,y-51,x+32,v-51,gold,2)+line(x,y-33,x+32,v-33,'#c2532c',3);
  }
  a+=many(420,()=>{
    const x=r(160,1750), y=r(32,628),l=r(28,224);
    return line(x,y,x-l*.44,y+l,cream,r(.45,1.45),r(.08,.32));
  });
  return a;
}

// Blue woodblock breakers. The foam fingers get finer towards the lip;
// each curl follows a slightly different arc instead of stamping a texture.
function breaker(r,x,y,s,flip) {
  const paper='#fff0c8',blue='#143651';
  const shape='M-438 354C-139 272 -298 -119 -25 -146C58 -154 110 -97 103 -54C49 -127 -85 -56 -55 61Q20 296 243 310Q370 335 418 548L404 665H-458Z';
  let a=fill(shape,blue)+fill(shape,url('cut'),.3)+ink(shape,paper,2);
  a+=many(46,i=>{
    const t=i/46;
    const c=['#62b3b2','#b6ddcc','#31818f','#316f84','#265679',paper][Math.floor(r(0,6))];
    return ink(`M${-475+t*757} ${368-72*t}C${-112+121*t} ${256-83*t} ${-287+173*t} ${-127+127*t} ${-15+73*t} ${-139+53*t}`,c,i%9?r(.65,3.4):6,r(.37,.87));
  });
  a+=many(36,i=>{
    const t=i/36;
    return ink(`M${-286+365*t} 478Q${-138+140*t} ${201+80*t} ${-77+9*t} 71Q-149 -44 ${-68+t*59} -110`,i%4?'#57999e':paper,r(.9,3.2),.65);
  });
  const finger='M-18 5C-19 -28 18 -42 36 -14Q48 3 30 15Q37 1 26 -4Q19 -8 14 -2Q22 -5 24 3Q29 11 19 15Q19 9 14 9Q5 12 1 1Q-4 -6 -8 0Q-2 -3 -2 7Q-7 17 -18 5Z';
  a+=many(16,i=>{
    const b=-2.72+i*.171;
    return group(`translate(${n(161*cos(b)-37)} ${n(139*sin(b))}) rotate(${n((b+1.58)*57)}) scale(${n(r(.82,1.7))})`,fill(finger,paper)+ink(finger,'#89b2aa',.84));
  });
  a+=many(56,i=>{
    const b=-2.85+i*.049,u=154*cos(b)-37,v=132*sin(b);
    const q=r(.32,1.18);
    const foam='M-16 17Q-19 6 -12 -4C-23 -17 -3 -30 4 -17C17 -30 33 -13 26 -4Q24 -13 20 -9Q16 -3 10 -9Q11 0 20 5Q30 6 25 18Q22 8 14 12Q3 9 4 2L-1 15L-3 4Z';
    return group(`translate(${n(u)} ${n(v)}) rotate(${n((b+1.5)*57)}) scale(${n(q)})`,fill(foam,paper)+ink(foam,'#b6d8c8',.75));
  });
  a+=group('translate(95 -51) rotate(54) scale(1.68)',fill(finger,paper));
  a+=group('translate(55 -80) rotate(11)',fill(finger,paper));
  a+=many(431,()=>{
    const b=r(-3.21,.52),d=r(171,279);
    return dot(d*cos(b)-39,d*.87*sin(b),r(.5,3.5),paper,n(r(.48,1)));
  });
  return group(`translate(${x} ${y}) scale(${s*flip} ${s})`,a);
}

// Perspective coffers around the opening to the cloud archive. Each course
// has its own radius, recessed panels, rosettes and thin gilded mouldings.
function vault() {
  let a='';
  for(let i=0;i<4;i++) {
    const radius=490-i*49;
    const arch=`M${-radius} 385V0a${radius} ${radius} 0 0 1 ${radius*2} 0V385`;
    a+=ink(arch,'#19354b',49)+ink(arch,url('cross'),40,.29)+ink(arch,gold,2,.9);
    a+=many(34,j=>group(`rotate(${(j+.5)*180/34-90})`,move(0,-radius,
      rect(-16,-18,32,36,'#0f2b40')+rect(-12,-14,24,28,'#3b5d6b')+rect(-10,-11,20,22,'#152e43')+
      fill('M0 -8L2 -2L7 0L2 2L0 8L-2 2L-7 0L-2 -2Z',gold)+line(-18,23,18,23,cream,1.5))));
    for(const side of [-1,1]) a+=move(side*radius,0,rect(-29,-12,58,24,'#ba8750')+rect(-31,-5,62,4,cream)+many(8,j=>line(-19+5*j,12,-19+5*j,385,gold,1.65,.74)));
  }
  return move(1168,489,a);
}
