// The lacquer drums are also the collision volumes, compass and flight plan.
export const stages=['breakers','pinesWind','dawn'];
export const legSize=18, summit=stages.length*legSize;
// Six longer crossings are marked by a crane. Wind carries the player along
// the marked arc; no sprint key or special timing needed.
export const wind=i=>i%legSize===5||i%legSize===12;
const radius=i=>i===0?4.2:i===summit?5.1:i%legSize===0?2.85:1.86+.15*Math.cos(i*.78);
export const trail=[{x:0,z:0,y:0,r:radius(0)}];
for(let i=1;i<=summit;i++){
  const prev=trail[i-1],r=radius(i),u=(i-1)%legSize/(legSize-1);
  const a=Math.sin(u*Math.PI*2)*[.76,-1.05,.91][Math.floor((i-1)/legSize)]+.11*Math.sin(4*Math.PI*u);
  const d=prev.r+r+1.24+.24*Math.sin(i*1.51)+(wind(i-1)?5.4:0);
  prev.angle=a;
  trail.push({x:prev.x+d*Math.sin(a),z:prev.z-d*Math.cos(a),y:prev.y+.66+.24*Math.sin(i*.53),r,angle:0});
}
export const mapScale=72/-trail[summit].z;
export const fujiStart={x:0,z:-1.85,angle:0,pitch:-.048};
export function newStride(){return {y:0,v:0,ground:true,grace:0,buffer:0,held:false,index:0,best:0};}
export function pushOff(s){s.held=true;s.buffer=.17;}
export function releaseJump(s){s.held=false;}
const gravity=20;
// Besides the park's flat paths this works on stepped terrain: a small grace
// period near the rim, and a short queue for a tap just before touching down.
function lift(s,h,repeat){
  if((s.ground||s.grace>0)&&(s.buffer>0||repeat)){
    s.v=9.65;s.grace=s.buffer=0;s.ground=false;
  }
  s.buffer=Math.max(0,s.buffer-h);s.grace=Math.max(0,s.grace-h);
  if(!s.ground){s.y+=h*(s.v-gravity*h*.5);s.v-=gravity*h;}
}
function land(s,i,y){s.v=s.grace=0;s.pace=s.glide=undefined;s.ground=true;s.index=i;s.best=Math.max(i,s.best);s.y=y;}
export function hop(s,dt){
  lift(s,dt,s.held);
  if(s.y<=0)land(s,0,0);
}
export function restore(p,s){
  const {x,y,z,angle}=trail[s.best];
  Object.assign(p,s.best?{x,z,angle,pitch:s.best===summit?.09:-.235}:fujiStart);
  s.buffer=0;s.held=false;land(s,s.best,y);
}
const near=(p,t)=>Math.hypot(p.x-t.x,p.z-t.z);
export const padAt=(x,z)=>trail.find(t=>near({x,z},t)<=t.r+.14);
export function climb(p,s,dt,dx,dz){
  // Substep through short frames on mobile as well as long frames after GC.
  const n=Math.ceil(dt*120);
  const length=Math.hypot(dx,dz),throttle=Math.min(1,length*1.32);
  for(let j=0;j<n;j++){
    const i=s.index,t=trail[i],next=trail[i+1],oldY=s.y;
    let vx=0,vz=0,aimed=false;
    if(length>.06){
      vx=dx/length;vz=dz/length;
      // Nudge near-misses toward the painted centre, never turn the camera
      // or override a deliberate sideways/backwards jump.
      if(next){
        const dist=Math.max(.001,near(p,next)),nx=(next.x-p.x)/dist,nz=(next.z-p.z)/dist;
        if(dist>.4&&vx*nx+vz*nz>(wind(i)?.59:.77)){
          aimed=true;
          const pull=wind(i)?.91:.8;
          vx+=(nx-vx)*pull;vz+=(nz-vz)*pull;
        }
      }
    }
    // Simulate the arc in local time. Higher sections hang in the air a
    // little longer; only the feathered launchers get a full updraft.
    const sail=wind(i)&&aimed;
    const h=dt/n*(s.glide??1)/(1.32+.16*Math.min(2,Math.floor(i/legSize)));
    const repeat=s.held&&(sail||!next||!throttle||near(p,next)<=3.52+next.r);
    const ready=s.ground||s.grace>0;
    lift(s,h,repeat);
    // Match the arc to a slightly early or late takeoff. The player retains
    // full steering and can let go of the stick to stop over a landing.
    // A thumb can hit jump a fraction before the other finds the stick.
    if((ready&&s.v>0)||(sail&&s.v>6&&s.glide===1)){
      s.glide=sail?.43:1;
      s.pace=aimed?Math.max(3.12,Math.min(sail?15:7.3,near(p,next)/.885)):5.43;
    }
    const speed=throttle*(s.ground?5.43:s.pace??5.43);
    p.x+=vx*h*speed;p.z+=vz*h*speed;
    if(s.ground&&near(p,t)>t.r+.14){s.ground=false;s.grace=.145;}
    if(!s.ground&&s.v<0){
      for(let k=Math.max(0,i-1);k<=Math.min(i+1,summit);k++){
        const pad=trail[k];
        if(oldY>=pad.y&&s.y<=pad.y&&near(p,pad)<=pad.r+.2){
          land(s,k,pad.y);
          if(k===summit&&i!==k){restore(p,s);return 'peak';}
          break;
        }
      }
      if(s.y<t.y-2.45){restore(p,s);return 'reset';}
    }
  }
}
// A camera parallel to the trail, with a soft launch and hover at the peak.
// Unlike walking, this never calls land() or writes to the player's seals.
export const flightTime=44;
export function flyBy(p,s,dt){
  s.tour+=dt;
  const u=Math.min(1,s.tour/(flightTime-4));
  const w=u*u*(3-2*u)*summit,i=Math.min(summit-1,Math.floor(w)),f=w-i;
  const lerp=k=>trail[i][k]*(1-f)+trail[i+1][k]*f;
  p.x=lerp('x')+Math.sin(Math.PI*u)*Math.cos(2*Math.PI*u)*6;
  p.z=lerp('z');
  // Pass over the lintels, not through them, even at the two ends.
  s.y=lerp('y')+Math.min(1,w*.71,(summit-w)*1.43)*5.4+1.6+Math.sin(Math.PI*u)*3;
  return s.tour>=flightTime;
}
