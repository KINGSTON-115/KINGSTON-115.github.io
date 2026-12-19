// Rest is deliberately outside the workbench / stamp progression.
export const chair={x:3.38,z:2.96,angle:-.45,pitch:.12};
// Both sides of the sliding door share one opening, even during a reversal.
export const doorway={x:6.1,z:-4.1,width:1.68,height:2.52,travel:1.79};
export const threshold={x:3.29,z:doorway.z,angle:Math.PI/2,pitch:-.095};
export const bed={x:9.34,z:-1.56,halfLength:1.21,halfWidth:.92};
export const bedside={x:7.33,z:-4.03,angle:2.47,pitch:-.215};
export const pillow={x:bed.x,z:bed.z+.81,angle:-.117,pitch:.087};
export const inBedroom=p=>p.x>doorway.x+.47;
export function facingDoor(p){
  const x=doorway.x-p.x,z=doorway.z-p.z,d=Math.hypot(x,z);
  // From right against the jamb, aim at the opening rather than a point.
  return Math.abs(x)>.47&&d<3.46&&(x*Math.sin(p.angle)-z*Math.cos(p.angle)>.77*d||
    Math.abs(z)<.65&&x*Math.sin(p.angle)>.8*Math.abs(x));
}
function ease(state,target,t,seconds,reduced){
  const f=reduced?1:Math.min(1,Math.max(0,(t-state.changed)/seconds));
  return state.from+(Number(target)-state.from)*f*f*(3-2*f);
}
export const doorAt=(room,t,reduced=false)=>ease(room.door,room.door.open,t,.91,reduced);
export function slideDoor(room,t,reduced=false){
  room.door={open:!room.door.open,from:doorAt(room,t,reduced),changed:t};
}
export function bedroomFloor(x,z,opening){
  if(x<=doorway.x+.47){
    const dz=z-doorway.z,margin=doorway.width/2-.24;
    return Math.abs(dz)<margin&&(Math.abs(x-doorway.x)>.47||dz<opening*doorway.travel-doorway.width/2-.24);
  }
  if(x>10.84||z< -4.79||z>-.56||onBed(x,z))return false;
  if(x<7.13&&z> -3.04||x>7.34&&z> -1.32||x>10.47&&z> -3.54)return false;
  return true;
}
export function byBed(p){
  return inBedroom(p)&&Math.hypot(bed.x-p.x,bed.z-p.z)<3.92;
}
function onBed(x,z){
  return Math.abs(x-bed.x)<bed.halfWidth+.24&&Math.abs(z-bed.z)<bed.halfLength+.24;
}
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
  return {seat:null,dim:false,bedFire:true,door:{open:false,from:0,changed:-10},weather,changed:-10,rain:Number(weather===1),snow:Number(weather===2)};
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
export function settle(room,p,time,inBed=false){
  if(room.seat||room.focus||room.up||room.climb)return;
  const {x,z,angle,pitch}=p;
  room.seat={before:{x,z,angle,pitch},since:time,call:null,pet:-10};
  if(inBed){
    room.seat.quilt={covered:false,from:0,changed:-10};
    if(room.door.open)slideDoor(room,time);
  }
  Object.assign(p,inBed?pillow:chair);
}
// The new motion always starts at the current fold, even on a quick second tap.
export function foldAt(quilt,t,reduced=false){
  return quilt?ease(quilt,quilt.covered,t,1.24,reduced):0;
}
export function turnQuilt(quilt,t,reduced=false){
  quilt.from=foldAt(quilt,t,reduced);quilt.changed=t;quilt.covered=!quilt.covered;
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
