// Rest is deliberately outside the workbench / stamp progression.
export const chair={x:3.38,z:2.96,angle:-.45,pitch:.12};
export const tea={x:3.55,z:1.28},lamp={x:4.08,z:.64};
export const nights=['clearNight','rainNight','snowNight'];
export const forecasts=['inviteRain','inviteSnow','inviteStars'];
const skyKey='charles-evening-v1',letterKey='charles-beacon-letter-v1';
export function byChair(p){
  const dx=chair.x-p.x,dz=chair.z-p.z,d=Math.hypot(dx,dz);
  return d<2.48&&dx*Math.sin(p.angle)-dz*Math.cos(p.angle)>.76*d;
}
export function furniture(x,z){
  return Math.hypot(x-chair.x,z-chair.z)<.99||Math.hypot(x-tea.x,z-tea.z)<.91||
    Math.hypot(x-lamp.x,z-lamp.z)<.34||x< -4.37&&z>1.65;
}
export function evening(storage){
  let weather=0;
  try{const id=(storage??localStorage).getItem(skyKey);weather=Math.max(0,nights.indexOf(id));}catch{}
  return {seat:null,weather,changed:-10,rain:Number(weather===1),snow:Number(weather===2)};
}
export function weatherAt(room,t,reduced=false){
  const u=reduced?1:Math.min(1,Math.max(0,(t-room.changed)/2.6)),k=u*u*(3-2*u);
  return {rain:room.rain*(1-k)+Number(room.weather===1)*k,snow:room.snow*(1-k)+Number(room.weather===2)*k};
}
export function changeNight(room,t,storage){
  Object.assign(room,weatherAt(room,t));room.changed=t;
  room.weather=(room.weather+1)%nights.length;
  try{(storage??localStorage).setItem(skyKey,nights[room.weather]);}catch{}
}
export function settle(room,p,time){
  if(room.seat||room.focus)return;
  const {x,z,angle,pitch}=p;
  room.seat={before:{x,z,angle,pitch},since:time,call:null,pet:-10};
  Object.assign(p,chair);
}
export function standUp(room,p){
  if(room.seat)Object.assign(p,room.seat.before);
  room.seat=null;
}
export function beckon(seat,time){
  if(seat.call==null)seat.call=time;
  else if(time-seat.call>=1.3)seat.pet=time;
}
export function clockHands(now){
  const seconds=now.getSeconds(),minutes=now.getMinutes()+seconds/60;
  return [(now.getHours()%12+minutes/60)/12,minutes/60,seconds/60];
}
// A single private page, never rendered into the WebGL scene or a postcard.
export function readLetter(storage){
  try{
    const page=JSON.parse((storage??localStorage).getItem(letterKey));
    if(typeof page?.text==='string'&&page.text.length<=360&&Number.isFinite(page.date)&&!isNaN(new Date(page.date)))return page;
  }catch{}
}
export function sealLetter(text,storage){
  if(typeof text!=='string'||text.length>360)return false;
  try{
    const shelf=storage??localStorage;
    if(text.trim())shelf.setItem(letterKey,JSON.stringify({text:text.trim(),date:Date.now()}));
    else shelf.removeItem(letterKey);
    return true;
  }catch{return false;}
}
