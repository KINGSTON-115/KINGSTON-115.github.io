import {quayStart,bells,onPier} from './tideway.mjs';
import {onFilm} from '../exhibition.mjs';
import {onDeck} from './pier.mjs';
import {trail,stages,legSize,fujiStart,padAt} from './course.mjs';

// The map, camera and renderer share the same surveyed banks and arch profiles.
export const regions=['night','jade','bian','fuji','garden','gold','snow','arles','rouge'];
export const doors={clock:'night',ship:'jade',culture:'bian',drone:'fuji',piano:'garden',web:'gold',signal:'snow',knowledge:'arles',pcb:'rouge'};
export const starts={
  rouge:quayStart,
  snow:{x:-11.84,z:20,angle:.48,pitch:.035},
  arles:{x:1.26,z:14.8,angle:-.245,pitch:.125},
  garden:{x:-9.95,z:21,angle:.54,pitch:-.027},
  gold:{x:0,z:34,angle:0,pitch:.035},
  fuji:fujiStart,
  night:{x:0,z:35,angle:.02,pitch:.105},
  jade:{x:-7.8,z:30,angle:.26,pitch:.11},
  bian:{x:-12,z:23,angle:.46,pitch:.09},
};
export const stallsAt=[-59,-36,-24,-13,12,24,36,59];
export const crossings={rouge:[],snow:[-44,47],arles:[],garden:[-42,0,43],gold:[],night:[],jade:[-47,-8,43],bian:[-47,0,47]};
export const channel=(id,z)=>id==='jade'?5*Math.sin(z*.081)+2.5*Math.cos(z*.115):0;
export const width=id=>id==='snow'?11:id==='jade'?7:9;
export const span=id=>id==='jade'?12:15;
export const rise=(id,dx)=>Math.max(0,1-(dx/span(id))**2)*(id==='snow'?2.3:id==='jade'?3.2:4.15);

export const wheatPath=z=>2.25*Math.sin(z*.135);
export const wheatHill=(x,z)=>.86*Math.sin(x*.12+z*.062)+.58*Math.cos(z*.17)+.67*Math.sin(x*.08-z*.084);
export const marks={
  rouge:bells,
  snow:[[-13,-12,'plum'],[0,-44,'snowBridge'],[16,23,'watchTower']],
  arles:[[-1,1,'terrace'],[3,-27,'belfry'],[22,-12,'starCourt']],
  garden:[[0,0,'arch'],[13,-30,'iris'],[-13,43,'wisteria']],
  gold:[[1,9,'fork'],[-21,-25,'cypress'],[27,29,'poppy']],
  fuji:stages.map((label,i)=>{const {x,z}=trail[(i+1)*legSize];return [x,z,label];}),
  night:[[-5,10,'field'],[14,-19,'steeple'],[-35,-46,'windmill']],
  jade:[[-15,5,'pines'],[18,-24,'temple'],[5,-47,'ferry']],
  bian:[[0,0,'bianBridge'],[15,-30,'tea'],[-15,44,'quay']],
};
export const stampKey=(id,i)=>`${id}.${i}`;
export function floorAt(id,x,z){
  if(id==='gold')return wheatHill(x,z);
  if(id==='fuji')return padAt(x,z)?.y??-Infinity;
  if(id==='night') return hill(x,z);
  // The landing leads directly onto the 22 treads of the eastern staircase.
  if(id==='jade'&&Math.abs(x-17)<(z>=54.2?9.5:2.52)&&z>=47.25)return Math.min(6,(z-47.25)*6/7);
  const bridge=crossings[id].find(v=>Math.abs(z-v)<=2.6);
  return bridge==null?0:rise(id,x-channel(id,bridge));
}
export function hill(x,z){
  const ground=1.25*Math.cos(.078*x+.034*z)+.68*Math.sin(z*.124)+7*Math.exp(-((z-38)**2)/245)+2.9*Math.cos(z*.05)*Math.sin(.06*x);
  // Level the wheat path as it meets the station forecourt.
  const blend=Math.max(0,Math.min(1,(z-39)/8));
  return ground+(6.85-ground)*blend*blend*(3-2*blend)-Math.min(1.5,Math.max(0,z-51)*1.13);
}
// Positions are shared with collision detection, not estimated from screenshots.
export const buildings={rouge:[],snow:[],arles:[],night:[],jade:[],bian:[],garden:[],gold:[]};
// Align the walkable street, cafe furniture and the side plaza with the map.
export const tables=[-6,-2,3.2,7.4];
for(const side of [-1,1]){
  for(const z of [-30,-21,-3,6,15,24]){
    buildings.arles.push({x:side*12,z,w:9,d:9,h:9+Math.abs(z+side)%4,cafe:side===-1&&(z===-3||z===6)});
  }
  for(let i=0;i<2;i++)for(const z of [-21,-3])buildings.arles.push({x:side*(20.5+i*8),z,w:8,d:9,h:8+i});
}
buildings.arles.push({x:0,z:-36,w:18,d:8,h:11,tower:true},{x:0,z:31,w:17,d:8,h:10});
buildings.arles.push({x:25,z:-12,w:2.7,d:2.7,orrery:true});
for(const z of tables)buildings.arles.push({x:-4.55,z,w:2.15,d:2.22,table:true});
buildings.snow.push({x:20,z:23,w:5,d:5},{x:-22,z:-25,w:6,d:6});
for(const side of [-1,1]){
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const x=side*(10+j*14+2.6*Math.cos(i*4+j*2)),z=9-i*12+j*1.6+Math.cos(i*j+side)*2.2;
    if((side<0&&x< -30&&z< -30) || (side>0&&x<20&&z< -8&&z> -26))continue;
    buildings.night.push({x,z,w:6.7,d:6,h:3+(i+j)%3*.75});
  }
  for(const z of [-60,-36,-25,-14,14,25,36,60])for(const lane of [0,1]){
    buildings.bian.push({x:side*(22+lane*16),z,w:8,d:8,h:4.1+(Math.abs(z)+lane)%3*1.12});
  }
}
buildings.night.push({x:4,z:-16,w:7,d:10,h:7,church:true},{x:-36,z:-38,w:5,d:5,h:9,mill:true});
for(const [x,z,floors] of [[24,-20,5],[-28,9,2],[-19,-49,3],[32,38,2]])buildings.jade.push({x,z,w:6,d:6,floors});
export function allowed(id,x,z,air=false){
  if(id==='rouge')return onPier(x,z);
  if(onFilm(id))return onDeck(x,z);
  if(id==='fuji')return !!padAt(x,z);
  if(Math.abs(x)>51||Math.abs(z)>66)return false;
  if(id==='gold'||(air&&id==='night'))return true;
  if(id==='night'&&z>51.25)return false;
  if(id==='jade'&&z>=47.25){
    const dx=Math.abs(x-17);
    if(z>=53.8&&z<54.45&&dx>2.12&&dx<10)return false;
    if(dx<=9.85&&dx>=9.08&&z>=53.8)return false;
    if(dx<9.85&&z>=58.52)return false;
    if(dx>=2.12&&dx<2.92&&z<54.45)return false;
  }
  if(id==='bian'&&Math.abs(Math.abs(x)-17)<1.77&&stallsAt.some(v=>Math.abs(z-v)<3.7))return false;
  if(id==='arles'&&!(Math.abs(x)<7.6&&z>=-32&&z<=27||Math.abs(x)<29&&z>=-16.5&&z<=-7.5))return false;
  if(id==='snow'&&Math.abs(x)>30)return false;
  if(id!=='night'&&id!=='arles'){
    const bridge=crossings[id].find(v=>Math.abs(z-v)<2.15);
    if(bridge==null && Math.abs(x-channel(id,z))<width(id)+.46)return false;
    // Stop at the balustrade; walk off only at a bridge landing.
    if(crossings[id].some(v=>Math.abs(z-v)>=2.15&&Math.abs(z-v)<2.9&&Math.abs(x-channel(id,v))<span(id)-.6))return false;
  }
  return !buildings[id].some(b=>Math.abs(x-b.x)<b.w/2+.45&&Math.abs(z-b.z)<b.d/2+.45);
}
export function dock(p){
  // Find the nearer clear bank, avoiding bridge approaches.
  for(let n=0;n<16;n++)for(const sign of [1,-1]){
    const z=p.z+n*sign,x=channel('jade',z)+(p.x>channel('jade',p.z)?9:-9);
    if(allowed('jade',x,z)&&floorAt('jade',x,z)===0)return {x,z};
  }
  return {...starts.jade};
}
export function cruise(p,dt,across=0,forward=0){
  // Neutral drifts with the river. Pull back to row upstream. Leave enough
  // clearance for moored boats even at the tightest bend.
  forward=Math.max(-1,Math.min(1,forward));
  p.lateral=Math.max(-1.38,Math.min(1.38,(p.lateral||0)+across*dt*2.8));
  p.z=Math.max(-64,Math.min(64,p.z-dt*(4.9+forward*(forward<0?9.8:4))));
  p.x=channel('jade',p.z)+p.lateral;
  const heading=Math.atan2(channel('jade',p.z-1)-channel('jade',p.z+1),2);
  p.angle+=heading-p.heading;p.heading=heading;
  return Math.abs(p.z)>=64;
}
