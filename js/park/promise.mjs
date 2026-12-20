// The picture on the right of the monitor is a door, not a fourth work station.
export const frame={x:1.35,y:1.832,z:-2.69,yaw:-.22,w:.522,h:.783};
export const byFrame={x:1.09,z:-1.39,angle:.195,pitch:.153};
export const strand={x:0,z:4.08,angle:0,pitch:.057};
export const swing={x:-12.2,z:-7.88,angle:.72,pitch:.111};
export const grove={x:-9,z:-6.16,angle:-1.058,pitch:.164};
export const flightLength=54;
export function deckLevel(x,z){
  const d=Math.min(Math.hypot(x,z-2.6)-5.35,Math.hypot(x+13,z+8)-5.85);
  return .23*Math.max(0,Math.min(1,.66-d*1.6));
}
export function aimedAtFrame(room,p){
  if(!room||room.seat||room.up||room.climb||room.focus)return false;
  const dz=p.z-frame.z,dx=frame.x-p.x,range=Math.hypot(dx,dz);
  return dz>.6&&range<3.92&&(dx*Math.sin(p.angle)+dz*Math.cos(p.angle))>range*.964&&
    Math.abs(p.pitch-Math.atan2(frame.y-1.62,range))<.34;
}
export function rainbow(studio,time){
  return {studio,since:time,flight:null,rest:null,shower:null};
}
export function starsOverhead(s,p,time){
  s.shower={time,x:p.x,z:p.z,angle:p.angle,beat:-1};
}
export function safeWater(x,z){
  return Math.hypot(x,z)<37&&Math.hypot(x+14.5,z+9.2)>1.06&&Math.hypot(x+12.2,z+7.88)>1.1;
}
const pose=({x,z,angle,pitch})=>({x,z,angle,pitch});
export function takeSeatBySea(s,p){
  if(s.flight)return;
  if(s.rest){Object.assign(p,s.rest);s.rest=null;}
  else{s.rest=pose(p);Object.assign(p,swing);}
}
export function sail(s,p){
  if(s.flight){Object.assign(p,s.flight.before);s.flight=null;return;}
  s.flight={before:pose(p),age:0};
}
// One continuous loop. Looking around is independent of the flight path.
export function kitePoint(age){
  const u=Math.min(1,Math.max(0,age/flightLength)),a=u*Math.PI*2,d=Math.sin(u*Math.PI);
  return {x:19*Math.sin(a)*d,z:strand.z-33*d*d,y:1.64+10.7*d*d+1.37*Math.sin(3*a)*d};
}
export function flyKite(s,p,dt,reduced){
  const a=s.flight;a.age+=dt;
  if(a.age>=flightLength){sail(s,p);return true;}
  const v=kitePoint(a.age),u=a.age/flightLength;
  p.x=v.x;p.z=v.z;
  if(!reduced&&!a.free){
    // Unwrap atan2 along the long way round; do not reverse the camera at pi.
    p.angle=-Math.atan2(v.x,v.z-1.6)-(u>.5?Math.PI*2:0);
    p.pitch=-.51*Math.sin(Math.PI*u)+strand.pitch;
  }
  return false;
}
