import {byBed,facingDoor,inBedroom} from './evening.mjs';
// From the first tread to the east-facing opening. The joinery, collision wall and travelling
// camera all share the very same helix, including the opening in the rafters.
export const stair={x:-2.88,z:3.29,r:1.29,h:9.1,n:46,start:-Math.PI/2,arc:-3.5*Math.PI};
export const hearth={x:.65,z:.31,angle:-2.91,pitch:.018};
export const landing={x:-1.27,z:3.43,angle:.304,pitch:.151};
export const targets=['dipper','swan','loveStars'];
export const orbitPose=(u,r=.92)=>({x:stair.x+r*Math.cos(stair.start+u*stair.arc),z:stair.z+r*Math.sin(stair.start+u*stair.arc),height:stair.h*u});
export function galleryFloor(x,z){
  return Math.hypot(x,z)<4.91&&!(Math.abs(x)<2.26&&z>4.17)&&Math.hypot(x,z+1.1)>1.3&&Math.hypot(x-stair.x,z-stair.z)>1.52;
}
export function houseAction(room,p){
  if(room.seat||room.focus)return;
  if(room.climb)return 'skipSteps';
  if(room.eye!=null)return 'turnLens';
  if(room.up)return 'observe';
  if(facingDoor(p))return room.door.open?'closeDoor':'openDoor';
  const near=(x,z,r)=>{const a=x-p.x,b=z-p.z,d=Math.hypot(a,b);return d<r&&a*Math.sin(p.angle)-b*Math.cos(p.angle)>.91*d;};
  if(inBedroom(p)){
    if(near(6.58,-1.72,2.7))return room.bedFire?'bank':'kindle';
    if(byBed(p))return 'lieDown';
    return;
  }
  if(near(stair.x,stair.z,5.1))return 'goUp';
  if(near(0,5,5.05)&&p.pitch<.31)return room.fire?'bank':'kindle';
}
export function clearLoft(room){room.up=false;room.eye=room.climb=null;}
export function climbStair(room,p,up,skip=false){
  room.focus=room.seat=null;room.eye=null;
  room.climb={up,elapsed:0};stepStair(room,p,skip?10:0);
}
export function stepStair(room,p,dt){
  const c=room.climb;if(!c)return;
  c.elapsed+=dt;const f=Math.min(1,c.elapsed/7.6),u=f*f*(3-2*f),k=c.up?u:1-u;
  if(f>=1){room.up=c.up;room.climb=null;Object.assign(p,c.up?landing:hearth);return;}
  const {x,z}=orbitPose(k);
  Object.assign(p,{x,z,angle:stair.start+k*stair.arc+(c.up?0:Math.PI),pitch:c.up?.28:-.42});
  const a=p.angle,d=1-Math.min(1,(1-f)/.17),v=d*d*(3-2*d);
  const end=c.up?landing:hearth;
  p.angle+=Math.atan2(Math.sin(end.angle-a),Math.cos(end.angle-a))*v;
  for(const name of ['x','z','pitch'])p[name]+=(end[name]-p[name])*v;
  c.height=k*stair.h;
}
