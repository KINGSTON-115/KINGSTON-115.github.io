import {course,radius,islets,afloat,bearing,range,helm} from './navigation.mjs';
const $=q=>document.querySelector(q),word=k=>window.siteI18n.t('game.'+k);
function write(el,text){if(el.textContent!==text)el.textContent=text;}
export function readings(sample){return `${word('simulated')}　pH ${sample.ph}　·　${sample.ntu} NTU`;}
export function instruments(v,p){
  const boat=afloat(v),goal=course[v.count],action=helm(v,p);
  document.body.toggleAttribute('data-sailing',boat||!!v.change);
  write($('#here span'),word(boat?'ship':'skyLoan'));
  write($('#here b'),`${v.count} / 7`);
  const [needle,text,detail]=$('#wayfinder').children;
  needle.hidden=!goal||!!v.change||!!v.scan;
  if(goal)needle.style.transform=`rotate(${bearing(p,goal)-p.angle-Math.PI/2}rad)`;
  const since=v.breach?v.age-v.whale.start:0;
  write(text,word(since>13?'printChart':since>8&&v.pin?v.pin:v.change?'handover':v.scan?'sounding':goal?.key??'cetacean'));
  const dy=goal?Math.round(goal.y-v.y):0;
  const info=goal?`${Math.round(range(p,goal))} m${v.count<3&&Math.abs(dy)>1?'　'+(dy>0?'↑':'↓')+Math.abs(dy)+' m':''}`:'';
  write(detail,v.scan?`${Math.round(v.scan*100)}%`:v.change?'':info);
  $('#use').hidden=!action;
  if(action)write($('#use span'),word(action));
  const display=$('#finder output');
  const deg=(Math.round(p.angle*180/Math.PI)%360+360)%360;
  write(display,boat&&v.samples.length?readings(v.samples.at(-1)):
    `${String(deg).padStart(3,'0')}°　/　${boat?Math.abs(v.speed).toFixed(1)+' m/s':v.y.toFixed(1)+' m'}`);
  const button=$('#reframe span'),key='game.'+(v.first?'outsideView':'insideView');
  if(button.dataset.i18n!==key)window.siteI18n.setText(button,key);
  write($('#piloting'),word(boat?'sailKeys':'pilotKeys'));
}
export const chartScale=39/radius;
export function chart(c,v,ring,large){
  const k=chartScale;
  for(const [x,z,r] of islets)ring(x*k,z*k,r*k,'#26585b','#3a7777');
  c.beginPath();c.lineWidth=.49;c.strokeStyle='#8de6dc99';
  for(const p of v.line)c.lineTo(p.x*k,p.z*k);c.stroke();
  for(let i=1;i<8;i++){
    const a=course[i-1];
    const end=i===7?course[3]:course[i];
    c.beginPath();c.moveTo(a.x*k,a.z*k);c.lineTo(end.x*k,end.z*k);
    c.lineWidth=.64;c.strokeStyle=i<v.count||v.count===7?'#ffcb71':'#a7bfb762';c.stroke();
  }
  for(const [i,p] of course.entries()){
    const x=p.x*k,z=p.z*k,ink=i<v.count?'#ffeaa6':i===v.count?'#ff963e':'#81adb6';
    ring(x,z,large?2.94:2,ink);if(i===v.count)ring(x,z,4.01,null,'#ffd278',.63);
    if(large){c.fillStyle='#091d2a';c.font='bold 3.3px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,x,z+.13);}
  }
}
export function logbook(v,list,restart,leave,visit){
  window.siteI18n.setText($('.map-copy h2'),'game.voyage');
  window.siteI18n.setText($('.map-copy p'),'game.'+(v.pin??'pilotHelp'));
  for(const [i,m] of course.entries()){
    const row=document.createElement('div'),hit=i<v.count,sample=v.samples[i-4];
    row.className='seal'+(hit?' found':'');row.textContent=`${hit?'✦':i+1}　${word(m.key)}`;
    if(sample){const read=document.createElement('small');read.textContent=readings(sample);row.append(read);}
    list.append(row);
  }
  for(const [label,cb] of [...(v.breach&&!v.studio?[['studioLink',visit]]:[]),['sailAgain',restart],[v.studio?'studioLink':'homePark',leave]]){
    const btn=document.createElement('button');btn.textContent=word(label)+' ↗';btn.onclick=cb;list.append(btn);
  }
}
