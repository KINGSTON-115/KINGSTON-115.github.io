// A through ticket, not three teleports. Timings are in simulation seconds so
// the view, the vehicle and the route strip all stop when a photograph is taken.
export const platforms={night:{x:0,y:5.9,z:54},jade:{x:17,y:5,z:61}};
export const departures={night:{x:0,z:49},bian:{x:-11.7,z:7}};
export const stationView={x:-5,z:37.4,angle:2.77,pitch:.076};
export const legs={
  train:{duration:17,cut:7.6,snapshot:3.4,from:'night',to:'jade',end:{x:17,z:54.35,angle:-.29,pitch:-.115}},
  river:{duration:9,cut:2,snapshot:5.15,from:'jade',to:'bian',end:{x:-11.7,z:23,angle:.19,pitch:.19}},
  ascent:{duration:16,cut:7,snapshot:10.45,from:'bian',to:null,end:{x:0,z:19,angle:0,pitch:.06}},
};
export function atStop(p){
  if(p.air||p.sailing||p.trip)return null;
  const place=departures[p.realm];
  if(!place||Math.hypot(place.x-p.x,place.z-p.z)>4.35)return null;
  return p.realm==='night'?'train':'ascent';
}
const unit=v=>Math.min(1,Math.max(0,v));
const ease=v=>{v=unit(v);return v*v*(3-2*v);};
// Each end of the rail cut is inside a matching gallery of ribbed stone.
// Use a constant cruising speed at the splice, easing only at the platforms.
const railDistance=s=>s<2?s*s*2:8*(s-1);
export function depart(p,leg){
  const {from}=legs[leg];
  p.trip={leg,t:0,x:p.x,z:p.z,heading:p.heading||0};
  p.realm=from;p.air=false;p.sailing=false;
  if(leg!=='river'){p.angle=0;p.pitch=leg==='train'?.075:.04;}
  advanceTrip(p,0);
}
export function advanceTrip(p,dt){
  const a=p.trip,{leg}=a,{duration,cut,from,to}=legs[leg];
  const s=a.t=Math.min(duration,a.t+dt),arriving=s>=cut;
  p.realm=arriving?to:from;
  if(leg==='train'){
    const track=platforms[p.realm];
    p.x=arriving?track.x-railDistance(duration-s):railDistance(s);
    p.z=track.z;p.eye=track.y+3.045;
  }else if(leg==='river'){
    const u=unit((s-cut)/(duration-cut));
    p.x=arriving?-6.9*ease((u-.51)/.49):a.x;
    p.z=arriving?66-43*u*(1.48-.48*u):a.z-s*4.9;
    const heading=arriving?-.34*Math.sin(Math.PI*unit((u-.51)/.49)):a.heading*(1-ease(s/cut));
    p.angle+=heading-(p.heading||0);p.heading=heading;p.eye=1.47;
  }else{
    const u=arriving?ease((s-cut)/(duration-cut)):ease(s/cut);
    p.x=arriving?-10*(1-u):-6.8+6*u;
    p.z=arriving?19+20*(1-u):7-12*u;
    p.eye=arriving?1.76+28*(1-u):2.48+27*u;
    const pitch=arriving?.06-.71*(1-u):.04-.69*u;
    p.pitch=Math.max(-1.28,Math.min(1.31,p.pitch+pitch-(a.pitch??pitch)));a.pitch=pitch;
  }
  return s>=duration;
}
export function arrive(p){
  const {leg}=p.trip,{to,end}=legs[leg];
  Object.assign(p,end,{realm:to,trip:null,air:false,sailing:false,heading:0});
  delete p.eye;
  return leg;
}
export function mist(p){
  if(!p.trip)return 0;
  const {leg,t}=p.trip,d=Math.abs(t-legs[leg].cut);
  if(leg==='train')return 0;
  return 1-ease((d-.22)/(leg==='river'?1.65:2.2));
}
