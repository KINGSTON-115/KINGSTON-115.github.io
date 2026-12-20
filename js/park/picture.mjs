import * as T from 'three';
import {frame} from './promise.mjs';
import {group,mesh,workshop,basic,print,lights} from './art.mjs';

const key='charles-iris-print-v1';
export function releasePrint(){try{localStorage.removeItem(key);}catch{}}
export async function mountPrint(file){
  if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>64*1024*1024)throw Error('format');
  const src=await createImageBitmap(file);
  try{
    const paper=document.createElement('canvas');paper.width=820;paper.height=1230;
    const c=paper.getContext('2d'),scale=Math.min(820/src.width,1230/src.height);
    c.fillStyle='#101b34';c.fillRect(0,0,820,1230);
    c.drawImage(src,(820-src.width*scale)/2,(1230-src.height*scale)/2,src.width*scale,src.height*scale);
    localStorage.setItem(key,paper.toDataURL('image/jpeg',.93));
  }finally{src.close();}
}
export function frameArt(scene){
  const {x,y,z,w,h,yaw}=frame,g=group(scene,x,y,z,yaw),b=workshop(g);
  g.rotation.order='YXZ';g.rotation.x=-.106;
  b.add('box','#381b21',0,0,-.034,w+.102,h+.113,.062);
  b.add('box','#652f25',0,-.17,-.146,.078,.567,.043,0,.39);
  for(const [size,color,depth] of [[.088,'#fbab4c',.002],[.069,'#571e23',.007],[.055,'#036266',.012],[.031,'!#ffc660',.018],[.023,'#ffe2ab',.021]]){
    b.add('box',color,0,0,depth,w+size,h+size,.008);
  }
  for(const s of [-1,1]){
    b.add('box','#f4a445',s*.204,-.446,0,.093,.037,.138);
    for(const j of [-1,1])b.add('box','!#ffd774',s*.284,j*.411,.025,.027,.027,.011,0,0,.785);
  }
  b.rod('#ffa828',.003,[.289,.399,.031],[.34,.331,.042]);
  b.add('box','#ec3436',.344,.301,.042,.051,.051,.013,0,0,.785);
  b.rod('#ffe682',.003,[.344,.266,.042],[.344,.336,.042]);
  b.rod('#d53636',.006,[.344,.268,.042],[.363,.18,.032]);b.bulb(.344,.304,.052,.008,.14);
  b.finish();
  const photo=mesh(g,new T.PlaneGeometry(w,h),basic(null),0,0,.028);
  photo.name='prism-frame';let previous=-1;
  const shimmer=lights(g,[[.238,.357,.059,.137,'#ffebae'],[-.29,-.397,.057,.073,'#ffdd98']]);
  return (room,t,reduced)=>{
    if(previous!==room.reprint){
      previous=room.reprint;let url;
      try{url=localStorage.getItem(key);}catch{}
      if(!url?.startsWith('data:image/jpeg;base64,'))url='assets/rainbow-promise.webp';
      photo.material.map?.dispose();photo.material.map=print(url,2048,undefined,'assets/rainbow-promise.webp');photo.material.needsUpdate=true;
    }
    shimmer.visible=!reduced&&Math.sin(t*1.48)>.45;
  };
}
