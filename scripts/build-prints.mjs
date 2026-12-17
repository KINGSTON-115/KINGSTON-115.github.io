// Ten full-bleed woodcuts, drawn once, never rasterised on the visitor's CPU.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { plates } from './print-composition.mjs';
import { n, many, rect, dot, fill, ink, line, group, move, wash, glow, haze, url, hatch, ring, defs, random, etchedCloud, birds, ridge, pine } from './print-ink.mjs';
import { printOverture } from './build-overture.mjs';
import { buildAtlas } from './build-atlas.mjs';
import { printLandscape } from './build-landscape.mjs';

const { abs, cos, sin, PI } = Math;
const milk='#ffedcd', brass='#ebac68';
const ground = (colors, other='') => `<defs>${wash('sky',colors)}${other}</defs>` + rect(0,0,1600,800,url('sky'));
const sparkle = 'M0 -10L1.5 -2L9 0L1.5 2L0 10L-1.5 2L-9 0L-1.5 -2Z';
function dust(r,c,count=1450) {
  return many(count,i=>{
    const x=r(0,1600),y=r(0,800),s=r(.35,1.65);
    return i%43?dot(x,y,s,c,n(r(.14,.96))):group(`translate(${n(x)} ${n(y)}) scale(${n(s*.55)})`,fill(sparkle,c));
  });
}
const sun = (x,y,r,c) => haze(x,y,r*4,r*4,'gold',.64)+dot(x,y,r,c)+many(20,i=>ring(x,y,r+7+i*7,c,1.2,.53-i*.022));
const lathe = (x,y,count,art) => move(x,y,many(count,i=>group(`rotate(${n(i*360/count)})`,art(i))));
const dashed = 'stroke-dasharray="3 7"';
const hills = (r,y,amp,freq,c,h,p) => move(0,y-214,ridge(r,214,amp,freq,c,h,p));

function signal() {
  const r=random(75),c='#caff78';
  let art=ground(['#0d211b','#355128','#152b23','#0d201d'],glow('lime','#a6f64e'));
  art+=haze(845,256,445,540,'lime',.44)+haze(1522,482,416,501,'lime',.28)+dust(r,'#ddffad');
  // A waterfall of measured responses, swept around the oscilloscope.
  art+=many(88,i=>{
    const t=i/88;
    const d=`M-40 ${520+211*t}C435 ${300+380*t} 563 ${1041-639*t} 807 ${302+146*t}S1163 ${-441+1321*t} 1420 ${320+161*t}S1660 ${810-991*t} 1740 341`;
    return ink(d,c,i%10?.92:2,.29+.43*t);
  });
  art+=many(60,i=>{
    const x=680+i*15, y=420-240*Math.exp(-i/19)*sin(i*.4);
    return line(x,y,x,426,c,1.5,.36)+dot(x,y,2.6,c,.75);
  });
  art+=many(8,i=>ring(1100,375,288+i*27,c,i===3?1.6:.7,.33));
  return art+lathe(1100,375,180,i=>line(0,-369,0,i%5?-374:-389,c,1,.75))+haze(1100,360,481,381,'shade',.98);
}

function pcb() {
  const r=random(63), c='#f5b26c';
  let art=ground(['#40251a','#163537','#122327','#442b16'],hatch('mill','#e6984a',45,5));
  art+=haze(132,84,591,407,'gold',.42)+haze(737,557,476,505,'gold',.29);
  art+=many(68,j=>many(123,i=>dot(i*13,j*12,.92+sin(i/15+j/7)*.65,c,.29)));
  const via=(x,y,k)=>move(x,y,ring(0,0,1.4*k,c,1,.54)+dot(0,0,k,c)+dot(0,0,k*.6,'#0e2929')+dot(0,0,k*.3,'#080f0e'));
  // A milled octagonal socket with nested buses and through holes.
  art+=lathe(500,368,8,i=>{
    let sector=many(15,j=>{
      const u=j*10-74,w=235+r(0,69),s=u<0?-1:1,l=abs(u)*.9+15;
      const d=`M${u} -860V-${n(w+201)}l${n(-s*l)} ${n(l)}v${n(201-l)}`;
      return ink(d,c,j%3?2.2:4,.79)+via(u-s*l,-w,3.7);
    });
    sector+=fill('M-90 -606L-138 -403L0 -254L138 -403L90 -606L166 -443L0 -208L-166 -443Z',url('mill'),.64);
    return group('rotate(22.5)',sector)+via(0,-337,18)+via(0,-412,9)+via(0,-270,8);
  });
  art+=many(9,i=>ring(500,368,182+i*9,c,i%4?.7:2,.48));
  return art+haze(486,360,441,385,'shade',.97);
}

function knowledge() {
  const r=random(617), c='#bfeafe';
  let art=ground(['#08203b','#1e5779','#5e9fa7','#0b384a']);
  art+=haze(1220,189,520,362,'azure',.82)+dust(r,c)+sun(1353,147,60,'#fff6d2');
  art+=many(188,i=>{const x=r(0,1600),y=r(10,675);return line(x,y,x+r(50,310),y,c,n(r(.6,2.4)),r(.08,.35));});
  for(let j=0;j<3;j++) for(let i=0;i<6;i++){
    const x=i*305+r(-80,132),y=342+j*144+r(-69,98);
    art+=etchedCloud(n(x),n(y),n(r(.94,1.86)),['#47819e','#2e6387','#173c5a'][j],'#a7e1ed',.93);
  }
  art+=haze(1095,363,526,364,'shade',.97);
  // A paper archive turning into packets above the cloud bank.
  art+=many(18,i=>{
    const a=i*.32+1.72,x=1090+cos(a)*395,y=356+sin(a)*244;
    const page=fill('M-24 -32H10L24 -18V32H-24Z','#e8f5df')+fill('M10 -32V-18H24Z','#8bbbd0')+many(5,k=>line(-16,k*6-10,k===4?3:15,k*6-10,'#4786a2',1.8));
    return group(`translate(${n(x)} ${n(y)}) rotate(${n(18*sin(a*3))}) scale(${n(.45+.33*sin(a*4))})`,page,.87);
  });
  return art+many(210,i=>{const a=r(0,6.28),s=r(.86,1.26),w=r(2,9);return rect(1090+cos(a)*396*s,350+sin(a)*253*s,w,w,c,r(.22,.86));});
}

function clock() {
  const r=random(131), c='#ffdb9e';
  let art=ground(['#0c102a','#242449','#403e67','#995a60']);
  art+=haze(361,360,639,692,'shade',.85)+dust(r,milk,2670);
  art+=many(57,i=>ring(500,364,230+i*8,c,i%7?.75:1.7,i%7?.29:.54));
  art+=lathe(500,364,360,i=>line(0,-294,0,i%5?-302:i%15?-311:-322,c,i%5?1.1:2.5,.95));
  art+=lathe(500,364,24,i=>ink('M0 -213V-780',c,1,.68,dashed)+move(0,-336,fill(i%3?'M0 -6L4 0L0 6L-4 0Z':sparkle,c)));
  // Phases of the moon set in the star atlas.
  art+=lathe(500,364,12,i=>{
    const dark='#21213f',phase=cos(i*PI/6);
    return move(0,-265,ring(0,0,22,c,1,.72)+dot(0,0,17,dark)+fill(`M0 -17A17 17 0 0 ${i<6?1:0} 0 17A${n(abs(phase)*17+.01)} 17 0 0 ${(i<6)===(phase>0)?1:0} 0 -17Z`,c));
  });
  for(const points of [[[25,209],[116,267],[159,231],[135,199],[95,205],[58,154]],[[634,129],[759,64],[798,116],[862,78],[941,114],[981,104]],[[616,602],[756,621],[794,543],[900,580],[960,530]]]){
    art+=ink(`M${points.join(' ')}`,milk,1,.74)+points.map(([x,y])=>dot(x,y,3,milk)+ring(x,y,6,milk,.9,.64)).join('');
  }
  return art+haze(501,354,263,266,'gold',.28)+haze(481,357,355,304,'shade',.83);
}

function drone() {
  const r=random(968);
  let art=ground(['#192243','#67517d','#ea8968','#ffcc88','#915468']);
  art+=dust(r,milk,910)+sun(828,380,106,'#ffedb9');
  art+=etchedCloud(1450,212,1.58,'#b66970','#ffce96',.75)+etchedCloud(1510,300,.86,'#d28876','#ffe2af',.85)+etchedCloud(755,300,.89,'#e49d78','#ffdfab',.88);
  art+=hills(r,485,46,94,'#ae6267','#ffd48b',.9)+hills(r,544,36,81,'#583c59','#f89779',3.78);
  for(let j=0;j<3;j++) {
    let x=-10;
    while(x<1600) {
      const w=r(18,72),h=r(21,142)*(x>1280?1.3:.74),y=601+j*87-h;
      const wall=['#45304e','#23253e','#101929'][j];
      art+=rect(x,y,w+2,820-y,wall);
      if(r()<.47) art+=rect(x+3,y-6,w*.55,8,wall)+line(x+6,y,x+6,y-r(12,61),wall,1.2)+dot(x+6,y-12,2,milk,.77);
      art+=line(x,y,x+w,y,'#ffba82',1.6,.79);
      for(let dx=4;dx<w-4;dx+=7) for(let dy=6;dy<h+53;dy+=10) if(r()<.4) art+=rect(x+dx,y+dy,3.6,r(2,6),'#ffd090',n(r(.2,.94)));
      x+=w;
    }
  }
  const route='M-80 644C536 766 839 6 1289 119S1441 612 1067 549S1268 152 1700 157';
  return art+many(4,i=>move(0,-i*9,ink(route,milk,1.35,i?.42:.86,i%2?dashed:'')))+birds(1278,87,r,6,.62,milk)+haze(1118,360,424,302,'shade',.69);
}

function laser() {
  const r=random(274), c='#ffdc89';
  let art=ground(['#ae483a','#ffc85d','#ffe297','#416235','#182c26'],wash('bank',['#8a8229','#344921','#0e221d']));
  art+=sun(697,174,93,'#fff3be')+many(146,i=>{
    const x=r(-200,1600),y=r(0,279),w=r(30,335);
    return fill(`M${x} ${y}l${w*.54} -${r(.6,4)}l${w*.46} 3Z`,'#fff1bc',n(r(.18,.77)));
  });
  art+=hills(r,250,59,163,'#c77954','#ffd38f',.9)+hills(r,276,41,101,'#935451','#ffc382',2.1)+hills(r,333,75,154,'#454444','#d2855b',4);
  art+=birds(266,100,r,7,1,'#422a28')+birds(836,116,r,4,.8,'#422a28');
  art+=fill('M-60 341C224 272 516 421 903 324S1412 409 1650 326V810H-60Z',url('bank'));
  art+=many(17,i=>{
    const y=356+i*18;
    const d=`M-60 ${y}C220 ${y-117+i*9} 420 ${y+126-i*8} 862 ${y-10}S1383 ${y+95} 1660 ${y-33}`;
    return ink(d,'#152e25',14+i*.5)+ink(d,'#dcac4a',3.6,.85)+move(0,5,ink(d,'#f1cd74',1.4,.75));
  });
  art+=fill('M-10 497Q208 415 590 502T1610 488V810H-10Z','#142e22');
  art+=many(102,i=>{
    const x=i*49-1600;
    const d=`M${450+(x-450)*.035} 468Q${x*.45+96} 547 ${x} 830`;
    return ink(d,i%5?'#93a046':c,4.3,.83)+move(8,0,ink(d,'#c6b664',1.7,.58));
  });
  art+=many(40,i=>pine(7+i*5,406+sin(i)*23,r(63,219),'#172b21'))+many(28,i=>pine(826+i*6,373-21*sin(i/8),r(35,126),'#162b26'));
  return art+haze(496,386,436,285,'shade',.76);
}

function ship() {
  const r=random(514), c='#ffde9b';
  let art=ground(['#0f2c4c','#488399','#88b7b2','#fce6a3'],wash('lake',['#8ebdb3','#277a85','#13455a','#092432']));
  art+=dust(r,milk,730)+sun(1334,169,87,'#fff6c8');
  art+=hills(r,248,48,135,'#477080','#eac88a',1.84)+hills(r,304,51,110,'#254653','#8bbca5',2.2);
  art+=rect(0,338,1600,462,url('lake'));
  art+=many(2380,()=>{
    const y=r(339,800),x=r(0,1630),w=r(7,83),reflection=abs(x-1312)<r(15,138)*(1+(y-254)/600);
    return line(x,y,x+w,y+r(-1,1),reflection?c:r()<.52?'#082b3b':'#b6d7bb',n(r(.4,2.4)),n(r(.08,reflection?.91:.32)));
  });
  for(const [start,k] of [[780,-1],[1399,1]]) {
    art+=group(`translate(${start} 338) scale(${k} 1)`,fill('M0 8Q230 0 391 -135V34Z','#183b41')+many(116,i=>pine(i*3.5,11-(i*3.5)**2*.0009,r(11,93),'#15383c')));
  }
  art+=birds(766,136,r,6,.74,milk)+haze(1090,363,536,324,'shade',.68);
  return art+group('translate(1101 500) scale(1 .28)',many(27,i=>ring(0,0,109+i*23,'#a8ecda',i%4?1.6:4.4,.64-.017*i)));
}

function culture() {
  const r=random(679), gold='#f6ba61', linen='#ffde9c';
  let art=ground(['#521525','#a7321f','#692337','#33142c'],hatch('warp','#0c1225',0,3)+hatch('weft','#d9a272',90,4));
  const motif = fill('M-39 0L0 -39L39 0L0 39Z','#280f1e')+ink('M-39 0L0 -39L39 0L0 39ZM-29 0L0 -29L29 0L0 29Z',gold,4)+
    fill('M-17 0L0 -17L17 0L0 17Z',linen)+fill('M-8 0L0 -8L8 0L0 8Z','#841f27')+
    lathe(0,0,4,()=>ink('M-9 -28H-16V-21H-23V-14H-30',linen,2.5)+fill('M-38 -38H-18L-38 -18Z','#c74829'));
  art+=many(18,i=>many(11,j=>move(i*81,j*80-26,motif,.26+.36*abs(cos(i*.52)))));
  art+=rect(0,0,1600,800,url('warp'),.48)+rect(0,0,1600,800,url('weft'),.38);
  art+=many(2,i=>move(0,606*i,rect(0,36,1600,63,'#401925')+many(74,j=>group(`translate(${j*22} 67) scale(.26)`,motif))+many(5,j=>rect(0,36+j*15,1600,1.8,gold,.6))));
  art+=haze(495,378,508,490,'shade',1);
  // An embroidered rosette: overlapping satin stitches inside a star.
  art+=lathe(500,375,16,i=>{
    const leaf='M0 -407Q92 -283 0 -126Q-92 -283 0 -407Z';
    return fill(leaf,i%2?'#831e1c':'#522134')+fill(leaf,url('cross'),.27)+ink(leaf,gold,2,.86)+many(12,k=>{
      const y=-316+8*k;
      return ink(`M-34 ${y}l34 31l34 -31`,k%2?gold:linen,2,.76);
    })+group('translate(0 -349) scale(.72)',motif)+move(0,-388,fill(sparkle,linen));
  });
  return art+ring(500,375,277,gold,3,.78)+haze(500,372,371,319,'shade',.88)+many(99,()=>move(r(707,1018),r(10,750),fill('M0 -6L6 0L0 6L-6 0Z',gold),r(.27,.91)));
}

function piano() {
  const r=random(38), c='#ffe1a9';
  let art=ground(['#201530','#49233a','#762f29','#31162b']);
  art+=haze(1114,325,578,512,'gold',.43)+dust(r,c,983);
  art+=many(85,i=>ring(1120,365,118+i*5.4,i%6?'#ff9d6a':c,i%6?.9:1.4,.34));
  art+=lathe(1120,365,168,i=>line(0,-267,0,-279-abs(67*sin(i/3.4)+35*sin(i/12)),c,4.25,.79));
  art+=haze(1120,369,431,351,'shade',.97);
  const stave='M-30 616C420 148 628 847 927 628S1278 73 1496 150Q1572 173 1650 324';
  art+=many(5,i=>move(0,i*17-40,ink(stave,c,2,.86)));
  for(const [x,y,angle] of [[649,611,13],[745,665,6],[828,650,-11],[914,654,-30],[982,578,-39],[1277,199,-31],[1388,143,-12],[1459,164,5],[1518,191,28],[1571,207,42]]){
    art+=group(`translate(${x} ${y}) rotate(${angle})`,group('rotate(-20) scale(1.44 1)',dot(0,0,7,c))+ink('M9 0V-49Q28 -41 26 -22',c,3));
  }
  return art;
}

function web() {
  const r=random(322), c='#cdf675';
  let art=ground(['#102b25','#356642','#122722','#0b171e'],glow('lime','#cdff67'));
  art+=dust(r,milk)+haze(488,348,496,461,'lime',.53);
  // The ribbon returns as a spiral stack of window frames.
  art+=many(35,i=>{
    const t=i/34;
    return group(`translate(502 368) rotate(${n(-34+t*63)}) scale(${n(.57+t*1.22)})`,
      ink('M-362 -231H362V231H-362ZM-362 -206H362',c,i%4?.9:2,.22+.39*t)+many(3,j=>dot(-343+j*13,-218,3,c,.72)));
  });
  art+=many(76,i=>{
    const t=i/75;
    return ink(`M-30 ${163+113*t}C325 ${-410+580*t} 511 ${1280-441*t} 929 ${427+97*t}S1449 ${180-431*t} 1650 690`,c,1.1,.32+.42*t);
  });
  return art+haze(511,343,451,345,'shade',.89);
}

const printers={signal,pcb,knowledge,clock,drone,laser,ship,culture,piano,web};
async function print(plate) {
  const {id}=plate;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1200" viewBox="0 0 1600 800">${defs}${printers[id](plate)}</svg>`;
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
// be encoded as millions of independent speckles in ten full-size images.
const r = random(5913);
const tooth = Buffer.from(Array.from({ length: 160 * 160 }, () => (r()+r()) * 127.5));
const grain = await sharp(tooth, { raw: { width: 160, height: 160, channels: 1 } }).webp({ quality: 78 }).toBuffer();
await writeFile(new URL('../assets/print-grain.webp', import.meta.url), grain);
for(const plate of plates) await print(plate);
if (!process.argv.includes('--projects')) {
  await printOverture();
  await buildAtlas();
  await printLandscape();
}
