import { wheel,studio } from './plan.mjs';

// These positions belong to the park, not to the visitor's walking pose.
export const aerostats=[[-30,12,-19,2.6],[-18,16,-32,1.8],[17,11,31,2.1],[33,17,4,1.45],[4,16,-33,1.2]];
const views=[
  {x:-8,y:21,z:37,angle:.27,pitch:-.44},
  {x:-3,y:14,z:-13,angle:1.03,pitch:-.06},
  {x:0,y:44,z:0,angle:0,pitch:-Math.PI/2},
];
export function viewpoint(index=0){
  const slot=index%views.length;
  return {...views[slot],slot,vx:0,vy:0,vz:0};
}
// Fit a rounded safety envelope over the wheel (axle runs radially) and
// each balloon including its vertical drift. Always allow free return.
export function floor(x,z){
  const dx=x-wheel.x,dz=z-wheel.z;
  const side=(dx+dz)*Math.SQRT1_2,along=(dx-dz)*Math.SQRT1_2;
  let min=Math.max(10,30-1.65*Math.max(0,Math.abs(along)-2.8)-.026*side*side);
  for(const [bx,by,bz,r] of aerostats){
    min=Math.max(min,by+1.35*r+2-1.7*Math.max(0,Math.hypot(x-bx,z-bz)-r-.6));
  }
  return Math.max(min,13.2-1.6*Math.max(0,Math.hypot(x-studio.x,z-studio.z)-1.4));
}
export function fly(p,dt,right,forward,up){
  const k=11/Math.max(1,Math.hypot(right,forward)),s=Math.sin(p.angle),c=Math.cos(p.angle);
  const fade=1-Math.exp(-dt*9);
  p.vx+=(k*(c*right+s*forward)-p.vx)*fade;
  p.vz+=(k*(s*right-c*forward)-p.vz)*fade;
  p.vy+=(Math.sign(up)*8-p.vy)*fade;
  p.x+=p.vx*dt;p.z+=p.vz*dt;
  const scale=Math.max(1,Math.hypot(p.x,p.z)/46);p.x/=scale;p.z/=scale;
  p.y=Math.max(floor(p.x,p.z),Math.min(44,p.y+p.vy*dt));
}
