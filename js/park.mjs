import {waterClock,performing,playWater,touchKey,frameWater} from './park/water-clock.mjs';
import {mountPrint,releasePrint} from './park/picture.mjs';
import {byFrame,aimedAtFrame,strand,rainbow,safeWater,sail,takeSeatBySea,flyKite,starsOverhead} from './park/promise.mjs';
import {routeHud,shelfPose,pickCurio} from './park/library.mjs';
import {startChapter,chapterNames,cityPrints,roam,operate} from './park/routes.mjs';
import {loadBook,bindPage,bookmark,framePose,facingFrame,restoreChapter,tinyPrint,writeBook,printBook,journalKey,coordinates} from './park/bindings.mjs';
import {segue} from './park/segue.mjs';
import { coastRoll,onFilm,printDoor,catDoor } from './exhibition.mjs';
import { tripod,pullBack,launchPoint,besidePrint,nextFrame,recordFrame } from './park/pier.mjs';
import { trail,stages,legSize,summit,wind,newStride,pushOff,releaseJump,hop,climb,restore,flyBy,flightTime } from './park/course.mjs';
import { regions,starts,marks,stampKey,allowed,dock,cruise,floorAt } from './park/regions.mjs';
import { atStop,stationView,departures,legs,depart,advanceTrip,arrive,mist } from './park/line.mjs';
import {catStart,moments,prowl,spool,bat,borrow,giveBack,subject,withinReach,poseFor,developMoment} from './park/cat-trail.mjs';
import { postcard,exposure,ticket,catAlbum } from './park/postcard.mjs';
import { castOff,launchSite,afloat,busy,advanceVoyage,signal } from './park/navigation.mjs';
import {galleryFloor,hearth,landing,targets,houseAction,climbStair,stepStair,clearLoft} from './park/spiral.mjs';
import { bedside,threshold,inBedroom,slideDoor,doorAt,turnQuilt,byChair,forecasts,nights,settle,standUp,changeNight,beckon,readLetter,sealLetter } from './park/evening.mjs';
import { doorPose,printPose,facingPrint,spot,station,stations,studyFloor,openStudy,sitDown,revise,reroute,reveal,pinned,pinChart } from './park/study.mjs';
import { callingCard } from './park/calling-card.mjs';
import { aboard,dawnRun,bells,quayStart,railTime,rideX,walkPier,nextBell,developingFrame,prompt as harborPrompt,strike } from './park/tideway.mjs';
import { starChart } from './park/star-chart.mjs';
import { instruments } from './park/logbook.mjs';
import { viewpoint,fly } from './park/aerial.mjs';
import { clockFace,almanac,advanceSky,bindAlmanac } from './park/almanac.mjs';
import { takeSeat,stepDay,dayAction,turnDay,restoreSky,verse } from './park/phenology.mjs';
import { soundscape } from './park/soundscape.mjs';
import { scoreboard } from './park/scoreboard.mjs';
import { setupSoundtrack } from './soundtrack.mjs';
import { ensemble } from './ensemble.mjs';
import {soaring} from './park/soaring.mjs';
import {islandScores,islandCue} from './park/island-scores.mjs';
import {paintScores,paintCue,paintTitle} from './park/paint-scores.mjs';
import {skyLedger,beacons,starAt,shineCount,steerGlass,followStar} from './park/star-sail.mjs';
import {advanceSong,bellAt,limit,replayLabel,songBook} from './park/wind-song.mjs';
import {bySong,stepAshore,atHome,uranus,homeActions,glideHome,interruptHome,openPrint,windowIndex,tableIndex,prints,inGlass,lookGlass,aloft,castStarSail,driftSail} from './park/uranus.mjs';
import {boardingPass} from './park/boarding-pass.mjs';
import {excursion,inside,focus,stepInside} from './park/excursions.mjs';
import {passport,attachPassport,shipLabel,embark,nearKing,captain,homecoming,helm,walkShip,travelTime,crossing} from './park/king-route.mjs';
import { again, seaMix } from './park/again.mjs';
import { bindMouseSettings,mouseLook,requestMouseLock } from './park/mouse-look.mjs';
import { buildWorld } from './park/motion.mjs';
import { advance,arrival,entrance,plaza,gallery,wheel,studio,lakeside,projects,photos,nearby,inGallery,audibleIsland } from './park/plan.mjs';
import { sit,seatAction,pull,advanceSeat } from './park/interludes.mjs';
import {musicRoom,rainCafe,houseAt,byMusic,porch,benchAt,windowSky,capacity,readRoll,beginStrip,punch,closeStrip,turnDisc,followDisc} from './park/paper-song.mjs';
import { mapGuide,guideCard,name } from './park/guide.mjs';

const $=q=>document.querySelector(q),t=k=>window.siteI18n.t(k);
const canvas=$('#world'),pad=$('#pad'),trigger=$('#use');
const touch=matchMedia('(pointer:coarse), (hover:none)');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const player=arrival(entrance);
let stride=newStride();
const state={strip:readRoll(),journal:loadBook(),stride,coveStart:0,dye:0,pulses:[],pulse:-100,flight:-100,finished:-100,race:false,spread:false,fly:false,sky:almanac(reduced.matches)};
const byLake=()=>state.seated?.phase==='lake';
// An explicit turn of the dial takes ownership of the forecast. Simply
// opening the dial to check the time must not interrupt the performance.
const syncSky=bindAlmanac(state.sky,()=>{if(byLake()||byMusic(state.seated))state.seated.saved=null;}),foley=soundscape();
const bookOfStars=passport(),sails=skyLedger(),songs=songBook();
const key='charles-park-stamps-v1';
let found=new Set();
try{const list=JSON.parse(localStorage.getItem(key));if(Array.isArray(list))found=new Set(projects.filter(p=>list.includes(p.id)).map(p=>p.id));}catch{}
state.organ=waterClock();state.found=found;
let mode='intro',beforeMap='intro',ride=null,active,target,photoIndex=0,time=0,step=0;
let world,look,stick,toastTimer,returnPose,dragNotice=false;
const mouse=mouseLook(),keys=new Set(),axis={x:0,y:0};
const mousePanel=$('#mouse-settings'),preferences=bindMouseSettings(mousePanel);
const sealKey='charles-painting-seals-v1';
const visited=state.visited=new Set();
try{
  const saved=JSON.parse(localStorage.getItem(sealKey));
  if(Array.isArray(saved))for(const id of regions)marks[id].forEach((_,i)=>{
    if(saved.includes(stampKey(id,i)))visited.add(stampKey(id,i));
  });
}catch{}
let beforeBook='intro',parkPose,coverUntil=0;
const curtain=$('#passage');
const exposures=new Map();
const map=mapGuide(player,found,travel,visited,enterRegion,()=>state.seated??player,{
  returnToPrint,moveAshore,boardKing,sea:()=>state.rainbow,changePrint,toWall,negatives:exposures,story:()=>state.cat,returnAfternoon,replayCat,
  voyage:()=>state.voyage,beginVoyage,leaveBay,study:()=>state.study,visitStudio,walkTo,takeChair,upstairs,chapter:()=>state.chapter,harbor:()=>state.harbor,nightTrain:()=>departHarbor(true)
});
let returnMode='play';
function visitChapter(id,fromLink=false){
  const a=startChapter(id);
  if(!fromLink){if(player.realm==='shower'&&id==='copper')segue(world,'copper');else dissolve();}
  placeInRegion(id,a.origin);state.chapter=a;$('#toast').hidden=true;
  if(fromLink)show('play');else resume();
}
function unroll(id){
  if(id==='homePark'||id==='frame34'){
    dissolve();placeInRegion(null);Object.assign(player,id==='frame34'?framePose:arrival(entrance));resume();return;
  }
  if(id==='hearth'||id==='loft'||id==='cabinet'){
    if(!state.study)visitStudio();
    else{dissolve();clearLoft(state.study);state.study.focus=state.study.seat=null;resume();}
    state.study.up=id!=='hearth';Object.assign(player,id==='cabinet'?shelfPose:state.study.up?landing:hearth);hud();return;
  }
  visitChapter(id);
}
function keepCurio(id){
  if(state.journal.kept.includes(id))return;
  const stored=bindPage(state.journal,id);toast(t(stored?'game.gotCurio':'game.inMemory'));
}
function routeAction(side=false){
  const a=state.chapter;if(mode!=='play'||!a)return;
  const result=operate(a,player,side);clearInput();
  if(a.done===3)keepCurio(a.id);
  if(result==='retry')toast(t('game.signalAgain'),1350);
  else if(result==='restart')visitChapter(a.id);
  else if(result==='loft'||result==='hearth'||chapterNames.includes(result)){
    unroll(result);
    if(result==='mist'){state.chapter.air=state.chapter.extra=true;state.chapter.alt=13;player.pitch=-.36;}
  }
  hud();
}
function recall(q){
  const {id}=q;
  if(chapterNames.includes(id)){visitChapter(id,true);state.chapter=restoreChapter(q);}
  else if(id==='rainbow'){
    throughGlass(true);
    if(q.rainbow.course){
      embark(state.rainbow,player,q.rainbow.course,q.rainbow.land);
      if(inside(q.rainbow))stepInside(state.rainbow.ship,player,q.rainbow.step);
      if(atHome(state.rainbow.ship))state.rainbow.ship.lamps=q.rainbow.lamps??0;
      if(q.rainbow.memory!=null)state.rainbow.ship.memory=q.rainbow.memory;
      if(q.rainbow.isle){
        stepAshore(state.rainbow.ship,player);
        if(q.rainbow.harp)state.rainbow.ship.harp=true;
      }
      if(aloft(q.rainbow)){
        const {arc,unfurled=false}=q.rainbow;
        Object.assign(state.rainbow.ship,{arc,moored:true,unfurled,fold:Number(unfurled)});
      }
      if(q.rainbow.seat)captain(state.rainbow.ship,player);
      if(q.rainbow.lit)state.rainbow.ship.effect=time-3;
    }else if(q.rainbow.rest)takeSeatBySea(state.rainbow,player);
  }else if(id==='studio'){
    visitStudio(true);const r=state.study,m=q.studio;
    Object.assign(r,{fire:m.fire,up:m.up,eye:m.eye,focusAt:time-4,weather:m.weather,changed:time-4,since:time-5});
    r.dim=!!m.dim;r.bedFire=m.bedFire!==false;
    if(m.door)slideDoor(r,time-2);
    if(m.seat&&!m.up){
      const inBed=m.covered!==undefined;
      if(inBed)Object.assign(player,bedside);
      settle(r,player,time-3,inBed);
      if(m.covered)turnQuilt(r.seat.quilt,time-3);
      if(m.cat)beckon(r.seat,time-3);
    }
    const desk=stations.find(s=>s.key===m.desk);if(desk)sitDown(r,desk,time-1);
  }else if(id==='lakeside'){
    rest(true);Object.assign(state.seated,coordinates(q.pose),{hold:true,elapsed:q.elapsed});state.coveStart=time-q.elapsed;
  }else if(id==='cat')borrowAfternoon(true);
  else if(id==='rouge')departHarbor(false,true);
  else if(id==='voyage'){
    beginVoyage(true);Object.assign(state.voyage,{y:q.y,first:!!q.first});
    const v=state.voyage;
    v.count=q.progress;v.samples=q.readings.slice();v.line=q.bearings.map(([x,z,boat])=>({x,z,boat}));
    v.night=v.count===7?1:v.count*.096;
    if(v.count===7){v.whale={...coordinates(q.pose),start:0};v.revisited=true;}
  }else if(id==='park'||id==='flight'){
    placeInRegion(null);if(id==='flight')state.drone={...viewpoint(),...coordinates(q.pose),y:q.y};
  }else{
    placeInRegion(id,q.pose);player.air=!!q.air;player.sailing=!!q.sailing;
    if(q.sailing)Object.assign(player,{lateral:q.lateral,heading:q.heading});
    if(id==='fuji'&&trail[q.stage])Object.assign(stride,{index:q.stage,best:q.stage,y:trail[q.stage].y});
  }
  if(!['lakeside','flight'].includes(id))Object.assign(player,coordinates(q.pose));
  if(q.windowSeat){
    state.seated=benchAt(houseAt(player.x,player.z),state.sky);
    state.seated.angle=q.windowSeat.angle;state.seated.pitch=q.windowSeat.pitch;
  }
  Object.assign(state.sky,{hour:q.hour,aim:q.hour,weather:q.sky,choice:q.sky,rain:q.rain,opacity:q.opacity,bow:q.bow});
  developing=undefined;resume();
}
function goHome(){location.assign('index.html?lang='+document.documentElement.lang.slice(0,2)+'&from=xxxiv#contact');}
function endFlight(){
  const q=state.journal.photos[0];if(!q)return;
  placeInRegion(null);Object.assign(player,framePose);state.ending={src:q.src,age:0};state.music?.reprise();show('ending');
  $('#toast').hidden=true;
  if(reduced.matches)goHome();
}
function closeBook(){if(returnMode==='play'||returnMode==='ride')resume();else show(returnMode);}
function journal(album=false){
  if(mode==='journal'){closeBook();return;}
  returnMode=mode==='map'?beforeMap:mode==='journeys'?beforeBook:mode;
  show('journal');
  writeBook($('#journal>div'),state.journal,t,{
    visit:unroll,recall,close:closeBook,end:endFlight,
    export:()=>printBook(state.journal,t).catch(()=>toast(t('game.printError'))),
    remove:()=>{
      state.journal.photos.shift();
      try{localStorage.setItem(journalKey,JSON.stringify(state.journal));}catch{toast(t('game.inMemory'));}
    }
  },album);
  $('#journal nav button').focus({preventScroll:true});
}
$('#land-paper').onclick=goHome;
// Back from the signature should put the visitor in front of their print,
// not inside the last frame of the outbound flight in the page cache.
window.addEventListener('pageshow',event=>{
  if(event.persisted&&mode==='ending')show('play');
});
$('#more-routes').onclick=$('#map-folio').onclick=()=>journal();
$('#bind-print').onclick=()=>{
  if(!currentPhoto?.negative)return;
  const stored=bindPage(state.journal,currentPhoto.negative);resume();toast(t(stored?'game.framed':'game.inMemory'));
};
function book(){
  beforeBook=mode;$('#to-park').hidden=!player.realm;show('journeys');
}
function placeInRegion(id,start){
  if(!player.realm && id)parkPose=player.trip?arrival(entrance):{...(returnPose||player)};
  if(ride!==null)parkPose=arrival(wheel);
  ride=null;returnPose=null;active=target=null;state.release=null;
  resetLine();
  Object.assign(player,id?start:parkPose||arrival(entrance),{realm:id,air:false,sailing:false,heading:0});
  // A few steps farther back let the café sign and clock share a narrow frame.
  if(id==='arles'&&innerWidth<innerHeight){player.z+=2.1;player.angle=-.35;}
}
let developing;
function toWall(){
  const film=onFilm(player.realm);if(!film)return;
  const print=photos.find(item=>item.id===film.stem);
  if(!parkPose||nearby(parkPose)!==print)parkPose=besidePrint(print);
  coverUntil=0;curtain.style.opacity=0;curtain.replaceChildren();
  for(const a of curtain.getAnimations())a.cancel();
  dissolve();placeInRegion(null);resume();$('#toast').hidden=true;
}
function turnFilm(){
  if(mode!=='play'||coverUntil||!onFilm(player.realm))return;
  const {x,z,angle,pitch}=player;
  enterRegion(nextFrame(player.realm).id,{x,z,angle,pitch});
}
function enterRegion(id,start=starts[id],fromLink=false){
  if(id==='cabinet'||id==='loft'){unroll(id);return;}
  if(chapterNames.includes(id)){visitChapter(id,fromLink);return;}
  if(!id&&!player.realm)return;
  const cross=id==='garden'&&mode==='card'&&active?.id==='piano'||id==='night'&&player.realm==='lens-harbor';
  if(cross){segue(world,id);placeInRegion(id,start);resume();return;}
  if(id==='rouge'){departHarbor(false,fromLink);return;}
  const film=onFilm(id),source=film&&mode==='photo'?$('#viewer img').getBoundingClientRect():null;
  // R keeps the camera fixed, allowing a match cut between different hours.
  // Choosing a print from the map instead brings us back to its optical centre.
  const samePier=film&&start&&onFilm(player.realm);
  developing=undefined;
  for(const a of curtain.getAnimations())a.cancel();
  if(film){
    start??=reduced.matches?{...tripod,z:pullBack(Infinity)}:tripod;
    state.cue=null;
  }
  const following=state.seated?.phase==='lantern'&&id==='arles'&&mode==='play';
  if(following)dissolve(true);
  placeInRegion(id,start);
  if(touch.matches&&!document.fullscreenElement&&beforeBook==='intro'&&mode==='journeys')fullscreen();
  $('#toast').hidden=true;
  if(fromLink)show('play');else resume();
  if(id==='fuji')toast(t(touch.matches?'game.tapHint':'game.jumpHint'));
  // The cover matches the first view. Keep it over slow-loading skies, but
  // always let the traveller through even if the panorama fails to load.
  curtain.classList.remove('cat-blink');
  curtain.classList.toggle('negative',!!film);
  curtain.classList.toggle('match-cut',!!samePier);
  if(samePier&&!reduced.matches){
    const previous=document.createElement('canvas');world.imprint(previous);curtain.replaceChildren(previous);
  }else if(film){
    curtain.replaceChildren();
    const plate=new Image();plate.alt='';plate.src=`photos/thumbs/${film.stem}.webp`;curtain.append(plate);
    // Start at the real print's size, not a generic zoom from black.
    if(!reduced.matches&&source?.width){
      const dx=source.left+source.width/2-innerWidth/2,dy=source.top+source.height/2-innerHeight/2;
      plate.animate([{transform:`translate(${dx}px,${dy}px) scale(${source.height/innerHeight})`},{transform:'none'}],{duration:840,easing:'cubic-bezier(.4,0,.15,1)',fill:'both'});
    }
  }else curtain.textContent=t('game.'+(id||'name'));
  curtain.dataset.cover=id||'park';
  curtain.classList.toggle('via-fish',following);
  curtain.style.opacity=1;coverUntil=performance.now()+2450;
}
const veil=$('#mist'),way=$('#wayfinder');
const labels={train:'rideTrain',river:'rideRiver',ascent:'rideAscent'};
let waitForSky=0,preview;
let negatives,pendingPrint,keepsake,currentPhoto,filmPrint;
const roll=[];
// Snap at a bend in each ride. If the traveller skips a ride or requests
// reduced motion, use the first rendered frame at the destination instead.
function expose(ready){
  if(!ready)return;
  const trip=player.trip,leg=pendingPrint||trip?.leg;
  if(!leg||negatives[leg])return;
  if(!pendingPrint&&trip.t<legs[leg].snapshot)return;
  negatives[leg]=exposure(canvas);
}
function develop(){
  if(!pendingPrint||!negatives[pendingPrint])return;
  if(pendingPrint==='ascent'){
    try{keepsake=ticket(negatives,t);toast(t('game.ticketReady'));}
    catch(err){console.warn(err);toast(t('game.printError'));}
    negatives=null;
  }
  pendingPrint=null;
}
function prefetch(id){
  if(!id)return;
  const url=`assets/sky-${id}.webp`;
  if(preview?.getAttribute('src')===url)return;
  preview=new Image();preview.src=url;
}
function clearMist(){
  waitForSky=0;veil.hidden=true;veil.style.opacity=0;preview=null;
}
function resetStride(){state.stride=stride=newStride();}
function resetLine(){
  state.organ=waterClock();
  saveStrip();state.chapter=null;restoreSky(state.seated,state.sky);
  state.seated=state.drone=state.cat=state.voyage=state.study=state.harbor=state.rainbow=null;resetStride();
  $('#memory').hidden=true;
  negatives=pendingPrint=null;
  player.trip=null;delete player.eye;clearMist();
}
function runLeg(leg){
  resetStride();
  if(leg==='train')negatives={};
  else if(!negatives?.[leg==='river'?'train':'river'])negatives=null;
  clearInput();$('#toast').hidden=true;
  if(leg!=='river')dissolve();
  if(leg==='ascent')state.release={time,x:-6.8,z:7,y:1,angle:0};
  depart(player,leg);prefetch(legs[leg].to);
  if(reduced.matches){finishLeg();return;}
  hud();
}
function finishLeg(){
  dissolve();
  const leg=arrive(player);clearInput();clearMist();
  if(negatives)pendingPrint=leg;
  if(leg==='ascent')state.welcome={time,x:0,z:17,y:.9,angle:0};
  toast(t('game.'+({train:'disembark',river:'riverside',ascent:'arrival'})[leg]));
  hud();
}
function dissolve(above=false,seam=null,windowSeat=false){
  if(reduced.matches)return;
  const sheet=$('#transfer');
  for(const a of sheet.getAnimations())a.cancel();
  world.imprint(sheet);sheet.hidden=false;sheet.style.zIndex=above?'10':'';
  // Through the actual doorway the two halves of the old view open at
  // the projected door jamb. From a side angle or a map use the usual fade.
  const slit=(a,b)=>`polygon(0 0,0 100%,${a}% 100%,${a}% 0,${b}% 0,${b}% 100%,100% 100%,100% 0)`;
  const opening=seam!=null&&seam>24&&seam<76;
  // The arched studio window grows to fill the observation car window.
  const fade=windowSeat?sheet.animate([
    {transform:'scale(1)',opacity:1},
    {transform:'scale(1.34)',opacity:1,offset:.41},
    {transform:'scale(2.2)',opacity:0}
  ],{duration:1640,easing:'cubic-bezier(.4,0,.3,1)'}):opening?sheet.animate([
    {clipPath:slit(seam,seam),transform:'scale(1)',opacity:1},
    {clipPath:slit(seam-4,seam+4),transform:'scale(1.15)',opacity:1,offset:.32},
    {clipPath:slit(0,100),transform:'scale(1.47)',opacity:0}
  ],{duration:1330,easing:'cubic-bezier(.45,0,.17,1)'}):
    sheet.animate([{opacity:1},{opacity:1,offset:.11},{opacity:0}],{duration:650,easing:'ease-in-out'});
  fade.onfinish=()=>{sheet.hidden=true;sheet.width=sheet.height=1;};
}
function routeGuide(){
  const {realm,trip,x,z,angle}=player;
  if(realm==='cat'){
    const m=subject(state.cat);
    document.body.removeAttribute('data-transit');
    way.hidden=!m||!!state.cat.shot||withinReach(state.cat,player);
    if(!way.hidden){
      const [needle,text,detail]=way.children;needle.hidden=false;
      needle.style.transform=`rotate(${Math.atan2(m.z-z,m.x-x)-angle}rad)`;
      if(text.textContent!==t('game.chase'))text.textContent=t('game.chase');
      detail.textContent='';
    }
    return;
  }
  if(onFilm(realm)||['garden','gold','snow','arles'].includes(realm)){
    way.hidden=true;document.body.removeAttribute('data-transit');return;
  }
  const fuji=realm==='fuji',tour=stride.tour!=null;
  const stop=fuji&&!tour?trail[stride.index+1]:departures[realm];
  document.body.toggleAttribute('data-transit',!!trip||tour);
  way.hidden=!realm&&!trip;
  if(way.hidden)return;
  const remaining=trip?legs[trip.leg].duration-trip.t:null;
  const stage=wind(stride.index)?'updraft':stages[Math.min(stages.length-1,Math.floor(stride.index/legSize))];
  const stops={night:'railStop',jade:'downstream',bian:'lampStop',fuji:stage};
  const label=tour?'flightView':trip?labels[trip.leg]:stops[realm];
  let second='';
  if(tour||trip)second=`${Math.ceil(tour?flightTime-stride.tour:remaining)} s`;
  else if(fuji)second=`${stride.index} / ${summit}`;
  else if(stop)second=`${Math.round(Math.hypot(stop.x-x,stop.z-z))} m`;
  const [needle,text,detail]=way.children;
  needle.hidden=!stop||!!trip;
  if(!needle.hidden)needle.style.transform=`rotate(${Math.atan2(stop.z-z,stop.x-x)-angle}rad)`;
  if(text.textContent!==t('game.'+label))text.textContent=t('game.'+label);
  if(detail.textContent!==second)detail.textContent=second;
  if(tour)way.style.setProperty('--distance',`${100*stride.tour/flightTime}%`);
  if(trip)way.style.setProperty('--distance',`${100*trip.t/legs[trip.leg].duration}%`);
}
function action(){
  if(state.cat){
    if(state.cat.shot)return '';
    if(!subject(state.cat))return 'openAlbum';
    return withinReach(state.cat,player)?subject(state.cat).action:'';
  }
  if(player.realm==='lens-harbor'&&state.cue&&time-state.cue.time>1.2)return 'ripple';
  const film=onFilm(player.realm);if(film)return film.action;
  if(player.realm==='snow'||player.realm==='arles')return seatAction(player.realm,state.seated);
  if(player.realm==='garden'||player.realm==='gold')return player.realm+'Play';
  if(player.trip)return 'skip';
  if(player.realm==='fuji'){
    if(stride.tour!=null)return 'flyBack';
    if(!stride.ground||stride.index%legSize!==0)return '';
    return stride.index===summit?'replay':'flightView';
  }
  const stop=atStop(player);if(stop)return stop;
  if(player.realm==='night')return player.air?'descend':'soar';
  if(player.realm==='jade')return player.sailing?'dock':'embark';
  return 'release';
}
let lastGesture=0;
function wake(){
  lastGesture=time;
  if(document.body.hasAttribute('data-hushed'))document.body.removeAttribute('data-hushed');
}
for(const event of ['pointermove','pointerdown','keydown','focusin'])window.addEventListener(event,wake,{passive:true});
function departHarbor(ride,fromLink=false){
  if(!fromLink)dissolve(false,null,ride&&!!state.study&&mode==='play'&&Math.cos(player.angle)>.86);
  const r=dawnRun(ride&&!reduced.matches,state.study??state.harbor?.studio);
  placeInRegion('rouge',aboard(r)?{x:rideX(0),z:29.24,angle:0,pitch:.032}:quayStart);
  state.harbor=r;state.clockView=null;$('#toast').hidden=true;
  if(fromLink)show('play');else{
    if(touch.matches&&!document.fullscreenElement&&mode!=='play')fullscreen();
    resume();
  }
}
function disembarkRail(){
  dissolve();state.harbor.seconds=railTime;Object.assign(player,quayStart);clearInput();hud();
}
function leaveHarbor(){
  if(state.harbor.studio||state.harbor.prints.length===3){visitStudio();return;}
  dissolve();placeInRegion(null);resume();
}
function ringBell(){
  const r=state.harbor;
  if(aboard(r)){disembarkRail();return;}
  if(r.finish!=null){if(r.prints.length===3)photograph();return;}
  if(r.notes.length>r.prints.length)return;
  clearInput();
  if(strike(r,player,time)){
    visited.add(stampKey('rouge',r.tone.i));
    try{localStorage.setItem(sealKey,JSON.stringify([...visited]));}catch{}
  }else r.auto=!r.auto;
  hud();
}
function harborHud(r){
  const ride=aboard(r),idx=nextBell(r,player),[arrow,text,detail]=way.children;
  target=null;document.body.toggleAttribute('data-transit',ride);
  const write=(el,v)=>{if(el.textContent!==v)el.textContent=v;};
  const action=harborPrompt(r,player);
  write($('#here span'),t('game.rouge'));write($('#here b'),r.notes.length+' / 3');
  trigger.hidden=action==='lifting';jump.hidden=!canJump();write($('#use span'),t('game.'+action));
  way.hidden=idx<0&&action!=='lifting';arrow.hidden=ride||idx<0;
  if(action==='lifting'){
    write(text,t('game.lifting'));write(detail,'');
  }else if(ride){
    way.style.setProperty('--distance',`${100*r.seconds/railTime}%`);
    write(text,t('game.railDawn'));write(detail,Math.ceil(railTime-r.seconds)+' s');
  }else if(idx>=0){
    const [x,z,key]=bells[idx];
    arrow.style.transform=`rotate(${Math.atan2(z-player.z,x-player.x)-player.angle}rad)`;
    write(text,t('game.'+key));write(detail,Math.round(Math.hypot(x-player.x,z-player.z))+' m');
  }
  map.paint();
}
function changePrint(reset){
  const room=state.study;
  const update=()=>{if(room===state.study){room.reprint=(room.reprint??0)+1;walkTo(byFrame);}};
  if(reset){releasePrint();update();return;}
  const pick=document.createElement('input');pick.type='file';pick.accept='image/png,image/jpeg,image/webp';
  pick.onchange=async()=>{
    if(!pick.files?.length)return;
    try{await mountPrint(pick.files[0]);update();}catch{toast(t('game.printFail'));}
  };
  pick.click();
}
function throughGlass(fromLink=false){
  const room=state.study??openStudy(time);
  if(!fromLink&&!reduced.matches){
    const spot=world.framePoint(),sheet=$('#transfer');
    if(spot){
      for(const a of sheet.getAnimations())a.cancel();
      world.imprint(sheet);sheet.hidden=false;sheet.style.zIndex='';
      // Follow the same point in the physical print as it expands out to the horizon.
      const k=Math.min(18,Math.max(2.35,1.48/Math.max(spot.h,.08)));
      const grow=u=>`translate(${u*(50-spot.x)}%,${u*(50-spot.y)}%) scale(${u})`;
      const fade=sheet.animate([{transform:'translate(0%,0%) scale(1)',opacity:1},
        {transform:grow(k*.59),opacity:1,offset:.48},{transform:grow(k),opacity:.93,filter:'brightness(1.33)',offset:.67},
        {transform:grow(k*1.23),opacity:0,filter:'brightness(1.8)'}],{duration:1910,easing:'cubic-bezier(.47,0,.19,1)'});
      fade.onfinish=()=>{sheet.hidden=true;sheet.width=sheet.height=1;};
    }else dissolve();
  }
  placeInRegion('rainbow',strand);state.rainbow=rainbow(room,time);state.rainbow.sails=sails;state.rainbow.songBook=songs;attachPassport(state.rainbow,bookOfStars);state.clockView=null;$('#toast').hidden=true;
  if(fromLink){parkPose=arrival(studio);show('play');}else resume();
  if(!fromLink)toast(t('game.kingHint'),6500);
}
function returnToPrint(){
  const room=state.rainbow.studio;
  dissolve();placeInRegion('studio',byFrame);state.study=room;room.focus=room.seat=null;room.atFrame=true;
  $('#toast').hidden=true;resume();
}
function moveAshore(spot){
  dissolve();resetStride();homecoming(state.rainbow,player,spot,time);resume();
}
function boardKing(course){
  dissolve();resetStride();clearInput();$('#toast').hidden=true;
  embark(state.rainbow,player,course);
  if(mode==='map')resume();else{wake();hud();}
}
function pilotSeat(){
  const ship=state.rainbow?.ship;
  if(mode!=='play'||!ship||ship.land||ship.elapsed!=null)return;
  dissolve();clearInput();captain(ship,player);wake();hud();
}
$('#pilot').onclick=()=>bySong(state.rainbow?.ship)?seaKey('Space'):pilotSeat();
const beacon=$('#detour');
beacon.onclick=()=>seaKey('G');
function seaKey(code,tap){
  const s=state.rainbow;if(mode!=='play'||!s)return;
  if(s.ship){
    if(s.ship.land&&code==='C'){atlas();return;}
    if(s.ship.land&&s.ship.course==='drift'&&code==='G'){boardKing(uranus.id);return;}
    const land=s.ship.land;
    const skip=!land&&code==='E'&&(reduced.matches||s.ship.elapsed!=null);
    if(s.ship.wind?.draft&&code==='R')return;
    const docking=code==='R'&&aloft(s.ship)&&s.ship.unfurled&&Math.cos(player.angle)>.96&&Math.abs(player.pitch)<.22;
    const cut=code==='Q'||land&&code==='R'&&!aloft(s.ship)||skip;
    if(cut)dissolve();
    const result=helm(s,player,code,time,reduced.matches,tap);
    if(result==='move'){
      if(!cut)dissolve(false,null,docking);
      if(s.ship?.harp)unlock();
      $('#toast').hidden=true;
    }
    if(result==='saved'||result==='session')toast(t(result==='saved'?'game.songSaved':'game.songSession'));
    if(result==='stamp')toast(`✧ ${t('game.stamp_'+s.ship.course)}　${s.stamps.size} / 3　·　${t('game.passReady')}`,3300);
    if(result==='approach'||result==='move'||!s.ship||land!==s.ship.land||code==='R'&&land&&!aloft(s.ship)||s.ship.elapsed!=null){resetStride();clearInput();}
    wake();hud();return;
  }
  if(code==='E'&&!s.flight&&!s.rest&&nearKing(player)){boardKing();return;}
  if(code==='Q'){returnToPrint();return;}
  if(code==='C'){
    if(s.flight||reduced.matches||Math.hypot(player.x-strand.x,player.z-strand.z)>.5)dissolve();
    sail(s,player);resetStride();clearInput();
  }else if(s.flight)return;
  else if(code==='R'){dissolve();resetStride();clearInput();takeSeatBySea(s,player);}
  else starsOverhead(s,player,time);
  wake();hud();
}
function rainbowHud(s){
  target=null;way.hidden=true;jump.hidden=!!s.flight||!!s.rest;
  document.body.removeAttribute('data-transit');
  const label=(q,v)=>{if($(q).textContent!==v)$(q).textContent=v;};
  const ship=s.ship,landing=ship?.land,crossingNow=ship?.elapsed!=null;
  const port=ship&&t('game.port_'+ship.course);
  const home=atHome(ship)&&homeActions(ship,player,reduced.matches);
  label('#here span',t(ship?shipLabel(ship):'game.rainbow'));
  label('#here b',ship?.harp?t('game.bellKeys'):ship?.isle?'♫  '+t('game.auroraRun'):aloft(ship)?'✦  '+t('game.auroraRun'):inGlass(ship)?`✦  ${shineCount(ship.lamps)} / 3`:state.music?.()?'♫  '+t(ship?'game.kingTrack':'game.prismTrack'):'✦');
  trigger.hidden=!!s.flight;$('#armchair').hidden=!!s.flight||crossingNow;$('#calling-card').hidden=crossingNow;
  if(ship){
    $('#pilot').hidden=landing?!bySong(ship):crossingNow;
    const chair=$('#pilot span'),key=bySong(ship)?'game.'+replayLabel(ship.wind):ship.seat?'game.kingStand':'game.kingSeat';
    if(chair.dataset.i18n!==key)window.siteI18n.setText(chair,key);
    jump.hidden=!landing||ship.memory!=null||!!ship.arriving||!!ship.harp;
    let action=home?t('game.'+home.use):landing?t('game.do_'+ship.course):crossingNow?
      `${t('game.kingSkip')} · ${Math.floor(100*ship.elapsed/crossing)}%`:t('game.kingLaunch')+' · '+port;
    if(home||landing&&ship.course==='drift'){
      const [,arrow,,detail]=beacon.children;
      beacon.hidden=trigger.hidden=!!ship.arriving&&ship.memory==null;arrow.hidden=true;
      label('#detour span','✦ '+t('game.'+(home?home.shortcut:'toDiya')));
      if(detail.textContent)detail.textContent='';
      if(ship.harp){
        $('#calling-card').hidden=true;$('#armchair').hidden=!!ship.wind.draft;
        if(ship.wind.draft)action+=` · ${ship.wind.draft.length}/${limit}`;
      }
      if(home?.focus>=0)action+=' · '+t('game.'+beacons[home.focus].key);
      if(ship.memory<windowIndex)action+=` · ${ship.memory+1}/${prints.length}`;
    }else if(excursion(ship)){
      const [,arrow,,distance]=beacon.children,f=focus(ship,player),done=ship.step===3;
      beacon.hidden=false;arrow.hidden=done;
      arrow.style.transform=`rotate(${f.angle-player.angle-Math.PI/2}rad)`;
      const task=inside(ship)?done?t('game.walkView'):t('game.step_'+ship.course+ship.step):t('game.walk_'+ship.course);
      label('#detour span',task);
      const count=inside(ship)?`${ship.step}/3`:s.stamps.has(ship.course)?'✧':'';
      const stats=done?count:`${count?count+' · ':''}${Math.round(f.d)} m`;
      if(distance.textContent!==stats)distance.textContent=stats;
      if(done)action=t('game.walkAgain');
      else if(f.close)action=inside(ship)?task:t('game.walkIn')+' · '+task;
      else if(inside(ship))action=t('game.walkNear')+' · '+task;
    }
    label('#use span',action);
  }else if(!s.flight)label('#use span',t(!s.rest&&nearKing(player)?'game.boardKing':'game.moonward'));
  const choices=home?[home.back,home.reset,'kingChart']:ship?landing?[inside(ship)?'walkBack':'kingReturn','kingView','kingChart']:[crossingNow?'kingAbort':'kingHome','kingPrev','kingNext']:
    ['returnPrint',s.rest?'stand':'swing',s.flight?'landKite':'liftKite'];
  for(const [i,q] of ['#rise','#armchair','#calling-card'].entries()){
    const el=$(q+' span'),k='game.'+choices[i];if(el.dataset.i18n!==k)window.siteI18n.setText(el,k);
  }
  map.paint();
}
function visitStudio(fromLink=false){
  if(!fromLink)dissolve(false,mode==='play'&&!player.realm?world.doorSeam(studio):null);
  if(!state.chart)try{state.chart=pinned(localStorage);}catch{}
  const framed=state.harbor?.prints.length===3&&state.dawnPrint;
  const fromHarbor=!!state.harbor,previous=state.voyage?.studio??state.harbor?.studio;
  placeInRegion('studio',doorPose);state.study=previous??openStudy(time);state.clockView=null;
  if(previous){
    clearLoft(previous);previous.focus=previous.seat=null;
    if(!reveal(previous,time)&&!fromHarbor)Object.assign(player,spot(stations[2]));
  }
  state.study.hanging=state.dawnPrint;state.study.envelope=!!readLetter();
  if(framed)Object.assign(player,printPose);
  if(fromLink||mode==='intro')parkPose=arrival(studio);
  $('#toast').hidden=true;
  if(fromLink)show('play');else{
    if(touch.matches&&!document.fullscreenElement&&mode!=='play')fullscreen();
    resume();
  }
}
function walkTo(s){
  dissolve();clearLoft(state.study);state.study.focus=state.study.seat=null;
  if(!s)reveal(state.study,time);
  state.study.atFrame=s===byFrame;
  Object.assign(player,s===byFrame||s===printPose||s===hearth||s===threshold||s===bedside?s:s?spot(s):doorPose);resume();
}
function upstairs(){
  dissolve();clearInput();climbStair(state.study,player,true,reduced.matches);resume();
}
function lieDown(room){
  dissolve();clearInput();settle(room,player,time,true);wake();hud();
}
function takeChair(){
  const room=state.study;
  if(!room)return;
  if(mode==='map'){
    if(room.up||room.climb){clearLoft(room);Object.assign(player,doorPose);}
    room.focus=null;
    if(room.seat?.quilt)standUp(room,player);
    if(inBedroom(player))Object.assign(player,doorPose);
    if(!room.seat)settle(room,player,time);
    resume();return;
  }
  if(mode==='play'&&room.focus?.key==='bench'){throughGlass();return;}
  if(mode!=='play'||room.focus||coverUntil)return;
  if(room.climb)return;
  if(room.up){if(room.eye==null)handleDesk();else leaveStudio();return;}
  if(!room.seat&&inBedroom(player)){room.dim=!room.dim;wake();hud();return;}
  if(room.seat)beckon(room.seat,time);
  else{dissolve();clearInput();settle(room,player,time);}
  wake();hud();
}
function deskLetter(){
  if(state.study?.climb)return;
  if(state.study?.up){journal();return;}
  if(state.study&&inBedroom(player)){changeNight(state.study,time);wake();hud();return;}
  if(state.study?.focus?.key==='catalog'){visitChapter('archive');return;}
  if(state.study?.focus?.key==='bench'){location.assign('index.html?lang='+document.documentElement.lang.slice(0,2));return;}
  if(!state.study?.seat){souvenir('card');return;}
  const page=readLetter(),paper=$('#letter textarea');
  $('#letter time').textContent=new Date(page?.date??Date.now()).toLocaleDateString(document.documentElement.lang);
  paper.value=page?.text??'';$('#letter-error').hidden=true;
  show('letter');paper.focus();
}
$('#unseal').onclick=()=>resume();
$('#seal').onclick=()=>{
  const paper=$('#letter textarea');
  if(!sealLetter(paper.value)){$('#letter-error').hidden=false;return;}
  state.study.envelope=!!paper.value.trim();resume();
};
function leaveStudio(){
  const room=state.study;
  if(room.climb){stepStair(room,player,10);hud();return;}
  if(room.eye!=null){dissolve();room.eye=null;hud();return;}
  if(room.up){dissolve();clearInput();climbStair(room,player,false,reduced.matches);hud();return;}
  if(room.seat){dissolve();clearInput();standUp(room,player);wake();hud();return;}
  if(inBedroom(player)){walkTo(threshold);return;}
  if(!room.focus){dissolve();placeInRegion(null);resume();return;}
  if(room.lit!=null&&room.revealed==null)walkTo();
  else{dissolve();clearInput();room.focus=null;hud();}
}
function souvenir(kind){
  const card=kind==='card';
  try{
    const dawn=kind==='dawn';
    const alt=t(dawn?'game.dawnAlbum':card?'game.business':'game.starChart');
    const src=dawn?state.dawnPrint:card?callingCard(t):state.chart;
    currentPhoto={id:dawn?'dawn-bells':card?'studio-card':'studio-chart',src,alt};
    printView(false);$('#toast').hidden=true;
    show('postcard');$('#postcard-close').focus({preventScroll:true});
  }catch(err){console.warn(err);toast(t('game.printError'));}
}
function handleDesk(){
  const room=state.study,s=room.focus??station(player);
  if(aimedAtFrame(room,player)){throughGlass();return;}
  const action=houseAction(room,player);
  if(action){
    if(action==='goUp'){upstairs();return;}
    if(action==='lieDown'){lieDown(room);return;}
    if(action==='openDoor'||action==='closeDoor'){
      slideDoor(room,time,reduced.matches);
      if(room.door.open)toast(t('game.doorTip'),1350);
      else $('#toast').hidden=true;
      wake();hud();return;
    }
    const destination=pickCurio(room,player);
    if(destination){if(destination==='frame34')journal(true);else visitChapter(destination);return;}
    if(room.climb)stepStair(room,player,10);
    else if(room.up){
      if(room.eye==null)dissolve(false,null,true);
      room.eye=room.eye==null?0:(room.eye+1)%targets.length;room.focusAt=time;clearInput();
    }else if(inBedroom(player))room.bedFire=!room.bedFire;
    else room.fire=!room.fire;
    wake();hud();return;
  }
  if(room.seat){
    if(room.seat.quilt)turnQuilt(room.seat.quilt,time,reduced.matches);
    else changeNight(room,time);
    wake();hud();return;
  }
  if(!room.focus&&byChair(player)){takeChair();return;}
  if(!s){
    if(player.x>5.24)return;
    if(room.hanging&&facingPrint(player))souvenir('dawn');
    else if(atWindow(room))departHarbor(true);
    return;
  }
  clearInput();
  if(!room.focus){
    // When approaching from behind, cut rather than fly through the monitor.
    const behind=s.key==='bench'&&player.z< -2.3;
    if(behind)dissolve();
    sitDown(room,s,time);if(behind)room.turn-=1;
  }else if(s.key==='catalog')revise(room,time);
  else if(s.key==='bench')reroute(room,time,reduced.matches);
  else if(state.chart)souvenir('chart');
  else beginVoyage();
  hud();
}
function atWindow(room){
  return player.z< -3.83||room.revealed!=null&&(reduced.matches||time-room.revealed>=5.6);
}
function studioHud(room){
  target=null;jump.hidden=way.hidden=true;document.body.removeAttribute('data-transit');
  const focus=room.focus?.key,s=station(player);
  const curio=pickCurio(room,player),house=curio||houseAction(room,player);
  const quilt=room.seat?.quilt,bedroom=inBedroom(player);
  const action=aimedAtFrame(room,player)?'game.openPrism':house?'game.'+house:quilt?(quilt.covered?'game.foldQuilt':'game.pullQuilt'):room.seat?'game.'+forecasts[room.weather]:!focus&&byChair(player)?'game.armchair':focus==='bench'?(room.heart?'game.eightTrack':'game.heartTrack'):focus==='catalog'?['home.noteEdit','home.noteDelete','home.noteAdd'][room.page]:
    focus==='wallChart'?state.chart?'game.chartView':'game.voyageOut':s?'game.'+s.key:player.x>5.24?null:room.hanging&&facingPrint(player)?'game.unfoldDawn':atWindow(room)?'game.daybreakTrip':null;
  const note=bedroom?'':curio&&curio!=='frame34'?(state.journal.kept.includes(curio)?'keptCurio':'findCurio'):house?'':focus==='wallChart'?state.chart?'yourChart':'proofChart':focus?focus+'Tip':room.revealed!=null&&time-room.revealed<5.4&&!s&&!action?'studioLit':time-room.since<9&&!s&&!action&&room.seen.size===0?'studioTip':'';
  const write=(q,v)=>{const el=$(q);if(el.textContent!==v)el.textContent=v;};
  document.body.toggleAttribute('data-inspect',!!focus);
  const seat=room.seat;
  const label=(q,key)=>{if($(q).dataset.i18n!==key)window.siteI18n.setText($(q),key);};
  label('#calling-card span','game.'+(room.up?'folio':focus==='bench'?'openWeb':focus==='catalog'?'archive':bedroom?forecasts[room.weather]:seat?room.envelope?'keepsake':'letter':'business'));
  if(focus==='bench')$('#armchair').hidden=false;
  label('#armchair span','game.'+(focus==='bench'?'openPrism':seat?seat.call==null?'beckon':'scratchEars':bedroom?room.dim?'lampOn':'lampLow':'armchair'));
  write('#here span',t('game.'+(room.eye!=null?targets[room.eye]:curio?'cabinet':room.up||room.climb?'loft':seat?nights[room.weather]:bedroom?'bedroom':focus||'studio')));
  write('#here b',room.eye!=null?(room.eye+1)+' / 3':curio?state.journal.kept.length+' / 13':room.up||room.climb?'✧':seat||bedroom?new Date().toTimeString().slice(0,5):room.seen.size+' / 3');
  trigger.hidden=!action;if(action)write('#use span',t(action));
  $('#studio-note').hidden=!note;if(note)write('#studio-note',t('game.'+note));
  map.paint();
}
$('#open-studio').onclick=$('#map-studio').onclick=()=>visitStudio();
$('#calling-card').onclick=()=>state.rainbow?seaKey('C'):state.chapter?journal():deskLetter();$('#armchair').onclick=()=>state.rainbow?seaKey('R'):state.chapter?routeAction(true):takeChair();
function beginVoyage(fromLink=false){
  if(!fromLink)dissolve();
  const room=state.study??state.voyage?.studio;
  placeInRegion('voyage',launchSite);state.voyage=castOff();state.clockView=null;
  if(room)state.voyage.studio=room;
  $('#toast').hidden=true;
  if(fromLink)show('play');else{
    if(touch.matches&&!document.fullscreenElement)fullscreen();
    resume();
  }
}
function leaveBay(){
  if(state.voyage?.studio){visitStudio();return;}
  dissolve();placeInRegion(null);resume();
}
$('#map-voyage').onclick=()=>beginVoyage();
function rest(fromLink=false){
  if(!fromLink)dissolve();
  resetLine();ride=active=returnPose=target=null;state.clockView=null;
  Object.assign(player,arrival(lakeside),{realm:null,air:false,sailing:false});
  state.seated=takeSeat(state.sky,reduced.matches);state.coveStart=time;$('#toast').hidden=true;
  if(fromLink)show('play');else{
    if(touch.matches&&!document.fullscreenElement&&mode!=='play')fullscreen();
    resume();
  }
}
function holdDay(){
  if(mode!=='play'||!byLake())return;
  if(dayAction(state.seated,reduced.matches)==='lakeReplay'){
    dissolve();state.coveStart=time;state.seated.call=-100;
  }
  turnDay(state.seated,state.sky,reduced.matches);hud();
}
function callCat(){
  if(mode==='play'&&byLake()&&time-state.seated.call>1.2)state.seated.call=time;
}
$('#map-lake').onclick=$('#open-lake').onclick=()=>rest();
$('#hold-day').onclick=holdDay;$('#call-cat').onclick=callCat;
function atHouse(reach){
  if(mode==='play'&&!player.realm&&!player.trip&&!state.drone&&!state.seated)return houseAt(player.x,player.z,reach);
}
function saveStrip(){
  const s=state.seated;
  if(!byMusic(s)||!s.recording)return;
  const saved=closeStrip(s);if(saved)state.strip=saved.notes;
  return saved;
}
function finishRecording(){
  const result=saveStrip();
  if(result)toast(t(result.saved?'game.rollSaved':'game.rollHere'));else $('#toast').hidden=true;
}
function takeBench(h,direct=false){
  if(!direct)dissolve();
  clearInput();resetStride();wake();state.seated=benchAt(h,state.sky);
  unlock();$('#toast').hidden=true;hud();
  if(h===musicRoom)toast(t(touch.matches?'game.guestKeys':'game.readyRoll'),3900);
}
function keyStroke(k){
  const s=state.seated;
  if(s?.phase!=='musicRoom')return;
  $('#toast').hidden=true;
  if(punch(s,k,performance.now()/1000))finishRecording();
  s.pending.push([k,s.t]);hud();
}
function songControl(which){
  const s=state.seated;if(mode!=='play'||!byMusic(s))return;
  const cafe=s.phase==='rainCafe';
  $('#toast').hidden=true;
  if(which==='cross-lake'){
    const h=cafe?musicRoom:rainCafe;
    const result=saveStrip();restoreSky(s,state.sky);Object.assign(player,porch(h,1.57));takeBench(h);
    if(result&&!result.saved)toast(t('game.rollHere'));
    if(!cafe&&state.strip)turnDisc(state.seated,state.strip);
  }else if(which==='disc'){
    if(!s.recording)turnDisc(s,state.strip);
  }else if(cafe)windowSky(state.sky);
  else if(s.recording)finishRecording();
  else{beginStrip(s);toast(t('game.cutHelp'));}
  wake();hud();
}
for(const id of ['strip','disc','cross-lake'])$('#'+id).onclick=()=>songControl(id);
function songHud(s){
  target=null;jump.hidden=way.hidden=trigger.hidden=true;document.body.removeAttribute('data-transit');
  const cafe=s.phase==='rainCafe';
  const title=t('game.'+s.phase),status=s.recording?`●  ${s.recording.length} / ${capacity}`:
    (s.play?'♫  ':'')+t(state.strip?'game.ourRoll':'game.demoRoll');
  if($('#here span').textContent!==title)$('#here span').textContent=title;
  if($('#here b').textContent!==status)$('#here b').textContent=status;
  $('#disc').hidden=!!s.recording;
  for(const [id,key] of [['strip',cafe?'changeWindow':s.recording?'sealRoll':'cutRoll'],
    ['disc',s.play?'endRoll':cafe?'playDisc':'testRoll'],['cross-lake',cafe?'toKeys':'toCafe']]){
    const el=$('#'+id+' span');if(el.dataset.i18n!=='game.'+key)window.siteI18n.setText(el,'game.'+key);
  }
}
function stand(){
  if(mode!=='play'||!state.seated)return;
  const song=byMusic(state.seated);
  $('#toast').hidden=true;
  if(song&&state.seated.recording)finishRecording();
  restoreSky(state.seated,state.sky);
  dissolve();clearInput();state.seated=null;
  if(song)lock();
  hud();
}
const catPrint=photos.find(item=>item.id===catDoor.stem);
function borrowAfternoon(fromLink=false,wall=false){
  if(!fromLink&&!wall&&(mode!=='play'||!byLake()))return;
  const story=borrow(time,!wall&&byLake()?state.seated:null,state.sky,state.coveStart,wall);
  if(!fromLink)dissolve();
  placeInRegion('cat',catStart);state.cat=story;state.clockView=null;
  if(wall)parkPose=besidePrint(catPrint);
  else if(!story.seat)parkPose=arrival(lakeside);
  story.originals=moments.map(m=>{
    const image=new Image();image.src=photos.find(item=>item.id===m.stem).thumbnail;return image;
  });
  $('#toast').hidden=true;
  if(fromLink)show('play');else resume();
  if(!reduced.matches){
    curtain.className='cat-blink';curtain.textContent=t('game.cat');curtain.dataset.cover='cat';
    curtain.animate([{opacity:fromLink?1:0},{opacity:1,offset:.19},{opacity:1,offset:.48},{opacity:0}],{duration:1480,easing:'ease-in-out'});
  }
}
function replayCat(){
  const story=state.cat;
  story.prints=[];story.shot=null;story.start=time;story.yarn=spool();
  resetStride();Object.assign(player,catStart);$('#memory').hidden=true;resume();
}
function returnAfternoon(){
  const story=state.cat;if(!story)return;
  if(!story.seat&&!story.wall){rest();return;}
  dissolve();placeInRegion(null);
  if(story.seat)Object.assign(state,giveBack(story,time,state.sky));
  resume();
}
function albumReady(){return state.cat.originals.every(img=>img.complete&&img.naturalWidth);}
function retryAlbum(){
  // A lost request should not force the visitor to redo the three shots.
  for(const image of state.cat.originals)if(image.complete&&!image.naturalWidth)image.src=image.src;
  toast(t('game.waitAlbum'));
}
function catAction(){
  if(state.cat.shot)return;
  if(!subject(state.cat)){
    if(!albumReady())retryAlbum();
    else photograph();
    return;
  }
  if(!poseFor(state.cat,player,time))return;
  dissolve();clearInput();resetStride();hud();
}
function catDevelop(){
  const story=state.cat,figure=$('#memory');
  const shot=story.shot;
  const m=developMoment(story,time,()=>exposure(canvas));
  if(shot&&!story.shot&&subject(story))Object.assign(player,{angle:0,pitch:.04});
  if(m){
    const i=story.prints.length-1,img=figure.querySelector('img');
    img.src=story.originals[i].src;img.alt=t('photograph.'+m.stem);
    figure.querySelector('figcaption').textContent=t('game.'+m.line);
    figure.hidden=false;
    if(!reduced.matches)figure.animate([{opacity:0,transform:'translateY(24px) rotate(-7deg)'},{opacity:1,transform:'rotate(4deg)'}],{duration:760,easing:'ease-out'});
    hud();
  }
  if(!figure.hidden&&time-story.revealed>5.4)figure.hidden=true;
}
$('#follow-cat').onclick=()=>borrowAfternoon();
$('#rise').onclick=()=>state.rainbow?seaKey('Q'):state.chapter?unroll('homePark'):state.harbor?leaveHarbor():state.study?leaveStudio():state.voyage?leaveBay():state.cat?returnAfternoon():stand();
function inkAction(){
  if(state.rainbow){seaKey('E');return;}
  if(state.chapter){routeAction();return;}
  if(player.realm==='lens-harbor'&&state.cue&&time-state.cue.time>1.2){enterRegion('night');return;}
  if(state.harbor){ringBell();return;}
  if(state.study){handleDesk();return;}
  if(state.voyage){
    clearInput();signal(state.voyage,player,reduced.matches);hud();return;
  }
  if(state.cat){catAction();return;}
  if(onFilm(player.realm)){state.cue={time,...launchPoint(player)};return;}
  if(player.realm==='snow'||player.realm==='arles'){
    const s=state.seated;
    if(!s){
      dissolve();clearInput();resetStride();state.seated=sit(player.realm);
      if(player.realm==='arles')toast(t('game.serenade'));else $('#toast').hidden=true;
    }else if(s.phase==='listening')stand();
    else if(s.phase==='lantern')enterRegion('arles');
    else if(pull(s)){prefetch('arles');$('#toast').hidden=true;}
    hud();return;
  }
  if(player.realm==='garden'||player.realm==='gold'){challenge(player.realm);return;}
  if(player.realm==='fuji'){
    const what=action();if(!what)return;
    clearInput();dissolve();
    if(what==='flyBack'){stride.tour=null;restore(player,stride);}
    else if(what==='replay'){restore(player,stride);stride.sunrise=time;}
    else{
      stride.tour=0;player.pitch=-.205;player.angle=0;
      if(reduced.matches)stride.tour=flightTime-4;
      flyBy(player,stride,0);
    }
    hud();return;
  }
  resetStride();
  const stop=atStop(player);if(stop){runLeg(stop);return;}
  if(player.realm==='night'){
    if(player.air&&!allowed('night',player.x,player.z)){toast(t('game.landing'));return;}
    player.air=!player.air;player.pitch=player.air?-.35:.075;
  }else if(player.realm==='jade'){
    dissolve();
    if(player.sailing){Object.assign(player,dock(player));player.sailing=false;}
    else{Object.assign(player,{sailing:true,angle:0,heading:0,pitch:.1,lateral:0});
      if(player.z< -56)player.z=60;
      player.z=Math.min(player.z,62);
      prefetch('bian');toast(t('game.row'));
      cruise(player,0);
    }
  }else if(player.realm==='bian'){
    state.release={time,x:player.x,z:player.z,y:floorAt('bian',player.x,player.z),angle:player.angle};
    state.music?.accent('bian');
  }
  hud();
}
function sealCount(){
  if(state.rainbow)return 0;
  if(state.chapter)return state.chapter.done;
  if(state.harbor)return state.harbor.notes.length;
  if(state.study)return state.study.seen.size;
  if(state.voyage)return state.voyage.count;
  if(state.cat)return state.cat.prints.length;
  if(onFilm(player.realm))return exposures.size;
  return marks[player.realm].filter((_,i)=>visited.has(stampKey(player.realm,i))).length;
}
function collect(){
  if(state.harbor)return;
  const id=player.realm;
  if(onFilm(id))return;
  if(player.air||player.sailing)return;
  marks[id].forEach(([x,z,label],i)=>{
    if(id==='fuji'&&(stride.tour!=null||stride.index!==(i+1)*legSize))return;
    const tag=stampKey(id,i);
    if(visited.has(tag)||(id!=='fuji'&&Math.hypot(player.x-x,player.z-z)>3.5))return;
    visited.add(tag);try{localStorage.setItem(sealKey,JSON.stringify([...visited]));}catch{}
    toast(`${t('game.'+(sealCount()===3?'allSeals':'seal'))} · ${t('game.'+label)}`);
  });
}
function toast(text,duration=3100) {
  const el=$('#toast');el.textContent=text;el.hidden=false;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.hidden=true,duration);
}
function center() {
  stick=null;axis.x=axis.y=0;pad.firstElementChild.style.transform='';
}
function clearInput(){mouse.reset();vertical.clear();keys.clear();look=null;center();jumpId=null;stride.buffer=0;releaseJump(stride);}
function unlock(){if(document.pointerLockElement===canvas)document.exitPointerLock();}
function fallback(){if(!dragNotice&&!touch.matches&&mode==='play'){toast(t('game.drag'));dragNotice=true;}}
let locking=false,hasPointerStream=false;
async function lock() {
  if(state.rainbow?.ship?.harp||byMusic(state.seated)||touch.matches||preferences.drag||locking||document.pointerLockElement===canvas)return;
  if(!canvas.requestPointerLock){fallback();return;}
  locking=true;
  try{await requestMouseLock(canvas);}catch{fallback();}finally{locking=false;}
}
async function fullscreen() {
  try {
    if(document.fullscreenElement){await document.exitFullscreen();return;}
    if(!document.documentElement.requestFullscreen)return;
    await document.documentElement.requestFullscreen();
    if(touch.matches)await screen.orientation?.lock?.('landscape');
  }catch{/* iOS and embedded browsers can still play in the viewport. */}
}
function atOrgan(){
  return mode==='play'&&!player.realm&&!player.trip&&!state.drone&&!state.seated&&Math.hypot(player.x,player.z)<=10&&nearby(player)===plaza;
}
function playOrgan(){
  if(!atOrgan())return;
  playWater(state.organ,time,player);
  if(state.organ.view)clearInput();
  wake();hud();
}
$('#organ').onclick=playOrgan;
function hud() {
  if(!state.rainbow?.ship)$('#pilot').hidden=true;
  const voyageShip=state.rainbow?.ship;
  if(!voyageShip?.land||!(excursion(voyageShip)||atHome(voyageShip)||voyageShip.course==='drift'))beacon.hidden=true;
  const organ=$('#organ'),show=performing(state.organ,time);
  organ.hidden=!atOrgan();
  if(!organ.hidden){
    const label=show?'game.hushWater':'game.playWater';
    if($('#organ span').dataset.i18n!==label)window.siteI18n.setText($('#organ span'),label);
  }
  document.body.toggleAttribute('data-recital',show&&!organ.hidden);
  const film=onFilm(player.realm);
  document.body.toggleAttribute('data-film',!!film);
  $('#film-dock').hidden=!film;
  if(film){
    const next=t('photograph.'+nextFrame(player.realm).stem);
    if($('#turn-film span').textContent!==next)$('#turn-film span').textContent=next;
  }
  const phase=state.seated?.phase;
  document.body.toggleAttribute('data-seated',!!phase);
  document.body.toggleAttribute('data-cat',!!state.cat);
  document.body.toggleAttribute('data-voyage',!!state.voyage);
  document.body.toggleAttribute('data-whale',!!state.voyage?.whale);
  if(!state.voyage)document.body.removeAttribute('data-sailing');
  document.body.toggleAttribute('data-studio',!!state.study||!!state.chapter||!!state.rainbow);
  document.body.toggleAttribute('data-rainbow',!!state.rainbow);
  document.body.toggleAttribute('data-bells',!!voyageShip?.harp);
  document.body.toggleAttribute('data-starsail',voyageShip?.isle||bySong(voyageShip)||aloft(voyageShip)||inGlass(voyageShip)||voyageShip?.memory===tableIndex);
  document.body.toggleAttribute('data-starglass',inGlass(voyageShip));
  musicScene();
  const tune=track&&state.music?.()?'♪  '+t('game.track_'+track):'';
  const label=$('#here em');
  if(label.textContent!==tune)label.textContent=tune;
  document.body.toggleAttribute('data-chapter',!!state.chapter);
  $('#calling-card').hidden=!state.chapter&&!state.study&&!state.rainbow;
  const reading=!!state.study?.seat;
  document.body.toggleAttribute('data-reading',reading||state.study?.eye!=null||!!state.rainbow?.rest||!!state.rainbow?.flight||!!voyageShip?.harp||voyageShip?.memory!=null);
  document.body.toggleAttribute('data-loft',!!state.study?.up);
  document.body.toggleAttribute('data-curio',!!state.study&&!!pickCurio(state.study,player));
  $('#armchair').hidden=!state.chapter&&(!state.study||!!state.study.focus||state.study.up||!!state.study.climb);
  if(!state.study&&!state.chapter){$('#studio-note').hidden=true;document.body.removeAttribute('data-inspect');}
  document.body.toggleAttribute('data-harbor',!!state.harbor);
  $('#rise').hidden=!state.rainbow&&!state.chapter&&!state.harbor&&!state.study&&!state.voyage&&!state.cat&&(!phase||phase==='listening');
  trigger.classList.toggle('strike',phase==='bite'||phase==='lantern');
  if(trigger.disabled!==(phase==='waiting'))trigger.disabled=phase==='waiting';
  const lake=byLake(),song=byMusic(state.seated);
  document.body.toggleAttribute('data-song',song);
  $('#song-controls').hidden=!song;
  document.body.toggleAttribute('data-hushed',(state.rainbow||show&&!organ.hidden||reading||state.study?.up||phase==='rainCafe'||lake&&!touch.matches)&&!reduced.matches&&!voyageShip?.wind?.draft&&time-lastGesture>5);
  document.body.toggleAttribute('data-lake',lake);
  $('#lake-actions').hidden=!lake;
  let rise=lake||song?'game.stand':'game.rise';
  if(state.cat)rise=state.cat.wall?'game.toWall':'game.catBack';
  if(state.study||state.voyage||state.harbor)rise='game.homePark';
  if(state.harbor?.prints.length===3)rise='game.studioLink';
  if(state.voyage?.studio||state.harbor?.studio)rise='game.returnStudio';
  if(state.study&&inBedroom(player))rise='game.backToDesk';
  if(reading)rise=state.study.seat.quilt?'game.getUp':'game.stand';
  if(state.study?.up)rise=state.study.eye!=null?'game.clearLens':'game.goDown';
  if(state.study?.climb){$('#rise').hidden=$('#calling-card').hidden=true;}
  if(state.study?.focus)rise=state.study.lit!=null&&state.study.revealed==null?'game.lightWindow':'game.leaveDesk';
  if(!state.rainbow&&!state.chapter&&$('#rise span').dataset.i18n!==rise)window.siteI18n.setText($('#rise span'),rise);
  if(lake){
    const seat=state.seated;
    target=null;jump.hidden=way.hidden=trigger.hidden=true;
    $('#finder').hidden=true;document.body.removeAttribute('data-flight');
    const labels=[['#here span',t('game.'+verse(state.sky))],['#here b',clockFace(state.sky.hour)],
      ['#hold-day span',t('game.'+dayAction(seat,reduced.matches))]];
    for(const [q,v] of labels)if($(q).textContent!==v)$(q).textContent=v;
    return;
  }
  const drone=state.drone;
  $('#clockwork').hidden=!!player.realm||!!player.trip;
  $('#finder').hidden=!drone&&!state.voyage;
  document.body.toggleAttribute('data-flight',!!drone);
  if(song){songHud(state.seated);return;}
  if(state.chapter){
    target=null;jump.hidden=true;document.body.removeAttribute('data-transit');
    document.body.setAttribute('data-inspect','');routeHud(state.chapter,player,map,t);return;
  }
  if(state.rainbow){rainbowHud(state.rainbow);return;}
  if(state.harbor){harborHud(state.harbor);return;}
  if(state.study){studioHud(state.study);return;}
  if(state.voyage){
    target=null;jump.hidden=true;way.hidden=false;
    document.body.removeAttribute('data-transit');
    instruments(state.voyage,player);map.paint();return;
  }
  if(drone){
    if($('#reframe span').dataset.i18n!=='game.reframe')window.siteI18n.setText($('#reframe span'),'game.reframe');
    target=null;jump.hidden=true;way.hidden=true;trigger.hidden=false;
    const heading=String((Math.round(drone.angle*180/Math.PI)%360+360)%360).padStart(3,'0');
    const text=(q,value)=>{const el=$(q);if(el.textContent!==value)el.textContent=value;};
    text('#here span',t('game.aerial')+' · '+clockFace(state.sky.hour));
    text('#here b',`${roll.length} / 3`);
    text('#finder output',`${heading}°   /   ${drone.y.toFixed(1)} m`);
    text('#use span',t('game.ground'));return;
  }
  const place=inGallery(player)?gallery:Math.hypot(player.x,player.z)<11?plaza:player.z>11&&Math.abs(player.x)<3?entrance:null;
  const pavilion=atHouse(13),inside=pavilion&&atHouse();
  target=player.realm||player.trip||pavilion?null:ride===null?nearby(player):wheel;
  const prompt=player.trip||player.realm?action():null;
  const text=inside?t(inside===musicRoom?'game.tryKeys':'game.byRain'):facingFrame(player)?t('game.frame34'):target===lakeside?t('game.lakeSit'):prompt?t('game.'+prompt):target?.index!=null?t('game.view')+' · '+name(target):target===wheel?t(ride===null?'game.ride':'game.return'):target?t('game.use')+' · '+name(target):'';
  const area=target?.index!=null?gallery:target||pavilion||place;
  const location=film?t('photograph.'+film.stem):player.realm?t('game.'+player.realm):player.trip?t('game.name'):area?name(area):t('game.ring');
  if($('#here span').textContent!==location)$('#here span').textContent=location;
  const stars=player.realm?`${sealCount()} / 3`:`${String(found.size).padStart(2,'0')} / ${projects.length}`;
  if($('#here b').textContent!==stars)$('#here b').textContent=stars;
  if(trigger.querySelector('span').textContent!==text)trigger.querySelector('span').textContent=text;
  if(trigger.hidden !== (text.length===0))trigger.hidden=!text;
  jump.hidden=!canJump();routeGuide();map.paint();
}
function printView(showExtra){
  const img=$('#postcard img'),link=$('#postcard a[download]'),swap=$('#swap-print');
  const coastal=onFilm(currentPhoto.id),aerial=currentPhoto.id==='flight';
  const port=currentPhoto.id==='rouge',cat=currentPhoto.id==='cat',bay=currentPhoto.id==='voyage';
  const card=currentPhoto.id==='studio-card',chart=currentPhoto.id==='studio-chart';
  $('#studio-links').hidden=!card;
  const dawn=currentPhoto.id==='dawn-bells';
  const pass=currentPhoto.id==='rainbow'&&state.rainbow?.log?.size>0;
  if(pass&&showExtra&&!currentPhoto.strip){
    try{currentPhoto.strip=boardingPass(state.rainbow,t);}catch{toast(t('game.printError'));return;}
  }
  const extra=card||chart||dawn?null:pass||port||coastal||cat||bay?currentPhoto.strip:aerial?filmPrint:keepsake;
  const label=t(pass?'game.kingTicket':port?'game.dawnAlbum':bay?'game.starChart':cat?'game.catAlbum':coastal?'game.afterlight':aerial?'game.triptych':'game.ticket');
  img.src=link.href=showExtra?extra:currentPhoto.src;
  link.download=`Lumen-${showExtra?(pass?'king-pass':port?'dawn-bells':bay?'voyage-chart':cat?'cat-album':coastal?'afterlight':aerial?'triptych':'ticket'):currentPhoto.id}-${Date.now()}.jpg`;
  img.alt=showExtra?label:currentPhoto.alt;
  window.siteI18n.setText(link.firstElementChild,dawn?'game.saveFilm':card?'game.saveBusiness':chart?'game.keepChart':showExtra?(pass?'game.savePass':bay?'game.keepChart':cat?'game.keepAlbum':port||coastal||aerial?'game.saveFilm':'game.saveTicket'):'game.saveCard');
  swap.hidden=!extra&&!pass;swap.textContent=showExtra?t('game.postcard'):label;
  swap.onclick=()=>printView(!showExtra);
}
function photograph(){
  if(coverUntil||!['play','pause','ride'].includes(mode))return;
  const drone=state.drone;
  const id=byLake()?'lakeside':drone?'flight':player.realm||'park',count=drone?Math.min(roll.length+1,3):player.realm?sealCount():found.size;
  const film=onFilm(id);let strip;
  const label=drone?`${clockFace(state.sky.hour)}   /   ${drone.y.toFixed(1)} m`:'';
  const ship=state.rainbow?.ship;
  const title=ship?t(shipLabel(ship)):byMusic(state.seated)?t('game.'+state.seated.phase):state.study&&inBedroom(player)?t('game.bedroom'):state.study?.up?t('game.loft'):state.study?.seat?t('game.'+nights[state.study.weather]):byLake()?t('game.'+verse(state.sky))+'  ·  '+clockFace(state.sky.hour):film?t('photograph.'+film.stem):drone?t('game.aerial')+' · '+label:t('game.'+(player.realm||'name'))+(stride.index===summit?' · '+t('game.dawn'):'');
  try{
    const stable=state.rainbow?.ship?.elapsed==null&&!state.rainbow?.ship?.arriving&&!state.rainbow?.flight&&!player.trip&&ride===null&&!state.study?.climb&&!state.chapter?.ride&&!(state.harbor&&aboard(state.harbor))&&!state.cat?.shot&&stride.tour==null;
    const negative=stable?bookmark(id,player,state):null;
    const src=world.photograph(frame=>{
      if(negative)negative.src=tinyPrint(frame);
      if(film){
        const complete=recordFrame(exposures,id,{print:exposure(frame)});
        if(complete)strip=ticket(complete,t,'coast');
      }
      if(state.harbor?.prints.length===3)strip=state.dawnPrint;
      if(state.cat&&!subject(state.cat)&&albumReady())strip=catAlbum(state.cat,t);
      if(state.voyage?.breach&&state.voyage.departure)strip=starChart(state.voyage,t);
      const single=postcard(frame,id,title,film?exposures.size:count);
      // Keep only three small, clean crops, never full WebGL buffers.
      if(drone){
        roll.push({label,print:exposure(frame)});if(roll.length>3)roll.shift();
        if(roll.length===3)filmPrint=ticket(roll,t,true);
      }
      return single;
    });
    currentPhoto={negative,id,src,strip,alt:`${t('game.postcard')} · ${title}`};
    printView(!!strip||!!drone&&!!filmPrint);
    $('#toast').hidden=true;
    show('postcard');$('#postcard-close').focus({preventScroll:true});
  }catch(err){console.warn(err);toast(t('game.printError'));}
}
function adjustSky(){
  if(player.realm||player.trip||!['intro','play','ride','pause','card'].includes(mode))return;
  $('#toast').hidden=true;state.clockView=mode;show('clock');syncSky();$('#clock-close').focus({preventScroll:true});
}
$('#clockwork').onclick=adjustSky;$('#clock-close').onclick=back;
function show(next) {
  state.organ.view=null;
  wake();
  $('#almanac').hidden=next!=='clock';
  $('#clockwork').hidden=!!player.realm||!!player.trip;
  coverUntil=0;curtain.style.opacity=0;curtain.replaceChildren();
  for(const a of curtain.getAnimations())a.cancel();
  if(mode==='postcard'){
    currentPhoto=null;$('#studio-links').hidden=true;$('#postcard img').removeAttribute('src');$('#postcard a[download]').removeAttribute('href');
  }
  if(mode==='letter')$('#letter textarea').value='';
  $('#letter').hidden=next!=='letter';
  $('#postcard').hidden=next!=='postcard';
  $('#bind-print').hidden=!currentPhoto?.negative;
  $('#journal').hidden=next!=='journal';$('#land-paper').hidden=next!=='ending';
  if(next!=='ending'){state.ending=null;document.body.style.removeProperty('--paper-light');}
  mousePanel.open=false;mode=next;document.body.dataset.mode=mode;clearInput();
  const playing=mode==='play'||mode==='ride';
  if(!playing)unlock();
  const welcome=mode==='intro'||mode==='pause';
  $('#welcome').hidden=$('#hints').hidden=!welcome;
  $('#hud').hidden=$('#here').hidden=!playing;
  $('#journeys').hidden=mode!=='journeys';
  $('#atlas').hidden=mode!=='map';$('#card').hidden=mode!=='card';$('#viewer').hidden=mode!=='photo';
  $('#error').hidden=mode!=='error';$('header').hidden=!welcome&&!playing;
  if(welcome)window.siteI18n.setText($('#enter span'),mode==='intro'?'game.start':'game.resume');
  if(playing)hud();
  $('#open-studio').hidden=$('#open-lake').hidden=!!player.realm||!!player.trip||ride!==null||!!state.drone||byLake();
  if(mode==='map'){$('#map-studio').hidden=$('#map-voyage').hidden=$('#map-lake').hidden=$('#map-flight').hidden=$('#open-lake').hidden;map.refresh();$('#atlas .map-sheet').scrollTop=0;$('#map-close').focus({preventScroll:true});}
  if(mode==='journeys'){
    $('#journeys .book').scrollTop=0;$('#journeys-close').focus({preventScroll:true});
  }
  if(mode==='card'){$('#card').scrollTop=0;$('#card-close').focus({preventScroll:true});}
  if(mode==='photo')$('#photo-close').focus({preventScroll:true});
}
function resume() {show(ride===null?'play':'ride');lock();}
function pause(){if(mode==='contest')matches.pause();else if(mode==='play'||mode==='ride')show('pause');}
function atlas(){$('#toast').hidden=true;if(state.chapter){journal();return;}beforeMap=mode;show('map');}
function back() {
  if(mode==='clock'){
    const prev=state.clockView;state.clockView=null;
    if(prev==='play'||prev==='ride')resume();else show(prev);
    return;
  }
  if(mode==='postcard'){resume();return;}
  if(mode==='journeys'){show(beforeBook);return;}
  if(mode==='map') {
    if(beforeMap==='play'||beforeMap==='ride')resume();else show(beforeMap);
  } else if(mode==='card'||mode==='photo') {
    if(returnPose) Object.assign(player,returnPose);
    returnPose=null;active=null;resume();
  } else if(mode==='pause')resume();else pause();
}
function travel(site) {
  if(site===studio){visitStudio();return;}
  if(site===lakeside){rest();return;}
  active=target=returnPose=ride=null;resetLine();Object.assign(player,arrival(site),{realm:null,air:false,sailing:false});resume();
  if(site===gallery)toast(t('game.enterHall'));
}
function photo(i) {
  photoIndex=(i+photos.length)%photos.length;
  const item=photos[photoIndex],img=$('#viewer img');
  img.src=item.thumbnail;img.alt=name(item);$('#viewer a').href=item.src;
  const door=cityPrints.includes(item.id)?{label:'game.metro'}:printDoor(item.id);
  $('#through').hidden=!door;
  window.siteI18n.setText($('#through span'),door?.label??'game.through');
  $('#viewer .caption').textContent=`${item.number} / ${photos.length}　${img.alt}`;
}
function stepThrough(){
  if(cityPrints.includes(photos[photoIndex].id)){visitChapter('metro');return;}
  const film=printDoor(photos[photoIndex].id);
  if(film===catDoor){borrowAfternoon(false,true);return;}
  if(film)enterRegion(film.id);else back();
}
$('#through').onclick=stepThrough;
$('#open-film').onclick=()=>enterRegion(coastRoll[0].id);
$('#to-wall').onclick=toWall;$('#turn-film').onclick=turnFilm;
function disembark() {ride=null;Object.assign(player,arrival(wheel));player.angle+=Math.PI;player.pitch=0;show('play');}
function interact() {
  if(mode==='ride'){disembark();return;}
  if(mode!=='play'||coverUntil)return;
  if(byMusic(state.seated)){songControl('disc');return;}
  const room=atHouse(13);
  if(room){if(atHouse())takeBench(room);return;}
  if(byLake()){holdDay();return;}
  if(state.drone){land();return;}
  if(player.trip){finishLeg();return;}
  if(player.realm){inkAction();return;}
  if(facingFrame(player)){journal(true);return;}
  const site=nearby(player);if(!site)return;
  resetStride();
  if(site===studio){visitStudio();return;}
  if(site===lakeside){rest();return;}
  if(site===wheel){ride=0;player.angle=site.angle+Math.PI;player.pitch=-.36;show('ride');return;}
  if(site.index!=null){photo(site.index);show('photo');return;}
  active=site;returnPose={...player};Object.assign(player,arrival(site));
  if(site.number&&!found.has(site.id)) {
    found.add(site.id);try{localStorage.setItem(key,JSON.stringify([...found]));}catch{}
    if(found.size===projects.length){state.finished=time;toast(t('game.done'));}
  }
  guideCard(site,state,()=>time,enterRegion,{challenge,adjustSky,launch,rest,beginVoyage,visitStudio,travel});show('card');
}
function rotate(dx,dy,multiplier) {
  if(state.rainbow?.ship?.harp)return;
  if(inGlass(state.rainbow?.ship)){
    steerGlass(state.rainbow.ship,player,dx*multiplier,-dy*multiplier);return;
  }
  if(dx||dy)interruptHome(state.rainbow?.ship);
  if(dx||dy)state.organ.view=null;
  if(state.rainbow?.flight&&(dx||dy))state.rainbow.flight.free=true;
  if(state.study?.focus||state.study?.climb||state.study?.eye!=null||state.cat?.shot||state.voyage&&busy(state.voyage))return;
  if(state.voyage){
    if(dx||dy)state.voyage.auto=false;
    player.angle+=dx*multiplier;
    player.pitch=Math.max(-.82,Math.min(.95,player.pitch-dy*multiplier));return;
  }
  const eye=state.drone??state.seated??player;
  eye.angle+=dx*multiplier;
  // Look from the window to the hearth without turning through the headboard.
  if(state.study?.seat?.quilt){
    eye.angle=Math.max(-1.42,Math.min(1.42,eye.angle));
    eye.pitch=Math.max(-.58,Math.min(1.23,eye.pitch-dy*multiplier));return;
  }
  eye.pitch=Math.max(state.drone?-Math.PI/2:-1.28,Math.min(1.31,eye.pitch-dy*multiplier));
}
function inspectPrint(index){
  const s=state.rainbow?.ship;
  if(mode!=='play'||!atHome(s)||s.arriving||aloft(s))return;
  if(inGlass(s)){seaKey('E',index);return;}
  if(index==='sail'){dissolve();castStarSail(s,player,reduced.matches);}
  else if(index==='scope'){dissolve();lookGlass(s,player);}
  else if(openPrint(s,player,index,reduced.matches)==='move')dissolve();
  clearInput();resetStride();wake();hud();
}
canvas.addEventListener('pointerdown',event=>{
  let photo;
  if(mode==='play'&&event.button===0&&state.rainbow?.ship?.harp){
    const i=bellAt(2*event.clientX/innerWidth-1,1-2*event.clientY/innerHeight,innerWidth/innerHeight);
    if(i>=0)seaKey('note',i);return;
  }
  if(mode==='play'&&event.button===0&&atHome(state.rainbow?.ship)&&!state.rainbow.ship.isle&&!state.rainbow.ship.arriving&&player.z<5.48){
    const uv=document.pointerLockElement===canvas?{x:0,y:0}:{x:event.clientX/innerWidth*2-1,y:1-event.clientY/innerHeight*2};
    if(inGlass(state.rainbow.ship)){
      const d=Math.min(innerWidth,innerHeight),i=starAt(player,uv.x*innerWidth/d,uv.y*innerHeight/d);
      if(i>=0)photo=i;
    }else if(!aloft(state.rainbow.ship))photo=world.pickPrint(uv);
    if(photo!=null&&event.pointerType==='mouse'&&!preferences.drag){inspectPrint(photo);return;}
  }
  if(mode==='play'&&byMusic(state.seated)&&event.button===0){
    const k=world.pickSong({x:event.clientX/innerWidth*2-1,y:1-event.clientY/innerHeight*2});
    if(k==='disc'){songControl(k);return;}
    if(k!=null){keyStroke(k);return;}
  }
  if(mode==='play'&&state.study&&!state.study.seat&&!state.study.climb&&!state.study.up&&event.button===0&&
     (!state.study.focus||state.study.focus.key==='bench')&&player.z> -2.3){
    const aim=document.pointerLockElement===canvas?{x:0,y:0}:{x:event.clientX/innerWidth*2-1,y:1-event.clientY/innerHeight*2};
    if(world.framePoint(aim)){throughGlass();return;}
  }
  if(!['play','ride'].includes(mode)||look||document.pointerLockElement)return;
  const dragging=event.pointerType==='mouse';
  if(dragging&&event.button!==0)return;
  look={id:event.pointerId,x:event.clientX,y:event.clientY,dragging};canvas.setPointerCapture(look.id);
  if(photo!=null)look.tap={photo,x:look.x,y:look.y};
  if(dragging)lock();
});
canvas.addEventListener('pointermove',event=>{
  if(document.pointerLockElement===canvas&&event.pointerType==='mouse'){
    if(mode==='play'||mode==='ride'){
      hasPointerStream=true;
      mouse.locked(event);
    }
    return;
  }
  if(!look||look.id!==event.pointerId||document.pointerLockElement)return;
  const dx=event.clientX-look.x,dy=event.clientY-look.y,scale=2.72/Math.max(400,innerHeight);
  if(look.tap&&Math.hypot(event.clientX-look.tap.x,event.clientY-look.tap.y)>8)delete look.tap;
  // Rebase even on a rejected packet, or the next drag repeats the same jump.
  look.x=event.clientX;look.y=event.clientY;
  if(!look.dragging)rotate(dx,dy,scale);
  else if(event.buttons&1)mouse.add(dx,dy,scale,event.timeStamp);
  else look=null;
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,event=>{
  if(look?.id!==event.pointerId)return;
  const tap=look.tap;look=null;
  if(type==='pointerup'&&tap)inspectPrint(tap.photo);
});
document.addEventListener('mousemove',e=>{
  // Some browsers only emit mousemove while locked. Never count both streams.
  if(!hasPointerStream&&document.pointerLockElement===canvas&&(mode==='play'||mode==='ride'))mouse.locked(e);
});
function resetMouse(){mouse.reset();if(look?.dragging)look=null;}
window.addEventListener('resize',resetMouse);
document.addEventListener('fullscreenchange',resetMouse);
document.addEventListener('pointerlockchange',()=>{
  resetMouse();hasPointerStream=false;
  const hands=byMusic(state.seated)||state.rainbow?.ship?.harp;
  if(!document.pointerLockElement){if(!hands)pause();}else if(hands||!['play','ride'].includes(mode))unlock();
});
document.addEventListener('pointerlockerror',()=>{if(!locking&&!document.pointerLockElement)fallback();});
function steer(e) {
  if(stick!==e.pointerId)return;
  const rect=pad.getBoundingClientRect(),r=rect.width*.32;
  const x=e.clientX-rect.x-rect.width/2,y=e.clientY-rect.y-rect.height/2;
  const m=Math.max(r,Math.hypot(x,y));axis.x=x/m;axis.y=y/m;
  pad.firstElementChild.style.transform=`translate(${axis.x*r}px,${axis.y*r}px)`;
}
pad.onpointerdown=e=>{if(stick==null){stick=e.pointerId;pad.setPointerCapture(stick);steer(e);}};
pad.onpointermove=steer;pad.onlostpointercapture=center;
const jump=$('#jump');let jumpId=null,thumbX=0,thumbY=0;
function canJump(){return !state.rainbow?.ship?.harp&&(!state.rainbow?.ship||state.rainbow.ship.land&&state.rainbow.ship.memory==null&&!state.rainbow.ship.arriving)&&!state.rainbow?.flight&&!state.rainbow?.rest&&!state.chapter&&mode==='play'&&!(state.harbor&&aboard(state.harbor))&&!state.study&&!state.seated&&!state.drone&&!state.voyage&&!state.cat?.shot&&!player.trip&&!player.air&&!player.sailing&&stride.tour==null;}
jump.onpointerdown=e=>{
  if(!canJump()||jumpId!=null)return;
  e.preventDefault();thumbX=e.clientX;thumbY=e.clientY;jumpId=e.pointerId;jump.setPointerCapture(jumpId);pushOff(stride);
};
// Keep the right thumb free to steer during consecutive jumps.
jump.onpointermove=e=>{
  if(jumpId!==e.pointerId||look)return;
  rotate((e.clientX-thumbX)*1.63,e.clientY-thumbY,2.72/Math.max(400,innerHeight));
  thumbX=e.clientX;thumbY=e.clientY;
};
jump.onpointerup=jump.onpointercancel=jump.onlostpointercapture=e=>{
  if(jumpId===e.pointerId){jumpId=null;releaseJump(stride);}
};
jump.oncontextmenu=e=>e.preventDefault();
const vertical=new Map();
for(const [id,dir] of [['higher',1],['lower',-1]]){
  const btn=$('#'+id);
  btn.onpointerdown=e=>{
    if((!state.drone&&!state.voyage)||mode!=='play')return;
    e.preventDefault();btn.setPointerCapture(e.pointerId);vertical.set(e.pointerId,dir);
  };
  btn.onpointercancel=btn.onpointerup=btn.onlostpointercapture=e=>vertical.delete(e.pointerId);
  btn.oncontextmenu=e=>e.preventDefault();
}
function launch(fromLink=false){
  if(player.realm||player.trip||ride!==null||state.drone||coverUntil)return;
  if(!fromLink)dissolve();
  if(byLake()||byMusic(state.seated)){saveStrip();restoreSky(state.seated,state.sky);state.seated=null;}
  if(returnPose)Object.assign(player,returnPose);
  returnPose=active=null;resetStride();state.drone=viewpoint();
  if(fromLink)show('play');else{
    if(touch.matches&&!document.fullscreenElement)fullscreen();
    resume();
  }
  if(!roll.length)toast(t('game.darkroom'));
  else $('#toast').hidden=true;
}
function land(){
  dissolve();clearInput();state.drone=null;$('#toast').hidden=true;hud();
}
function reframe(){
  if(state.voyage&&mode==='play'&&!busy(state.voyage)){
    dissolve();state.voyage.first=!state.voyage.first;player.pitch=0;hud();return;
  }
  if(!state.drone||mode!=='play')return;
  dissolve();state.drone=viewpoint(state.drone.slot+1);hud();
}
$('#map-flight').onclick=()=>launch();$('#reframe').onclick=reframe;
let beforeContest,sharedStart=false;
const matches=scoreboard(state,keys,axis,touch,clearInput,()=>{
  dissolve();
  if(['play','ride'].includes(beforeContest))resume();else show(beforeContest);
});
function challenge(id,fromLink=false){
  if(coverUntil)return;
  if(!fromLink)dissolve();
  document.body.removeAttribute('data-transit');
  beforeContest=mode;
  if(fromLink&&['garden','gold'].includes(id)){
    placeInRegion(id,starts[id]);beforeContest='play';
  }
  show('contest');$('#hud').hidden=false;$('#toast').hidden=true;
  // A shared link opens the briefing, not a running timer. On phones defer
  // fullscreen until the visitor actually touches the start button.
  sharedStart=fromLink;
  if(!fromLink&&touch.matches&&beforeContest==='intro'&&!document.fullscreenElement)fullscreen();
  matches.open(id);
}
$('#go').addEventListener('click',()=>{
  if(sharedStart&&touch.matches&&!document.fullscreenElement)fullscreen();
  sharedStart=false;
});
function race(){challenge('orbit');}
$('[data-lab]').onclick=()=>challenge('lab');
canvas.addEventListener('click',event=>{
  if(!state.contest?.listen||state.contest.phase!=='play')return;
  const key=world.pickLily(event.clientX/innerWidth,event.clientY/innerHeight);
  if(key!==-1)matches.note(key);
});
for(const el of document.querySelectorAll('[data-race]'))el.onclick=race;
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(mode==='ending'){if(e.code==='Escape')goHome();return;}
  if(mode==='journal'){if(['Escape','KeyB','KeyM'].includes(e.code)&&!e.repeat)closeBook();return;}
  if(e.code==='KeyB'&&!e.repeat&&['play','intro','pause','map','journeys'].includes(mode)){journal();return;}
  if(e.code==='KeyG'&&!e.repeat&&!beacon.hidden){seaKey('G');return;}
  if(mode==='play'&&state.rainbow?.ship?.harp&&/^(Digit|Numpad)[1-5]$/.test(e.code)){
    if(!e.repeat)seaKey('note',+e.code.slice(-1)-1);return;
  }
  if(state.rainbow&&mode==='play'&&!e.repeat&&['KeyR','KeyC','KeyQ'].includes(e.code)){seaKey(e.code[3]);return;}
  if(state.chapter&&mode==='play'&&!e.repeat){
    if(e.code==='KeyR'){routeAction(true);return;}
    if(e.code==='KeyC'){journal();return;}
    if(e.code==='KeyQ'){unroll('homePark');return;}
  }
  if(mode==='letter'){if(e.code==='Escape'&&!e.isComposing&&!e.repeat)resume();return;}
  if(mode==='contest'){matches.keydown(e);return;}
  if(mousePanel.open&&e.code==='Escape'){
    mousePanel.open=false;mousePanel.querySelector('summary').focus();return;
  }
  if(e.code==='Escape') {if(!e.repeat)back();return;}
  if(e.target instanceof HTMLInputElement && e.target.type!=='range')return;
  if(e.code==='KeyT'&&!e.repeat){if(mode==='clock')back();else adjustSky();return;}
  if(mode==='clock')return;
  if(e.code==='KeyF'&&!e.repeat&&['intro','play','pause'].includes(mode)){
    if(state.drone){if(mode==='pause')resume();land();}else launch();return;
  }
  if(byMusic(state.seated)&&mode==='play'&&!e.repeat){
    if(/^(Digit|Numpad)[1-7]$/.test(e.code)){keyStroke(+e.code.slice(-1)-1);return;}
    if(e.code==='KeyC'||e.code==='KeyR'){songControl(e.code==='KeyC'?'cross-lake':'strip');return;}
    if(/^Key[WASD]$/.test(e.code)){e.preventDefault();stand();return;}
  }
  if(e.code==='KeyC'&&!e.repeat&&state.study&&mode==='play'){e.preventDefault();deskLetter();return;}
  if(e.code==='KeyC'&&!e.repeat&&byLake()){borrowAfternoon();return;}
  if(e.code==='KeyR'&&!e.repeat){if(atOrgan())playOrgan();else if(state.study)takeChair();else if(byLake())callCat();else if(onFilm(player.realm))turnFilm();else reframe();return;}
  if(mode==='card'&&active?.id==='piano'&&/^Digit[1-7]$/.test(e.code)&&!e.repeat)$('#toy').querySelectorAll('button')[+e.code.slice(-1)-1].click();
  if(mode==='photo'&&['ArrowLeft','ArrowRight'].includes(e.code)){photo(photoIndex+(e.code==='ArrowLeft'?-1:1));return;}
  if(e.code==='KeyP'&&!e.repeat){if(mode==='postcard')back();else photograph();return;}
  if(e.code==='KeyM'&&!e.repeat){if(mode==='map')back();else if(['play','ride','pause','intro'].includes(mode))atlas();return;}
  if(e.code==='KeyE'&&!e.repeat){if(mode==='photo')stepThrough();else if(mode==='card')back();else interact();return;}
  if(!['play','ride'].includes(mode))return;
  if(e.code==='KeyQ'&&!e.repeat){if(state.harbor)leaveHarbor();else if(state.study)leaveStudio();else if(state.voyage)leaveBay();else if(state.cat)returnAfternoon();else if(onFilm(player.realm))toWall();else stand();return;}
  // A short tap can begin and end between frames while the chair is idle.
  if(state.study?.seat&&!e.repeat&&/^Key[WASD]$/.test(e.code)){e.preventDefault();leaveStudio();return;}
  if(e.code==='Space'&&bySong(state.rainbow?.ship)){e.preventDefault();if(!e.repeat)seaKey('Space');return;}
  if(e.code==='Space'&&state.rainbow?.ship&&!state.rainbow.ship.land){e.preventDefault();if(!e.repeat)pilotSeat();return;}
  if(e.code==='Space'){e.preventDefault();if(state.drone||state.voyage||state.chapter)keys.add(e.code);else if(!e.repeat&&canJump())pushOff(stride);return;}
  if(/^(Arrow|Key[WASD]|Shift)/.test(e.code)){e.preventDefault();keys.add(e.code);}
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space')releaseJump(stride);});
window.addEventListener('blur',()=>{clearInput();pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
window.addEventListener('site:languagechange',()=>{
  if(mode==='contest')matches.render();
  if(mode==='map')map.refresh();if(mode==='photo')photo(photoIndex);
  if(mode==='card')guideCard(active,state,()=>time,enterRegion,{challenge,adjustSky,launch,rest,beginVoyage,visitStudio,travel});
});
$('#enter').onclick=()=>{
  if(mode==='intro'&&touch.matches&&!document.fullscreenElement)fullscreen();resume();
};
$('#full').hidden=!document.fullscreenEnabled;$('#full').onclick=fullscreen;
$('#shutter').onclick=photograph;
$('#pause').onclick=pause;$('#compass').onclick=$('#open-map').onclick=atlas;
$('#open-journeys').onclick=$('#map-journeys').onclick=book;
$('#ticket').onclick=()=>{enterRegion('night',stationView);prefetch('jade');toast(t('game.allAboard'));};
$('#to-park').onclick=()=>enterRegion(null);
function visitGallery(fromLink=false){
  placeInRegion(null);Object.assign(player,{x:0,z:-34,angle:0,pitch:.035});
  $('#toast').hidden=true;
  if(!fromLink&&touch.matches&&!document.fullscreenElement&&beforeBook==='intro')fullscreen();
  if(fromLink)show('play');else resume();
}
$('#coda').onclick=()=>visitGallery();
$('#listen-guide').onclick=e=>{
  const btn=e.currentTarget;
  btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'));
};
for(const el of document.querySelectorAll('[data-painting]'))el.onclick=()=>enterRegion(el.dataset.painting);
for(const id of ['map','card','photo','journeys','postcard'])$('#'+id+'-close').onclick=back;
// A second finger on the joystick can suppress the browser's synthetic click.
// Consume the touch here, once, without clicking through the newly opened panel.
trigger.addEventListener('touchend',e=>{
  e.preventDefault();
  const {clientX,clientY}=e.changedTouches[0];
  if(trigger.contains(document.elementFromPoint(clientX,clientY)))interact();
},{passive:false});
trigger.onclick=interact;$('#prev').onclick=()=>photo(photoIndex-1);$('#next').onclick=()=>photo(photoIndex+1);
for(const id of ['atlas','viewer','journeys','postcard'])$('#'+id).onclick=e=>{if(e.target.id===id)back();};
function move(dt,elapsed) {
  const key=code=>Number(keys.has(code));
  rotate(key('ArrowRight')-key('ArrowLeft'),key('ArrowDown')-key('ArrowUp'),dt*1.7);
  if(byMusic(state.seated)){
    const s=state.seated;s.t+=Math.min(elapsed,.5);
    followDisc(s,(k,delay)=>s.pending.push([k,s.t+delay]));return 0;
  }
  if(byLake())return 0;
  if(state.seated){
    const cue=advanceSeat(state.seated,dt);
    if(cue)hud();
    return 0;
  }
  if(mode==='ride'){ride+=dt/31;if(ride>=1)disembark();return 0;}
  if(player.trip){
    if(!waitForSky||performance.now()>waitForSky){
      waitForSky=0;
      const realm=player.realm;
      if(advanceTrip(player,dt))finishLeg();
      else if(realm!==player.realm)waitForSky=performance.now()+2200;
    }
    if(player.trip){
      const opacity=mist(player);
      veil.hidden=!opacity;veil.style.opacity=opacity;
    }
    return 0;
  }
  const dx=key('KeyD')-key('KeyA')+axis.x,dy=key('KeyW')-key('KeyS')-axis.y;
  if(state.rainbow){
    const s=state.rainbow;
    if(s.ship?.elapsed!=null){
      if(travelTime(s,player,Math.min(.5,elapsed),reduced.matches)){dissolve();clearInput();resetStride();wake();hud();}return 0;
    }
    if(s.ship?.wind)advanceSong(s.ship.wind,Math.min(.4,elapsed));
    if(s.ship?.harp)return 0;
    if(aloft(s.ship)){
      if(driftSail(s.ship,player,Math.min(.24,elapsed),reduced.matches,dx,dy))wake();
      return 0;
    }
    if(inGlass(s.ship)){
      steerGlass(s.ship,player,dx*dt,dy*dt);followStar(s.ship,player,Math.min(.16,elapsed),reduced.matches);return 0;
    }
    if(s.ship?.arriving){
      if(dx||dy)interruptHome(s.ship);
      else{if(glideHome(s.ship,player,Math.min(.16,elapsed),reduced.matches)){wake();hud();}return 0;}
    }
    if(s.ship?.memory!=null){if(!dx&&!dy)return 0;delete s.ship.memory;wake();hud();}
    if(s.ship?.seat){if(dx||dy)pilotSeat();return 0;}
    if(s.flight){if(flyKite(s,player,dt,reduced.matches)){dissolve();clearInput();hud();}return 0;}
    if(s.rest){if(dx||dy)seaKey('R');return 0;}
    hop(stride,dt);const angle=player.angle,k=dt*(s.ship&&!s.ship.land?2.45:key('ShiftLeft')?7.7:4.21)/Math.max(1,Math.hypot(dx,dy));
    const {x,z}=player;
    advance(player,k*(dx*Math.cos(angle)+dy*Math.sin(angle)),k*(dx*Math.sin(angle)-dy*Math.cos(angle)),s.ship?(x,z)=>walkShip(s.ship,x,z):safeWater);
    const d=Math.hypot(player.x-x,player.z-z);step+=d*2.47;return !d||reduced.matches?0:Math.sin(step)*.023;
  }
  if(state.chapter){
    const a=state.chapter;roam(a,player,dt,dx,dy,key('Space')-key('ShiftLeft')-key('ShiftRight'),reduced.matches);
    if(a.done===3)keepCurio(a.id);return 0;
  }
  if(state.drone||state.voyage){
    let up=key('Space')-Math.max(key('ShiftLeft'),key('ShiftRight'));
    for(const v of vertical.values())up+=v;
    if(state.voyage)advanceVoyage(state.voyage,player,dt,dx,dy,up,reduced.matches);
    else fly(state.drone,dt,dx,dy,up);
    return 0;
  }
  if(state.harbor){
    const r=state.harbor;
    if(aboard(r)){
      r.seconds=Math.min(railTime,r.seconds+dt);
      player.x=rideX(r.seconds);
      if(!aboard(r))disembarkRail();
      return 0;
    }
    if(dx||dy)r.auto=false;
    if(r.auto){hop(stride,dt);walkPier(r,player,dt);step+=dt*11;return reduced.matches?0:Math.sin(step)*.02;}
  }
  if(state.study){
    if(state.study.climb){stepStair(state.study,player,dt);return 0;}
    if(state.study.eye!=null||!dx&&!dy)return 0;
    if(state.study.focus||state.study.seat){leaveStudio();return 0;}
    const {x,z,angle}=player,k=dt*3.04/Math.max(1,Math.hypot(dx,dy));
    const opening=state.study.door.open?doorAt(state.study,time,reduced.matches):0;
    advance(player,k*(dx*Math.cos(angle)+dy*Math.sin(angle)),k*(dx*Math.sin(angle)-dy*Math.cos(angle)),state.study.up?galleryFloor:(x,z)=>studyFloor(x,z,opening));
    const distance=Math.hypot(player.x-x,player.z-z);step+=distance*3;
    return !distance||reduced.matches?0:Math.sin(step)*.022;
  }
  if(state.cat){
    if(state.cat.shot){bat(state.cat.yarn,player,stride.y,dt,time);return 0;}
    const s=Math.sin(player.angle),c=Math.cos(player.angle),speed=(key('ShiftLeft')||key('ShiftRight')?6:3.84)/Math.max(1,Math.hypot(dx,dy));
    const {x,z}=player;
    prowl(player,stride,dt,(dx*c+dy*s)*speed,(dx*s-dy*c)*speed);
    const distance=Math.hypot(player.x-x,player.z-z);step+=distance*2.93;
    bat(state.cat.yarn,player,stride.y,dt,time,dt>0?distance/dt:0);
    return reduced.matches||!stride.ground||!distance?0:Math.sin(step)*.026;
  }
  if(player.realm==='fuji'){
    if(stride.tour!=null){if(flyBy(player,stride,dt))inkAction();return 0;}
    const s=Math.sin(player.angle),c=Math.cos(player.angle);
    const previous=stride.index;
    const event=climb(player,stride,dt,dx*c+dy*s,dx*s-dy*c);
    if(stride.index>previous&&event!=='reset')state.music?.accent('fuji');
    collect();
    if(event){
      clearInput();dissolve();
      if(event==='peak'){stride.sunrise=time;toast(t('game.peak'));}
    }
    return 0;
  }
  if(!player.sailing&&!player.air)hop(stride,dt);
  if(player.realm){
    collect();
    if(player.sailing){
      if(cruise(player,dt,dx,dy)){
        if(player.z<0)runLeg('river');else inkAction();
      }
      return 0;
    }
  }
  const length=Math.hypot(dx,dy);
  if(state.organ.view){
    if(length>=.05||stride.y||player.realm||state.drone)state.organ.view=null;
    else frameWater(state.organ,time,player,reduced.matches);
  }
  if(onFilm(player.realm)&&developing!=null){
    if(length>=.05||stride.y||reduced.matches)developing=undefined;
    else player.z=pullBack(time-developing);
    if(player.z===pullBack(Infinity))developing=undefined;
  }
  if(length<.05)return 0;
  const speed=player.air?13.5:key('ShiftLeft')||key('ShiftRight')?8.4:stick!=null?6.2:4.65;
  const k=dt*speed/Math.max(1,length),s=Math.sin(player.angle),c=Math.cos(player.angle);
  const bounds=player.realm?(x,z)=>allowed(player.realm,x,z,player.air):undefined;
  const {x,z}=player;
  advance(player,(dx*c+dy*s)*k,(dx*s-dy*c)*k,bounds);
  if(!player.realm&&stride.y<.035)touchKey(state.organ,x,z,player,time);
  step+=k*2;return reduced.matches?0:Math.sin(step)*.028;
}
let previous=0,lastHud=0,frames=0,budget=0;
function frame(ts) {
  if(mode==='error')return;
  requestAnimationFrame(frame);
  const still=mode==='contest'?state.contest.phase==='hold':['pause','photo','map','journeys','postcard','letter','journal'].includes(mode);
  const playing=mode==='play'||mode==='ride',activeFrame=playing||(mode==='contest'&&state.contest.phase==='play');
  const ms=ts-previous;
  // A window left open to listen to the rain needn't run at gaming rates.
  const quiet=(state.study?.seat||state.study?.up||state.seated?.phase==='rainCafe')&&time-lastGesture>5;
  if(ms<(still?120:activeFrame&&!touch.matches&&!quiet?0:30))return;
  previous=ts;
  const dt=Math.min(.084,ms/1000);
  if(!still && (!reduced.matches||mode!=='intro'))time+=dt;
  const viewing=byLake()&&state.seated.saved;
  if(playing&&viewing){
    const seat=state.seated,before=seat.elapsed;
    stepDay(seat,state.sky,dt,reduced.matches);
    if(before<85&&seat.elapsed>=85&&time-seat.call>10)seat.call=time;
  }
  if(!still&&!(viewing&&(state.seated.hold||reduced.matches)))advanceSky(state.sky,dt,playing||mode==='clock',reduced.matches);
  if(mode==='clock')syncSky();
  if(mode==='contest')matches.advance(dt);
  if(playing&&!coverUntil)mouse.apply(dt,rotate,preferences.gain);else mouse.reset();
  const bob=playing&&!coverUntil?move(dt,ms/1000):0;
  if(playing&&ts-lastHud>100){hud();lastHud=ts;}
  if(activeFrame){budget+=ms;if(++frames===40){if(budget/frames>49)world.lowerQuality();frames=budget=0;}}
  foley(state,player,mode,step,time);
  if(state.ending){
    const age=state.ending.age+=dt;
    // Light overexposes the paper as it leaves the frame, then dissolves into the homepage.
    const glow=Math.max(1-Math.abs(age-3.28)/.62,Math.min(1,(age-15.62)/.9),0);
    if(glow||document.body.style.getPropertyValue('--paper-light')){
      if(glow)document.body.style.setProperty('--paper-light',Math.sin(glow*Math.PI*.5));
      else document.body.style.removeProperty('--paper-light');
    }
    if(state.ending.age>=16.52&&!state.ending.landed){state.ending.landed=true;goHome();}
  }
  const ready=world.draw(player,mode,time,dt,ride,bob,reduced.matches);
  if(ready)waitForSky=0;
  if(state.voyage&&playing){
    const v=state.voyage;
    if(reduced.matches||v.age>=1.54)v.departure??=exposure(canvas);
    if(v.whale&&!v.breach&&(reduced.matches||v.age-v.whale.start>5.27)){
      v.breach=exposure(canvas);
      // Replay the whale on return, without replacing the original chart on the wall.
      if(!v.revisited)try{
        state.chart=starChart(v,t);
        v.pin=pinChart(state.chart)?'pinnedChart':'tempChart';
      }catch(err){console.warn(err);toast(t('game.printError'));}
    }
  }
  if(state.harbor&&playing&&ready){
    const r=state.harbor;
    if(developingFrame(r,time,reduced.matches)){
      r.prints.push({label:t('game.'+bells[r.tone.i][2]),print:exposure(canvas)});
      if(r.prints.length===3){
        // A single, session-only print, shared by the player and the studio wall.
        state.dawnPrint=ticket(r.prints,t,'bells');hud();
      }
    }
  }
  if(state.cat&&playing)catDevelop();
  if(negatives&&playing){expose(ready);develop();}
  if(coverUntil&&(ready||ts>coverUntil)){
    coverUntil=0;curtain.style.opacity=0;
    const cut=curtain.classList.contains('match-cut');
    if(reduced.matches)curtain.replaceChildren();
    if(onFilm(player.realm)&&!cut){
      if(!reduced.matches)developing=time;
      if(mode==='play'&&!exposures.size)toast(t('game.filmHelp'),5100);
    }
    if(!reduced.matches){
      const fish=curtain.classList.contains('via-fish'),plate=curtain.classList.contains('negative');
      const offset=cut ? .06 : (fish||plate) ? .53 : .2;
      const duration=cut?1060:fish?2120:plate?1540:935;
      const fade=curtain.animate([{opacity:1},{opacity:1,offset},{opacity:0}],{duration,easing:'ease-in-out'});
      const cover=curtain.firstElementChild;
      if(plate)fade.onfinish=()=>cover?.remove();
    }
  }
}
function error(){$('#challenge').hidden=true;show('error');}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();error();});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
let listener,track;
function specialCue(){
    if(['orbit','lab'].includes(state.contest?.id))return 'workshop';
    if(onFilm(player.realm))return 'gallery-negative';
    if(state.ending)return 'opening';
    if(state.chapter)return ({copper:'workshop',delivery:'flight',archive:'keys',codex:'workshop',mist:'summit',stag:'winter',metro:'paper'})[player.realm]||'water';
    if(state.rainbow?.ship){
      const s=state.rainbow.ship;
      if(s.wind?.play||s.harp)return 'listening';
      return s.elapsed!=null?'afterburn':s.isle?'tidal':aloft(s)?'austral':atHome(s)?'snowfall':s.land?'outbound':'orbiting';
    }
    if(state.rainbow)return seaMix(state.rainbow,time);
    if(state.voyage)return state.voyage.count===7?'summit':afloat(state.voyage)?'water':'flight';
    if(state.study&&(state.study.seat||inBedroom(player)))return state.study.seat?.quilt?.covered?'winter':'water';
    if(state.study)return state.study.revealed!=null?'summit':state.study.focus?.key==='bench'?'workshop':'keys';
    if(state.cat)return 'keys';
    if(player.realm||player.trip)return paintCue(player,state);
    if(byMusic(state.seated))return state.seated.play||state.seated.phase==='musicRoom'?'duet':'cafe';
    if(byLake())return state.sky.hour<18.4?'water':'paper';
    if(state.drone||ride!==null)return 'flight';
    if(inGallery(player))return player.z< -48?'gallery-silver':'gallery';
    if(performing(state.organ,time))return 'water';
}
function musicScene(){
  const cue=specialCue();
  listener=cue?null:audibleIsland(player,listener);
  track=listener?.id??paintTitle(cue);
  state.music?.title(track?'game.track_'+track:state.rainbow?.ship?'game.kingMusic':state.rainbow?'game.prismMusic':'common.music');
  return cue??(listener?islandCue(listener.id,state,performance.now()):'opening');
}
try {
  world=buildWorld(canvas,state,t);
  state.music=setupSoundtrack(musicScene,ctx=>ensemble(ctx,again,soaring,...islandScores,...paintScores));
  world.draw(player,mode,0,0,null,0);
  show('intro');$('#enter').disabled=false;
  function followLink(){
    const link=location.hash.slice(1);
    const island=projects.find(p=>link==='island-'+p.number);
    const painting=regions.find(id=>link==='painting-'+id);
    if(painting||link==='painting-gallery'){
      if(mode==='contest')matches.close();state.clockView=null;
      if(painting)enterRegion(painting,starts[painting],true);
      else visitGallery(true);
    }else if(island){
      if(mode==='contest')matches.close();state.clockView=null;placeInRegion(null);
      Object.assign(player,arrival(island));show('play');
    }else if(chapterNames.includes(link)){
      if(mode==='contest')matches.close();visitChapter(link,true);
    }else if(['pianola','raincafe','piano-house','cafe-pier'].includes(link)){
      if(mode==='contest')matches.close();state.clockView=null;placeInRegion(null);
      const h=link==='pianola'||link==='piano-house'?musicRoom:rainCafe;
      const seated=link==='pianola'||link==='raincafe';
      Object.assign(player,seated?porch(h,1.57):porch(h));show('play');
      if(seated)takeBench(h,true);
    }else if(link==='waterclock'||link==='promenade'){
      if(mode==='contest')matches.close();state.clockView=null;placeInRegion(null);
      Object.assign(player,arrival(link==='waterclock'?plaza:entrance));show('play');
      if(link==='waterclock')playOrgan();
    }else if(link==='frame34'||link==='journal'){
      if(mode==='contest')matches.close();placeInRegion(null);Object.assign(player,link==='frame34'?framePose:arrival(entrance));show('play');
      if(link==='journal')journal();
    }else if(onFilm(link)||link==='snow'||link==='arles'){
      if(mode==='contest')matches.close();
      state.clockView=null;
      enterRegion(link,starts[link],true);
    }else if(link==='cat'||link===catDoor.id){
      if(mode==='contest')matches.close();
      borrowAfternoon(true,link===catDoor.id);
    }else if(link==='rouge'){
      if(mode==='contest')matches.close();
      departHarbor(true,true);
    }else if(['rainbow','king',uranus.id,'starglass','aurora','chime-isle'].includes(link)){
      if(mode==='contest')matches.close();throughGlass(true);
      if(link!=='rainbow'&&link!=='king'){
        embark(state.rainbow,player,uranus.id,true);
        if(link==='starglass')lookGlass(state.rainbow.ship,player);
        if(link==='chime-isle')stepAshore(state.rainbow.ship,player);
        if(link==='aurora')castStarSail(state.rainbow.ship,player,reduced.matches);
        hud();
      }
      else if(link==='king'){embark(state.rainbow,player);hud();}else toast(t('game.kingHint'),6000);
    }else if(['promise','studio','evening','hearth','loft','cabinet','bed','bedroom'].includes(link)){
      if(mode==='contest')matches.close();
      visitStudio(true);
      if(link==='promise'){Object.assign(player,byFrame);state.study.atFrame=true;hud();}
      if(link==='loft'||link==='cabinet'){state.study.up=true;Object.assign(player,link==='loft'?landing:shelfPose);hud();}
      if(link==='hearth'){Object.assign(player,hearth);hud();}
      if(link==='bed'||link==='bedroom'){Object.assign(player,link==='bed'?bedside:threshold);hud();}
      if(link==='evening'){settle(state.study,player,time);hud();}
    }else if(link==='voyage'){
      if(mode==='contest')matches.close();
      beginVoyage(true);
    }else if(link==='lakeside'){
      if(mode==='contest')matches.close();
      rest(true);
    }else if(link==='flight'&&mode==='intro')launch(true);
    else if(['orbit','garden','gold','lab'].includes(link)&&mode==='intro')challenge(link,true);
  }
  followLink();
  window.addEventListener('hashchange',followLink);
  requestAnimationFrame(frame);
}catch(e){console.error(e);error();}
