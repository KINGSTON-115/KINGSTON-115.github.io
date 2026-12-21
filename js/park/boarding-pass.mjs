import {ports} from './king-route.mjs';
import {excursions} from './excursions.mjs';

const tau=Math.PI*2;
function circle(c,x,y,r,ink,stroke=0){
  c.beginPath();c.arc(x,y,r,0,tau);
  if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.stroke();}
  else{c.fillStyle=ink;c.fill();}
}
// A single die cuts both the enamel pins on the bridge and the paper seals.
export function die(c,i,color,ground){
  c.save();c.fillStyle=c.strokeStyle=color;c.lineWidth=7;
  if(i===0){
    c.rotate(.27);c.beginPath();c.moveTo(0,-58);c.lineTo(42,-13);c.lineTo(0,59);c.lineTo(-42,-13);c.fill();
    c.fillStyle=ground;c.fillRect(-2,-58,4,117);c.fillRect(-42,-15,84,4);
  }else if(i===1){
    circle(c,0,0,56,color);circle(c,23,-18,48,ground);circle(c,20,-17,8,color);
  }else{
    circle(c,0,0,32,color);c.beginPath();c.ellipse(0,0,63,15,-.45,0,tau);c.stroke();
  }
  c.restore();
}
function sparkle(c,x,y,r,color){
  c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();c.moveTo(0,-r);
  for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,r,0);c.rotate(tau/4);}c.fill();c.restore();
}
// Printed only when the second side of a photograph is requested. No remote
// assets, fonts, serial numbers or player identifiers are needed to issue it.
export function boardingPass(sea,t){
  const page=document.createElement('canvas');page.width=2400;page.height=960;
  const c=page.getContext('2d'),paper='#fff0cc',navy='#102846',red='#ae4130';
  const en=document.documentElement.lang.startsWith('en');
  let seed=337;const rng=()=>(seed=Math.imul(seed,16807)>>>0)/4294967296;
  function text(str,x,y,font,color=navy,align='left',width=2200){
    c.font=font;c.fillStyle=color;c.textAlign=align;c.fillText(str,x,y,width);
  }
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  rect(0,0,2400,960,paper);c.strokeStyle=navy;c.lineWidth=4;c.strokeRect(36,36,2328,888);
  c.save();c.beginPath();c.rect(64,64,1486,586);c.clip();
  const dusk=c.createLinearGradient(0,64,0,645);
  for(const [s,col] of [[0,'#101939'],[.4,'#184673'],[.72,'#d76d63'],[.8,'#ffbc69'],[.82,'#2d697a'],[1,'#112d50']])dusk.addColorStop(s,col);
  rect(64,64,1486,586,dusk);
  for(let i=0;i<820;i++){
    const x=rng()*1500+64,y=rng()*386+64;circle(c,x,y,.42+rng()**3*2.1,'#ffe3abbb');
    if(i%67===0)sparkle(c,x,y,4+rng()*12,paper);
  }
  for(const [i,col] of ['#ff6861','#fb994f','#ffe379','#7bdfa5','#60c8ce','#7c9fed','#bd97e5'].entries()){
    c.beginPath();c.moveTo(54,582+i*3);c.bezierCurveTo(610,329+i*11,1151,519+i*7,1580,-43+i*19);
    c.lineWidth=7+i*.58;c.strokeStyle=col;c.stroke();
  }
  const planet=c.createLinearGradient(970,128,1136,398);
  planet.addColorStop(0,'#fff5b4');planet.addColorStop(.43,'#ffb469');planet.addColorStop(.96,'#d04d4e');
  circle(c,1081,279,161,planet);circle(c,1081,279,171,'#ffce86',1.5);
  c.save();c.beginPath();c.arc(1081,279,161,0,tau);c.clip();
  for(let i=0;i<60;i++)rect(902,120+rng()*320,360,rng()*6,'#ffef9c25');c.restore();
  c.beginPath();c.ellipse(1081,279,264,36,-.26,0,Math.PI);c.strokeStyle=paper;c.lineWidth=9;c.stroke();
  c.beginPath();c.ellipse(1081,279,284,44,-.26,0,Math.PI);c.lineWidth=2;c.stroke();
  for(let j=0;j<3;j++){
    c.fillStyle=['#a35360','#603652',navy][j];c.beginPath();c.moveTo(62,542);
    for(let x=60;x<1600;x+=29)c.lineTo(x,539-(.63+.37*Math.cos(x*.008))*Math.abs(x-881)*(.05+.066*rng())-73+j*26-22*rng());
    c.lineTo(1600,542);c.fill();
  }
  for(let i=0;i<1100;i++){
    const y=rng()*109,x=65+rng()*1488;rect(x,542+y,8+rng()*52,1+rng()*2,Math.abs(x-1060)<y+51?'#ffc277ab':'#86c9bf33');
  }
  c.save();c.translate(720,333);c.rotate(.32);
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-41,136,-179,121,-90,305);c.strokeStyle=paper;c.lineWidth=2;c.stroke();
  die(c,0,paper,'#da7354');c.restore();
  text('CHARLES    /    LUMEN PARK      ✦      0 7',117,141,'25px monospace',paper);
  text(en?'Rainbow Sea':'彩 虹 海',111,270,en?'italic 94px Georgia':'bold 110px serif',paper);
  text(en?'THE KING    /    RETURN PASS':'国 王 号    /    往 返 登 船 票',121,340,'32px serif',paper);
  c.restore();
  const complete=sea.log.size===ports.length;
  text(complete?'✦   SEVEN LIGHTS   /   07':'LP   /   KING     ✦',79,713,'bold 27px monospace',red);
  text('RAINBOW SEA    —    CIRCULAR ROUTE',1539,713,'25px monospace',navy,'right');
  rect(164,780,1284,3,navy);
  for(const [i,p] of ports.entries()){
    const x=164+i*214,lit=sea.log.has(p.id);circle(c,x,781,28,navy);circle(c,x,781,22,lit?p.ink:paper);
    if(lit)sparkle(c,x,781,19,navy);
    const site=t('game.port_'+p.id).split(' · ');
    text(site[0],x,850,'bold 27px serif',navy,'center',190);text(site[1],x,886,'24px serif',navy,'center',185);
  }
  for(let i=0;i<49;i++)rect(1595,43+18*i,3,9,navy);
  for(const y of [0,960])circle(c,1596,y,32,navy);
  rect(1642,64,687,130,red);
  text('K I N G    /    0 1',1689,145,'bold 46px monospace',paper);
  text(`${sea.log.size} / 7`,2287,145,'italic 50px Georgia',paper,'right');
  text(en?'Ports of call':'沿 途 航 印',1985,283,'bold 45px serif',navy,'center');
  text('✦    P A S S A G E   ·   L O G    ✦',1985,334,'23px monospace',red,'center');
  for(const [i,e] of excursions.entries()){
    const x=1761+224*i,color=sea.stamps.has(e.id)?[red,'#18747a','#583a76'][i]:'#d5bda0';
    c.save();c.translate(x,507);c.rotate([-.16,.09,-.23][i]);
    circle(c,0,0,99,color,4);circle(c,0,0,87,color,2);
    for(let j=0;j<40;j++){rect(-1,72,2,j%5?5:11,color);c.rotate(tau/40);}
    if(sea.stamps.has(e.id))die(c,i,color,paper);else text('0'+(i+1),0,18,'italic 54px Georgia',color,'center');
    c.restore();text(t('game.stamp_'+e.id),x,670,'bold 30px serif',color,'center');
  }
  rect(1675,730,620,2,navy);text('LUMEN PARK    /    '+new Date().toLocaleDateString('sv-SE'),1985,789,'29px monospace',navy,'center');
  for(let i=0;i<114;i++)rect(1678+5.41*i,824,1+rng()*3,48,navy);
  for(let i=0;i<53000;i++)rect(2400*rng(),960*rng(),rng()*3,1,i%2?'#25152e18':'#fff6d919');
  return page.toDataURL('image/jpeg',.95);
}
