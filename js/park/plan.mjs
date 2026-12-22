import {houses,porch,annexFloor} from './paper-song.mjs';
import { plates } from '../../scripts/print-composition.mjs';
import { hanging } from '../exhibition.mjs';
import manifest from '../../photos/gallery_manifest.json' with { type: 'json' };

// North is -Z. A spoke points outwards; local +Z on an island faces the plaza.
export const turn = Math.PI / 6;
export const polar = (a, r) => ({x: r * Math.sin(a), z: -r * Math.cos(a)});
export const distance = (a,b) => Math.hypot(a.x-b.x, a.z-b.z);
export const spokes = [0,2,4,6,8,10].map(i=>i*turn);
export const plaza = {id:'hero',x:0,z:0,angle:0,color:'#d1ff54'};
export const entrance = {id:'gate',x:0,z:19,angle:0};
export const gallery = {id:'gallery',x:0,z:-32,angle:0};
export const projects = plates.map((plate,i)=>{
  const angle = (i<5 ? i-5 : i-4)*turn;
  const summary = plate.id==='signal'?'pid':plate.id==='web'?'site':plate.id;
  return {...plate,...polar(angle,30),angle,number:String(i+1).padStart(2,'0'),summary:`home.${summary}Summary`};
});
export const exhibits = [plaza,...projects];

// A listener can turn away from a print, or step back onto the ring to look
// at it. Keep the orchestra there until the next island is distinctly nearer.
export function audibleIsland(p,previous){
  if(p.realm||p.trip||Math.hypot(p.x,p.z)<20.6)return null;
  const d=previous?distance(p,previous):Infinity;
  // On the inner edge of the ring the midpoint is 10.77 m from both
  // stages. Overlap the two fields so the plaza never cuts in for a beat.
  let island=d<11.55?previous:null;
  let radius=island?d-.9:8.55;
  for(const candidate of projects){
    const d=distance(p,candidate);
    if(d<radius){island=candidate;radius=d;}
  }
  return island;
}
// Cut a bay between the two eastern stages for the observation wheel.
export const pierAngle = 1.5*turn;
export const wheel = {id:'wheel',...polar(pierAngle,40),angle:pierAngle};
export const west=8.5*turn;
export const studio={id:'studio',...polar(west,42),angle:west};
export const coveAngle=3.5*turn;
export const lakeside={id:'lakeside',x:40.8,z:10.8,angle:coveAngle};
export const destinations = [entrance,plaza,...projects,gallery,wheel];
export const bays = Math.ceil((hanging.length-3)/2);
export const backWall = -32-bays*4.6-2;
export const photoGrid = Math.ceil(Math.sqrt(manifest.length));
export const photos = hanging.map(([stem],index)=>{
  const slot = manifest.findIndex(p=>p.thumbnail.endsWith('/'+stem+'.webp'));
  const n = index-2*bays;
  const side = index%2 ? 1 : -1;
  return {...manifest[slot],slot,id:stem,index,number:String(index+1).padStart(2,'0'),
    x:n<0?side*5.95:(n-1)*4, z:n<0?-34.8-4.6*Math.floor(index/2):backWall+.22,
    angle:n<0?side*Math.PI/2:0};
});
export function arrival(site) {
  if(houses.includes(site))return porch(site);
  if(site===studio)return {...polar(west,33.14),angle:west,pitch:.306};
  if(site===lakeside)return {...polar(coveAngle,39.5),angle:coveAngle,pitch:-.17};
  if(site===entrance || site===gallery) return {...site,z:site.z+(site===gallery?4:0),pitch:.06};
  const offset=polar(site.angle,site===plaza?8:site===wheel?10.2:5.8);
  return {x:site.x-offset.x,z:site.z-offset.z,angle:site.angle,pitch:site===plaza?.26:site===wheel?.78:.105};
}
// Plantings sit between routes, not on the walkable centre lines.
const beds=[...spokes.map(a=>({...polar(a+turn,9.85),r:1.42})),
  ...projects.flatMap(p=>[-1,1].map(side=>({...polar(p.angle+side*.166,30.2),r:.94})))];
const onSpoke=(x,z,a,w,lo,hi)=>{
  const along=x*Math.sin(a)-z*Math.cos(a);
  return along>=lo && along<=hi && Math.abs(x*Math.cos(a)+z*Math.sin(a))<=w;
};
// Water and the backs of the prints are solid boundaries. Keep the floor
// description shared with the map; allow overlapping bridge landings.
export function walkable(x,z) {
  const r=Math.hypot(x,z);
  if(r<3.4 || beds.some(b=>Math.abs(x-b.x)<b.r && Math.hypot(x-b.x,z-b.z)<b.r)) return false;
  if(r>26.38&&r<43&&annexFloor(x,z))return true;
  if(z < -32 && Math.abs(x)<7) return (z>backWall+.8 && Math.abs(x)<5.4 && (z< -32.65 || Math.abs(x)<2.85));
  if(r<10.65 || (r>21.52 && r<26.7)) return true;
  if(r<22 && spokes.some(a=>onSpoke(x,z,a,2.28,10,22))) return true;
  if(onSpoke(x,z,0,2.28,26,32.1) || onSpoke(x,z,pierAngle,1.72,23,38.7)) return true;
  if(onSpoke(x,z,west,1.33,26,37.4))return true;
  if(x>25 && z>4){
    if(onSpoke(x,z,coveAngle,1.29,26,40.5))return true;
    if(x>=38.75&&x<=42.86&&z>=9.28&&z<=12.45)
      return Math.abs(x-lakeside.x)>1.48||Math.abs(z-lakeside.z)>.59;
  }
  return projects.some(p=>{
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    return d>2.55 && d<5.62 && dx*Math.sin(p.angle)-dz*Math.cos(p.angle)<2.46;
  });
}
export function advance(p, dx,dz,canWalk=walkable) {
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));
  for(let i=0;i<steps;i++) {
    const x=p.x+dx/steps,z=p.z+dz/steps;
    if(canWalk(x,z)) {p.x=x;p.z=z;}
    else if(canWalk(x,p.z)) p.x=x;
    else if(canWalk(p.x,z)) p.z=z;
  }
}
export const inGallery = p=>p.z< -31 && Math.abs(p.x)<7;
export function nearby(p) {
  const inside=inGallery(p);
  if(!inside&&distance(p,studio)<9.2)return studio;
  if(!inside&&distance(p,lakeside)<6.2)return lakeside;
  let best,score=Infinity;
  for(const site of inside?photos:[...exhibits,wheel]) {
    const d=distance(site,p);
    if(d>(inside?6.8:site===plaza?10:site===wheel?10.8:7.9)) continue;
    const dot=((site.x-p.x)*Math.sin(p.angle)-(site.z-p.z)*Math.cos(p.angle))/d;
    if(dot<(inside?.68:.17)) continue;
    const rank=d*(1.55-dot);
    if(rank<score) {score=rank;best=site;}
  }
  return best;
}
