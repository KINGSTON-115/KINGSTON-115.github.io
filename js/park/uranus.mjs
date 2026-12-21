import {bench,listen,lookout,pier,record,replayLabel,tapBell} from './wind-song.mjs';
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
export const sailIndex=tableIndex+1;
export const aloft=s=>atHome(s)&&s.memory===sailIndex;
export const inGlass=s=>atHome(s)&&s.memory===scopeIndex;
const eyepiece={x:3.02,z:-.81,angle:0,pitch:0};
// A real seat by the window remains the anchor for every aerial photograph.
// Only the rail camera moves; landing can never strand a walker over the fjord.
const berth={x:0,z:-4.89,angle:0,pitch:0};
export const viewing=i=>i===sailIndex?{...berth}:i===scopeIndex?{...eyepiece}:i===tableIndex?{x:0,z:.94,angle:0,pitch:.181}:i===windowIndex?{x:0,z:-4.89,angle:0,pitch:.296}:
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
export const vistas=[12,30,53,76],nightLength=vistas.at(-1);
const nextVista=s=>vistas.find(v=>v>s.arc)??0;
const priorVista=s=>vistas.findLast(v=>v<s.arc)??nightLength;
export const nightTitle=s=>s.arc<23?'lanternReach':s.arc<43?'brassPass':s.arc<64?'starShoal':'quietPole';
export function castStarSail(s,p,reduced){
  delete s.arriving;delete s.slew;delete s.signal;delete s.fold;delete s.unfurled;
  s.memory=sailIndex;s.arc=reduced?vistas[0]:0;s.moored=false;s.lamps??=0;
  Object.assign(p,berth);return 'move';
}
export function driftSail(s,p,dt,reduced,dx,dy){
  p.angle+=dx*dt*1.22;p.pitch=Math.max(-1.28,Math.min(1.31,p.pitch+dy*dt));
  const before=s.arc;
  if(!s.moored&&!reduced)s.arc=Math.min(nightLength,s.arc+dt);
  if(s.arc===nightLength){
    const k=s.unfurled?1:0;
    s.fold=reduced?k:Math.max(0,Math.min(1,(s.fold??0)+(k?dt/2.9:-dt/1.63)));
  }
  return before<nightLength&&s.arc===nightLength;
}
export function stepAshore(s,p){
  delete s.memory;delete s.arc;delete s.moored;delete s.signal;delete s.fold;delete s.unfurled;
  delete s.effect;s.isle=true;Object.assign(p,pier);return 'move';
}
export const bySong=s=>!!s?.wind?.book.notes&&(s.memory===windowIndex||s.memory===tableIndex);
function islandKey(s,p,key,time,tap){
  const w=s.wind;
  if(key==='G')return listen(w);
  if(s.harp){
    if(key==='note')return tapBell(w,tap);
    if(key==='E')return record(w);
    if(key==='Q'){
      delete w.draft;delete s.harp;return 'move';
    }
    if(key==='R'&&!w.draft){
      delete s.harp;delete s.isle;s.memory=windowIndex;s.returned=time;
      Object.assign(p,viewing(windowIndex));
      if(w.book.notes)listen(w,.74);else delete w.play;
      return 'move';
    }
    return;
  }
  if(key==='E'){s.harp=true;Object.assign(p,bench);return 'move';}
  if(key==='R'){Object.assign(p,p.z< -9?pier:lookout);return 'move';}
  if(key==='Q'){
    delete s.isle;delete w.play;
    s.memory=sailIndex;s.arc=nightLength;s.moored=s.unfurled=true;s.fold=1;
    Object.assign(p,berth);return 'move';
  }
}
function nightKey(s,p,key,time,reduced){
  if(key==='R'&&s.unfurled)return stepAshore(s,p);
  if(key==='R'){
    if(s.signal==null||time-s.signal>1.2){s.signal=time;return 'bell';}
    return;
  }
  if(key==='G'||key==='E'&&reduced&&s.arc<nightLength){
    s.arc=reduced&&key==='G'?priorVista(s):nextVista(s);
    delete s.signal;delete s.fold;delete s.unfurled;
    if(!s.arc)s.moored=false;
    Object.assign(p,berth);return 'move';
  }
  if(key==='E'&&s.arc<nightLength){s.moored=!s.moored;return 'hold';}
  if(key==='E'){
    s.unfurled=!s.unfurled;
    if(reduced)s.fold=Number(s.unfurled);
    if(s.unfurled){
      s.signal=time;
      // Only an explicit invitation to see the constellation may reframe a
      // turned head. Use the normal dissolve, never pull against a live drag.
      if(Math.cos(p.angle)<.946||Math.abs(p.pitch)>.19){Object.assign(p,berth);return 'move';}
    }
    return 'fold';
  }
  if(key==='Q'){
    delete s.arc;delete s.moored;delete s.signal;delete s.fold;delete s.unfurled;
    s.memory=s.lamps?tableIndex:windowIndex;s.returned=time;
    Object.assign(p,viewing(s.memory));return 'move';
  }
}
export function validMemory(q,p){
  if(q.harp!==undefined&&(q.harp!==true||!q.isle||Object.keys(bench).some(k=>p[k]!==bench[k])))return false;
  if(q.isle!==undefined&&(q.isle!==true||!atHome(q)||q.memory!==undefined||q.lamps===undefined||q.lit))return false;
  if(q.unfurled!==undefined&&(q.unfurled!==true||q.arc!==nightLength))return false;
  if(aloft(q)){
    if(!Number.isFinite(q.arc)||q.arc<0||q.arc>nightLength||q.lamps===undefined||p.pitch< -1.28||p.pitch>1.31)return false;
  }else if(q.arc!==undefined)return false;
  if(q.lamps!==undefined&&(!atHome(q)||!validLights(q.lamps)))return false;
  if(q.memory===undefined)return true;
  if(q.memory===scopeIndex&&(!withinSky(p)||q.lamps===undefined))return false;
  if(q.memory===tableIndex&&!q.lamps)return false;
  if(!atHome(q)||!Number.isInteger(q.memory)||q.memory<0||q.memory>sailIndex)return false;
  const v=viewing(q.memory);return v.x===p.x&&v.z===p.z;
}
export function homeActions(s,p,reduced=false){
  if(s.isle){
    const shortcut=replayLabel(s.wind);
    return s.harp?{use:s.wind.draft?'saveSong':'recordSong',shortcut,reset:'songHome',back:'leaveBells'}:
      {use:'playBells',shortcut,reset:p.z< -9?'songPier':'songPoint',back:'toSail'};
  }
  if(aloft(s)){
    const back=s.lamps?'toDesk':'sitDiya',end=s.arc===nightLength;
    return {use:end?s.unfurled?'hideSail':'lightSail':reduced?'nextVista':s.moored?'nightResume':'nightPause',
      shortcut:reduced?'priorVista':end?'nightAgain':'nextVista',reset:s.unfurled?'toIsle':'sailBell',back};
  }
  const launch=s.lamps===fullSail;
  if(inGlass(s)){
    const done=s.lamps===fullSail,{focus,ready}=aimFor(s,p);
    return {use:done?'carrySail':ready?'catchStar':'aimStar',focus,shortcut:done?'retraceSky':'skyCentre',
      reset:s.lamps&&!done?'toDesk':'studyDoor',back:'leaveGlass'};
  }
  if(s.memory===tableIndex)return {use:'diyaAlbum',shortcut:'lookGlass',reset:launch?'castSail':'studyDoor',back:'stand'};
  const window=s.memory===windowIndex,reading=s.memory!=null&&!window,outside=p.z>threshold;
  const byGlass=Math.hypot(p.x-3.65,p.z+2.69)<2.14;
  const byWindow=p.z< -3.33&&Math.abs(p.x)<2.8;
  return {use:window?'snowStars':reading?'nextPrint':outside?'enterDiya':byGlass?'lookGlass':byWindow?'sitDiya':'diyaAlbum',
    shortcut:outside||window||byWindow&&!reading?'diyaAlbum':'sitDiya',
    back:s.memory!=null?'stand':'kingReturn',reset:outside?'diyaBridge':window&&launch?'castSail':p.z>2.5?'lookGlass':'studyDoor'};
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
  if(s.isle)return islandKey(s,p,key,time,tap);
  if(key==='Space'&&bySong(s))return listen(s.wind);
  if(aloft(s))return nightKey(s,p,key,time,reduced);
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
  if(action==='castSail')return castStarSail(s,p,reduced);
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
