// The two pavilions live in the lake coordinates, not in separate scenes.
// Local +z points down the jetty, towards the ring. The crosswalk on the
// east side of the gallery joins the second jetty without crossing a rail.
const pavilion=(id,angle,r)=>({id,angle,r,x:r*Math.sin(angle),z:-r*Math.cos(angle),
  sin:Math.sin(angle),cos:Math.cos(angle)});
export const musicRoom=pavilion('musicRoom',Math.PI*.75,38.5);
export const rainCafe=pavilion('rainCafe',.274,39.4);
export const houses=[musicRoom,rainCafe];
export function toLake(h,x,z){return {x:h.x+h.cos*x-h.sin*z,z:h.z+h.sin*x+h.cos*z};}
export function local(h,x,z){return {x:x*h.cos+z*h.sin,z:h.r-x*h.sin+z*h.cos};}
export function porch(h,z=9.75){return {...toLake(h,0,z),angle:h.angle,pitch:z>5?.147:.028};}
export function crosswalk(x,z){return z>=-30.8&&z<=-27.82&&x>=1.98&&x<=-z*rainCafe.sin/rainCafe.cos;}
export function annexFloor(x,z){
  if(crosswalk(x,z))return true;
  for(const h of houses){
    const a=local(h,x,z),u=Math.abs(a.x),v=a.z;
    // Step across from island 09, just south of the planters.
    if(h===musicRoom&&a.x>=-3.13&&a.x<=0&&v>9.86&&v<11.15)return true;
    if(u>2.72||v< -2.62||v>h.r-26.38)continue;
    if(v>4.22)return u<1.31;
    if(v>3.32)return u<1.67;
    if(v>2.68)return u<.98;
    if(h===musicRoom)return u<2.13&&v> -1.16&&(u>1.09||v>.23)&&(u>1.66||v>-.88);
    // Leave a path behind the chair, not through the edge of the table.
    return a.x> -1.37&&v> -2.05&&(Math.abs(v-.07)>.74||a.x<-.36)&&Math.hypot(a.x-1.87,v-.07)>1.41;
  }
  return false;
}
export function houseAt(x,z,reach=3.02){
  for(const h of houses){
    if(Math.abs(x-h.x)>reach+3||Math.abs(z-h.z)>reach+3)continue;
    const a=local(h,x,z);
    if(a.z>=-3&&a.z<=reach&&Math.abs(a.x)<(a.z>4.4?1.67:3))return h;
  }
}
export const byMusic=s=>s?.phase==='musicRoom'||s?.phase==='rainCafe';
export function benchAt(h,sky){
  const cafe=h===rainCafe;
  const s={phase:h.id,t:0,...toLake(h,cafe?.37:0,cafe?.07:-.31),angle:h.angle+(cafe?1.656:0),pitch:cafe?-.118:-.176,
    pending:[],recording:null,play:null,strikes:new Float64Array(7).fill(-10)};
  if(cafe){
    s.saved={...sky};sky.aim=20.4;sky.choice='rain';
  }
  return s;
}
export function windowSky(sky){
  const choices=['rain','snow','meteors'];
  sky.choice=choices[(choices.indexOf(sky.choice)+1)%choices.length];
}

// Each hole is [white key, milliseconds since the previous hole]. A
// bounded strip is safe to read back even when storage is edited by hand.
export const rollKey='lumen-09-strip-v1',capacity=24;
export const frequencies=[261.626,293.665,329.628,349.228,392,440,493.883];
export const houseSong=[[2,0],[4,320],[5,320],[4,640],[1,320],[2,320],[0,640],[1,950],[2,320],[5,320],[6,320],[4,640],[2,320],[1,320],[0,640]];
export function readRoll(storage){
  try{
    const strip=JSON.parse((storage??localStorage).getItem(rollKey));
    if(Array.isArray(strip)&&strip.length&&strip.length<=capacity&&strip.every((pair,i)=>
      Array.isArray(pair)&&pair.length===2&&Number.isInteger(pair[0])&&pair[0]>=0&&pair[0]<7&&
      Number.isInteger(pair[1])&&(i?pair[1]>=85&&pair[1]<=1600:pair[1]===0)))return strip;
  }catch{}
  return null;
}
export function beginStrip(s){s.play=null;s.recording=[];}
export function punch(s,k,at=s.t){
  if(!Number.isInteger(k)||k<0||k>6)return;
  s.play=null;s.strikes[k]=s.t;s.last=k;
  const notes=s.recording;
  if(!notes||notes.length>=capacity)return;
  notes.push([k,notes.length?Math.max(85,Math.min(1600,Math.round(1000*(at-s.previous)))):0]);
  s.previous=at;return notes.length===capacity;
}
export function closeStrip(s,storage){
  const notes=s.recording;s.recording=null;
  if(!notes?.length)return;
  let saved=false;
  try{(storage??localStorage).setItem(rollKey,JSON.stringify(notes));saved=true;}catch{}
  return {notes,saved};
}
export function turnDisc(s,notes){
  s.play=s.play?null:{notes:notes??houseSong,start:null,index:0,next:0,audioIndex:0,audioAt:0};
}
export function followDisc(s,emit){
  const roll=s.play;if(!roll)return;
  // Start on the first rendered frame, not while the new interior is
  // loading. Schedule sound a little ahead, never the lamps or the keys.
  roll.start??=s.t;
  const elapsed=s.t-roll.start;
  while(roll.audioIndex<roll.notes.length&&elapsed+.115>=roll.audioAt){
    const [k]=roll.notes[roll.audioIndex++];
    if(elapsed-roll.audioAt<.18)emit(k,Math.max(0,roll.audioAt-elapsed));
    roll.audioAt+=(roll.notes[roll.audioIndex]?.[1]??0)*.001;
  }
  while(roll.index<roll.notes.length&&elapsed>=roll.next){
    const [k]=roll.notes[roll.index++];s.strikes[k]=s.t;s.last=k;
    roll.next+=(roll.notes[roll.index]?.[1]??1800)*.001;
  }
  if(elapsed>=roll.next)s.play=null;
}
