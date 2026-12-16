// The closing plates continue the palette of the four project spreads. Live
// foregrounds (the compass, focus marks and folded letter) are drawn in HTML.
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { n, many, rect, dot, fill, ink, line, group, move, wash, glow, haze, url, ring, defs, random, birds, ridge, pine } from './print-ink.mjs';

const { sin, cos, PI } = Math;
const page = '#10110f', gold = '#ffd38b', vellum = '#ffebbc';
const star = 'M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12Z';
function sky(r, w, h) {
  return many(w, () => dot(r(0,w), r(0,h), r(.25,1.4), vellum, n(r(.18,.9)))) +
    many(Math.floor(w/39), () => group(`translate(${n(r(0,w))} ${n(r(0,h))}) scale(${n(r(.25,.82))})`,fill(star,vellum)));
}
function dial(x,y,radius) {
  const markings = many(180, i => group(`rotate(${i * 2})`, line(0,-radius,0,-radius+(i%15===0?19:i%5===0?10:4), gold, i%5?1:2, .66)));
  return move(x,y, markings + ring(0,0,radius+4,gold,1,.56)+ring(0,0,radius-24,gold,1,.5)+
    many(13,i=>ring(0,0,radius+13+i*10,gold,.85,.28-i*.018)) +
    many(12,i=>group(`rotate(${i*30})`,ink(`M0 -${radius}V-34`,gold,.9,.5,'stroke-dasharray="1 5"'))));
}
// Cut each silhouette into uneven rock faces. The lit flanks share the same
// edge as the shadow, so fine seams remain intact even on a small display.
function crag(r, points, base, light) {
  const edge=[];
  function split([x,y],[u,v],roughness) {
    if (u-x < 5) { edge.push([x,y]); return; }
    const m = [(x+u)/2,n((y+v)/2+r(-roughness,roughness))];
    split([x,y],m,roughness*.63); split(m,[u,v],roughness*.63);
  }
  for(let i=1;i<points.length;i++) split(points[i-1],points[i],7);
  edge.push(points.at(-1));
  const outline=`M${edge.join(' ')}V510H-10Z`;
  let art=fill(outline,base)+fill(outline,url('cut'),.36);
  for(let j=1;j<edge.length;j++) {
    const [x,y]=edge[j-1], [u,v]=edge[j];
    const height=r(25,114), lean=(x-1120)*.14+r(-4,8);
    if(y>v) art+=fill(`M${x} ${y}L${u} ${v}l${n(lean-16)} ${n(height)}Z`,light,n(r(.25,.91)));
    else art+=line(x,y,x+lean+15,y+height*.7,light,r(.3,1.2),.35);
  }
  return art+ink(`M${edge.join(' ')}`,light,1.5,.88);
}
function summit() {
  const r=random(432);
  let a=`<defs>${wash('peak',[page,'#102525','#234341','#ae8c55','#222d25'])}</defs>`+rect(0,0,1600,500,url('peak'));
  a+=haze(1120,282,480,231,'gold',.65)+sky(r,1600,305);
  a+=many(75,i=>line(r(635,1540),206+i*2.1,r(850,1670),206+i*2.1,gold,r(.4,1.6),.32));
  a+=ridge(r,340,49,134,'#84704c',gold,2.5);
  const skyLayer=a;
  a=crag(r,[[-10,419],[687,312],[803,246],[872,307],[955,218],[986,237],[1033,183],[1057,197],[1120,115],[1181,208],[1194,197],[1269,287],[1340,201],[1385,249],[1440,220],[1605,358]],'#24433e','#ffcf77');
  // Snow caps and glacial faults.
  a+=fill('M1120 115L1095 158L1101 152L1070 221L1077 214L1040 269L1073 187L1061 201Z M1120 115L1150 177L1144 171L1157 208L1129 161L1131 171Z',vellum,.92);
  const peak=a;
  a=crag(r,[[-10,365],[604,400],[802,302],[872,335],[966,291],[1020,323],[1120,255],[1198,331],[1270,357],[1450,260],[1610,346]],'#17302d','#b58b55');
  a+=ridge(r,396,42,121,'#142824','#988055',.3);
  a+=many(310,i=>pine(i*5.3,454+25*sin(i/16),r(22,85),'#0e201c'));
  a+=many(91,i=>pine(1320+i*3.4,485-i*.73,r(59,182),'#0d1715'));
  return {sky:skyLayer, compass:dial(1120,208,177), peak, forest:a, geese:birds(1239,150,r,6,.75,'#fff1c2')};
}
function palm(r,x,y,scale,lean) {
  const shade='#09191e';
  let leaves=fill('M-47 359Q1 143 0 0Q23 114 -25 359Z',shade);
  for(let i=0;i<13;i++) {
    const span=r(90,201), arch=r(49,122), slope=r(-.6,.7);
    const point=t=>[span*t,-arch*4*t*(1-t)+slope*t*span];
    let branch='';
    for(let j=0;j<38;j++) {
      const t=j/38, [x0,y0]=point(t), [x1,y1]=point(t+.062);
      const l=(.15+sin(PI*t))*r(22,47);
      branch+=fill(`M${x0} ${y0}L${x1} ${y1}q${l*.5} ${l*.3} ${l*.57} ${l}Z`,shade);
    }
    leaves+=group(`scale(${i%2?-1:1} 1) rotate(${i*6.8-34})`,branch+ink(`M0 0Q${span/2} ${slope*span/2-arch*2} ${span} ${slope*span}`,shade,3.2));
  }
  return group(`translate(${x} ${y}) rotate(${lean}) scale(${scale})`,leaves);
}
function shore() {
  const r=random(689);
  let a=`<defs>${wash('dusk',['#10110f','#22263e','#635177','#c16c6b','#ffb272','#ffd193'])}</defs>`;
  a+=rect(0,0,1600,339,url('dusk'))+sky(r,1600,212)+haze(1100,285,425,195,'gold',.73);
  const dusk=a;
  const sun=many(16,i=>ring(1100,249,86+7*i,vellum,1,.42-.021*i))+dot(1100,249,77,'#fff1bb');
  a=`<defs>${wash('tide',['#bd7270','#354256','#182335','#10110f'])}</defs>`;
  for(let i=0;i<35;i++) {
    const x=r(460,1580), y=r(147,327), width=r(60,298);
    a+=many(6,j=>line(x+j*6,y+j*2,x+r(.32,1)*width,y+j*2, i%2?'#874459':vellum,r(.6,2),r(.17,.46)));
  }
  a+=ridge(r,332,25,86,'#925969','#f7b373',1.5)+ridge(r,354,46,140,'#553752','#d58166',.3);
  a+=rect(0,337,1600,164,url('tide'));
  a+=many(1550,()=>{
    const x=r(220,1600),y=r(337,501),sun=Math.abs(x-1100)<r(0,134);
    return line(x,y,x+r(4,80),y,sun?vellum:r()>.5?'#ff9480':'#0b1d2f',r(.5,2),r(.09,sun?.97:.52));
  });
  a+=fill('M1600 273Q1436 227 1336 292L1282 301L1250 330L1190 355H1600Z','#212638');
  a+=many(123,i=>rect(1320+i*2.4,319+r(-17,24),r(1,4),2,gold,r(.31,.8)));
  const coast=a;
  const flock=birds(844,177,r,7,.92,'#301f32')+birds(1162,131,r,4,.72,'#301f32');
  const palms=palm(r,1533,97,1.1,-14)+palm(r,1378,171,.84,-9)+palm(r,1297,258,.52,-2);
  return {sky:dusk, sun, coast, flock, palms:palms+fill('M1210 468Q1455 404 1620 362V510H1160Z','#0c191c')};
}
function book() {
  const r=random(557);
  const inks=`<defs>${wash('paper',['#fbe7ab','#da8e59','#863b40','#422638'])}${wash('cover',['#74302c','#361d2c'])}${glow('wine','#9c4342')}</defs>`;
  let a=inks+rect(0,0,800,680,page)+haze(390,368,390,356,'wine',.6)+haze(400,360,280,270,'gold',.22);
  a+=sky(r,800,530)+dial(401,356,253);
  const side=sign=>{
    let p=fill('M0 556Q-92 482 -338 509L-290 327Q-102 295 0 385Z',url('cover'));
    p+=ink('M0 556Q-92 482 -338 509L-290 327Q-102 295 0 385',gold,3);
    p+=fill('M0 541Q-82 474 -328 498L-281 307Q-147 273 0 386Z',url('paper'));
    p+=many(19,i=>ink(`M0 ${541-i*2}Q-95 ${474-i*5} ${-328+i} ${498-i*2.3}L${-281+i*2} 308`,i%3?'#f2ae72':'#5f3232',1.5,.8));
    p+=fill('M0 503Q-105 375 -308 451L-274 280Q-114 217 0 368Z',url('paper'));
    p+=many(21,i=>ink(`M0 ${500-i*6}Q-112 ${375-i*7} ${-307+i*1.6} ${449-i*8}`,gold,1.2,.48));
    return group(`translate(400 22) scale(${sign} 1)`,p);
  };
  const base=a;
  a=haze(400,309,175,241,'gold',.53);
  a+=many(44,i=>{
    const angle=i*2.4, dist=r(49,195);
    return group(`translate(${400+cos(angle)*dist} ${189+sin(angle)*dist*.73}) scale(${r(.3,.94)})`,fill(star,vellum));
  });
  const ribbon=fill('M235 489Q263 469 291 480L272 589L252 563L221 580Z','#ac3a28')+ink('M243 489L230 562L253 553L266 571L283 481',gold,1.8);
  return {sky:base, binding:inks+side(1)+side(-1), ribbon,
    lantern:a+dot(402,293,44,'#ffe5a0')+ring(402,293,51,gold,1.3)+birds(428,197,r,5,1.23,vellum)};
}
function aurora() {
  const r=random(497);
  let a=`<defs>${wash('sky',[page,'#101f21','#0c3939','#316449','#10110f'])}</defs>`+rect(0,0,1600,500,url('sky'));
  a+=haze(1096,297,563,318,'azure',.32)+sky(r,1600,392);
  const stars=a;
  const silk=many(121,i=>{
    const t=i/120;
    return ink(`M360 ${420-i*.6}C712 ${365+i*.42} 862 ${-200+640*t} 1116 ${164+139*t}S1398 ${427-450*t} 1640 ${30+275*t}`,i%6?'#aceda3':'#ffe4a1',1,.13+.2*t);
  });
  a=ridge(r,368,47,114,'#194442','#98c787',1.2)+ridge(r,399,41,85,'#12312d','#6faa8e',2.7);
  a+=many(325,i=>pine(i*5,475+cos(i/15)*21,r(48,128),'#0d2421'));
  a+=many(118,i=>pine(770+i*8,533+sin(i/16)*71-i*.56,r(36,180),'#0a1717'));
  return {sky:stars, silk, pines:a+birds(1354,187,r,5,.7,vellum)};
}
export async function buildAtlas() {
  const atlas={};
  for (const [name, draw] of Object.entries({summit,shore,book,aurora})) {
    const [w,h] = name==='book' ? [800,680] : [1600,500];
    // Crop the transparent plates to their actual ink. CSS re-registers the
    // bounds, so transforms never need to resample a flattened illustration.
    const bounds={};
    for(const [id,art] of Object.entries(draw())) {
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w*1.5}" height="${h*1.5}" viewBox="0 0 ${w} ${h}">${defs}${art}</svg>`;
      const image=sharp(Buffer.from(svg));
      const base=id==='sky';
      if (!base) image.trim({threshold:1});
      const {data,info}=await image.webp({quality:84,effort:5}).toBuffer({resolveWithObject:true});
      bounds[id]=[-info.trimOffsetLeft || 0,-info.trimOffsetTop || 0,info.width,info.height];
      const file=`atlas-${name}${base?'':'-'+id}.webp`;
      await writeFile(new URL(`../assets/${file}`,import.meta.url),data);
      console.log(`${file}: ${Math.round(data.length/1024)} KiB`);
    }
    atlas[name]=bounds;
  }
  await writeFile(new URL('../assets/atlas.json',import.meta.url),JSON.stringify(atlas,null,2)+'\n');
}
