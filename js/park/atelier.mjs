import {frameArt} from './picture.mjs';
import {cabinet} from './library.mjs';
import {ocular} from './ocular.mjs';
import {garret} from './garret.mjs';
import {stair} from './spiral.mjs';
import * as T from 'three';
import {group,mesh,workshop,sign,lights,paint,basic,print,random,updateSign} from './art.mjs';
import {oak,ebony,walnut,brass,paper,pine,observatory,wood,fern,bindery} from './joinery.mjs';
import {nightTrain,signalGarden} from './signal-garden.mjs';
import {signature} from './postcard.mjs';
import {photos} from './plan.mjs';
import {bedroom} from './bedroom.mjs';
import {bed,tea,lamp,weatherAt,inBedroom} from './evening.mjs';
import {parlour,vapour} from './parlour.mjs';
import {windowWeather} from './window-weather.mjs';
import {calico} from './lakeside.mjs';
import {track,morph} from './study.mjs';

const t=k=>window.siteI18n.t(k),word=k=>t('game.'+k);
function line(c,text,x,y,size,color,width=692,align='left'){
  c.fillStyle=color;c.font=`600 ${size}px "Microsoft YaHei", system-ui, sans-serif`;c.textAlign=align;c.fillText(text,x,y,width);
}
function tag(c,w,h,text){
  c.fillStyle='#10262c';c.fillRect(0,0,w,h);c.lineWidth=5;c.strokeStyle='#d69550';c.strokeRect(8,8,w-16,h-16);
  line(c,text,w/2,h*.67,h*.43,paper,w-61,'center');
}
function bench(scene){
  const b=workshop(scene),rng=random(2982),z=-2.64;
  // Rosewood, with a green felt inlay and a miniature figure-eight test bed.
  for(const side of [-1,1]){
    const x=2.16*side;
    b.add('box',walnut,x,.51,z,1.02,.98,1.55);
    for(let i=0;i<3;i++){
      b.add('box',oak,x,.245+i*.286,z+.82,.93,.249,.081);
      b.add('box',brass,x,.245+i*.286,z+.89,.32,.052,.08);
    }
  }
  b.add('box',ebony,0,.96,z,5.52,.25,1.91);b.add('box',brass,0,1.01,z,5.54,.02,1.93);
  mesh(scene,new T.PlaneGeometry(5.52,1.91),basic(wood(1024,384,847)),0,1.087,z,-Math.PI/2);
  const circuit=paint(1024,512,(c,w,h)=>{
    c.fillStyle='#123334';c.fillRect(0,0,w,h);c.fillStyle='#396464';
    for(let i=0;i<w;i+=21)for(let j=0;j<h;j+=21)c.fillRect(i,j,2,2);
    c.strokeStyle='#bb924e';c.lineWidth=3;c.strokeRect(7,7,w-14,h-14);
    line(c,'01    /    CCD',42,50,21,paper);line(c,'C    +    PID',w-38,h-28,21,paper,184,'right');
  });
  mesh(scene,new T.PlaneGeometry(2.25,1.125),basic(circuit),0,1.093,-2.33,-Math.PI/2);
  // Two ribbons instead of re-uploading a half-megapixel canvas at 60 Hz.
  const rails=[['#081521',.081],['#86f8d5',.009]].map(([color,width],j)=>{
    const geometry=new T.PlaneGeometry(1,1,1,168);
    const rail=mesh(scene,geometry,new T.MeshBasicMaterial({color,side:T.DoubleSide}),0,1.095+j*.001,-2.33);
    rail.frustumCulled=false;
    return {points:geometry.attributes.position,width,ink:rail.material.color};
  });
  const tail=lights(scene,Array.from({length:27},(_,i)=>[0,0,0,.17*(1-i/27),'#ffb44a']));
  tail.frustumCulled=false;
  const car=group(scene),model=workshop(car);
  model.add('box','#187474',0,.052,0,.129,.047,.234);
  model.add('box','#ee4926',0,.097,-.026,.106,.049,.126);
  model.add('box',ebony,0,.073,.086,.174,.034,.042);
  for(const side of [-1,1]){
    for(const a of [-.079,.077])model.add('post',ebony,.079*side,.043,a,.041,.038,.041,0,0,Math.PI/2);
    model.bulb(.041*side,.074,.112,.013,.215,'#50eaea');
    model.add('box',paper,.026*side,.124,-.023,.011,.008,.126);
  }
  model.finish();
  b.add('box',ebony,0,1.34,-3.24,.093,.44,.075);
  b.add('box',pine,0,1.83,-3.24,1.75,.957,.12);
  b.add('box',brass,0,1.83,-3.183,1.68,.87,.036);
  const display=sign(scene,0,1.83,-3.15,1.64,.827,()=>{});
  const cursor=lights(scene,[[0,0,0,.22,'#7affb2']]);
  // Green banker's lamp, a pencup, the field notebooks and a familiar guest.
  b.add('circle',brass,-1.71,1.14,z,.246,.094,.246);
  b.rod(brass,.034,[-1.71,1.14,z],[-1.71,1.93,z]);
  b.rod(brass,.033,[-1.71,1.93,z],[-1.43,1.93,z+.27]);
  b.add('post','#177458',-1.43,1.99,z+.27,.202,.62,.202,0,0,Math.PI/2);
  for(const s of [-1,1])b.add('post',brass,-1.43+s*.31,1.99,z+.27,.212,.044,.212,0,0,Math.PI/2);
  b.bulb(-1.43,1.82,z+.27,.113,2.14);
  for(let i=0;i<4;i++){
    const x=1.31,y=1.122+i*.071,angle=.23*i;
    b.add('box',i%2?pine:walnut,x,y,-2.77,.42,.067,.59,angle);
    b.add('box',paper,x,y,-2.77,.425,.049,.595,angle);
  }
  bindery(b,rng,-1.94,1.09,-3.16,10);
  b.add('post',paper,1.41,1.233,-2.03,.121,.286,.121);b.add('post',ebony,1.41,1.38,-2.03,.106,.012,.106);
  mesh(scene,new T.TorusGeometry(.081,.019,6,22),new T.MeshLambertMaterial({color:paper}),1.536,1.24,-2.03);
  fern(b,-2.33,1.09,-2.13,.55);b.finish();
  const shadow=basic(paint(96,96,c=>{
    const edge=c.createRadialGradient(48,48,7,48,48,48);
    edge.addColorStop(0,'#1e0e12e6');edge.addColorStop(1,'#1e0e1200');c.fillStyle=edge;c.fillRect(0,0,96,96);
  }),{transparent:true,depthWrite:false});
  for(const [x,z,w,d] of [[1.43,-2.04,.63,.52],[1.33,-2.69,1.06,.96],[-1.8,-2.65,.88,.83],[-2.32,-2.14,.78,.63],[2.12,-2.47,1.03,.98]]){
    mesh(scene,new T.PlaneGeometry(w,d),shadow,x,1.089,z,-Math.PI/2);
  }
  mesh(car,new T.PlaneGeometry(.29,.39),shadow,0,.002,0,-Math.PI/2);
  const cat=group(scene,2.11,1.09,-2.47,-.64),watch=calico(cat,true),steam=vapour(scene,1.41,1.396,-2.03,52);
  const sparks=Array.from({length:84},(_,i)=>{
    const a=i/84*Math.PI*2;
    return [.225*Math.sin(a)**3,.94+.014*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),.103,.114,i%3?'#ff512e':'#ffca6e'];
  });
  const love=lights(cat,sparks);
  const ink=new T.Line(new T.BufferGeometry().setFromPoints(sparks.map(([x,y,z])=>new T.Vector3(x,y,z))),new T.LineBasicMaterial({color:0xffab67}));
  love.add(ink);
  let run,bend,heart,resting;
  return (room,time,reduced,translate,visitor)=>{
    const age=room.run==null?0:time-room.run,m=morph(room,time);
    if(bend!==m){
      bend=m;
      for(const {points,width,ink} of rails){
        if(width<.01)ink.setRGB(.23+.77*m,.95-.72*m,.68-.43*m);
        for(let i=0;i<=168;i++){
          const p=track(i/168,m),dx=width*Math.cos(p.angle),dz=width*Math.sin(p.angle);
          points.setXYZ(i*2,p.x-dx,0,p.z+dz);points.setXYZ(i*2+1,p.x+dx,0,p.z-dz);
        }
        points.needsUpdate=true;
      }
    }
    if(run!==room.run||heart!==room.heart||translate||resting!==!!room.seat){
      resting=!!room.seat;cursor.visible=!resting;
      run=room.run;heart=room.heart;
      updateSign(display,(c,w,h)=>{
        c.fillStyle='#0a1d28';c.fillRect(0,0,w,h);
        if(resting){
          // The work screen sleeps when its owner does.
          c.save();c.translate(81,99);c.scale(2.54,2.54);c.lineCap='round';
          c.shadowColor='#ffae49';c.shadowBlur=24;c.strokeStyle='#ffe493';signature(c);c.restore();return;
        }
        line(c,word('bench'),39,62,40,'#9ef1d7');line(c,run==null?'○   IDLE':'●   RUN',w-38,62,24,'#f3c572',180,'right');
        const code=['line = center(ccd_l, ccd_r);','error = target - line;','steer(pid(error));'];
        for(let i=0;i<3;i++)line(c,code[i],39,140+i*54,33,i===2?'#f8ae70':'#c3dfec');
        c.beginPath();c.lineWidth=3;c.strokeStyle='#57dac5';for(let i=0;i<=600;i++){const p=track(i/600,Number(heart));c.lineTo(55+i*1.1,313-p.x*46);}c.stroke();
      });
    }
    const u=reduced?(run==null?0:.29):age/5.6%1,p=track(u,m);
    const trace=tail.geometry.attributes.position;
    for(let i=0;i<trace.count;i++){
      const q=track(u-.018-i*.0026,m);trace.setXYZ(i,q.x,1.11,q.z-2.33);
    }
    trace.needsUpdate=true;tail.visible=room.run!=null;
    cursor.position.set(-.82+(55+u*660)*1.64/768,1.83+.413-(313-track(u,Number(heart)).x*46)*1.64/768,-3.12);
    car.position.set(p.x,1.097,p.z-2.33);car.rotation.y=p.angle;
    const seat=room.seat,ageOfCall=seat?.call==null?-10:time-seat.call;
    // One calico: from desk to tea table, or from window seat to quilt.
    const k=ageOfCall<0?0:reduced?1:T.MathUtils.smoothstep(ageOfCall,.14,1.27);
    const pet=seat?time-seat.pet:10;
    if(inBedroom(visitor)){
      cat.position.set(7.86+(bed.x-.51-7.86)*k,.747+.066*k+.87*Math.sin(k*Math.PI),-5.21+(bed.z-.75+5.21)*k);
      cat.rotation.y=.43;cat.scale.setScalar(.81-.04*k);
    }else{
      cat.position.set(2.11+(tea.x-.22-2.11)*k,1.09-.18*k+.87*Math.sin(k*Math.PI),-2.47+(tea.z+2.32)*k);
      cat.rotation.y=-.64+k*.57;cat.scale.setScalar(1-.23*k);
    }
    cat.rotation.z=reduced?0:pet<1.2?.16*Math.sin(pet*Math.PI/1.2):0;
    love.visible=pet<2.25;love.position.y=reduced?.21:.11+pet*.182;
    const drawn=reduced?84:Math.min(84,Math.floor(pet*140));
    ink.geometry.setDrawRange(0,drawn);love.geometry.setDrawRange(0,drawn);
    steam(reduced?0:time);watch(time,seat?.call!=null?Math.max(seat.call,seat.pet):room.run??-10,reduced,k===1);
  };
}
function westWall(scene){
  const root=group(scene,-5.92,0,-.62,Math.PI/2),b=workshop(root),rng=random(980);
  b.add('box',walnut,0,1.85,.16,4.02,3.7,.62);
  for(let j=0;j<6;j++)for(let i=-3;i<=3;i++){
    const x=i*.551,y=.38+j*.494;
    if(j>0&&j<5&&Math.abs(i)<3)continue;
    b.add('box',i%2?oak:'#ae532c',x,y,.51,.508,.455,.26);
    b.add('box',brass,x,y+.069,.66,.314,.119,.04);b.add('box',paper,x,y+.069,.689,.269,.073,.032);
    b.add('orb',brass,x,y-.103,.702,.07,.047,.07);
  }
  for(const y of [.082,3.14,3.68])b.add('box',oak,0,y,.39,4.26,.139,.86);
  bindery(b,rng,0,3.21,.54,32);
  b.add('box',pine,0,1.63,.49,2.66,1.93,.34);
  b.add('box',brass,0,1.63,.67,2.56,1.81,.064);b.finish();
  const card=sign(root,0,1.63,.717,2.484,1.746,()=>{});
  // The cabinet becomes a lightbox after hours. Keep only three small prints.
  const slides=[];
  let shown;
  return (room,time,reduced,translate)=>{
    card.visible=!room.seat;
    if(room.seat&&!slides[room.weather]){
      const photo=photos[[2,7,8][room.weather]],map=print(photo.thumbnail,512);
      map.repeat.y=(photo.width/photo.height)*1.746/2.484;map.offset.y=(1-map.repeat.y)*.5;
      slides[room.weather]=mesh(root,card.geometry,basic(map),0,1.63,.717);
    }
    slides.forEach((slide,i)=>{slide.visible=!!room.seat&&room.weather===i;});
    if(room.page!==shown||translate){
      shown=room.page;
      updateSign(card,(c,w,h)=>{
        c.fillStyle='#f4e2bb';c.fillRect(0,0,w,h);
        for(let y=195;y<h;y+=62){c.fillStyle='#96653239';c.fillRect(0,y,w,2);}
        c.fillStyle='#164343';c.fillRect(0,0,w,103);
        line(c,word('catalog'),36,65,42,paper);line(c,'0'+(shown+1)+'   /   03',724,64,26,'#a3e0cd',194,'right');
        line(c,t('home.noteQuestion'),44,173,36,ebony);
        line(c,shown===2?t('home.noteEmpty'):shown?word('amended'):t('home.noteExample'),44,237,33,pine);
        c.save();c.translate(538,342);c.rotate(-.132);c.lineWidth=5;c.strokeStyle='#ac3c24';c.strokeRect(-142,-44,281,82);
        line(c,t('home.note'+['Add','Edit','Delete'][shown]),0,10,32,'#ac3c24',254,'center');c.restore();
        line(c,'CHARLES   /   KB—004',43,410,20,walnut);line(c,t('home.noteSample'),43,485,25,walnut);
      });
    }
    const f=T.MathUtils.smoothstep(time-room.flipped,0,.54);
    card.position.y=1.63+(reduced?0:(1-f)*.27);card.rotation.z=reduced?0:.063*(1-f);
  };
}
function eastWall(scene,chart){
  const root=group(scene,5.92,0,-.62,-Math.PI/2),b=workshop(root);
  for(const [w,d,z,c] of [[3.71,.28,.19,ebony],[3.62,.09,.39,brass],[3.55,.054,.46,walnut],[3.38,.043,.51,paper]])b.add('box',c,0,2.03,z,w,w-1.06,d);
  mesh(root,new T.PlaneGeometry(3.14,3.14/1.5),basic(print(chart||'docs/readme/park-chart.webp',1680,undefined,'docs/readme/park-chart.webp')),0,2.03,.538);
  for(const s of [-1,1]){
    b.rod(brass,.026,[s*.86,3.51,.21],[s*.86,3.51,.84]);b.bulb(s*.86,3.4,.84,.045,.93);
  }
  b.add('box',brass,0,3.52,.84,2.46,.13,.16);b.add('box',oak,0,.45,.34,3.99,.74,.61);b.finish();
  const label=sign(root,0,.489,.66,2.68,.33,()=>{});
  return (room,time,reduced,translate)=>{
    label.visible=room.focus?.key!=='wallChart';
    if(translate)updateSign(label,(c,w,h)=>tag(c,w,h,word(chart?'yourChart':'proofChart')));
  };
}
// The south door only becomes a picture wall after a completed harbour walk.
function overDoor(scene,photo){
  const frame=group(scene,0,4.67,4.95,Math.PI),b=workshop(frame);
  for(const [w,h,z,ink] of [[4.46,2.36,0,ebony],[4.37,2.26,.094,brass],[4.32,2.21,.12,walnut],[4.15,2.04,.14,paper]])
    b.add('box',ink,0,0,z,w,h,.138);
  mesh(frame,new T.PlaneGeometry(4,4/2.16),basic(print(photo,1600)),0,0,.217);
  for(const x of [-1.56,1.56]){
    b.rod(brass,.018,[x,1.16,0],[x,2.39,0]);b.rod(brass,.026,[x,1.26,0],[x,1.26,.53]);
    b.bulb(x,1.21,.53,.063,.94);
  }
  b.add('box',brass,0,1.3,.53,3.52,.14,.14);b.finish();
}
export function atelier(scene){
  const attic=garret(scene),sideRoom=bedroom(scene);let lens;
  scene.background=new T.Color('#0e2040');
  const train=nightTrain(scene),clock=observatory(scene),grow=signalGarden(scene);
  const photo=frameArt(scene),desk=bench(scene),shelf=westWall(scene),corner=parlour(scene),weather=windowWeather(scene);
  const readingLamp=new T.PointLight(0xffa345,3.6,4.6);readingLamp.position.set(lamp.x,1.56,lamp.z);scene.add(readingLamp);
  scene.add(new T.HemisphereLight(0xffd7c8,0xb98995,1.26));
  const moon=new T.DirectionalLight(0x88cfff,1.81);moon.position.set(-1,6,-5);scene.add(moon);
  for(const [x,y,z,power] of [[-1.36,1.77,-2.14,3.24],[-2.86,3,1.2,19],[2.38,4,-.47,24],[.2,4.4,3.37,15]]){
    const lamp=new T.PointLight(0xffab57,power,8);lamp.position.set(x,y,z);scene.add(lamp);
  }
  const wash=new T.PointLight(0x46e2ff,0,11);wash.position.set(0,2.8,-5.27);scene.add(wash);
  let east,lang,showCabinet;
  return (renderer,cam,p,state,time,dt,bob,reduced)=>{
    const room=state.study,translate=lang!==document.documentElement.lang;
    lang=document.documentElement.lang;
    if(!east){
      east=eastWall(scene,state.chart);
      if(room.hanging)overDoor(scene,room.hanging);
    }
    for(const update of [desk,shelf,east,photo])update(room,time,reduced,translate,p);
    const t=reduced?0:time-room.since;
    const age=room.revealed==null?-1:reduced?10:time-room.revealed;
    const {rain,snow}=weatherAt(room,time,reduced);
    const inBed=!!room.seat?.quilt,covered=sideRoom(room,p,time,reduced);
    attic(room,t);
    if(room.up||room.climb)showCabinet??=cabinet(scene,state.journal.kept);
    showCabinet?.(p,room,t);
    corner(t,dt,room,!reduced&&!!state.music?.());weather(t,rain,snow);
    moon.intensity=1.81-rain*.85+snow*.82;
    readingLamp.intensity=3.6+1.41*rain+.8*snow;
    clock(t);train(t);grow(age);wash.intensity=42*T.MathUtils.smoothstep(age,1,5.6);
    const view=room.focus?.view,blend=view?(reduced?1:T.MathUtils.smoothstep(time-room.turn,0,.89)):0;
    const mix=k=>T.MathUtils.lerp(p[k],view?.[k]??p[k],blend);
    const entry=reduced||room.atFrame||p.x>3||room.up||room.climb||room.seat||room.seen.size||room.hanging?0:1-T.MathUtils.smoothstep(t,0,2.42);
    const sinking=inBed&&!reduced?1-T.MathUtils.smoothstep(time-room.seat.since,0,1.55):0;
    const height=(room.climb?.height??(room.up?stair.h:0))+1.62+bob+(room.focus?.key==='bench'?.67*blend:0);
    const restHeight=inBed?1.327+.28*sinking-.145*covered:1.26;
    cam.position.set(mix('x'),room.seat?restHeight:height,mix('z')+entry*.62-.39*sinking);
    const turn=(view?.angle??p.angle)-p.angle;
    // Keep the cat inside the narrow portrait frame without changing input angles.
    const crop=room.seat ? (inBed?-.084:.22)*(1-T.MathUtils.smoothstep(cam.aspect,.57,1.22)):0;
    cam.rotation.set(mix('pitch')+.096*entry-.29*sinking,-p.angle-crop-blend*Math.atan2(Math.sin(turn),Math.cos(turn)),0,'YXZ');
    const focusZoom=Math.min(1.02,Math.tan(cam.fov*Math.PI/360)*1.42);
    const portraitZoom=.92-(room.up?.11*T.MathUtils.smoothstep(-Math.cos(p.angle),.25,.97):0);
    const zoom=inBed?(cam.aspect<1?.82:cam.fov/70):room.seat?(cam.aspect<1?.82:1.06):T.MathUtils.lerp(cam.aspect<1?portraitZoom:Math.min(1.36,cam.fov/49),Math.min(focusZoom,cam.aspect*.99),blend);
    if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix();}
    if(room.eye!=null)lens??=ocular(scene);
    lens?.(cam,room,time,reduced);
    renderer.render(scene,cam);return true;
  };
}
