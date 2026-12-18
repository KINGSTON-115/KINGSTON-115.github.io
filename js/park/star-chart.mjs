import {course,islets} from './navigation.mjs';
import {signature} from './postcard.mjs';

// A navy chart in a warm paper mount. Keep the actual track separate from
// the ideal seven-star figure: shortcuts and detours belong to the traveller.
export function starChart(v,t){
  const paper=document.createElement('canvas');paper.width=2160;paper.height=1440;
  const c=paper.getContext('2d'),ink='#0a2639',gold='#e8bb79',calm='#7ddbd1',cream='#fff1cc',tau=Math.PI*2;
  function text(str,x,y,size,color=cream,max=900,mono=false){
    c.fillStyle=color;c.font=`${size}px ${mono?'"JetBrains Mono", monospace':'Georgia, "Songti SC", SimSun, serif'}`;c.fillText(str,x,y,max);
  }
  function ring(x,y,r,tint,width=1){c.beginPath();c.arc(x,y,r,0,tau);c.lineWidth=width;c.strokeStyle=tint;c.stroke();}
  function line(x,y,u,w,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,w);c.lineWidth=width;c.strokeStyle=color;c.stroke();}
  c.fillStyle='#f3e8cb';c.fillRect(0,0,2160,1440);
  const dye=c.createRadialGradient(660,744,24,675,747,1380);
  dye.addColorStop(0,'#174952');dye.addColorStop(.49,ink);dye.addColorStop(1,'#071828');
  c.fillStyle=dye;c.fillRect(24,24,2112,1392);c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(43,43,2074,1354);
  text(t('game.voyage'),105,161,84,cream,550);text('0 5   /   0 7    ·    L U M E N   P A R K',735,143,25,gold,680,true);
  text(t('game.starChart'),1590,150,55,cream,430);
  line(99,199,2061,199,gold);line(1157,242,1157,1342,'#c8ae7d91');
  c.save();c.translate(621,766);
  for(const r of [107,214,321,428])ring(0,0,r,'#fce4a436');
  for(const r of [456,464,492])ring(0,0,r,gold,r===464?3:1);
  for(let i=0;i<180;i++){
    c.rotate(tau/180);line(0,468,0,i%5?475:489,gold,i%5?1.3:3);
    if(i%15===0)line(0,0,0,456,'#fbda9b33');
  }
  c.textAlign='center';
  for(const [i,s] of ['N','E','S','W'].entries())text(s,520*Math.sin(i*tau/4),-516*Math.cos(i*tau/4)+10,28,gold);
  c.beginPath();c.arc(0,0,454,0,tau);c.clip();
  const k=3.97;
  for(const [x,z,r] of islets){
    for(let n=0;n<8;n++){
      c.beginPath();
      for(let i=0;i<80;i++){
        const a=tau*i/80,s=k*r*(1+.07*Math.cos(a*5+x)+.054*Math.sin(a*7+z)+n*.091);
        c.lineTo(x*k+s*Math.sin(a),z*k+s*Math.cos(a));
      }
      c.closePath();if(!n){c.fillStyle='#1f5c61';c.fill();}
      c.strokeStyle=n?'#71bfbd49':calm;c.lineWidth=n?1:2;c.stroke();
    }
  }
  for(let i=0;i<7;i++){
    const p=course[i],q=course[i===6?3:i+1];
    line(p.x*k,p.z*k,q.x*k,q.z*k,'#f3dc9aac',2.4);
  }
  c.setLineDash([7,6]);
  for(let i=1;i<v.line.length;i++){
    const p=v.line[i-1],q=v.line[i];
    line(p.x*k,p.z*k,q.x*k,q.z*k,q.boat?calm:'#ff9862',4.65);
  }
  c.setLineDash([]);
  for(const p of course){
    c.save();c.translate(k*p.x,k*p.z);ring(0,0,23,gold,1.4);
    c.shadowColor='#ffb342';c.shadowBlur=21;c.fillStyle=cream;
    c.fill(new Path2D('M0 -24 Q1 -3 17 0 Q1 3 0 24 Q-1 3 -17 0 Q-1 -3 0 -24Z'));c.restore();
  }
  c.restore();
  for(const [i,label] of ['05    /    A I R','07    /    L A K E'].entries()){
    const x=255+i*405;line(x,1330,x+84,1330,i?calm:'#ff9862',5);text(label,x+107,1338,22,cream,254,true);
  }
  for(const [i,img] of [v.departure,v.breach].entries()){
    const x=1224+i*434;
    c.lineWidth=2;c.strokeStyle=gold;c.strokeRect(x-7,261,405,438);
    const w=img.height*391/424;c.drawImage(img,(img.width-w)/2,0,w,img.height,x,268,391,424);
    text(t(i?'game.cetacean':'game.skyLoan'),x,759,32,cream,394);
  }
  line(1220,811,2056,811,gold);text('L o R a    /    '+t('game.mockLog'),1224,879,26,calm,815,true);
  for(const [i,s] of v.samples.entries()){
    const y=966+i*80;
    text(`0${i+5}`,1224,y,30,gold,66,true);text(t('game.'+course[i+4].key),1317,y,37,cream,272);
    text('pH '+s.ph,1636,y,33,cream,194,true);text(s.ntu+' NTU',1863,y,33,cream,186,true);
  }
  line(1220,1188,2056,1188,gold);
  text(new Date().toLocaleDateString('sv-SE').replaceAll('-',' . '),1224,1308,35,gold,374,true);
  c.translate(1684,1233);c.scale(1.53,1.53);c.lineCap='round';c.strokeStyle=cream;signature(c);
  return paper.toDataURL('image/jpeg',.95);
}
