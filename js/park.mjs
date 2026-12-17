import { setupSoundtrack } from './soundtrack.mjs';
import { buildWorld } from './park/motion.mjs';
import { advance,arrival,entrance,plaza,gallery,wheel,projects,photos,nearby,inGallery } from './park/plan.mjs';
import { mapGuide,guideCard,name } from './park/guide.mjs';

const $=q=>document.querySelector(q),t=k=>window.siteI18n.t(k);
const canvas=$('#world'),pad=$('#pad'),trigger=$('#use');
const touch=matchMedia('(pointer:coarse), (hover:none)');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const player=arrival(entrance);
const state={dye:0,pulses:[],pulse:-100,flight:-100,finished:-100,race:false,spread:false,fly:false,dusk:false};
const key='charles-park-stamps-v1';
let found=new Set();
try{const list=JSON.parse(localStorage.getItem(key));if(Array.isArray(list))found=new Set(projects.filter(p=>list.includes(p.id)).map(p=>p.id));}catch{}
let mode='intro',beforeMap='intro',ride=null,active,target,photoIndex=0,time=0,step=0;
let world,look,stick,toastTimer,returnPose,dragNotice=false;
const keys=new Set(),axis={x:0,y:0};
const map=mapGuide(player,found,travel);
function toast(text) {
  const el=$('#toast');el.textContent=text;el.hidden=false;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.hidden=true,3100);
}
function center() {
  stick=null;axis.x=axis.y=0;pad.firstElementChild.style.transform='';
}
function clearInput(){keys.clear();look=null;center();}
function unlock(){if(document.pointerLockElement===canvas)document.exitPointerLock();}
function fallback(){if(!dragNotice&&!touch.matches&&mode==='play'){toast(t('game.drag'));dragNotice=true;}}
function lock() {
  if(touch.matches || document.pointerLockElement===canvas)return;
  if(!canvas.requestPointerLock){fallback();return;}
  try{canvas.requestPointerLock()?.catch(fallback);}catch{fallback();}
}
async function fullscreen() {
  try {
    if(document.fullscreenElement){await document.exitFullscreen();return;}
    if(!document.documentElement.requestFullscreen)return;
    await document.documentElement.requestFullscreen();
    if(touch.matches)await screen.orientation?.lock?.('landscape');
  }catch{/* iOS and embedded browsers can still play in the viewport. */}
}
function hud() {
  const place=inGallery(player)?gallery:Math.hypot(player.x,player.z)<11?plaza:player.z>11&&Math.abs(player.x)<3?entrance:null;
  target=ride===null?nearby(player):wheel;
  const text=target?.index!=null?t('game.view')+' · '+name(target):target===wheel?t(ride===null?'game.ride':'game.return'):target?t('game.use')+' · '+name(target):'';
  const area=target?.index!=null?gallery:target||place;
  const location=area?name(area):t('game.ring');
  if($('#here span').textContent!==location)$('#here span').textContent=location;
  const stars=`${String(found.size).padStart(2,'0')} / ${projects.length}`;
  if($('#here b').textContent!==stars)$('#here b').textContent=stars;
  if(trigger.querySelector('span').textContent!==text)trigger.querySelector('span').textContent=text;
  if(trigger.hidden !== (text.length===0))trigger.hidden=!text;
  map.paint();
}
function show(next) {
  mode=next;document.body.dataset.mode=mode;clearInput();
  const playing=mode==='play'||mode==='ride';
  if(!playing)unlock();
  const welcome=mode==='intro'||mode==='pause';
  $('#welcome').hidden=$('#hints').hidden=!welcome;
  $('#hud').hidden=$('#here').hidden=!playing;
  $('#atlas').hidden=mode!=='map';$('#card').hidden=mode!=='card';$('#viewer').hidden=mode!=='photo';
  $('#error').hidden=mode!=='error';$('header').hidden=!welcome&&!playing;
  if(welcome)window.siteI18n.setText($('#enter span'),mode==='intro'?'game.start':'game.resume');
  if(playing)hud();
  if(mode==='map'){map.refresh();$('#atlas .map-sheet').scrollTop=0;$('#map-close').focus({preventScroll:true});}
  if(mode==='card'){$('#card').scrollTop=0;$('#card-close').focus({preventScroll:true});}
  if(mode==='photo')$('#photo-close').focus({preventScroll:true});
}
function resume() {show(ride===null?'play':'ride');lock();}
function pause(){if(mode==='play'||mode==='ride')show('pause');}
function atlas(){beforeMap=mode;show('map');}
function back() {
  if(mode==='map') {
    if(beforeMap==='play'||beforeMap==='ride')resume();else show(beforeMap);
  } else if(mode==='card'||mode==='photo') {
    if(returnPose) Object.assign(player,returnPose);
    returnPose=null;active=null;resume();
  } else if(mode==='pause')resume();else pause();
}
function travel(site) {
  ride=null;Object.assign(player,arrival(site));resume();
  if(site===gallery)toast(t('game.enterHall'));
}
function photo(i) {
  photoIndex=(i+photos.length)%photos.length;
  const item=photos[photoIndex],img=$('#viewer img');
  img.src=item.thumbnail;img.alt=name(item);$('#viewer a').href=item.src;
  $('#viewer span').textContent=`${item.number} / ${photos.length}　${img.alt}`;
}
function disembark() {ride=null;Object.assign(player,arrival(wheel));player.angle+=Math.PI;player.pitch=0;show('play');}
function interact() {
  if(mode==='ride'){disembark();return;}
  if(mode!=='play')return;
  const site=nearby(player);if(!site)return;
  if(site===wheel){ride=0;player.angle=site.angle+Math.PI;player.pitch=-.36;show('ride');return;}
  if(site.index!=null){photo(site.index);show('photo');return;}
  active=site;returnPose={...player};Object.assign(player,arrival(site));
  if(site.number&&!found.has(site.id)) {
    found.add(site.id);try{localStorage.setItem(key,JSON.stringify([...found]));}catch{}
    if(found.size===projects.length){state.finished=time;toast(t('game.done'));}
  }
  guideCard(site,state,()=>time);show('card');
}
function rotate(dx,dy,multiplier) {
  player.angle+=dx*multiplier;player.pitch=Math.max(-1.28,Math.min(1.31,player.pitch-dy*multiplier));
}
canvas.addEventListener('pointerdown',event=>{
  if(!['play','ride'].includes(mode)||look||document.pointerLockElement)return;
  if(event.pointerType==='mouse')lock();
  look={id:event.pointerId,x:event.clientX,y:event.clientY};canvas.setPointerCapture(look.id);
});
canvas.addEventListener('pointermove',event=>{
  if(!look||look.id!==event.pointerId||document.pointerLockElement)return;
  rotate(event.clientX-look.x,event.clientY-look.y,2.72/Math.max(400,innerHeight));
  look.x=event.clientX;look.y=event.clientY;
});
canvas.addEventListener('lostpointercapture',()=>look=null);
document.addEventListener('mousemove',e=>{
  if(document.pointerLockElement===canvas&&['play','ride'].includes(mode))rotate(e.movementX,e.movementY,.00235);
});
document.addEventListener('pointerlockchange',()=>{
  look=null;
  if(!document.pointerLockElement)pause();else if(!['play','ride'].includes(mode))unlock();
});
document.addEventListener('pointerlockerror',fallback);
function steer(e) {
  if(stick!==e.pointerId)return;
  const rect=pad.getBoundingClientRect(),r=rect.width*.32;
  const x=e.clientX-rect.x-rect.width/2,y=e.clientY-rect.y-rect.height/2;
  const m=Math.max(r,Math.hypot(x,y));axis.x=x/m;axis.y=y/m;
  pad.firstElementChild.style.transform=`translate(${axis.x*r}px,${axis.y*r}px)`;
}
pad.onpointerdown=e=>{if(stick==null){stick=e.pointerId;pad.setPointerCapture(stick);steer(e);}};
pad.onpointermove=steer;pad.onlostpointercapture=center;
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='Escape') {if(!e.repeat)back();return;}
  if(e.target instanceof HTMLInputElement && e.target.type!=='range')return;
  if(mode==='card'&&active?.id==='piano'&&/^Digit[1-7]$/.test(e.code)&&!e.repeat)$('#toy').querySelectorAll('button')[+e.code.slice(-1)-1].click();
  if(mode==='photo'&&['ArrowLeft','ArrowRight'].includes(e.code)){photo(photoIndex+(e.code==='ArrowLeft'?-1:1));return;}
  if(e.code==='KeyM'&&!e.repeat){if(mode==='map')back();else if(['play','ride','pause','intro'].includes(mode))atlas();return;}
  if(e.code==='KeyE'&&!e.repeat){if(mode==='photo'||mode==='card')back();else interact();return;}
  if(!['play','ride'].includes(mode))return;
  if(/^(Arrow|Key[WASD]|Shift)/.test(e.code)){e.preventDefault();keys.add(e.code);}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{clearInput();pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
window.addEventListener('site:languagechange',()=>{
  if(mode==='map')map.refresh();if(mode==='photo')photo(photoIndex);
  if(mode==='card')guideCard(active,state,()=>time);
});
$('#enter').onclick=()=>{
  if(mode==='intro'&&touch.matches&&!document.fullscreenElement)fullscreen();resume();
};
$('#full').hidden=!document.fullscreenEnabled;$('#full').onclick=fullscreen;
$('#pause').onclick=pause;$('#compass').onclick=$('#open-map').onclick=atlas;
for(const id of ['map','card','photo'])$('#'+id+'-close').onclick=back;
// A second finger on the joystick can suppress the browser's synthetic click.
// Consume the touch here, once, without clicking through the newly opened panel.
trigger.addEventListener('touchend',e=>{
  e.preventDefault();
  const {clientX,clientY}=e.changedTouches[0];
  if(trigger.contains(document.elementFromPoint(clientX,clientY)))interact();
},{passive:false});
trigger.onclick=interact;$('#prev').onclick=()=>photo(photoIndex-1);$('#next').onclick=()=>photo(photoIndex+1);
for(const id of ['atlas','viewer'])$('#'+id).onclick=e=>{if(e.target.id===id)back();};
function move(dt) {
  const key=code=>Number(keys.has(code));
  rotate(key('ArrowRight')-key('ArrowLeft'),key('ArrowDown')-key('ArrowUp'),dt*1.7);
  if(mode==='ride'){ride+=dt/31;if(ride>=1)disembark();return 0;}
  const dx=key('KeyD')-key('KeyA')+axis.x,dy=key('KeyW')-key('KeyS')-axis.y;
  const length=Math.hypot(dx,dy);if(length<.05)return 0;
  const speed=key('ShiftLeft')||key('ShiftRight')?8.4:stick!=null?6.2:4.65;
  const k=dt*speed/Math.max(1,length),s=Math.sin(player.angle),c=Math.cos(player.angle);
  advance(player,(dx*c+dy*s)*k,(dx*s-dy*c)*k);
  step+=k*2;return reduced.matches?0:Math.sin(step)*.028;
}
let previous=0,lastHud=0,frames=0,budget=0;
function frame(ts) {
  if(mode==='error')return;
  requestAnimationFrame(frame);
  const still=['pause','photo','map'].includes(mode),playing=mode==='play'||mode==='ride';
  const ms=ts-previous;
  if(ms<(still?120:playing&&!touch.matches?0:30))return;
  previous=ts;
  const dt=Math.min(.084,ms/1000);
  if(!still && (!reduced.matches||mode!=='intro'))time+=dt;
  const bob=playing?move(dt):0;
  if(playing&&ts-lastHud>100){hud();lastHud=ts;}
  if(playing){budget+=ms;if(++frames===40){if(budget/frames>49)world.lowerQuality();frames=budget=0;}}
  world.draw(player,mode,time,dt,ride,bob,reduced.matches);
}
function error(){show('error');}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();error();});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
try {
  world=buildWorld(canvas,state,t);
  setupSoundtrack(()=>{
    if(ride!==null)return 'flight';if(inGallery(player))return 'water';
    const site=active||target;
    if(site?.id==='piano')return 'keys';if(site?.id==='web')return 'paper';
    return site?.number?'workshop':'opening';
  });
  world.draw(player,mode,0,0,null,0);
  show('intro');$('#enter').disabled=false;requestAnimationFrame(frame);
}catch(e){console.error(e);error();}
