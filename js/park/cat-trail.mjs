// A borrowed afternoon. Coordinates are in cat lengths, not park metres.
import {catDoor} from '../exhibition.mjs';
import {advance} from './plan.mjs';

export const catStart={x:0,z:16,angle:0,pitch:.055};
export const moments=[
  {x:-.42,z:10.6,y:.32,stem:'1000040317',line:'waterLine',action:'tapWater',pose:{x:-.06,z:12.38,angle:-.18,pitch:-.23}},
  {x:1.35,z:-3,y:1.21,stem:'1000041037',line:'windLine',action:'ringWind',pose:{x:.12,z:-.37,angle:.38,pitch:.27}},
  {x:-.78,z:-13.5,y:1.18,stem:catDoor.stem,line:'catLine',action:'lookBack',pose:{x:-.24,z:-10.09,angle:.051,pitch:.069}},
];
export const benchZ=5.1,seatHeight=2.23;
export const trees=[[-4.8,12,1.07],[5.4,9,.96],[-5.8,2,1.32],[5.9,-4,1.09],[-5.6,-9,1.15],[5.5,-15,1.52],[-4.2,-17,.85],[5,17,1]];
export const boxes=[[-4.28,6.98,1.6,1.52,1.08],[3.94,6.91,1.85,1.56,1.21],[3.52,-11.3,2.26,2.03,.82],[3.16,-13.6,2.1,1.76,1.85]];
export const centre=z=>Math.cos((z+3)*.39)*.87;
export function canProwl(x,z,y=0){
  if(Math.abs(z)>18||Math.abs(x)>8.6)return false;
  if(y<seatHeight-.03&&Math.abs(Math.abs(x)-3.48)<.4&&Math.abs(z-benchZ)<1.04)return false;
  if(Math.abs(z+13.5)<1.11&&x>-1.43&&x<2.09)return false;
  return !trees.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+.35);
}
export function perch(x,z){
  if(Math.abs(x)<4.35&&Math.abs(z-benchZ)<1.17)return seatHeight;
  return boxes.find(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2)?.[4]??0;
}
// A low arch is walkable from under the bench; only a leap from the nearby
// wooden crates clears the lip. Substep to handle low frame rates on touch.
export function prowl(p,s,dt,dx,dz){
  const n=Math.max(1,Math.ceil(dt*100)),h=dt/n;
  for(let i=0;i<n;i++){
    if((s.ground||s.grace>0)&&(s.buffer>0||s.held)){
      s.v=8.3;s.ground=false;s.buffer=s.grace=0;
    }
    s.buffer=Math.max(0,s.buffer-h);s.grace=Math.max(0,s.grace-h);
    const old=s.y;
    s.y+=h*(s.v-11*h);s.v-=22*h;
    advance(p,dx*h,dz*h,(x,z)=>{
      if(!canProwl(x,z,old))return false;
      const y=perch(x,z);
      // The back rail stops a kitten standing on the seat. A running leap
      // or walking off either end works, while the tunnel remains open.
      if(old>1.16&&old<3.69&&Math.abs(x)<4.47){
        const toRail=Math.abs(z-benchZ+1.06);
        if(toRail<.31&&toRail<Math.abs(p.z-benchZ+1.06))return false;
      }
      if(y===seatHeight&&old<1.16)return true;
      return y<=old+.03;
    });
    let ground=perch(p.x,p.z);
    if(ground===seatHeight&&old<1.16){
      ground=0;if(s.y>1.08){s.y=1.08;s.v=0;}
    }
    if(s.y<=ground){s.y=ground;s.v=0;s.ground=true;}
    else if(s.ground){s.ground=false;s.grace=.1;}
  }
}
export function borrow(time,seat,sky,coveStart,wall=false){
  return {start:time,departed:time,seat,yarn:spool(),sky:{...sky},coveStart,wall,prints:[],shot:null};
}
export function giveBack(trail,time,sky){
  const {seat,departed,coveStart}=trail;
  if(!seat)return;
  Object.assign(sky,trail.sky);
  const away=time-departed;
  seat.call+=away;
  return {seated:seat,coveStart:coveStart+away};
}
export function subject(trail){return moments[trail.prints.length];}
export function withinReach(trail,p){
  const m=subject(trail);return !!m&&Math.hypot(m.x-p.x,m.z-p.z)<3.48;
}
export function poseFor(trail,p,time){
  if(!withinReach(trail,p)||trail.shot)return false;
  trail.shot={index:trail.prints.length,start:time};
  Object.assign(p,subject(trail).pose);return true;
}
export function developMoment(trail,time,capture){
  const shot=trail.shot;
  if(!shot)return;
  const age=time-shot.start;
  if(age>=1.22&&trail.prints.length===shot.index){
    const moment=moments[shot.index];
    trail.prints.push(capture());trail.revealed=time;
    return moment;
  }
  if(age>=2.2)trail.shot=null;
}
// A toy, not a fourth objective. A fast paw sends it farther; it can roll
// through the tunnel under the seat but not through a crate or tree trunk.
export function spool(){
  return {x:1.61,z:13.18,vx:0,vz:0,kick:-100,wet:-100,turnX:0,turnZ:0};
}
function rolls(x,z){
  if(!canProwl(x,z))return false;
  const y=perch(x,z);return !y||y===seatHeight;
}
export function bat(yarn,p,height,dt,time,speed=0){
  const dx=yarn.x-p.x,dz=yarn.z-p.z,d=Math.hypot(dx,dz);
  if(height<.71&&d<1.02&&time-yarn.kick>.35){
    const a=d>.04?Math.atan2(dx,-dz):p.angle;
    const impulse=5.2+.7*speed;
    yarn.vx=impulse*Math.sin(a);yarn.vz=-impulse*Math.cos(a);yarn.kick=time;
  }
  if(Math.hypot(yarn.vx,yarn.vz)<.04)return;
  const n=Math.max(1,Math.ceil(dt*90)),h=dt/n;
  for(let i=0;i<n;i++){
    const x=yarn.x+yarn.vx*h,z=yarn.z+yarn.vz*h;
    if(rolls(x,yarn.z)){yarn.turnZ-=(x-yarn.x)/.39;yarn.x=x;}else yarn.vx*=-.68;
    if(rolls(yarn.x,z)){yarn.turnX+=(z-yarn.z)/.39;yarn.z=z;}else yarn.vz*=-.68;
    const water=Math.hypot((yarn.x-moments[0].x)/2.2,(yarn.z-moments[0].z)/1.63)<1;
    if(water&&time-yarn.wet>1.5)yarn.wet=time;
    const drag=Math.exp(-(water?1.84:1.06)*h);yarn.vx*=drag;yarn.vz*=drag;
  }
}
