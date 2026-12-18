import {coastRoll,onFilm} from '../exhibition.mjs';

// All three exposures share an observation deck. The optical centre is just
// behind the lip, so the floor never covers the water in the first frame.
export const tripod={x:0,z:0,angle:0,pitch:0};
// Reveal the planks under the photograph. Like walking, this uses game time
// (not wall time) so opening the map pauses the camera too.
export function pullBack(age){
  const t=Math.max(0,Math.min(1,(age-1.06)/3.3));
  return 8.7*t*t*(3-2*t);
}
export const deck=[[-3.1,-.82,6.2,23],[-28,6,56,6],[-28,-12,6,18],[22,-12,6,18]];
export const benches=[8,14,20];
const plank=(x,z)=>deck.some(([a,b,w,h])=>x>=a&&x<=a+w&&z>=b&&z<=b+h);
export function onDeck(x,z){
  // At junctions the footprint can straddle two sections of the same deck.
  const r=.36;
  if(z>10.43&&z<11.92&&benches.some(u=>Math.abs(Math.abs(x)-u)<1.72))return false;
  return plank(x-r,z-r)&&plank(x+r,z-r)&&plank(x-r,z+r)&&plank(x+r,z+r);
}
// Face the event into the visitor's view, not always north. For side views
// start beyond the furthest projected corner of the pier. The forward-facing
// channel, between the two arms, can release lights much closer to the lens.
export function launchPoint({x,z,angle}){
  const s=Math.sin(angle),c=Math.cos(angle);
  if(c>.97&&Math.abs(x)<4)return {x:x+z*s/c,z:0,angle};
  const d=28*Math.abs(s)+(c>0?15:-22.18)*c-x*s+z*c;
  return {x:x+s*d,z:z-c*d,angle};
}
export function besidePrint(photo){
  return {x:photo.x-3.65*Math.sin(photo.angle),z:photo.z+3.65*Math.cos(photo.angle),angle:photo.angle,pitch:.15};
}
export function nextFrame(id){
  return coastRoll[(coastRoll.indexOf(onFilm(id))+1)%coastRoll.length];
}
export function recordFrame(roll,id,print){
  if(!onFilm(id))return;
  roll.set(id,print);
  if(roll.size===coastRoll.length)return coastRoll.map(frame=>roll.get(frame.id));
}
