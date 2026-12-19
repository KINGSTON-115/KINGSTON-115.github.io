import {stair} from './spiral.mjs';
import {evening,furniture,bedroomFloor} from './evening.mjs';
// A workroom, not an eleventh portfolio project. The three stations can be
// visited in any order and do not mint any of the ten project stamps.
export const doorPose={x:0,z:3.12,angle:0,pitch:.165};
export const printPose={x:0,z:-.51,angle:Math.PI,pitch:.485};
export function facingPrint(p){
  const distance=4.86-p.z;
  return distance>1.6&&Math.cos(p.angle)<-.29&&
    Math.abs(p.x+Math.tan(Math.PI-p.angle)*distance)<2.48&&p.pitch>.13;
}
export const stations=[
  {key:'bench',x:0,z:-2.64,angle:0,pitch:-.046,view:{x:0,z:-.62,angle:0,pitch:-.504}},
  {key:'catalog',x:-5.82,z:-.62,angle:-Math.PI/2,pitch:.06,view:{x:-3.11,z:-.62,angle:-Math.PI/2,pitch:-.086}},
  {key:'wallChart',x:5.82,z:-.62,angle:Math.PI/2,pitch:.08,view:{x:2.75,z:-.62,angle:Math.PI/2,pitch:.063}}
];
export const shelfKey='charles-park-studio-chart-v1';
function isPrint(url){
  return typeof url==='string'&&url.length<3000000&&/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(url);
}
export function pinChart(url,storage){
  if(!isPrint(url))return false;
  try{(storage??localStorage).setItem(shelfKey,url);return true;}catch{return false;}
}
export function pinned(storage){
  try{
    const url=storage.getItem(shelfKey);
    if(isPrint(url))return url;
  }catch{/* Private browsing may block persistent storage. */}
}
export function studyFloor(x,z,opening=0){
  if(x>5.24)return bedroomFloor(x,z,opening);
  if(Math.hypot(x-stair.x,z-stair.z)<1.54||z>4.22&&Math.abs(x)<1.91||furniture(x,z)||x< -5.24||z>4.71||z< -4.95)return false;
  if(Math.abs(x)<2.99&&z< -1.43&&z> -3.84)return false;
  if(Math.abs(x)>4.62&&Math.abs(z+.62)<2.09)return false;
  if(x< -4.21&&Math.abs(z)>3.46||x>4.21&&z>3.46)return false;
  return true;
}
export function station(p){
  if(p.x>5.24)return;
  let best,score=Infinity;
  for(const s of stations){
    const dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz);
    const dot=(dx*Math.sin(p.angle)-dz*Math.cos(p.angle))/dist;
    if(dist>3.81||dot<.3||dist*(1.3-dot)>=score)continue;
    best=s;score=dist*(1.3-dot);
  }
  return best;
}
export const spot=s=>({x:s.x-Math.sin(s.angle)*2.98,z:s.z+Math.cos(s.angle)*2.98,angle:s.angle,pitch:s.pitch});
export function openStudy(time){
  return {...evening(),fire:true,up:false,eye:null,climb:null,since:time,focus:null,seen:new Set(),turn:0,run:null,page:0,flipped:-10,lit:null,revealed:null,heart:false,change:-10,from:0};
}
export function sitDown(room,s,time){
  room.focus=s;room.turn=time;room.seen.add(s.key);
  if(room.seen.size===3)room.lit??=time;
  if(s.key==='bench')room.run=time;
}
export function revise(room,time){
  room.page=(room.page+1)%3;room.flipped=time;
}
export function reveal(room,time){
  if(room.lit==null||room.revealed!=null)return false;
  room.revealed=time;return true;
}
export function morph(room,time){
  const f=Math.max(0,Math.min(1,(time-room.change)/1.18));
  return room.from+(Number(room.heart)-room.from)*f*f*(3-2*f);
}
export function reroute(room,time,reduced=false){
  room.from=morph(room,time);room.change=reduced?time-2:time;room.heart=!room.heart;
}
// Same parameter, interpolated tangents: the car and light trail stay on
// the track even when a visitor bends it back halfway through a change.
export function track(t,m=0){
  const a=t*Math.PI*2,s=Math.sin(a),c=Math.cos(a);
  const x=.74*s*(1-m)+m*(.645*s**3+.055*s);
  const z=.342*Math.sin(2*a)*(1-m)-m*.023*(13*c-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2.5);
  const dx=.74*c*(1-m)+m*c*(1.935*s*s+.055);
  const dz=.684*Math.cos(2*a)*(1-m)+m*.023*(13*s-10*Math.sin(2*a)-6*Math.sin(3*a)-4*Math.sin(4*a));
  return {x,z,angle:Math.atan2(dx,dz)};
}
