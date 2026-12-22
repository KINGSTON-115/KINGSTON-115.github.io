import {uranus} from './uranus.mjs';
import {ports,orbit,mooring} from './king-route.mjs';
import {houses,rainCafe,musicRoom} from './paper-song.mjs';
import {byFrame,frame,grove,strand} from './promise.mjs';
import { onFilm,coastRoll } from '../exhibition.mjs';
import { chart,chartScale,logbook } from './logbook.mjs';
import { moments,benchZ,trees,centre } from './cat-trail.mjs';
import { deck } from './pier.mjs';
import { bells,quay,aboard } from './tideway.mjs';
import {landmark,routes} from './routes.mjs';
import { stair,hearth } from './spiral.mjs';
import { bed,bedside,threshold,chair } from './evening.mjs';
import { stations,printPose } from './study.mjs';
import { studio,projects,plaza,entrance,gallery,wheel,lakeside,destinations,spokes,polar } from './plan.mjs';
import { marks,stampKey,doors,channel,crossings,buildings,width,wheatPath } from './regions.mjs';
import { trail,mapScale } from './course.mjs';
import { departures } from './line.mjs';
import { simulateResponse,initialKd } from '../pid-response.mjs';

const $=q=>document.querySelector(q), t=k=>window.siteI18n.t(k);
const tau=Math.PI*2,roomScale=5.28,planScale=.76,planX=-10;
const markers=[...projects,plaza,wheel,entrance,gallery,lakeside,studio,...houses];
const symbols=new Map([[rainCafe,'☕'],[musicRoom,'♪'],[studio,'XI'],[plaza,'∞'],[wheel,'◎'],[entrance,'↓'],[gallery,'▥'],[lakeside,'☼']]);
export const name=site=>t(site.index==null?'game.'+site.id:'photograph.'+site.id);
export function mapGuide(player,found,travel,visited,enter,eye,{toWall,negatives,story,returnAfternoon,replayCat,voyage,beginVoyage,leaveBay,study,visitStudio,walkTo,takeChair,upstairs,chapter,harbor,nightTrain,returnToPrint,moveAshore,boardKing,sea,changePrint}) {
  const canvas=$('#plan'),mini=$('#compass canvas');
  const positions=markers.map(s=>s===gallery?{x:0,z:-34}:s);
  const show=(el,large)=>{
    const c=el.getContext('2d'),scale=el.width/90;
    c.setTransform(scale,0,0,scale,el.width/2,el.height/2);
    c.clearRect(-45,-45,90,90);
    function ring(x,y,r,color,stroke,w=.4) {
      c.beginPath();c.arc(x,y,r,0,tau);
      if(color){c.fillStyle=color;c.fill();}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
    }
    function line(p,start=plaza){c.beginPath();c.moveTo(start.x,start.z);c.lineTo(p.x,p.z);c.stroke()}
    ring(0,0,44,'#081922da','#e3c885');ring(0,0,41.8,null,'#987c54',.25);
    for(let i=0;i<48;i++) {
      c.save();c.rotate(i*tau/48);c.fillStyle='#f1d39c';c.fillRect(-.14,-44,.28,i%4?1.1:2.1);c.restore();
    }
    const id=player.realm;
    const film=onFilm(id),climbing=id==='fuji',factor=id==='rainbow'?1.055:chapter()?1:harbor()?1.16:study()?roomScale:voyage()?chartScale:story()?2:film?1.2:climbing?mapScale:id==='arles'?1.05:.45,offset=climbing?36:film?-6:0;
    if(id==='rainbow'&&sea().ship){
      const s=sea();
      for(const radius of [11,28,36])ring(0,0,radius,null,'#95724e');
      c.textAlign='center';c.textBaseline='middle';
      for(const [i,port] of ports.entries()){
        const [x,z]=orbit(i,28),current=s.ship.course===port.id;
        if(current){c.strokeStyle='#ffe098';line({x,z},{x:0,z:0});ring(x,z,7,null,'#ffefaa');}
        ring(x,z,large?5.4:3.6,s.log?.has(port.id)?port.ink:'#183249',port.ink,.86);
        if(s.stamps?.has(port.id))ring(x,z,8.3,null,'#ffba57',1.1);
        if(large){c.fillStyle=s.log?.has(port.id)?'#11212c':'#ffecad';c.font='bold 5px sans-serif';c.fillText(i+1,x,z);}
      }
      const home=s.ship.course===uranus.id;
      ring(0,0,home?7:5.4,home?uranus.ink:'#1b505b',uranus.ink);
      c.font='bold 7px serif';c.fillStyle=home?'#183249':'#fff1bd';c.fillText('✦',0,0);return;
    }else if(id==='rainbow'){
      for(let j=0;j<7;j++)ring(0,0,39-j*1.37,null,['#f55a62','#f4884e','#fcd36d','#8ee4b3','#83d0ff','#8094ef','#cc99df'][j],1.3);
      ring(0,2.6*factor,5.35*factor,'#a35842','#ffcb84');ring(-13*factor,-8*factor,6,'#398e87','#ffb1b3');
      ring(-14.5*factor,-9.2*factor,3,'#ff9bb7');ring(mooring.x*factor,mooring.z*factor,3.21,'#ffae49','#fff1ab');
      for(let i=1;i<9;i++)ring(-3-i*.61,-1-i*.42,.46,'#fff7b3');
    }else if(chapter()){
      const a=chapter();let previous;
      for(const [i,p] of routes[id].path.entries()){
        const [x,z]=i===a.order?landmark(a):p,next={x:x*factor,z:z*factor};
        c.strokeStyle='#b99d64';if(previous)line(next,previous);previous=next;
        ring(next.x,next.z,3.7,a.mask&(1<<i)?'#c4fc9d':i===a.order?'#ffbb46':'#657486','#ffeac0');
      }
    }else if(harbor()){
      c.strokeStyle='#cd986b';c.lineWidth=5.48;c.beginPath();
      for(let z=-32;z<=25;z+=.5)c.lineTo(quay(z)*factor,z*factor);c.stroke();
      c.fillStyle='#c9986b';c.fillRect(-10.8,25,21.6,6);
      c.strokeStyle='#89b7c5';c.lineWidth=.7;c.beginPath();c.moveTo(-24,33);c.lineTo(24,33);c.stroke();
      for(const [i,[x,z]] of bells.entries()){
        const ink=harbor().notes.includes(i)?'#d1ff54':'#ffdc81';
        ring(x*factor,z*factor,large?4.2:3,ink);
        if(large){c.fillStyle='#0b2634';c.textAlign='center';c.font='bold 4.7px monospace';c.fillText(i+1,x*factor,z*factor+1.66);}
      }
    }else if(study()?.up){
      ring(0,0,30,'#152934','#edc584');ring(0,-6,9,'#2a564d','#ffcd81');
      ring(stair.x*factor,stair.z*factor,6.5,'#352c33','#f3c876');
      for(let i=-3;i<=3;i++)ring(i*3,25,1.22,'#dfab64');
    }else if(study()){
      c.translate(planX,0);c.scale(planScale,planScale);
      c.fillStyle='#412e27';c.strokeStyle='#efbb66';c.lineWidth=.65;
      c.fillRect(-31,-29,62,58);c.strokeRect(-31,-29,62,58);ring(0,7,16,'#863d29','#e89047');
      c.fillStyle='#51322c';c.fillRect(31,-29,28.6,28);c.strokeStyle='#efbb66';c.strokeRect(31,-29,28.6,28);
      c.fillStyle=study().door.open?'#51322c':'#ffdc76';c.fillRect(30,-26,2,8.7);
      const bx=bed.x*factor,bz=bed.z*factor;
      c.fillStyle='#28577b';c.fillRect(bx-4,bz-6,8,12);c.strokeStyle='#ffce86';c.strokeRect(bx-4,bz-6,8,12);
      c.fillStyle='#ffe0a5';c.fillRect(bx-3,bz+2,6,3);
      for(const [i,s] of stations.entries()){
        const x=s.x*factor,z=s.z*factor,col=study().seen.has(s.key)?'#bdffb4':'#ffca78';
        ring(x,z,large?4.55:3,col);if(large){c.fillStyle='#1c202e';c.textAlign='center';c.font='bold 5px monospace';c.fillText(i+1,x,z+1.73);}
      }
      ring(frame.x*factor,frame.z*factor,2.36,'#fa7784','#ffea99');
      ring(stair.x*factor,stair.z*factor,6.5,'#352c33','#f3c876');ring(0,26,3.3,'#fb7853');
      ring(chair.x*factor,chair.z*factor,large?3.8:2.8,'#52bba1','#ffe2a1');
      if(study().hanging){
        c.fillStyle='#ffedc0';c.fillRect(-7,26,14,6);
        for(const x of [-6,-1.8,2.4]){c.fillStyle='#c56e38';c.fillRect(x,27,3.7,3.7);}
      }
    }else if(voyage())chart(c,voyage(),ring,large);
    else if(story()){
      c.strokeStyle='#bd9552';c.lineWidth=3.2;
      c.beginPath();for(let z=-17;z<=17;z++)c.lineTo(centre(z)*factor,z*factor);c.stroke();
      for(const [x,z,r] of trees)ring(x*factor,z*factor,r*4,'#35605a');
      c.fillStyle='#c98a60';c.fillRect(-8,benchZ*factor-2,16,4);
      moments.forEach(({x,z},i)=>ring(x*factor,z*factor,3.3,i<story().prints.length?'#d1ff54':'#ffbb69','#fff6af'));
    }else if(film){
      c.fillStyle='#ffda8e88';
      for(const [x,z,w,h] of deck)c.fillRect(x*factor,z*factor+offset,w*factor,h*factor);
      for(const x of [-25,25])ring(x*factor,-15*factor+offset,2,'#ffb554');
      ring(0,offset,3.7,'#ffdd86','#fff3bf');
    }else if(id){
      if(climbing){
        c.strokeStyle='#cea267';c.lineWidth=.66;
        const point=q=>({x:q.x*factor,z:q.z*factor+offset});
        for(const [i,p] of trail.entries()){
          if(i)line(point(p),point(trail[i-1]));
          ring(p.x*factor,p.z*factor+offset,p.r*factor,'#ffe6af');
        }
      }else{
        c.save();c.scale(factor,factor);
        c.fillStyle='#56877835';
        if(id==='arles'){c.fillRect(-7.5,-32,15,59);c.fillRect(-29,-16.5,58,9);}
        else if(id==='snow')c.fillRect(-30,-66,60,132);
        else c.fillRect(-51,-66,102,132);
        c.fillStyle='#ffc27d77';
        for(const {x,z,w,d} of buildings[id])if(id!=='arles'||Math.hypot(x,z)<31)c.fillRect(x-w/2,z-d/2,w,d);
        const path=id==='night'||id==='gold';
        c.strokeStyle=path?'#b7934f':'#31808d';c.lineWidth=path?4:width(id)*2;
        if(id!=='arles'){c.beginPath();for(let z=-66;z<=66;z++)c.lineTo(id==='night'?Math.sin(z*.21)*2:id==='gold'?wheatPath(z):channel(id,z),z);c.stroke();}
        if(id==='gold')for(const side of [-1,1])line({x:side*51,z:-58},{x:0,z:10});
        c.strokeStyle='#d8a774';c.lineWidth=4;
        for(const z of crossings[id])line({x:channel(id,z)+13,z},{x:channel(id,z)-13,z});
        c.restore();
        if(departures[id]){
          const {x,z}=departures[id];
          c.save();c.translate(x*factor,z*factor);c.rotate(tau/8);
          c.fillStyle='#ff8956';c.fillRect(-2,-2,4,4);c.restore();
        }
      }
      marks[id].forEach(([a,b],i)=>{
        const x=a*factor,z=b*factor+offset;
        const color=visited.has(stampKey(id,i))?'#d1ff54':'#ffdb86';
        ring(x,z,large?4.1:2.6,large?'#132839':color,color,.44);
        if(large){c.fillStyle=color;c.textAlign='center';c.font='bold 4px monospace';c.textBaseline='middle';c.fillText(i+1,x,z+.2);}
      });
    }else{
      c.strokeStyle='#466b68';c.lineWidth=3.1;
      spokes.forEach(a=>line(polar(a,a?24:34)));line(wheel,polar(wheel.angle,24));line(studio,polar(studio.angle,24));line(lakeside,polar(lakeside.angle,24));
      for(const h of houses)line(h,polar(h.angle,24));
      line({x:8.32,z:-29.5},{x:0,z:-29.5});line(projects[8],polar(musicRoom.angle,28));
      ring(0,0,24,null,'#59817a',4);ring(0,0,9,'#466b68','#e5be79');
      c.fillStyle='#ffdc98';c.font='bold 3.8px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('N',0,-40);
      markers.forEach((s,i)=>{
        const {x,z}=positions[i],ink=found.has(s.id)?'#d1ff54':s.color??'#ffda93';
        ring(x,z,large?4.35:2.5,large?'#122b32':ink,ink,.36);
        if(large) {c.fillStyle=ink;c.font=`bold ${s.number||s===studio?3.4:5.6}px sans-serif`;c.fillText(s.number??symbols.get(s),x,z+.26);}
      });
    }
    const view=harbor()&&aboard(harbor())?{x:Math.max(-19,player.x),z:29,angle:player.angle}:study()?.focus?.view??eye();
    c.save();c.translate(id?view.x*factor:view.x,id?view.z*factor+offset:Math.max(-39,view.z));c.rotate(view.angle);
    c.fillStyle='#caff5b57';c.beginPath();c.moveTo(0,0);c.arc(0,0,11,-2.27,-.87);c.closePath();c.fill();
    c.beginPath();c.moveTo(0,-4.3);c.lineTo(-2.66,2.7);c.lineTo(0,1.55);c.lineTo(2.66,2.7);c.closePath();
    c.strokeStyle='#101911';c.lineWidth=1.2;c.stroke();c.fillStyle='#d1ff54';c.fill();c.restore();
  };
  canvas.onclick=e=>{
    const b=canvas.getBoundingClientRect();let x=(e.clientX-b.left)*90/b.width-45,z=(e.clientY-b.top)*90/b.height-45;
    if(player.realm==='rainbow'){
      if(sea().ship){
        const i=ports.findIndex((v,j)=>{const [a,b]=orbit(j,28);return Math.hypot(a-x,b-z)<9;});
        if(i>=0)boardKing(ports[i].id);
        else if(Math.hypot(x,z)<10)boardKing(uranus.id);
      }else if(Math.hypot(x-mooring.x,z-mooring.z)<8)boardKing();
      else moveAshore(Math.hypot(x+13,z+8)<9?grove:strand);
      return;
    }
    if(study()){
      if(study().up){
        if(Math.abs(x)<13&&Math.abs(z-25)<6)enter('cabinet');
        else if(Math.hypot(x,z+6)<10)enter('loft');
        else if(Math.hypot(x-stair.x*roomScale,z-stair.z*roomScale)<7)walkTo(hearth);
        return;
      }
      x=(x-planX)/planScale;z/=planScale;
      if(Math.hypot(x-frame.x*roomScale,z-frame.z*roomScale)<3.57){walkTo(byFrame);return;}
      if(x>=28&&x<34&&z< -16){walkTo(threshold);return;}
      if(x>=34&&x<=60&&z>=-29&&z<0&&Math.hypot(x-31,z+3)>5.4){walkTo(bedside);return;}
      if(Math.hypot(x-stair.x*roomScale,z-stair.z*roomScale)<7){upstairs();return;}
      if(study().hanging&&Math.abs(x)<8&&Math.abs(z-29)<4){walkTo(printPose);return;}
      if(Math.hypot(x,z-26)<4){walkTo(hearth);return;}
      if(Math.hypot(x-chair.x*roomScale,z-chair.z*roomScale)<5.4){takeChair();return;}
      const s=stations.find(q=>Math.hypot(x-q.x*roomScale,z-q.z*roomScale)<5.4);
      if(s)walkTo(s);return;
    }
    if(player.realm)return;
    const i=positions.findIndex(p=>Math.hypot(p.x-x,p.z-z)<5);if(i>=0)travel(markers[i]);
  };
  const refresh=()=>{
    show(canvas,true);const list=$('#stops');list.replaceChildren();
    const id=player.realm;
    const film=onFilm(id);
    if(id==='rainbow'){
      const s=sea();
      window.siteI18n.setText($('.map-copy h2'),s.ship?'game.kingChart':'game.rainbow');
      window.siteI18n.setText($('.map-copy p'),s.ship?'game.chartHelp':'game.isleHelp');canvas.style.cursor='pointer';
      if(s.log?.size)$('.map-copy p').append('　✦ '+t('game.passReady'));
      if(s.ship)for(const [i,{id}] of ports.entries()){
        const btn=document.createElement('button'),lit=s.log?.has(id);
        btn.classList.toggle('found',!!lit);btn.textContent=`${i+1}　${t('game.port_'+id)} ${lit?'✦':'↗'}`;
        if(s.stamps?.has(id)){const seal=document.createElement('b');seal.textContent=' ✧ '+t('game.stamp_'+id);btn.append(seal);}
        btn.onclick=()=>boardKing(id);list.append(btn);
      }
      if(s.ship){
        const house=document.createElement('button');house.textContent='✦　'+t('game.port_uranus');
        house.style.color=uranus.ink;house.onclick=()=>boardKing(uranus.id);list.append(house);
      }
      const home=s.ship?[['kingHome',()=>moveAshore(strand)]]:
        [['boardKing',()=>boardKing()],['jetty',()=>moveAshore(strand)],['grove',()=>moveAshore(grove)]];
      for(const [key,cb] of [...home,['returnPrint',returnToPrint]]){
        const btn=document.createElement('button');btn.textContent=t('game.'+key)+' ↗';btn.onclick=cb;list.append(btn);
      }
      return;
    }
    if(harbor()){
      const r=harbor();canvas.style.cursor='default';
      window.siteI18n.setText($('.map-copy h2'),'game.rouge');
      window.siteI18n.setText($('.map-copy p'),'game.rougeHelp');
      for(const [i,[,,key]] of bells.entries()){
        const row=document.createElement('div'),hit=r.notes.includes(i);
        row.className='seal'+(hit?' found':'');row.textContent=`${hit?'✦':i+1}　${t('game.'+key)}`;
        if(!hit&&visited.has(stampKey('rouge',i))){
          const label=document.createElement('small');label.textContent=t('game.pastBell');row.append(label);
        }
        list.append(row);
      }
      for(const [key,cb] of [['harbourAgain',()=>enter('rouge')],[r.studio?'returnStudio':'studioLink',()=>visitStudio()],['homePark',()=>enter(null)]]){
        const btn=document.createElement('button');btn.textContent=t('game.'+key)+' ↗';btn.onclick=cb;list.append(btn);
      }
      return;
    }
    if(voyage()){canvas.style.cursor='default';logbook(voyage(),list,()=>beginVoyage(),leaveBay,()=>visitStudio());return;}
    if(study()){
      window.siteI18n.setText($('.map-copy h2'),study().up?'game.loft':'game.studio');
      window.siteI18n.setText($('.map-copy p'),study().up?'game.shelfHelp':'game.studioHelp');canvas.style.cursor='pointer';
      function row(label,cb){const btn=document.createElement('button');btn.textContent=label;btn.onclick=cb;list.append(btn);}
      for(const [i,s] of stations.entries())row((study().seen.has(s.key)?'✦':i+1)+'　'+t('game.'+s.key),()=>walkTo(s));
      row('✧　'+t('game.frameDoor'),()=>walkTo(byFrame));
      row('☾　'+t('game.armchair'),takeChair);
      row('♨　'+t('game.hearth'),()=>walkTo(hearth));row('✧　'+t('game.loft'),study().up?()=>enter('loft'):upstairs);
      row('✦　'+t('game.cabinet'),()=>enter('cabinet'));
      row('☽　'+t('game.bedroomDoor'),()=>walkTo(threshold));row('☾　'+t('game.bedroom'),()=>walkTo(bedside));
      row(t('game.swapPrint'),()=>changePrint(false));row(t('game.defaultPrint'),()=>changePrint(true));
      if(study().hanging)row('IX　'+t('game.dawnAlbum'),()=>walkTo(printPose));
      row(t('game.studioDoor'),()=>walkTo());row(t('game.daybreakTrip')+' ↗',nightTrain);row(t('game.voyageOut')+' ↗',()=>beginVoyage());row(t('game.homePark')+' ↗',()=>enter(null));
      return;
    }
    if(story()){
      window.siteI18n.setText($('.map-copy h2'),'game.cat');
      window.siteI18n.setText($('.map-copy p'),'game.catHelp');canvas.style.cursor='default';
      for(const [i,m] of moments.entries()){
        const row=document.createElement('div'),hit=i<story().prints.length;
        row.className='seal'+(hit?' found':'');row.textContent=`${hit?'✦':i+1}　${t('photograph.'+m.stem)}`;list.append(row);
      }
      for(const [key,cb] of [['catAgain',replayCat],[story().wall?'toWall':'catBack',returnAfternoon]]){
        const btn=document.createElement('button');btn.textContent=t('game.'+key)+' ↗';btn.onclick=cb;list.append(btn);
      }
      return;
    }
    if(film){
      window.siteI18n.setText($('.map-copy h2'),'game.afterlight');
      window.siteI18n.setText($('.map-copy p'),'game.filmHelp');
      canvas.style.cursor='default';
      for(const frame of coastRoll){
        const btn=document.createElement('button');
        btn.textContent=(negatives.has(frame.id)?'✦　':'◇　')+t('photograph.'+frame.stem);
        btn.onclick=()=>enter(frame.id);list.append(btn);
      }
      for(const [key,cb] of [['toWall',toWall],['homePark',()=>enter(null)]]){
        const btn=document.createElement('button');btn.textContent=t('game.'+key)+' ↗';btn.onclick=cb;list.append(btn);
      }
      return;
    }
    window.siteI18n.setText($('.map-copy h2'),'game.'+(id||'map'));
    window.siteI18n.setText($('.map-copy p'),id==='fuji'?'game.fujiHelp':id?'game.discover':'game.help');
    canvas.style.cursor=id?'default':'pointer';
    if(id){
      for(const [i,[,,key]] of marks[id].entries()){
        const row=document.createElement('div'),hit=visited.has(stampKey(id,i));
        row.className='seal'+(hit?' found':'');row.textContent=`${hit?'✦':i+1}　${t('game.'+key)}`;
        list.append(row);
      }
      for(const [key,cb] of [['homePoint',()=>enter(id)],['homePark',()=>enter(null)]]){
        const btn=document.createElement('button');btn.textContent=t('game.'+key)+' ↗';btn.onclick=cb;list.append(btn);
      }
      return;
    }
    for(const s of [...destinations,...houses]) {
      const btn=document.createElement('button'),number=document.createElement('b');
      const collected=found.has(s.id);btn.classList.toggle('found',collected);number.textContent=collected?'✦':s.number??symbols.get(s);
      btn.append(number,name(s));btn.onclick=()=>travel(s);list.append(btn);
    }
  };
  return {refresh,paint:()=>show(mini,false)};
}

let release;
export function chime(i,context){
  const osc=context.createOscillator(),gain=context.createGain(),now=context.currentTime;
  osc.type='triangle';osc.frequency.value=261.626*2**([0,2,4,5,7,9,11][i]/12);
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.21,now+.013);gain.gain.exponentialRampToValueAtTime(.0001,now+1.12);
  osc.connect(gain).connect(context.destination);osc.start();osc.stop(now+1.14);
}
function play(i,state){
  const audio=state.music?.();
  if(audio)chime(i,audio);
  clearTimeout(release);state.key=i;state.soloUntil=performance.now()+1400;
  const buttons=[...document.querySelectorAll('#toy button')];
  buttons.forEach((b,j)=>b.classList.toggle('on',j===i));
  release=setTimeout(()=>{state.key=null;buttons[i]?.classList.remove('on');},260);
}
const toggles={hero:['race','race','fold'],pcb:['spread','spread','join'],drone:['fly','launch','land'],laser:['fast','scan','slow']};
export function guideCard(site,state,now,enter,{challenge,adjustSky,launch,rest,beginVoyage,visitStudio,travel}) {
  const toy=$('#toy');toy.replaceChildren();
  $('#card small').textContent=site.number?`✦  ${site.number}  /  10  ·  ${t('game.stars')}`:'∞  /  LUMEN PARK';
  $('#card h2').textContent=name(site);$('#card p').textContent=t(site.summary??'game.heroText');
  const add=(tag,text='')=>{const el=document.createElement(tag);el.textContent=text;toy.append(el);return el;};
  const button=(title,action,cls='primary')=>{const el=add('button',title);el.className=cls;el.onclick=action;return el;};
  const id=site.id;
  $('#liner').hidden=!site.number;
  if(site.number){
    $('#liner strong').textContent=t('game.track_'+id);
    $('#liner div span').textContent=t('game.liner_'+id);
    $('#next-island').onclick=()=>travel(projects[Number(site.number)%projects.length]);
  }
  if(toggles[id]) {
    const [key,a,b]=toggles[id],label=()=>t('game.'+(state[key]?b:a));
    const btn=button(label(),()=>{state[key]=!state[key];btn.textContent=label();if(id==='drone'&&state.fly)state.music?.accent(id);});
  } else if(id==='signal') {
    const out=add('label'),plot=add('canvas'),input=add('input');
    plot.width=500;plot.height=122;plot.style.width='100%';
    input.type='range';input.min=initialKd;input.max=4;input.step=.1;input.value=state.kd??initialKd;
    input.id='kd';out.htmlFor='kd';
    input.oninput=()=>{
      state.kd=Number(input.value);
      const {samples,overshoot}=simulateResponse(state.kd);
      out.textContent=`Kd ${state.kd.toFixed(1)}   ·   ${t('home.scopeOvershoot')} ${overshoot.toFixed(1)}%`;
      const c=plot.getContext('2d');c.clearRect(0,0,500,122);c.fillStyle='#d0ccc188';c.fillRect(0,47,500,2);
      c.strokeStyle='#d1ff54';c.lineWidth=3;c.beginPath();samples.forEach((v,i)=>c.lineTo(i*500/(samples.length-1),118-v*70));c.stroke();
    };input.oninput();
  } else if(id==='knowledge') {
    const label=add('label',t('game.memo')),field=add('input'),out=add('output',state.entry??t('game.sample'));
    field.maxLength=80;field.value=state.draft??'';field.placeholder=t('game.sample');field.id='entry';label.htmlFor='entry';
    field.oninput=()=>{state.draft=field.value;};
    button(t('game.save'),()=>{if(field.value.trim()){out.textContent=state.entry=field.value.trim();state.music?.accent(id);}});
    button(t('game.remove'),()=>{out.textContent=state.entry=state.draft=field.value='';},'glass');
  } else if(id==='ship') button(t('game.sonar'),()=>{state.pulse=now();state.music?.accent(id);});
  else if(id==='culture')button(t('game.dye'),()=>{state.dye=(state.dye+1)%4;});
  else if(id==='web')button(t('game.finale'),()=>{state.flight=now();state.music?.accent(id);});
  else if(id==='piano'){
    add('label',t('game.pianoPlay'));
    Array.from('CDEFGAB',(letter,i)=>button(letter,()=>play(i,state),'ivory'));
    button('♪　'+t('game.musicRoom')+' ↗',()=>travel(musicRoom),'journey-link');
  }
  const annex={ship:'survey',drone:'delivery',pcb:'copper',knowledge:'archive'}[id];
  if(annex)button(t('game.'+annex)+' ↗',()=>enter(annex),'journey-link');
  if(id==='web'||id==='knowledge')button('XI　'+t('game.studioLink')+' ↗',()=>visitStudio(),'journey-link');
  if(id==='ship'||id==='drone')button(t('game.voyageLink')+' ↗',()=>beginVoyage(),'journey-link');
  if(id==='ship')button(t('game.lakeLink')+' ↗',()=>rest(),'journey-link');
  if(id==='clock')button(t('game.clockwork')+' ↗',adjustSky);
  if(id==='signal'||id==='pcb')button(t('game.labLink')+' ↗',()=>challenge('lab'),'journey-link');
  if(id==='hero')button('∞　'+t('game.orbit')+' ↗',()=>challenge('orbit'),'journey-link');
  if(id==='drone')button(t('game.flightLink')+' ↗',()=>launch(),'journey-link');
  if(doors[id])button(`${t('game.enterPainting')} · ${t('game.'+doors[id])} ↗`,()=>enter(doors[id]),'journey-link');
}
