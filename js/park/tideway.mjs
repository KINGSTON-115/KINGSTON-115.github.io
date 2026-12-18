// A single surveyed curve drives the boards, handrail, walkable bounds,
// walking assistance and map. Positive Z points back towards the station.
export const quay=z=>5.1*Math.sin((z-22)*.129)*Math.min(1,Math.max(0,(22-z)*.21));
export const quayStart={x:0,z:25,angle:-.28,pitch:.02};
export const bells=[13,-7,-29].map((z,i)=>[Math.round(quay(z)),z,['fogBell','tideBell','dawnBell'][i]]);
export const onPier=(x,z)=>z>=-32.2&&z<=26.14&&Math.abs(x-quay(z))<(z>=22?8.9:1.96);
export const railTime=16;
export const rideX=s=>s>=railTime?0:-97*(1-s/railTime)**1.34;
export function dawnRun(ride=true,studio){
  return {seconds:ride?0:railTime,studio,auto:false,tone:null,notes:[],strikes:[],prints:[],finish:null};
}
export const aboard=r=>r.seconds<railTime;
export function atBell(p){return bells.findIndex(([x,z])=>Math.hypot(x-p.x,z-p.z)<3.45);}
export function nextBell(r,p){
  let best=-1,distance=Infinity;
  for(const [i,[,z]] of bells.entries()){
    if(r.notes.includes(i))continue;
    const along=Math.abs(z-p.z);
    if(along<distance){best=i;distance=along;}
  }
  return best;
}
export function prompt(r,p){
  if(aboard(r))return 'skip';
  if(r.finish!=null)return r.prints.length===3?'unfoldDawn':'lifting';
  const i=atBell(p);
  if(i!==-1&&!r.notes.includes(i))return 'strikeBell';
  return r.auto?'roamPier':'followPier';
}
export function strike(r,p,time){
  const i=atBell(p);
  if(aboard(r)||i<0||r.notes.includes(i))return false;
  r.auto=false;r.notes.push(i);r.tone={i,time};r.strikes.push(time);
  if(r.notes.length===3)r.finish=time;
  return true;
}
// The third negative is exposed at full sail, not the instant the clapper hits.
export function developingFrame(r,time,reduced){
  return r.notes.length>r.prints.length&&(r.finish==null||reduced||time-r.finish>=4.94);
}
export function walkPier(r,p,dt){
  const next=nextBell(r,p);
  if(!r.auto||next===-1)return;
  if(atBell(p)===next){r.auto=false;return;}
  const z=bells[next][1],dir=Math.sign(z-p.z),step=Math.min(Math.abs(z-p.z),4.7*dt);
  // Come in from the far ends of the platform before entering the narrow boards.
  const centering=p.z>=22&&Math.abs(p.x)>1.6;
  if(!centering)p.z+=dir*step;
  // At the last turn, move to the left rail to frame both the bell and the sun.
  const framing=next===2&&dir<0?Math.max(0,Math.min(1,(10-p.z+z)/7)):0;
  const centre=quay(p.z)-framing*1.16,offset=p.x-centre;
  p.x=centre+Math.sign(offset)*Math.max(0,Math.abs(offset)-dt*6.1);
  const look=p.z+dir*6,angle=Math.atan2(quay(look)-p.x,-dir*6);
  // Leave a clear sightline down the channel, between the last bell and the sun.
  const aim=angle*(1-framing)-.18*framing;
  const diff=aim-p.angle;
  p.angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*3.8));
  p.pitch+=(.039-p.pitch)*(1-Math.exp(-dt*2.4));
  if(atBell(p)===next)r.auto=false;
}
