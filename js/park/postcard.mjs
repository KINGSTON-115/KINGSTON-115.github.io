import {coastRoll,onFilm} from '../exhibition.mjs';
import { moments } from './cat-trail.mjs';
import { regions } from './regions.mjs';

// Small line engravings for the postmarks, in a 120-unit circle.
const plates={
  rainbow:'M-36 10A36 36 0 0 1 36 10M-28 10A28 28 0 0 1 28 10M-20 10A20 20 0 0 1 20 10M-38 21Q-29 12 -20 21T0 21T20 21T40 21M-20 32Q-11 23 0 32T20 32',
  rouge:'M-37 7H36M-21 6A21 21 0 0 1 21 6M0 -24V-38M-23 -18L-32 -28M23 -18L32 -28M-36 20Q-25 13 -15 20T5 20T25 20L37 18M-20 31Q-10 25 1 31T20 31',
  studio:'M-29 28H29M-17 27L-12 -6H12L17 27M-19 -6H19M-11 -6V-24H11V-6M-16 -24L0 -37L16 -24M0 28V12M-36 -21L-20 -16L-36 -11M36 -21L20 -16L36 -11',
  voyage:'M-38 -5L-23 -18L-9 -19L9 -16L13 3L31 0L32 -20L9 -16M-39 19Q-29 13 -19 19T1 19T21 19T41 19M-22 29Q-12 23 -2 29T18 29',
  cat:'M-31 -5L-30 -31L-10 -18Q0 -22 10 -18L30 -31L31 -5C44 36 -44 36 -31 -5ZM-15 0Q-10 -6 -6 0M6 0Q10 -6 15 0M-3 6L0 9L3 6ZM-21 5L-39 2M-21 10L-39 14M21 5L39 2M21 10L39 14',
  lakeside:'M-40 13Q-32 7 -19 13T3 13T26 13T40 13M-27 23Q-18 17 -5 23T24 23M-19 4A19 19 0 1 1 19 4M0 -38V-30M-31 -30L-25 -23M31 -30L25 -23M-40 -9H-30M30 -9H40M-12 32H11',
  'lens-dusk':'M-41 9Q-22 1 -1 9T40 9M-30 19Q-14 13 0 19T29 19M-18 -4A18 18 0 0 1 18 -4M-34 -26Q-26 -33 -17 -20Q-13 -31 -2 -32M15 -35Q24 -36 27 -29Q32 -35 38 -32',
  'lens-blue':'M-37 12H36L24 23H-24ZM-4 -36V7H-31ZM3 -23V7H24ZM-31 31Q-19 24 -3 31T31 31',
  'lens-harbor':'M-37 10H37M-29 10A30 30 0 1 1 29 10M-19 10A20 20 0 1 1 19 10M-26 19H27M-16 27H16M-8 35H8',
  snow:'M-40 14Q-15 25 39 10L24 22H-25ZM-21 15C-17 -10 6 -10 10 14M10 14L19 -5L26 13M8 -4L18 -15L29 -5ZM23 1L40 -16M-22 -38V-12M-33 -32L-11 -18M-33 -18L-11 -32M-18 30H17',
  arles:'M-29 -6H20Q20 23 -4 23Q-25 23 -29 -6ZM19 0Q41 -6 28 8Q22 13 16 12M-33 27Q-8 34 25 27M-15 -12C-5 -18 -22 -24 -13 -34M-3 -11C9 -22 -6 -25 2 -39M22 -38L25 -26L36 -23L25 -20L22 -9L19 -20L8 -23L19 -26Z',
  flight:'M-24 -22L24 22M-24 22L24 -22M-12 0A12 12 0 1 0 12 0A12 12 0 1 0 -12 0M-36 -22H-12M12 -22H36M-36 22H-12M12 22H36M-24 15V29M-24 -15V-29M24 15V29M24 -15V-29',
  garden:'M0 21Q-37 21 -39 -8Q-10 -7 0 21Q15 -7 39 -8Q37 21 0 21M0 18Q-22 -4 0 -34Q22 -6 0 18M-13 4L-23 -22L-10 -15M13 4L23 -22L10 -15M-31 28H26M-17 35H9',
  gold:'M-39 -13L38 -30L9 21L-4 6L-15 23L-17 0ZM-17 0L38 -30L-4 6M-39 26Q-18 16 6 30T37 22M-36 12L-25 9',
  fuji:'M-41 12Q-18 3 -5 -23H7Q19 2 41 12M-16 -6L-6 -11L-4 -7L0 -13L6 -8L8 -11L14 -7M-38 18Q-28 12 -19 18T0 18T19 18T38 18M-27 26H24M-33 -17A7 7 0 1 0 -19 -17A7 7 0 1 0 -33 -17',
  park:'M-27 32L0 -12L27 32M-30 32H30M-30 -9A30 30 0 1 0 30 -9A30 30 0 1 0 -30 -9M-30 -9H30M0 -39V19M-21 -30L21 12M21 -30L-21 12',
  night:'M-38 -1C-11 7 -11 -31 9 -28C39 -24 27 6 9 5C-9 4 0 -20 12 -12C17 -9 15 -4 11 -4M-38 9C-18 0 -17 26 7 16S35 7 40 9M-28 24Q-16 36 28 21M-25 -28Q-24 -19 -17 -18Q-24 -17 -25 -9Q-26 -17 -34 -18Q-26 -19 -25 -28Z',
  jade:'M-39 10L-21 -14L-10 -1L7 -32L23 -5L29 -12L41 7M-27 6L-19 2L-16 9L7 -32M2 4L18 -6M-37 17Q-8 6 36 14Q-26 22 20 30M-27 -23A7 7 0 1 0 -17 -31',
  bian:'M-40 9Q0 -26 40 9M-35 16Q0 -18 35 16M-28 25Q-18 21 -5 25T26 25M-24 -1V-10M24 -1V-10M-13 -6V-15M13 -6V-15M0 -8V-18M-11 -33Q0 -38 11 -33L9 -22Q0 -18 -9 -22Z',
};
function postmark(c,id){
  c.save();c.rotate(-.21);c.strokeStyle='#b83925';c.lineWidth=3;c.lineCap=c.lineJoin='round';
  for(const r of [57,51]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();c.lineWidth=1.5;}
  c.lineWidth=2.7;c.stroke(new Path2D(plates[id]??plates.park));c.lineWidth=1.6;
  for(let n=-1;n<2;n++){
    c.beginPath();c.moveTo(49,n*10);c.bezierCurveTo(82,n*10-19,96,n*10+19,128,n*10);c.stroke();
  }
  c.restore();
}
export function postcard(frame,id,title,count){
  const paper=document.createElement('canvas'),scale=frame.width/1920;
  paper.width=Math.round(2000*scale);paper.height=frame.height+Math.round(242*scale);
  const c=paper.getContext('2d');c.scale(scale,scale);
  const y=frame.height/scale+40;
  c.fillStyle='#f7f0dc';c.fillRect(0,0,2000,y+204);
  c.drawImage(frame,40,40,1920,y-40);
  c.fillStyle='#233a3a';c.font='64px Georgia, "Songti SC", SimSun, serif';
  c.fillText(title,57,y+99,940);
  const date=new Date(),two=n=>String(n).padStart(2,'0');
  c.fillStyle='#846644';c.font='26px "JetBrains Mono", monospace';
  const serial=onFilm(id)?`F0${coastRoll.indexOf(onFilm(id))+1}`:id==='studio'?'XI':id==='voyage'?'BAY':id==='cat'?'PAW':id==='flight'?'AIR':id==='lakeside'?'LAKE':regions.includes(id)?two(regions.indexOf(id)+1):id.toUpperCase(),stamp=`${date.getFullYear()}.${two(date.getMonth()+1)}.${two(date.getDate())}`;
  c.fillText(`L U M E N   P A R K    /    ${serial}    ·    ${stamp}`,60,y+153,910);
  const total=id==='rainbow'?0:id==='voyage'?7:id==='park'||id==='lakeside'?10:3;
  c.translate(1190,y+106);c.strokeStyle='#a58351';c.lineWidth=2;
  for(let i=0;i<total;i++){
    c.save();c.translate((i-(total-1)/2)*(total===3?51:32),0);
    const star=new Path2D('M0 -15Q1 -2 11 0Q1 2 0 15Q-1 2 -11 0Q-1 -2 0 -15Z');
    c.stroke(star);if(i<count)c.fill(star);c.restore();
  }
  c.translate(255,-45);c.strokeStyle='#233a3a';c.lineCap='round';c.scale(1.28,1.28);
  signature(c);
  c.translate(306,27);c.scale(1.14,1.14);postmark(c,id);
  return paper.toDataURL('image/jpeg',.95);
}
export function signature(c){
  for(const [i,path] of document.querySelectorAll('.wordmark path').entries()){
    c.lineWidth=i?2:3.6;c.stroke(new Path2D(path.getAttribute('d')));
  }
}

// Contact print, made from the three actual views (including free look).
// Retain only a small crop of each frame, and only until the ticket is printed.
export function exposure(source){
  const strip=document.createElement('canvas');strip.width=620;strip.height=440;
  const ratio=Math.min(source.width/strip.width,source.height/strip.height);
  const w=strip.width*ratio,h=strip.height*ratio;
  strip.getContext('2d').drawImage(source,(source.width-w)/2,(source.height-h)/2,w,h,0,0,strip.width,strip.height);
  return strip;
}
export function ticket(frames,t,film=false){
  const coast=film==='coast',bells=film==='bells';
  const paper=document.createElement('canvas');paper.width=2160;paper.height=1000;
  const c=paper.getContext('2d'),gold='#e8bb77',navy='#112e37',ink='#244246';
  const text=(s,x,y,size,color,serif=false,max=1600)=>{
    c.font=`${size}px ${serif?'Georgia, "Songti SC", SimSun, serif':'"JetBrains Mono", monospace'}`;
    c.fillStyle=color;c.fillText(s,x,y,max);
  };
  c.fillStyle='#f6efd9';c.fillRect(0,0,2160,1000);
  c.fillStyle=navy;c.fillRect(19,19,2122,712);
  c.lineWidth=2;c.strokeStyle='#c5985e';c.strokeRect(35,35,2090,930);
  c.save();c.clip(new Path2D('M36 36H2124V730H36Z'));
  for(let i=0;i<15;i++){
    c.beginPath();c.ellipse(1530,343,1130+Math.sin(i*.82)*97,158+15*i,-.2,0,2*Math.PI);
    c.strokeStyle='#d9b67d36';c.stroke();
  }
  c.restore();
  text(t(bells?'game.dawnAlbum':coast?'game.afterlight':film?'game.triptych':'game.express'),92,149,78,'#fff2ce',true,730);
  text(bells?'L U M E N   /   M O R N I N G   B E L L S':coast?'C H A R L E S    /    A F T E R L I G H T':film?'L U M E N    P A R K    /    A E R I A L    F I L M':'L U M E N    P A R K    /    T H R O U G H    T I C K E T',940,119,24,gold);
  text(bells?'Nº  0 9':coast?'Nº  0 3':film?'Nº  0 5':'Nº  0 1',1824,126,40,'#ffda90',true);
  const route=film?[0,1,2]:['train','river','ascent'];
  for(const [i,leg] of route.entries()){
    const x=95+i*675;
    c.strokeStyle=gold;c.strokeRect(x-7,204,634,454);c.drawImage(film?frames[i].print:frames[leg],x,211);
    c.fillStyle=navy;c.fillRect(x+17,227,79,49);text(`0${i+1}`,x+35,264,31,gold);
    c.save();c.translate(x+54,704);c.fillStyle='#f6efd9';c.beginPath();c.arc(0,0,75,0,Math.PI*2);c.fill();postmark(c,bells?'rouge':coast?coastRoll[i].id:film?'flight':regions[i]);c.restore();
    text(coast?t('photograph.'+coastRoll[i].stem):film?frames[i].label:t('game.'+['rideTrain','rideRiver','rideAscent'][i]),x+192,710,32,'#ffe6b4',true,423);
    if(i<2){c.setLineDash([6,12]);c.strokeStyle='#c39a6880';c.beginPath();c.moveTo(x+648,190);c.lineTo(x+648,938);c.stroke();c.setLineDash([]);}
  }
  const now=new Date(),two=n=>String(n).padStart(2,'0');
  text(`${now.getFullYear()} . ${two(now.getMonth()+1)} . ${two(now.getDate())}`,93,868,39,ink);
  text(bells?'D A T E    /    L P – 0 9':coast?'D A T E    /    3 5   M M':film?'D A T E    /    L P – 0 5':'D A T E    /    L P – 0 1',96,923,21,'#87603d');
  text(t(bells?'game.rouge':coast?'game.gallery':film?'game.flightLink':'game.itinerary'),808,874,34,ink,true,590);
  text(film?'C O N T A C T    P R I N T':'R O U N D    T R I P',809,923,21,'#87603d');
  c.translate(1640,799);c.scale(1.59,1.59);c.strokeStyle=ink;c.lineCap='round';signature(c);
  return paper.toDataURL('image/jpeg',.94);
}
// A hand-bound proof with the player's view opposite the photographer's.
// Fit each negative at its own aspect ratio, including the vertical lawn.
export function catAlbum(story,t){
  const paper=document.createElement('canvas');paper.width=2100;paper.height=1570;
  const c=paper.getContext('2d'),cream='#fff2d5',ink='#173d3b',red='#bd4928';
  function text(str,x,y,size,color=ink,max=1800){
    c.fillStyle=color;c.font=`${size}px Georgia, "Songti SC", SimSun, serif`;c.fillText(str,x,y,max);
  }
  c.fillStyle='#efdfbf';c.fillRect(0,0,2100,1570);
  c.fillStyle=ink;c.fillRect(36,36,2028,865);
  c.strokeStyle='#ca9c61';c.lineWidth=2;c.strokeRect(52,52,1996,1466);
  text(t('game.cat'),99,158,78,cream,1130);text('C H A R L E S     /     L U M E N    P A R K',1370,141,28,'#ffd282');
  story.prints.forEach((frame,i)=>{
    const x=108+640*i,img=story.originals[i];
    c.fillStyle=cream;c.fillRect(x-7,220,618,467);c.drawImage(frame,x,227,604,428);
    text(`0${i+1}`,x+5,763,36,'#f5ab64');text(t('game.'+moments[i].line),x+79,762,34,cream,532);
    c.save();c.translate(x+302,1085);c.rotate([-.043,.041,-.032][i]);
    if(img.naturalWidth){
      const k=Math.min(552/img.naturalWidth,419/img.naturalHeight),w=img.naturalWidth*k,h=img.naturalHeight*k;
      c.shadowColor='#27130777';c.shadowBlur=20;c.shadowOffsetY=12;c.fillStyle=cream;c.fillRect(-w/2-15,-h/2-15,w+30,h+36);
      c.shadowColor='transparent';c.drawImage(img,-w/2,-h/2,w,h);
      c.fillStyle='#e4be76cc';c.fillRect(-66,-h/2-34,132,48);
    }
    c.restore();c.textAlign='center';text(t('photograph.'+moments[i].stem),x+302,1392,40,ink,560);c.textAlign='left';
  });
  text('F I E L D    N O T E S     /     0 2',112,1484,23,red);
  c.save();c.translate(1460,1412);c.scale(1.25,1.25);c.strokeStyle=ink;c.lineCap='round';signature(c);c.restore();
  c.translate(1860,1435);postmark(c,'cat');
  return paper.toDataURL('image/jpeg',.95);
}
