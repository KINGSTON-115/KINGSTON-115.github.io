import {aimFor,fullSail,readSky,validLights,withinSky} from './star-sail.mjs';

// A house at the centre of the chart, not an eighth compulsory stop.
export const uranus={id:'uranus',name:['天王星 · 笛亚的家','Uranus · Diya’s home'],ink:'#74f2ed'};
export const atHome=s=>s?.course===uranus.id&&s.land;
export const snowyBridge={x:0,z:18.8,angle:0,pitch:.235};
export const threshold=6.3;
export const foyer={x:0,z:4.47,angle:0,pitch:.112};
export const prints=[
  {id:'diya',x:0,w:.627,h:.784},
  {id:'crew',x:-.909,w:.824,h:.659},
  {id:'king',x:.898,w:.741,h:.556},
];
export const windowIndex=prints.length;
export const scopeIndex=windowIndex+1,tableIndex=windowIndex+2;
export const inGlass=s=>atHome(s)&&s.memory===scopeIndex;
const eyepiece={x:3.02,z:-.81,angle:0,pitch:0};
export const viewing=i=>i===scopeIndex?{...eyepiece}:i===tableIndex?{x:0,z:.94,angle:0,pitch:.181}:i===windowIndex?{x:0,z:-4.89,angle:0,pitch:.296}:
  {x:prints[i].x,z:-.642,angle:0,pitch:Math.atan2(prints[i].h/2-.386,1.306)};
export function walkHome(x,z){
  const a=Math.abs(x);
  if(z>5.48)return a<(z<7.65?1.36:2.035)&&z<22.6;
  if(Math.hypot(x,z)>5.69)return false;
  if(a<2.35&&Math.abs(z+2.14)<.994)return false; // writing desk
  if(Math.hypot(x+1.02,z+3.61)<.65)return false; // grandfather's chair
  if(Math.hypot(x-3.65,z+2.69)<1.02)return false; // telescope
  if(x< -3.43&&Math.abs(z)<1.94)return false; // daybed
  if(x>3.78&&Math.abs(z)<1.53)return false; // reading nook
  return z> -5.1||a>1.63;
}
export function validMemory(q,p){
  if(q.lamps!==undefined&&(!atHome(q)||!validLights(q.lamps)))return false;
  if(q.memory===undefined)return true;
  if(q.memory===scopeIndex&&(!withinSky(p)||q.lamps===undefined))return false;
  if(q.memory===tableIndex&&!q.lamps)return false;
  if(!atHome(q)||!Number.isInteger(q.memory)||q.memory<0||q.memory>tableIndex)return false;
  const v=viewing(q.memory);return v.x===p.x&&v.z===p.z;
}
export function homeActions(s,p){
  if(inGlass(s)){
    const done=s.lamps===fullSail,{focus,ready}=aimFor(s,p);
    return {use:done?'carrySail':ready?'catchStar':'aimStar',focus,shortcut:done?'retraceSky':'skyCentre',
      reset:s.lamps&&!done?'toDesk':'studyDoor',back:'leaveGlass'};
  }
  if(s.memory===tableIndex)return {use:'diyaAlbum',shortcut:'lookGlass',reset:'studyDoor',back:'stand'};
  const window=s.memory===windowIndex,reading=s.memory!=null&&!window,outside=p.z>threshold;
  const byGlass=Math.hypot(p.x-3.65,p.z+2.69)<2.14;
  const byWindow=p.z< -3.33&&Math.abs(p.x)<2.8;
  return {use:window?'snowStars':reading?'nextPrint':outside?'enterDiya':byGlass?'lookGlass':byWindow?'sitDiya':'diyaAlbum',
    shortcut:outside||window||byWindow&&!reading?'diyaAlbum':'sitDiya',
    back:s.memory!=null?'stand':'kingReturn',reset:outside?'diyaBridge':p.z>2.5?'lookGlass':'studyDoor'};
}
// Slide parallel to the desk only between prints. A walk from elsewhere
// uses the usual dissolve so the camera never travels through furniture.
export function openPrint(s,p,index,reduced){
  const slide=!reduced&&s.memory<windowIndex&&s.memory!==index;
  s.memory=index;
  if(slide){
    s.arriving={x:p.x,z:p.z,angle:p.angle,pitch:p.pitch,elapsed:0,photo:index};
    return 'approach';
  }
  delete s.arriving;Object.assign(p,viewing(index));return 'move';
}
export function lookGlass(s,p){
  delete s.arriving;delete s.slew;s.memory=scopeIndex;s.lamps??=0;
  Object.assign(p,viewing(scopeIndex));return 'move';
}
export function homeKey(s,p,key,time,reduced,tap){
  const labels=homeActions(s,p);
  if(s.memory==null&&(key==='Q'||key==='E'&&s.arriving))return;
  const action=key==='E'?labels.use:key==='G'?labels.shortcut:key==='R'?labels.reset:null;
  if(inGlass(s)){
    if(key==='G'||key==='E'&&(s.lamps!==fullSail||tap!=null))return readSky(s,p,key,time,reduced,tap);
    delete s.slew;
    if(key==='Q'){
      delete s.memory;Object.assign(p,eyepiece,{angle:.156,pitch:.01});return 'move';
    }
    if(action==='carrySail'||action==='toDesk'){
      s.memory=tableIndex;Object.assign(p,viewing(tableIndex));s.returned=time;return 'move';
    }
  }
  if(action==='lookGlass')return lookGlass(s,p);
  delete s.arriving;
  if(action==='snowStars'){s.effect=time;return 'stars';}
  if(action==='enterDiya'&&!reduced){
    // Face the centre of the doorway; movement/look input cancels the stroll.
    s.arriving={x:p.x,z:p.z,angle:p.angle,pitch:p.pitch,elapsed:0};return 'approach';
  }
  if(key==='Q'||key==='R'||action==='enterDiya'){
    delete s.memory;
    if(key!=='Q')Object.assign(p,key==='R'&&p.z>threshold?snowyBridge:foyer);
  }else{
    if(action!=='sitDiya')return openPrint(s,p,action==='nextPrint'?(s.memory+1)%prints.length:0,reduced);
    s.memory=windowIndex;Object.assign(p,viewing(windowIndex));
  }
  return 'move';
}
export function interruptHome(s){
  if(!s?.arriving)return;
  delete s.arriving;delete s.memory;
}
export function glideHome(s,p,dt,reduced){
  const a=s.arriving;if(!a)return;
  a.elapsed+=dt;
  const desk=a.photo!=null,target=desk?viewing(a.photo):foyer;
  const duration=desk ? .32+.137*Math.abs(target.x-a.x) : Math.max(1,(a.z-foyer.z)/5.8);
  const t=reduced?1:Math.min(1,a.elapsed/duration),ease=f=>f*f*(3-2*f);
  // Centre first if starting beside a railing, even right at the jamb.
  const delay=!desk&&Math.abs(a.x)>=1.36 ? .18 : 0;
  const u=ease(Math.max(0,(t-delay)/(1-delay))),v=desk?u:ease(Math.min(1,t*2.74));
  p.z=a.z+(target.z-a.z)*u;p.x=a.x+(target.x-a.x)*v;
  p.pitch=a.pitch+(target.pitch-a.pitch)*v;
  p.angle=Math.atan2(Math.sin(a.angle),Math.cos(a.angle))*(1-v);
  if(t===1){Object.assign(p,target);delete s.arriving;return true;}
}
