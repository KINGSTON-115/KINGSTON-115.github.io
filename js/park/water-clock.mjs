// Six spokes, six variations of a phrase in D. Inward reads left to right;
// turn towards the lake and the same pieces of inlay play in reverse.
import {spokes} from './plan.mjs';
import {eighth} from '../tides.mjs';
export const score=['024356','305423','642531','012346','532410','135642'];
export const tones=[293.665,329.628,369.994,440,493.883,587.33,659.255];
export const keyRadius=k=>18.38-k*1.32;
export function waterClock(){
  return {keys:new Float64Array(36).fill(-Infinity),strike:null,pending:[],view:null,bearing:0,since:-Infinity};
}
// Test actual foot travel, not a radius around the camera. Crossing a seam
// on a slow device still rings once, but a map jump or a flyover never does.
export function touchKey(clock,x,z,p,time){
  const r=Math.hypot(p.x,p.z);
  if(r<10.6||r>19.5||Math.hypot(p.x-x,p.z-z)>1)return;
  const bridge=(Math.round(Math.atan2(p.x,-p.z)*3/Math.PI)+6)%6;
  const a=spokes[bridge],s=Math.sin(a),c=Math.cos(a);
  if(Math.abs(p.x*c+p.z*s)>2.28)return;
  const now=p.x*s-p.z*c,old=x*s-z*c;
  for(let k=0;k<6;k++){
    const y=keyRadius(k),index=bridge*6+k;
    if((old<y)===(now<y)||time-clock.keys[index]<.38)continue;
    clock.keys[index]=time;
    clock.strike={bridge,k,time,hz:tones[score[bridge][k]]};
    clock.pending.push(clock.strike);
    if(clock.pending.length>4)clock.pending.shift();
  }
}
// The first gesture can be a sprint. A cold AudioContext may take a few
// hundred milliseconds to unlock, longer than the space between two keys.
export function ringKeys(clock,t,now,bell){
  for(const {time,hz,k} of clock.pending){
    if(t-time>.65)continue;
    const at=Math.max(now,clock.nextKey??0);
    bell(hz,.41*Math.cos(k*1.9),at);
    clock.nextKey=at+.115;
  }
  clock.pending.length=0;
}
export function performing(clock,t){return t>=clock.since&&t-clock.since<concertLength;}
export function playWater(clock,t,p){
  clock.since=performing(clock,t)?-Infinity:t;
  clock.view=null;
  if(clock.since!==t)return;
  clock.bearing=Math.atan2(p.x,p.z);
  // From any side the same two arcs should meet above the sculpture. The
  // inner eight metres have no flowerbeds: a radial retreat is always clear.
  const delta=-clock.bearing-p.angle;
  clock.view={x:p.x,z:p.z,angle:p.angle,pitch:p.pitch,
    turn:Math.atan2(Math.sin(delta),Math.cos(delta)),scale:Math.max(1,8/Math.hypot(p.x,p.z))};
}
export function frameWater(clock,t,p,reduced){
  const v=clock.view;if(!v)return;
  const k=reduced?1:Math.min(1,Math.max(0,(t-clock.since)/1.86)),u=k*k*(3-2*k);
  const scale=1+u*(v.scale-1);
  p.x=v.x*scale;p.z=v.z*scale;p.angle=v.angle+u*v.turn;p.pitch=v.pitch+u*(.26-v.pitch);
  if(k===1)clock.view=null;
}
// Each note can still be travelling after the next has been struck. Follow
// the distance to the rim (r = 3) rather than the visitor's walking speed.
export function waveAt(clock,bridge,r,t){
  let pulse=0;
  for(let i=0;i<6;i++){
    const distance=keyRadius(i)-r;
    if(distance<0)continue;
    const dt=t-clock.keys[bridge*6+i]-distance/19;
    if(dt>=0&&dt<.23)pulse=Math.max(pulse,Math.sin(dt/.23*Math.PI));
  }
  return pulse;
}
// Twelve bars in 6/8. Let the last drop fall in silence before returning
// the melody to the floorboards.
const reply=['0--2--4--3--','1--3-45--3--','2-4-5-6--5--','4--35-6--4--','0-12-34-65--','3--1--0-----'].join('');
export const concertLength=reply.length*eighth;
export function poolNote(clock,t){
  if(!performing(clock,t))return;
  const beat=(t-clock.since)/eighth,step=Math.floor(beat),hz=tones[reply[step]];
  if(hz)return {step,hz,pan:.44*Math.sin(step*1.04),swell:Math.sin((beat-step)*Math.PI)};
}
