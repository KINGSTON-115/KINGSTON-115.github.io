import {seaPrint,validSeaPrint} from './king-route.mjs';
import {chapterNames,startChapter,routes} from './routes.mjs';
import {regions} from './regions.mjs';
import {coastRoll} from '../exhibition.mjs';
import {skies} from './almanac.mjs';
import {inBedroom} from './evening.mjs';
import {byMusic,houseAt} from './paper-song.mjs';
import {backWall} from './plan.mjs';

export const journalKey='charles-folio-v1';
export const photoPlaces=['park','flight','lakeside','studio','rainbow','cat','voyage',...regions,...coastRoll.map(r=>r.id),...chapterNames];
export const framePose={x:0,z:backWall+7.22,pitch:.514,angle:0};
export function facingFrame(p){
  const d=p.z-backWall;
  return !p.realm&&d>1&&d<10&&Math.cos(p.angle)>.56&&Math.abs(p.x+Math.tan(p.angle)*d)<2.39&&p.pitch>Math.atan2(2.44,d);
}
export function coordinates(p){return {x:p.x,z:p.z,pitch:p.pitch,angle:p.angle};}
// Never persist arbitrary engine state. In particular this excludes text,
// open dialogs, project drafts, letters, decoded images and WebGL references.
export function bookmark(id,p,state){
  const s=state.sky,room=state.study,a=state.chapter,seat=room?.seat,lake=id==='lakeside';
  return {id,pose:coordinates(lake?state.seated:state.drone??p),hour:s.hour,sky:s.weather,rain:s.rain,bow:s.bow,opacity:s.opacity,
    y:state.drone?.y??state.voyage?.y,first:state.voyage?.first,progress:state.voyage?.count,stage:state.stride?.index,
    readings:state.voyage?.samples.map(({ph,ntu})=>({ph,ntu})),
    bearings:state.voyage?.line.map(({x,z,boat})=>[+x.toFixed(2),+z.toFixed(2),boat]),
    air:!!p.air,sailing:!!p.sailing,lateral:p.sailing?p.lateral:undefined,heading:p.sailing?p.heading:undefined,elapsed:lake?state.seated.elapsed:undefined,
    windowSeat:id==='park'&&byMusic(state.seated)?{phase:state.seated.phase,angle:state.seated.angle,pitch:state.seated.pitch}:undefined,
    rainbow:state.rainbow?seaPrint(state.rainbow):undefined,
    studio:room?{fire:room.fire,weather:room.weather,up:room.up,eye:room.eye,seat:!!seat,cat:seat?.call!=null,desk:room.focus?.key,
      door:room.door?.open||undefined,dim:room.dim||undefined,bedFire:room.bedFire===false?false:undefined,covered:seat?.quilt?.covered}:undefined,
    chapter:a?{done:a.done,order:a.order,mask:a.mask,choice:a.choice,extra:a.extra,air:a.air,alt:a.alt,age:a.age,lift:a.lift,phase:a.phase,clock:a.clock,charge:a.charge,score:a.score}:undefined,
    date:Date.now(),serial:Math.floor(Math.random()*0x1000000).toString(16).toUpperCase().padStart(6,'0')};
}
export function validateEntry(q){
  if(!photoPlaces.includes(q?.id)||!Number.isFinite(q.date)||!Number.isFinite(new Date(q.date).getTime())||!/^[A-F0-9]{6}$/.test(q.serial))return false;
  if(!q.pose||!['x','z','angle','pitch'].every(k=>Number.isFinite(q.pose[k]))||Math.hypot(q.pose.x,q.pose.z)>360)return false;
  if(!skies.includes(q.sky)||!(q.hour>=0&&q.hour<=24)||!Number.isFinite(q.hour))return false;
  if(![q.rain,q.opacity,q.bow].every(k=>Number.isFinite(k)&&k>=0&&k<=1))return false;
  if(['flight','voyage'].includes(q.id)&&!Number.isFinite(q.y))return false;
  if(q.windowSeat!==undefined&&(q.id!=='park'||!byMusic(q.windowSeat)||houseAt(q.pose.x,q.pose.z)?.id!==q.windowSeat.phase||
    ![q.windowSeat.angle,q.windowSeat.pitch].every(Number.isFinite)))return false;
  if(q.id==='rainbow'&&!validSeaPrint(q.rainbow,q.pose))return false;
  if(q.id==='voyage'){
    if(!Number.isInteger(q.progress)||q.progress<0||q.progress>7)return false;
    if(!Array.isArray(q.readings)||q.readings.length!==Math.max(0,q.progress-4)||!q.readings.every(s=>/^\d+\.\d{2}$/.test(s?.ph)&&/^\d+\.\d$/.test(s?.ntu)))return false;
    if(!Array.isArray(q.bearings)||q.bearings.length>640||!q.bearings.every(b=>Array.isArray(b)&&Number.isFinite(b[0])&&Number.isFinite(b[1])&&typeof b[2]==='boolean'))return false;
  }
  if(q.id==='lakeside'&&!Number.isFinite(q.elapsed))return false;
  if(q.sailing&&(q.id!=='jade'||![q.heading,q.lateral].every(Number.isFinite)))return false;
  if(q.id==='studio'&&(![0,1,2].includes(q.studio?.weather)||![0,1,2,null].includes(q.studio.eye)))return false;
  if(q.id==='studio'&&[q.studio.door,q.studio.dim,q.studio.bedFire].some(v=>v!==undefined&&typeof v!=='boolean'))return false;
  if(q.id==='studio'&&q.studio.covered!==undefined&&
    (typeof q.studio.covered!=='boolean'||!q.studio.seat||q.studio.up||q.studio.eye!=null||q.studio.desk))return false;
  if(chapterNames.includes(q.id)){
    const a=q.chapter;
    if(!a||![0,1,2].includes(a.order)||![0,1,2,3].includes(a.done)||![0,1,2].includes(a.choice))return false;
    if(!Number.isInteger(a.mask)||a.mask<0||a.mask>7||[1,2,4].filter(bit=>a.mask&bit).length!==a.done)return false;
    if(![a.alt,a.lift,a.age,a.charge,a.score].every(Number.isFinite)||a.alt<0||a.alt>22||a.lift<0||a.lift>1||a.age<0||![0,1].includes(a.phase))return false;
    if(a.charge<0||a.charge>100||a.score<0||typeof a.clock!=='boolean')return false;
    if(q.id!=='metro'&&a.done<3&&(a.mask&(1<<a.order)))return false;
  }
  return typeof q.src==='string'&&q.src.length<450000&&/^data:image\/jpeg;base64,\/9j\/[\w+/]+=*$/.test(q.src);
}
export function loadBook(storage){
  const empty={kept:[],photos:[]};
  try{
    const raw=JSON.parse((storage??localStorage).getItem(journalKey));
    if(Array.isArray(raw?.kept)&&Array.isArray(raw.photos))return {kept:chapterNames.filter(n=>raw.kept.includes(n)),photos:raw.photos.filter(validateEntry).slice(0,6)};
  }catch{}
  return empty;
}
export function bindPage(book,page,storage){
  if(typeof page==='string'){
    if(!chapterNames.includes(page))return false;
    if(!book.kept.includes(page))book.kept.push(page);
  }else if(validateEntry(page))book.photos=[page,...book.photos.filter(p=>p.serial!==page.serial)].slice(0,6);
  else return false;
  try{(storage??localStorage).setItem(journalKey,JSON.stringify(book));return true;}catch{return false;}
}
export function tinyPrint(frame){
  const s=document.createElement('canvas'),k=Math.min(1,900/Math.max(frame.width,frame.height));
  s.width=Math.round(frame.width*k);s.height=Math.round(frame.height*k);s.getContext('2d').drawImage(frame,0,0,s.width,s.height);
  return s.toDataURL('image/jpeg',.78);
}
export function restoreChapter(q){
  const a=startChapter(q.id);if(!a)return;
  for(const k of ['done','order','mask','choice','extra','air','alt','age','lift','phase','clock','charge','score'])a[k]=q.chapter[k];
  return a;
}
const subtitle={
  metro:['列车 · 玻璃电梯 · 天台','Train · lift · roof'],archive:['校订三份模拟资料','Repair three records'],copper:['让芯片重新通信','Bring the board online'],delivery:['用俯仰控制飞行高度','Look up to climb'],survey:['规划航点，溯源浊度','Trace the plume'],
  mist:['登山 · 日出滑翔','Climb · glide'],shower:['雨伞 · 桥上灯火','Parasol · lanterns'],dawnSail:['在雾港收集晨光','Sail into the sun'],scroll:['乘风访古亭','Cloud pavilions'],stag:['追随白鹿','Follow the white deer'],codex:['齿轮 · 机械飞翼','Gears · wings'],squall:['向三座灯塔致意','Signal the beacons'],dream:['花墙里的秘密','Firefly maze']
};
export function writeBook(root,book,t,actions,album=false){
  const en=document.documentElement.lang.startsWith('en'),tr=(zh,eng)=>en?eng:zh;
  const tag=(parent,type,title,fn)=>{const item=document.createElement(type);item.textContent=title;parent.append(item);if(fn)item.onclick=fn;return item;};
  root.replaceChildren();const nav=tag(root,'nav','');
  const draw=tab=>writeBook(root,book,t,actions,tab);
  tag(nav,'button',tr('山海图志','Atlas'),()=>draw(false)).classList.toggle('chosen',!album);
  tag(nav,'button',tr('第 34 幅照片','Photograph 34'),()=>draw(true)).classList.toggle('chosen',album);
  tag(nav,'button',tr('收起 ×','Close ×'),actions.close);
  const sheet=tag(root,'article','');
  if(!album){
    tag(sheet,'small',`L U M E N    /    FIELD NOTES     ·     ${book.kept.length}  /  ${chapterNames.length}`);
    tag(sheet,'h2',tr('记忆的形状','The shape of memory'));
    tag(sheet,'p',tr('每卷留下一件阁楼藏品。按 P 拍照，再选「装框」，把此刻带回摄影馆。','Earn curios for the loft. Press P, then Frame to hang this moment in the museum.'));
    const links=tag(sheet,'footer','');
    for(const id of ['hearth','loft','cabinet','frame34','homePark'])tag(links,'button',t('game.'+id)+' ↗',()=>actions.visit(id));
    const list=tag(sheet,'div','');list.className='itineraries';
    for(const [i,id] of chapterNames.entries()){
      const row=tag(list,'button','',()=>actions.visit(id));row.dataset.route=id;row.style.setProperty('--pigment',routes[id].ink);
      const kept=book.kept.includes(id);row.classList.toggle('sealed',kept);
      tag(row,'i',kept?'✦':String(i+1).padStart(2,'0'));tag(row,'strong',t('game.'+id));tag(row,'small',subtitle[id][+en]);
    }
  }else{
    const q=book.photos[0];tag(sheet,'small','XXXIV     /     CAMERA OBSCURA');
    tag(sheet,'h2',tr('有些风景，要等你来过才存在。','Some views only exist when you arrive.'));
    tag(sheet,'p',tr('本机保存最近六张装框的照片。最新一张挂在摄影馆尽头，点照片重返当时。','Your last six framed views stay in this browser. The newest hangs in the museum. Select a print to go back.'));
    const links=tag(sheet,'footer','');tag(links,'button',t('game.frame34')+' ↗',()=>actions.visit('frame34'));
    if(q){
      tag(links,'button',tr('折成纸飞机 · 返航','Fold & fly home'),actions.end).id='fold-home';
      tag(links,'button',tr('导出纪念册','Save album'),actions.export);
      tag(links,'button',tr('撤下最新一幅','Remove latest'),e=>{const b=e.currentTarget;b.textContent=tr('确认移除？','Remove it?');b.onclick=()=>{actions.remove();draw(true);};});
    }
    const album=tag(sheet,'div','');album.className='photoleaves';
    for(const entry of book.photos){
      const row=tag(album,'button','',()=>actions.recall(entry)),img=tag(row,'img','');img.src=entry.src;img.alt='';
      tag(row,'strong',placeName(entry,t));tag(row,'small',caption(entry));
    }
  }
}
export const placeName=(q,t)=>q.id==='rainbow'&&q.rainbow?.course?t(q.rainbow.land?'game.port_'+q.rainbow.course:'game.kingBridge'):
  q.id==='flight'?t('game.aerial'):q.id.startsWith('lens-')?t('photograph.'+coastRoll.find(r=>r.id===q.id).stem):t('game.'+(q.studio?.up?'loft':q.id==='studio'&&inBedroom(q.pose)?'bedroom':q.id==='park'?q.windowSeat?.phase??'name':q.id));
export const caption=q=>new Date(q.date).toLocaleDateString()+'   /   № '+q.serial;
export async function printBook(book,t){
  const photos=book.photos,c=document.createElement('canvas');c.width=1840;c.height=286+Math.ceil(photos.length/2)*606;
  const g=c.getContext('2d');g.fillStyle='#f8ecd1';g.fillRect(0,0,c.width,c.height);g.strokeStyle='#997449';g.lineWidth=3;g.strokeRect(34,34,c.width-68,c.height-68);
  g.fillStyle='#133536';g.font='italic 76px Georgia';g.fillText('Lumen Park    /    XXXIV',95,149);g.font='26px monospace';g.fillText('C H A R L E S    ·    T R A V E L   J O U R N A L',100,202);
  for(const [i,q] of photos.entries()){
    const img=new Image();img.src=q.src;await img.decode();const x=93+i%2*844,y=254+Math.floor(i/2)*606,k=Math.min(804/img.width,469/img.height);
    g.fillStyle='#143235';g.fillRect(x,y,804,469);g.drawImage(img,x+402-img.width*k/2,y+234-img.height*k/2,img.width*k,img.height*k);
    g.font='32px Georgia,serif';g.fillText(placeName(q,t),x,y+519,370);g.font='24px monospace';g.fillText(caption(q),x+390,y+517,405);
  }
  const a=document.createElement('a');a.download='Charles-XXXIV.jpg';a.href=c.toDataURL('image/jpeg',.94);a.click();
}
