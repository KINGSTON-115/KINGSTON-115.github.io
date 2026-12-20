import * as T from 'three';
import {enamelBands} from './enamel.mjs';
import {lastFrame} from './return-flight.mjs';
import {cityPrints} from './routes.mjs';
import {printDoor} from '../exhibition.mjs';
import { group,mesh,workshop,paint,basic,print,sign,updateSign,tau } from './art.mjs';
import { exhibits,plaza,distance,photos,photoGrid,backWall,bays } from './plan.mjs';
import { createModel } from '../spatial-models.js';

const halo='#ffc575',teal='#123744',edge='!#ffe1a0';
function plaque(g,y,z,w,h,text,color,labels) {
  function draw(c,width,height) {
    c.fillStyle='#0e2128';c.fillRect(0,0,width,height);c.strokeStyle=color;
    c.lineWidth=4;c.strokeRect(3,3,width-6,height-6);c.lineWidth=1.5;c.strokeRect(10,10,width-20,height-20);
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font=`600 ${height*.48}px "Microsoft YaHei", sans-serif`;c.fillText(text(),width/2,height*.52,width-78);
  }
  const m=sign(g,0,y,z,w,h,draw);labels.push(()=>updateSign(m,draw));
}
function arch(w,x,y,z,r,rise,col,thickness) {
  let prev;
  for(let i=0;i<=32;i++) {
    const a=i*Math.PI/32,p=[x+r*Math.cos(a),y+rise*Math.sin(a),z];
    if(prev)w.rod(col,thickness,prev,p);prev=p;
  }
}
// Ten orthographic portraits baked from the same models, 5 columns x 2 rows.
// From across the lake one textured quad replaces each animated assembly.
const portraits=['signal','pcb','knowledge','clock','drone','laser','ship','culture','piano','web'];
function distantPortrait(parent,material,id,y) {
  const slot=portraits.indexOf(id);
  if(slot<0)return null;
  const shape=new T.PlaneGeometry(5.6,5.6),uv=shape.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(slot%5+uv.getX(i))/5,(1-Math.floor(slot/5)+uv.getY(i))/2);
  return mesh(parent,shape,material,0,y,0);
}
export function showgrounds(scene,state,t) {
  const atlas=basic(print('assets/park-distant.webp',1280),{transparent:true,depthWrite:false});
  const labels=[];
  const glaze=enamelBands();
  const venues=exhibits.map(site=>{
    const g=group(scene,site.x,0,site.z,-site.angle),b=workshop(g),hero=site===plaza;
    const band=hero?null:glaze(g,site);
    if(hero) {
      // A brass orrery surrounds the same morphing ribbon as the home page.
      for(const r of [4.36,4.59])mesh(g,new T.TorusGeometry(r,.036,6,120),new T.MeshBasicMaterial({color:0xf8c67c}),0,3.93,-.92);
      for(let i=0;i<96;i++) {
        const a=i*tau/96, x=Math.sin(a),y=Math.cos(a);
        b.rod(edge,.017,[x*4.36,3.93+y*4.36,-.92],[x*(i%4?4.47:4.65),3.93+y*(i%4?4.47:4.65),-.92]);
        if(i%8===0)b.bulb(x*4.57,3.93+y*4.57,-.92,.105,1.5);
      }
      b.add('orb',edge,0,8.95,-.92,.2,.66,.2);b.bulb(0,8.95,-.92,.17,2.6);
    } else {
      const shape=new T.Shape();shape.moveTo(-4.5,0);shape.lineTo(4.5,0);shape.lineTo(4.5,3.3);
      shape.absellipse(0,3.3,4.5,3.35,0,Math.PI,false);shape.closePath();
      const geometry=new T.ShapeGeometry(shape,36),{position,uv}=geometry.attributes;
      for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/13.3,position.getY(i)/6.65);
      const wall=mesh(g,geometry,basic(print(`assets/print-${site.id}.webp`,1024),{side:T.DoubleSide}),0,.04,-3.14);
      for(const r of [4.51,4.75])arch(b,0,3.34,-3.11,r,r-.99,r===4.51?'!'+site.color:halo,.066);
      for(let j=0;j<=16;j++){
        const a=j*tau/32;b.bulb(4.73*Math.cos(a),3.34+3.74*Math.sin(a),-3.08,.072,.95,site.color);
      }
      for(const side of [-1,1]) {
        const x=side*4.62;
        b.add('post',teal,x,2,-3.1,.21,4,.21);
        for(const y of [.25,.65,3.31,3.95]) b.add('post',halo,x,y,-3.1,.32,.12,.32);
        b.add('cone',halo,x,4.55,-3.1,.25,1.14,.25);
      }
      b.add('circle',teal,0,.28,0,2.32,.47,2.32);
      b.add('circle','!'+site.color,0,.48,0,2.34,.064,2.34);
      b.add('circle','#203842',0,.55,0,2.24,.1,2.24);
      b.add('circle','!'+site.color,0,.61,0,1.92,.018,1.92);
      b.add('circle',teal,0,.63,0,1.89,.03,1.89);
      plaque(g,5.61,-2.94,5.6,.71,()=>`${site.number}   /   ${t('game.'+site.id)}`,site.color,labels);
      wall.material.color.setScalar(.76);
    }
    b.finish();
    const stand=group(g);const id=site.id;
    const [y,s,rx,ry]=({hero:[3.94,1.65,0,0],piano:[1.78,1.09,.43,-.23],ship:[1.58,1.36,.16,-.25],
      pcb:[1.87,1.02,.35,-.25],laser:[2.05,1.15,.24,-.38],clock:[2.22,1.22,0,0],
      drone:[2.08,1.13,.24,-.23],knowledge:[2.14,1.1,.05,-.26],web:[2.11,1.1,.12,-.32]})[id]??[2.18,1.13,0,-.1];
    stand.scale.setScalar(s);stand.rotation.set(rx,ry,0);stand.position.y=y;
    const portrait=distantPortrait(g,atlas,id,y);
    let model,progress=0,scan=0;
    if(id==='ship') for(let i=0;i<3;i++) {
      const m=mesh(g,new T.TorusGeometry(1,.014,4,64),new T.MeshBasicMaterial({color:0x94ffff,transparent:true}),0,.72,0,Math.PI/2);
      state.pulses.push(m);
    }
    return (p,time,dt)=>{
      const d=distance(p,site);
      g.visible=hero||d<82;
      if(band)band.visible=d<18;
      stand.visible=hero?d<50:!portrait||d<17;
      if(portrait){
        portrait.visible=!stand.visible;
        if(g.visible&&portrait.visible){
          portrait.rotation.set(-Math.atan2(p.y-y,d),site.angle+Math.atan2(p.x-site.x,p.z-site.z),0,'YXZ');
          if(id==='drone')portrait.position.y=y+(state.fly?1.08:0);
        }
      }
      if(!g.visible||!stand.visible)return;
      // Never allocate a renderer per exhibit: reparent just the model root.
      if(!model){model=createModel(id);stand.add(model.root);if(model.translate)labels.push(model.translate);}
      const target=hero?state.race:id==='pcb'?state.spread:id==='drone'?state.fly:false;
      progress=T.MathUtils.damp(progress,Number(target),3.5,dt);
      if(id==='pcb'){model.explode=progress;stand.position.y=y-progress*.16;}
      if(id==='drone')stand.position.y=y+progress*1.08;
      if(id==='culture')model.fabric.color.setHex([0xffffff,0x45e7ff,0xa6ff5e,0xffab6e][state.dye]);
      if(id==='piano')model.playKey=state.key;
      if(id==='laser')scan+=dt*(state.fast?5:1);
      model.animate(id==='laser'?scan:time,hero?progress:id==='web'?(Math.cos(time*.6)+1)/2:0);
    };
  });
  window.addEventListener('site:languagechange',()=>labels.forEach(draw=>draw()));
  return (p,time,dt)=>{
    venues.forEach(update=>update(p,time,dt));
    state.pulses.forEach((m,i)=>{const v=(time-state.pulse-i*.32)/2;m.visible=v>0&&v<1;
      if(m.visible){m.scale.setScalar(.8+v*4.5);m.material.opacity=1-v;}});
  };
}

function galleryTiles() {
  const floor=paint(512,512,(c,w,h)=>{
    const grd=c.createLinearGradient(0,0,w,0);
    ['#0c191d','#42565a','#1a3037','#384748','#1a3037','#42565a','#0c191d'].forEach((v,i)=>grd.addColorStop(i/6,v));
    c.fillStyle=grd;c.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      c.fillStyle='#081920';c.fillRect(i*64,0,1,h);c.fillRect(0,i*64,w,1);
      c.fillStyle='#e5ba7366';c.fillRect(0,i*64+2,w,1);
    }
    for(let x of [76,256,436]) {
      const g=c.createRadialGradient(x,254,2,x,254,135);
      g.addColorStop(0,'#ffd08282');g.addColorStop(1,'#fad99400');c.fillStyle=g;c.fillRect(0,0,w,h);
    }
    for(const x of [167,171,341,345]){c.fillStyle='#eac480';c.fillRect(x,0,1.7,h);}
    c.translate(256,256);c.strokeStyle='#ffcf8e';c.lineWidth=1;
    for(let j=0;j<8;j++){c.rotate(tau/8);c.strokeRect(-18,-18,36,36);}
  });floor.wrapT=T.RepeatWrapping;floor.repeat.y=bays;
  return floor;
}
export function museum(scene,t) {
  const hall=group(scene),b=workshop(hall),labels=[];
  const length=-backWall-32,mid=-32-length/2;
  const sheet=basic(print('assets/park-gallery.webp'));
  mesh(hall,new T.PlaneGeometry(12.6,length),basic(galleryTiles()),0,.068,mid,-Math.PI/2);
  b.add('box',teal,0,-.55,mid,12.8,1.1,length);
  const landscape=paint(3072,416,()=>{});
  landscape.wrapS=T.RepeatWrapping;landscape.repeat.x=2;
  const layers=['hills','bank'].map(name=>{const im=new Image();im.src=`assets/scroll-${name}.webp`;return im;});
  Promise.all(layers.map(im=>im.decode())).then(()=>{
    const ctx=landscape.image.getContext('2d');ctx.drawImage(layers[0],0,0,3072,416);ctx.drawImage(layers[1],0,104,3072,312);landscape.needsUpdate=true;
  }).catch(()=>{});
  for(const side of [-1,1]) {
    b.add('box',teal,6.43*side,2.68,mid,.35,5.65,length);
    const mural=mesh(hall,new T.PlaneGeometry(length,5.0),basic(landscape,{color:0xb3a590}),side*6.22,2.51,mid);
    mural.rotation.y=-side*Math.PI/2;
    for(const y of [.26,.42,4.85,5.06])b.add('box',halo,side*6.08,y,mid,.24,.08,length);
    b.add('box',teal,side*4.75,2.67,-32.04,3.05,5.66,.42);
    b.add('box',halo,side*3.15,2.64,-31.79,.13,5.4,.44);
    b.add('box',edge,side*4.75,2.6,-31.81,1.14,2.8,.09);
    for(let i=-2;i<3;i++)b.add('box',halo,side*4.75+.24*i,2.6,-31.72,.046,2.8,.06);
  }
  b.add('box',teal,0,4,backWall,12.9,8,.18);
  // A stained-glass camera iris makes a vanishing point above the last triptych.
  const glass=paint(512,512,c=>{
    c.translate(256,256);
    const glow=c.createRadialGradient(0,0,0,0,0,255);
    ['#fff9d6','#ffd98a','#d07b47','#267578','#122933'].forEach((color,i)=>glow.addColorStop(i/4,color));
    c.fillStyle=glow;c.fillRect(-256,-256,512,512);
    for(let i=0;i<12;i++){
      c.rotate(tau/12);c.lineWidth=3;c.strokeStyle='#ffde9e';
      c.beginPath();c.moveTo(0,-50);c.lineTo(158,-102);c.lineTo(210,0);c.lineTo(0,-50);
      c.fillStyle=i%2?'#ffaf7566':'#25747766';c.fill();c.stroke();
      c.beginPath();c.arc(221,0,6,0,tau);c.fillStyle='#ffe8a0';c.fill();
    }
    for(const r of [54,191,201,240,248]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke();}
  });
  mesh(hall,new T.CircleGeometry(1.73,96),basic(glass),0,5.94,backWall+.11);
  for(const side of [-1,1])for(let i=0;i<3;i++){
    b.add('box',edge,side*3.96,5.55+i*.15,backWall+.12,4-i*.46,.027,.04);
  }
  // A glass barrel vault leaves the engraved sky visible through the roof.
  for(let i=0;i<=bays;i++) {
    const z=-32-i*4.6;
    for(const side of [-1,1]) {
      b.add('post',teal,side*5.92,2.54,z,.19,5.28,.19);
      for(const y of [.25,4.58,4.9,5.19])b.add('post',halo,side*5.92,y,z,.34,.18,.34);
    }
    arch(b,0,5.18,z,5.94,3.36,i%2?halo:edge,.094);
    // Leave a clear line from the viewing mark to the visitor's print.
    if(i>=bays-1){for(const s of [-1,1])b.bulb(3.4*s,6.44,z,.11,1.67);continue;}
    b.rod(halo,.035,[0,8.5,z],[0,5.78,z]);
    b.add('post',edge,0,5.39,z,.26,.87,.26);b.bulb(0,5.32,z,.18,3.45);
    for(const y of [4.9,5.86])b.add('post',halo,0,y,z,.34,.1,.34);
  }
  for(let i=0;i<=12;i++) {
    const a=Math.PI*i/12;
    b.add('box',halo,Math.cos(a)*5.94,5.18+Math.sin(a)*3.36,mid,.078,.087,length);
  }
  plaque(hall,5.6,-31.37,7.64,1.06,()=>t('game.gallery'), '#ffe09c',labels);
  const frames=photos.map(item=>{
    const g=group(hall,item.x,2.34,item.z,-item.angle);
    const ratio=item.width/item.height,w=Math.min(3.2,2.59*ratio),h=w/ratio;
    for(const [margin,z,color] of [[.42,-.077,'!#513827'],[.34,-.03,'!#e2ae68'],[.27,.006,'!#47342d'],[.23,.026,'!#fff2d7']])
      b.add('box',color,item.x-z*Math.sin(item.angle),2.34,item.z+z*Math.cos(item.angle),w+margin,h+margin,.065,-item.angle);
    const tile=new T.PlaneGeometry(w,h),uv=tile.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const u=(item.slot%photoGrid+.02+.96*uv.getX(i))/photoGrid;
      const v=1-(Math.floor(item.slot/photoGrid)+.98-.96*uv.getY(i))/photoGrid;
      uv.setXY(i,u,v);
    }
    const image=mesh(g,tile,sheet,0,0,.065);
    const detail=group(g);
    if(printDoor(item.id)||cityPrints.includes(item.id)){
      // The brass corners and a lit diamond distinguish the walkable prints.
      const brass=workshop(g);
      for(const side of [-1,1])for(const edge of [-1,1]){
        brass.add('box','!#ffd375',side*(w/2+.01),edge*(h/2+.13),.103,.34,.037,.02);
        brass.add('box','!#ffd375',side*(w/2+.16),edge*(h/2-.02),.103,.036,.34,.02);
      }
      brass.add('box','!#ffe69e',0,h/2+.31,.14,.18,.18,.045,0,0,.785);
      brass.bulb(0,h/2+.31,.16,.041,1.18);brass.finish();
    }
    plaque(detail,-1.82,.07,2.48,.37,()=>`${item.number}     ${t('photograph.'+item.id)}`,'#ffe6ba',labels);
    let requested=false;
    return p=>{
      const d=Math.hypot(distance(item,p),p.y-2.34);detail.visible=d<22;
      if(d<18&&!requested){
        requested=true;
        const map=print(item.thumbnail,640,()=>{
          image.geometry.dispose();image.geometry=new T.PlaneGeometry(w,h);image.material=basic(map);
        });
      }
    };
  });
  b.finish();
  window.addEventListener('site:languagechange',()=>labels.forEach(draw=>draw()));
  const last=lastFrame(hall,t);
  return (p,q)=>{if(p.z<backWall+27)last(q);hall.visible=p.z<25||p.y>=10;if(hall.visible)frames.forEach(update=>update(p));};
}
