// A blue-green handscroll for the shared gallery. The landscape isn't a scan:
// the first cascade, moon and landing are composed around the gaps in the hang.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { n, many, rect, dot, fill, ink, line, group, wash, glow, haze, url, random, birds } from './print-ink.mjs';

const width = 3840, height = 520;
const { sin, cos, abs, PI } = Math;
const gold = '#f2c478', silk = '#ffedbe', night = '#0a1b20';
const pigments = `<defs>
  ${wash('sky',['#091921','#1c363f','#3d6266','#978762','#d5b47f','#81714f'])}
  ${wash('water',['#c2a671','#718275','#3b615e','#1d3b38'])}
  ${wash('distant',['#33616a','#8d9c87','#dabe85'])}
  ${wash('blue',['#214f73','#206477','#427773','#89976c','#717e63'])}
  ${wash('green',['#123f63','#11626a','#418969','#b39b5b'])}
  ${wash('jade',['#162f40','#155052','#3c7765','#ae8745'])}
  ${wash('rock',['#726345','#234942','#0e2528','#0a1719'])}
  ${glow('light','#ffdb87')}${glow('vapor','#f6dfab')}
</defs>`;
const at = (x,y,s,art,flip=1) => group(`translate(${n(x)} ${n(y)}) scale(${n(s*flip)} ${n(s)})`,art);

// Break the skyline at several scales, keeping the original rock shoulders.
function edge(r, points, roughness) {
  const out=[];
  function split(a,b,k) {
    const [x,y]=a, [u,v]=b;
    if (u-x<3 && abs(v-y)<6) { out.push(a); return; }
    const mid=[n((x+u)/2),n((y+v)/2+r(-k,k))];
    split(a,mid,k*.64); split(mid,b,k*.64);
  }
  for (let i=1;i<points.length;i++) split(points[i-1],points[i],roughness);
  return [...out,points.at(-1)];
}

// Follow each fold downhill with a bundle of tapering, broken brush strokes.
// A few short, blunt dots of moss catch the light at the crest.
function mountain(r, points, base, tone, detail=1) {
  const rim=edge(r,points,detail ? 6 : 3);
  const path=`M${rim.join(' ')}`;
  const mass=`${path}V${base}H${rim[0][0]}Z`;
  let art=fill(mass,url(tone));
  if (!detail) return art+ink(path,silk,.75,.54);
  const clips=`cliff${points[0][0]}_${base}`;
  let strokes='';
  for (let i=1;i<rim.length-1;i++) {
    const [x,y]=rim[i], h=base-y;
    const light=rim[Math.min(i+4,rim.length-1)][1]<rim[Math.max(i-4,0)][1];
    const hue=light ? '#92c6a1' : night;
    const drift=sin(x/31)*.26+sin(x/76)*.36;
    const reach=h*r(.32,.98), bend=sin(x/15)*reach*.17;
    const column=(dx,dy,len,w)=>{
      const end=dx+len*drift;
      const a=dx+bend, b=dx+drift*len*.32-bend*.8;
      return `M${n(dx)} ${n(dy)}C${n(a)} ${n(dy+len*.44)} ${n(b)} ${n(dy+len*.64)} ${n(end)} ${n(dy+len)}C${n(b+w)} ${n(dy+len*.64)} ${n(a+w*.34)} ${n(dy+len*.45)} ${n(dx+w)} ${n(dy)}Z`;
    };
    if (i%3===0) strokes+=fill(column(x,y,reach,r(3,17)),hue,n(r(.05,.22)));
    for (let j=0;j<3;j++) {
      const d=column(x+r(-1,3),y+r(0,h*.28),reach*r(.36,1),r(.4,2));
      strokes+=fill(d,j===2 ? gold : hue,n(r(.1,.44)));
    }
    if (r()<.46) {
      const dx=x+r(-3,3), dy=y+r(-2,4);
      art+=line(dx,dy,dx+r(-1,1),dy-r(.5,3.8),night,n(r(.7,2.6)),.8);
      if (light) art+=dot(dx,dy-2,r(.5,1.5),gold,.83);
    }
  }
  return art+`<clipPath id="${clips}"><path d="${mass}"/></clipPath><g clip-path="url(#${clips})" opacity=".98">${strokes}</g>`+
    ink(path,night,2.5,.63)+ink(path,gold,1.2,.78);
}

function cascade(x,y,scale) {
  return at(x,y,scale,fill('M-7 0Q0 4 4 1L3 62L7 73L4 96L6 130L3 148L12 167L-8 170L1 144L-3 96L1 78L-4 62Z',night,.42)+
    ink('M-12 -4Q-1 -3 -2 13L-1 60L4 76L1 94L4 141L-2 163M1 2L2 62L6 72L4 98L6 142L9 164',silk,1.9,.93)+
    ink('M-4 0L-3 46M1 100L1 140L-7 165M0 152L-8 166',silk,.9,.86)+haze(2,164,37,15,'vapor',.93));
}

// Thin, gilded streamers of cloud sitting between the mineral washes.
function cloud(x,y,s,flip=1) {
  const d='M-140 9C-107 8 -75 2 -57 -3S-23 -7 -19 -12C-9 -26 11 -19 8 -11S-9 -9 -3 -13C-7 -7 11 -12 3 -17Q12 -22 20 -17C40 -28 52 -4 89 -6L157 -9C123 -3 83 -5 54 2S25 5 8 10S-38 10 -33 2Q-28 -5 -21 0C-31 0 -26 7 -9 3Q-21 11 -62 7Z';
  return at(x,y,s,haze(4,0,175,24,'vapor',.27)+fill(d,'#ebd5a4',.22)+ink(d,silk,.9,.65)+
    ink('M-98 11Q-34 14 -21 12T36 9M46 6Q72 0 139 -3M-92 1Q-25 -16 -21 -16M26 -13C41 -12 42 -4 65 -5',gold,1.1,.86),flip);
}

function hinterland(r) {
  let art=rect(0,0,width,height,url('sky'))+haze(1229,115,242,203,'light',.47)+
    haze(1229,115,73,70,'light',.4);
  art+=many(800,()=>{
    const x=r(0,width), y=r(86,370);
    return line(x,y,x+r(8,215),y,silk,n(r(.5,1.7)),n(r(.02,.17)));
  });
  art+=birds(1174,187,r,4,.65,night)+birds(2220,112,r,6,.76,gold)+birds(2813,151,r,5,.62,night);
  for(let j=0;j<2;j++) {
    const hills=Array.from({length:122},(_,i)=>{
      const x=i*32-10;
      const y=217+j*61+sin(x/145+j)*48+cos(x/41+j)*20+r(-27,22);
      return [x,n(y)];
    });
    art+=group('',mountain(r,hills,403,'distant',0),.46+j*.26);
  }
  art+=mountain(r,[[-10,76],[67,172],[99,199],[175,239],[239,220],[267,185],[298,189],[340,273],[458,335],[528,289],[556,207],[585,195],[607,150],[644,220],[688,147],[732,120],[770,233],[807,244],[835,284],[1022,378],[1204,395]],400,'blue');
  art+=mountain(r,[[198,400],[354,319],[380,235],[407,226],[443,314],[557,352],[581,294],[604,256],[615,181],[627,171],[639,92],[653,70],[666,74],[672,92],[689,98],[694,158],[704,183],[717,258],[741,229],[759,244],[785,318],[972,398]],400,'green');
  art+=cascade(667,151,1.1)+cloud(759,178,.83)+cloud(526,219,.88,-1);
  art+=mountain(r,[[1110,398],[1177,343],[1205,306],[1230,318],[1282,198],[1313,229],[1408,103],[1454,135],[1493,241],[1525,197],[1618,312],[1674,236],[1711,244],[1735,191],[1777,203],[1825,316],[1978,395]],400,'blue');
  art+=mountain(r,[[1852,397],[1977,275],[2001,168],[2019,163],[2045,257],[2080,221],[2106,97],[2123,58],[2142,65],[2175,185],[2237,252],[2263,175],[2294,195],[2307,261],[2393,317],[2567,394]],400,'green');
  art+=cascade(2127,137,1.32)+cloud(2116,221,1.4,-1);
  art+=mountain(r,[[2434,397],[2600,317],[2629,235],[2667,176],[2705,180],[2741,248],[2781,284],[2855,329],[2935,308],[3001,212],[3033,243],[3120,140],[3162,134],[3212,242],[3258,199],[3320,262],[3420,310],[3484,164],[3505,150],[3520,112],[3563,118],[3579,196],[3605,221],[3657,311],[3762,170],[3850,84]],400,'blue');
  art+=cloud(1333,240,1,-1)+cloud(1767,252,.93)+cloud(3156,205,1.23)+cloud(3524,168,.8,-1);
  // Mist gathers at the base of each massif, rather than filling the sky.
  art+=many(35,()=>haze(n(r(0,width)),n(r(292,381)),n(r(140,395)),n(r(31,88)),'vapor',n(r(.21,.67))));
  art+=mountain(r,[[-8,213],[120,350],[226,269],[282,222],[303,236],[350,338],[414,367],[536,401]],415,'jade');
  art+=mountain(r,[[338,415],[532,347],[578,261],[596,248],[636,338],[661,371],[710,332],[740,281],[776,272],[840,378],[892,359],[973,412]],416,'jade');
  art+=mountain(r,[[1274,408],[1421,282],[1472,301],[1595,391],[1697,278],[1767,313],[1812,289],[1864,365],[2020,408]],414,'green');
  art+=mountain(r,[[1918,416],[2142,319],[2176,271],[2219,324],[2252,300],[2352,391],[2500,355],[2585,409]],415,'jade');
  art+=mountain(r,[[2633,409],[2779,289],[2843,352],[2906,333],[3028,402],[3148,374],[3214,281],[3271,212],[3292,217],[3330,262],[3411,353],[3452,331],[3481,394],[3632,277],[3663,314],[3850,201]],415,'green');
  art+=rect(0,395,width,125,url('water'))+many(31,()=>haze(n(r(0,width)),n(r(376,408)),n(r(120,345)),n(r(13,54)),'vapor',.62));
  for (const x of [385,695,1228,1625,2038,2492,3035,3343,3710]) art+=haze(x,443,113,136,'light',.41);
  art+=many(3000,()=>{
    const x=r(-100,width), y=r(398,520);
    return line(x,y,x+r(3,86),y,r()<.56 ? silk : night,n(r(.45,1.35)),n(r(.08,.6)));
  });
  return art;
}

function pine(r,x,y,s,flip=1) {
  // The canopies lean back into the wind; clusters of needles leave small
  // gaps of sky through which the branches can still be seen.
  const trunk='M-6 1L1 -32L-11 -57L-5 -92L-13 -109L-4 -96L1 -78L-5 -59L6 -39L11 -67L8 -81L14 -72L15 -59L5 -31L4 -7L12 2L1 -3Z';
  let art=fill(trunk,night)+ink(trunk,gold,1,.7);
  for (const [dx,dy,bx,by,w] of [[-6,-85,-30,-103,19],[-8,-82,0,-116,23],[12,-63,30,-86,21],[-7,-58,-45,-67,30],[6,-36,44,-54,22],[1,-22,-22,-34,15]]) {
    const twig=`M${dx} ${dy}Q${n(bx*.6)} ${dy+3} ${bx} ${by}l-2 9Q${bx} ${by} ${dx} ${dy+3}`;
    art+=ink(twig,gold,3,.74)+ink(twig,night,2);
    art+=many(12,i=>{
      const px=bx+r(-w,w), py=by+r(-10,1)+abs(px-bx)*.24;
      const rr=r(4,13);
      const fan=Array.from({length:22},(_,j)=>{
        const a=j*2*PI/22, t=rr*r(.64,1.21);
        return [n(px+t*cos(a)),n(py+t*sin(a)*.54)];
      });
      const d=`M${fan.join(' ')}Z`;
      return fill(d,i%4 ? '#0a2929' : '#19443c')+ink(`M${fan.slice(11).join(' ')}`,i%3 ? '#90a362' : gold,.86,.9);
    });
  }
  return at(x,y,s,art,flip);
}

function pavilion(x,y,s,floors=1) {
  const roof='M-42 -40Q-24 -32 -7 -52L0 -62L7 -52Q24 -32 42 -40L31 -33Q9 -35 0 -32Q-9 -35 -31 -33Z';
  const course=fill(roof,night)+ink(roof,gold,1.4)+
    ink('M-35 -37Q-12 -34 0 -55Q12 -34 35 -37M0 -53V-36M0 -61V-69',silk,1)+dot(0,-63,2,gold)+
    rect(-25,-33,50,4,'#a9502b')+rect(-22,-29,44,23,night,.79)+
    many(4,i=>rect(i*15-23,-31,2.3,31,'#d48744')+rect(i*15-21,-30,.8,28,silk))+
    rect(-6,-25,12,15,'#d17639')+rect(-5,-23,10,10,'#ffdb84')+line(0,-25,0,-10,night,1.2)+
    rect(-29,-8,58,8,'#391d15')+many(11,i=>line(i*5.5-27,-8,i*5.5-27,0,gold,1.3))+line(-31,-8,31,-8,silk,1.4);
  const stilts=many(5,i=>rect(i*14-29,0,2,9,night));
  return at(x,y,s,stilts+many(floors,i=>at(0,-i*25,1-i*.1,course))+rect(-32,-2,64,5,night)+line(-33,-3,33,-3,gold,2));
}

function island(r,x,y,w,h) {
  const points=[[0,0],[.1,-.15],[.23,-.48],[.3,-.72],[.43,-.94],[.59,-.99],[.68,-.86],[.79,-.3],[1,0]];
  const rim=edge(r,points.map(([a,b])=>[n(x+(a-.5)*w),n(y+b*h)]),Math.min(4,h*.08));
  const path=`M${rim.join(' ')}`;
  let art=fill(`${path}Z`,url('rock'))+ink(path,gold,1.3,.65);
  for(const [a,b] of rim) {
    art+=line(a,b,a+r(-10,8),b+(y-b)*r(.12,.62),r()<.68 ? night : gold,n(r(.6,2.3)),.32);
    if (r()<.22) art+=dot(a,b-1,r(1,3.2),'#143932')+dot(a+1,b-3,r(.6,1.6),gold,.8);
  }
  return art+many(40,()=>{
    const dx=x+r(-w*.54,w*.45), dy=y+r(0,10);
    return line(dx,dy,dx+r(2,40),dy,r()<.6 ? night : gold,n(r(.7,2.6)),.6);
  });
}

function skiff(x,y,s,flip=1) {
  return at(x,y,s,fill('M-50 -11Q-14 -4 27 -7L48 -15L35 -2Q-12 3 -44 -3Z',night)+
    ink('M-50 -11Q-14 -4 27 -7L48 -15',gold,1.7)+
    fill('M-22 -9Q-22 -22 -15 -22H5Q14 -23 14 -8Z','#593620')+
    ink('M-22 -9Q-22 -22 -15 -22H5Q14 -23 14 -8M-7 -9Q-6 -23 -1 -22M1 -9Q1 -21 5 -22',gold,1.6)+
    fill('M-35 -10L-37 -20L-34 -28L-28 -25L-26 -18L-31 -19L-29 -10Z',night)+dot(-33,-28,3,night)+
    fill('M-41 -30L-34 -34L-26 -29Z',gold)+line(-28,-27,-55,4,night,1.7)+
    ink('M-85 2H64M-32 5H41M-14 9H19M46 6H82',silk,1.2,.83),flip);
}

function bridge(x,y,s) {
  return at(x,y,s,many(9,i=>{
    const h=12+sin(PI*i/8)*18;
    return rect(i*31-3,-h-2,4,h+2,night)+rect(i*31,-h-2,1.4,h+2,gold);
  })+ink('M-8 -12Q124 -48 256 -12',night,7)+ink('M-9 -17Q124 -53 257 -17M-9 -9Q124 -45 257 -9',gold,1.5));
}

function riverbank(r) {
  // Spaces between the headlands are transparent, not copies of the river.
  let art=bridge(255,456,.94)+bridge(1713,461,1.07)+bridge(2976,464,1.08);
  for (const [x,y,w,h] of [[267,460,240,44],[526,459,201,27],[755,442,102,16],[1091,428,147,18],[1503,454,362,33],[1655,464,169,54],[2010,464,344,36],[2310,430,152,19],[2816,443,357,25],[2979,464,104,22],[3291,464,248,60],[3592,435,367,28]]) {
    art+=island(r,x,y,w,h)+pine(r,x-w*.09,y-h+1,h/98)+pine(r,x+w*.06,y-h,h/136,-1);
  }
  art+=pavilion(302,425,.58)+pavilion(519,434,.75)+pavilion(1652,410,.95,3)+pavilion(1976,431,.72)+pavilion(2815,419,.63)+pavilion(3309,406,1.03,4);
  art+=skiff(826,469,.72)+skiff(1170,453,.56,-1)+skiff(1574,480,.48)+skiff(2221,456,.67,-1)+skiff(2666,478,.92)+skiff(2950,434,.37)+skiff(3529,466,.69,-1);
  art+=pine(r,171,455,1.69)+pine(r,118,428,2.08,-1)+island(r,52,531,548,122);
  art+=pine(r,607,449,1.04,-1)+pine(r,627,447,.59)+pavilion(679,446,1.12)+island(r,641,486,266,43);
  art+=pine(r,1254,432,1.38,-1)+pine(r,1314,416,1.04)+pine(r,1332,425,.64,-1)+island(r,1295,479,203,79);
  art+=pine(r,1890,452,.82)+pine(r,1854,442,1.33)+island(r,1827,534,468,99);
  art+=pine(r,2450,433,1.87)+pine(r,2409,441,1.14,-1)+island(r,2459,503,305,82);
  art+=pine(r,2638,422,.86,-1)+pavilion(2578,427,.93)+island(r,2612,450,180,30);
  art+=pine(r,3160,477,.92)+island(r,3124,493,268,34);
  art+=pine(r,3625,427,1.37,-1)+pine(r,3662,406,1.81)+island(r,3784,540,702,201);
  return art;
}

export async function printLandscape() {
  const r=random(1113);
  for(const [name,draw,top] of [['hills',hinterland,0],['bank',riverbank,130]]) {
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width*1.5}" height="${(height-top)*1.5}" viewBox="0 ${top} ${width} ${height-top}" stroke-linecap="round" stroke-linejoin="round">${pigments}${draw(r)}</svg>`;
    // Each mark has either a stroke or a fill. Apply alpha to that paint,
    // not a full-size compositing surface for each of the thousands of marks.
    const plate=svg.replace(/<(path|circle|ellipse|rect) [^>]*? opacity=/g, tag=>
      tag.replace(' opacity=',tag.includes('stroke=') ? ' stroke-opacity=' : ' fill-opacity='));
    const webp=await sharp(Buffer.from(plate)).webp({quality:80,effort:5,smartSubsample:true,alphaQuality:84}).toBuffer();
    await writeFile(new URL(`../assets/scroll-${name}.webp`,import.meta.url),webp);
    console.log(`${name}: ${Math.round(webp.length/1024)} KiB`);
  }
}
