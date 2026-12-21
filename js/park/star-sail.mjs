// Units are half the short side of the viewport, shared by the lens, touch
// picking and keyboard aiming. The first light belongs to the centre frame.
export const beacons=[
  {x:.025,y:.404,color:'#91faff',note:587.33,key:'watch'},
  {x:-.617,y:-.156,color:'#ffb391',note:698.46,key:'together'},
  {x:.604,y:-.118,color:'#ffe690',note:880,key:'sailing'},
];
export const fullSail=(1<<beacons.length)-1;
export const validLights=n=>Number.isInteger(n)&&n>=0&&n<=fullSail;
export const shineCount=mask=>beacons.filter((_,i)=>mask&(1<<i)).length;
export const withinSky=p=>Math.abs(p.angle)<=.89&&Math.abs(p.pitch)<=.61;
export function skyLedger(storage){
  const key='charles-uranus-lights-v1';
  function read(){
    try{const n=JSON.parse((storage??localStorage).getItem(key));return validLights(n)?n:0;}catch{return 0;}
  }
  let saved=read();
  // An old photograph can display earlier lights, never grant or erase them.
  return {get mask(){saved|=read();return saved;},add(i){
    if(!Number.isInteger(i)||!beacons[i])return;
    saved|=read()|(1<<i);
    try{(storage??localStorage).setItem(key,String(saved));}catch{}
  }};
}
export function starAt(p,u=0,v=0){
  // Ignore stars panned behind the engraved brass rim.
  if(Math.hypot(u,v)>.96)return -1;
  return beacons.findIndex(b=>Math.hypot(p.angle+u-b.x,p.pitch+v-b.y)<.128);
}
export function aimFor(s,p){
  let focus=-1,near=Infinity;
  for(const [i,b] of beacons.entries())if(!(s.lamps&(1<<i))){
    const d=Math.hypot(b.x-p.angle,b.y-p.pitch);
    if(d<near){near=d;focus=i;}
  }
  return {focus,ready:near<.128};
}
export function steerGlass(s,p,dx,dy){
  if(!dx&&!dy)return;
  delete s.slew;
  p.angle=Math.max(-.89,Math.min(.89,p.angle+dx));
  p.pitch=Math.max(-.61,Math.min(.61,p.pitch+dy));
}
export function followStar(s,p,dt,reduced){
  const a=s.slew;if(!a)return;
  a.age+=dt;
  const t=reduced?1:Math.min(1,a.age/.64),f=t*t*(3-2*t);
  p.angle=a.angle+(a.x-a.angle)*f;p.pitch=a.pitch+(a.y-a.pitch)*f;
  if(t===1){p.angle=a.x;p.pitch=a.y;delete s.slew;}
}
function swivel(s,p,to,reduced){
  s.slew={x:to?.x??0,y:to?.y??0,angle:p.angle,pitch:p.pitch,age:0};
  followStar(s,p,0,reduced);
}
export function readSky(s,p,key,time,reduced,tap){
  if(key==='G'){
    if(s.lamps===fullSail){s.lamps=0;delete s.chime;}
    swivel(s,p,null,reduced);return 'pan';
  }
  const {focus,ready}=aimFor(s,p),i=tap??focus;
  if(!Number.isInteger(i)||!beacons[i]||s.lamps&(1<<i))return;
  if(tap==null&&!ready){swivel(s,p,beacons[i],reduced);return 'pan';}
  s.lamps|=1<<i;s.chime={i,time};swivel(s,p,null,reduced);return 'chime';
}
