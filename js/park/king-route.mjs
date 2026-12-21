import {walkIsle,windSong} from './wind-song.mjs';
import {uranus,atHome,inGlass,aloft,nightTitle,homeKey,snowyBridge,walkHome,validMemory} from './uranus.mjs';
import {excursions,excursion,inside,explore,walkInterior} from './excursions.mjs';
import {starsOverhead} from './promise.mjs';

// The course is a collection of memories, not a claim about orbital geography.
// Only stable ids go into the album. The order here also drives the helm and map.
export const ports=[
  {id:'crater',name:['地球 · 坠落之夜','Earth · Impact night'],action:['放飞纸鸢','Send up the kites'],sky:['#091a43','#326596','#eca674'],ink:'#75dafa'},
  {id:'laurel',name:['月球 · 桂树','Moon · The laurel'],action:['唤醒月泉','Wake the spring'],sky:['#080c27','#352969','#a691be'],ink:'#acbaff'},
  {id:'boulevard',name:['火星 · 商街','Mars · High street'],action:['点亮整条街','Switch on the signs'],sky:['#1554a1','#58c9f0','#ffdfa7'],ink:'#ff9d52'},
  {id:'mesa',name:['火星 · 赤岩峡谷','Mars · Red canyon'],action:['呼唤飞行队','Call the flyers'],sky:['#51335f','#eb8078','#ffda8f'],ink:'#ff745c'},
  {id:'bigTop',name:['马戏团 · 红幕','Circus · Red curtain'],action:['拉开帷幕','Raise the curtain'],sky:['#170d25','#552043','#f18854'],ink:'#ff7999'},
  {id:'drift',name:['雪原 · 冰墙迷宫','Snow · Ice maze'],action:['追随冰晶','Follow the crystals'],sky:['#102853','#537fb0','#d1f7ff'],ink:'#a8fffe'},
  {id:'ring',name:['牛族 · 竞技场','Arena · The stands'],action:['点燃圣火','Light the braziers'],sky:['#6c3653','#ee8265','#ffe298'],ink:'#ffd260'},
];
// Only a genuine landing or a completed side walk writes to this booklet.
// Album poses and partial interactions are deliberately kept out of it.
const passKey='charles-king-passport-v1';
export function passport(storage){
  const log=new Set(),stamps=new Set();
  function merge(){
    try{
      const raw=JSON.parse((storage??localStorage).getItem(passKey));
      if(Array.isArray(raw?.log))for(const {id} of ports)if(raw.log.includes(id))log.add(id);
      if(Array.isArray(raw?.stamps))for(const {id} of excursions)if(raw.stamps.includes(id))stamps.add(id);
      if(raw?.welcomed===true&&log.size===ports.length)book.welcomed=true;
    }catch{} // A private window still gets a page-long voyage.
  }
  const book={log,stamps,welcomed:false,save(){
    merge();
    try{
      (storage??localStorage).setItem(passKey,JSON.stringify({log:[...log],stamps:[...stamps],welcomed:book.welcomed}));
      return true;
    }catch{return false;}
  }};
  merge();return book;
}
export function attachPassport(sea,book){
  sea.log=book.log;sea.stamps=book.stamps;sea.welcomed=book.welcomed;
  sea.save=()=>{if(sea.welcomed)book.welcomed=true;const saved=book.save();sea.welcomed=book.welcomed;return saved;};
}
export const mooring={x:7.25,z:-15};
export const gangway={x:3.7,z:-6.38,angle:.39,pitch:.294};
export const bridgePose={x:-2.11,z:1.84,angle:.417,pitch:-.089};
const atWheel={x:0,z:-.674,angle:0,pitch:-.092};
export function captain(s,p){
  if(s.land||s.elapsed!=null)return;
  if(s.seat){Object.assign(p,s.seat);s.seat=null;}
  else{s.seat={x:p.x,z:p.z,angle:p.angle,pitch:p.pitch};Object.assign(p,atWheel);}
}
export const nearKing=p=>Math.hypot(p.x-mooring.x,p.z-mooring.z)<9.85;
export const crossing=5.4;
export const destination=ship=>ship.course===uranus.id?uranus:ports.find(v=>v.id===ship.course);
export const orbit=(i,r)=>[r*Math.sin(i*Math.PI*2/ports.length),-r*Math.cos(i*Math.PI*2/ports.length)];
export const changeCourse=(course,dir)=>course===uranus.id?ports[dir>0?0:ports.length-1].id:ports[(ports.findIndex(v=>v.id===course)+dir+ports.length)%ports.length].id;
export function embark(sea,player,course=sea.lastPort??ports[0].id,land=false){
  sea.rest=sea.shower=sea.flight=null;
  sea.ship={course,land,elapsed:null,effect:null};
  if(course===uranus.id){sea.ship.lamps=sea.sails?.mask??0;sea.ship.wind=windSong(sea.songBook);}
  Object.assign(player,land?arrivalPose(course):bridgePose);
}
export function arrivalPose(course){
  if(course===uranus.id)return snowyBridge;
  const z={crater:11,laurel:12,boulevard:14,mesa:16,bigTop:9,drift:15,ring:13}[course];
  return {x:0,z,angle:0,pitch:course==='crater'?.24:course==='boulevard'?.21:.145};
}
function landAt(sea,p){
  const s=sea.ship;s.elapsed=s.seat=null;s.land=true;sea.lastPort=s.course;
  if(!atHome(s)){(sea.log??=new Set()).add(s.course);sea.save?.();}
  Object.assign(p,arrivalPose(s.course));
}
export function travelTime(sea,p,dt,reduced){
  const s=sea.ship;
  if(s.elapsed==null)return false;
  s.elapsed+=dt;
  if(!reduced&&s.elapsed<crossing)return false;
  landAt(sea,p);return true;
}
// The first homecoming after all seven ports brings the seven opening notes
// back as a shower of stars, whether the visitor used the chart or the hatch.
export function homecoming(sea,p,spot,time){
  sea.ship=sea.rest=sea.flight=null;Object.assign(p,spot);
  if(sea.log?.size===ports.length&&!sea.welcomed){
    sea.welcomed=true;sea.save?.();starsOverhead(sea,p,time);
  }
}
export function helm(sea,p,key,time,reduced,tap){
  const s=sea.ship;
  if(atHome(s)){
    if(key==='Q'&&s.memory==null&&!s.isle){embark(sea,p,uranus.id);return;}
    const result=homeKey(s,p,key,time,reduced,tap);
    if(result==='chime')sea.sails?.add(s.chime.i);
    return result;
  }
  if(s.land){
    const result=explore(sea,p,key,time);
    if(result==='stamp')sea.save?.();
    if(result)return result;
    if(key==='Q')embark(sea,p,changeCourse(s.course,1));
    if(key==='R')Object.assign(p,arrivalPose(s.course));
    if(key==='E')s.effect=time;
    return;
  }
  if(key==='Q'){
    if(s.elapsed!=null)s.elapsed=null;
    else homecoming(sea,p,gangway,time);
  }else if(key==='E'){
    if(reduced||s.elapsed!=null)landAt(sea,p);
    else s.elapsed=0;
  }else if(s.elapsed==null&&(key==='C'||key==='R'))s.course=changeCourse(s.course,key==='C'?1:-1);
}
// Wall centre, width and depth shared by the ice mason and collision test.
export const iceWalls=[[-8,9,11,1.1],[9,9,9,1.1],[1,4,14,1.1],[-6,.5,1.1,8],
  [-11,-3,10,1.1],[9,-3,11,1.1],[3.5,-6,1.1,7],[-8,-9,13,1.1],[12,1,1.1,7]];
export const crystalPath=[[0,14],[0,7],[9.35,7],[9.35,0],[.6,0],[.6,-14]];
export function walkShip(ship,x,z){
  if(atHome(ship))return ship.isle?walkIsle(x,z):walkHome(x,z);
  if(inside(ship))return walkInterior(ship,x,z);
  const r=Math.hypot(x,z);
  if(!ship.land){
    if(ship.seat)return x===atWheel.x&&z===atWheel.z;
    return r<(z<0?3.13:3.71)&&Math.hypot(x,z+.68)>.83&&Math.hypot(x,z+2.63)>1.16;
  }
  if(r>21)return false;
  switch(ship.course){
    case 'crater':return r<16&&(Math.abs(x+7)>2.25||Math.abs(z+6)>1.78)&&Math.hypot(x-8,z+9)>1.39;
    case 'laurel':return Math.hypot(x,z+5.5)>2.65;
    case 'boulevard':return Math.abs(x)<5.62&&Math.abs(z)<19;
    case 'mesa':return Math.abs(x-2*Math.sin(z*.22))<7.1;
    case 'bigTop':return r<10.9&&z> -6.2;
    case 'drift':return Math.abs(x)<15.5&&z> -15.6&&!iceWalls.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.29&&Math.abs(z-b)<d/2+.29);
    case 'ring':return r<14.8&&z> -13.81;
    default:return false;
  }
}
export const shipLabel=s=>s.isle?s.harp?'game.windHarp':'game.songIsle':aloft(s)?'game.'+nightTitle(s):inGlass(s)?'game.skySail':!s.land?'game.kingBridge':(inside(s)?'game.walk_':'game.port_')+s.course;
export function seaPrint(sea){
  const s=sea.ship;
  if(!s)return {rest:!!sea.rest};
  const snap={rest:false,course:s.course,land:s.land,lit:s.effect!=null,seat:!!s.seat};
  if(s.isle){snap.isle=true;if(s.harp)snap.harp=true;}
  if(s.memory!=null)snap.memory=s.memory;
  if(aloft(s)){snap.arc=s.arc;if(s.unfurled)snap.unfurled=true;}
  if(atHome(s))snap.lamps=s.lamps??0;
  if(inside(s))snap.step=s.step;
  return snap;
}
export function validSeaPrint(q,p){
  if(typeof q?.rest!=='boolean'||Math.hypot(p.x,p.z)>37)return false;
  if(!validMemory(q,p))return false;
  if(inside(q)&&(!excursion(q)||!Number.isInteger(q.step)||q.step<0||q.step>3))return false;
  if(q.course===undefined)return q.land===undefined&&q.lit===undefined&&q.seat===undefined;
  return !q.rest&&typeof q.land==='boolean'&&typeof q.lit==='boolean'&&typeof q.seat==='boolean'&&
    !(q.land?q.seat:q.lit)&&!!destination(q)&&walkShip(q,p.x,p.z);
}
