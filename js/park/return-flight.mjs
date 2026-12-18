import * as T from 'three';
import {group,mesh,print,basic,workshop,lights,sign,updateSign} from './art.mjs';
import {caption,placeName} from './bindings.mjs';
import {backWall,turn,polar} from './plan.mjs';

export function lastFrame(hall,t){
  const frame=group(hall,0,5.95,backWall+.39),b=workshop(frame);
  for(const [w,h,z,col] of [[5.46,3.58,0,'#402128'],[5.34,3.46,.067,'!#f8c779'],[5.24,3.36,.124,'#132331']])b.add('box',col,0,0,z,w,h,.083);
  for(const s of [-1,1]){b.bulb(s*2.52,1.61,.22,.052,.8);b.add('box','!#e9b862',s*2.17,1.54,.193,.53,.037,.04);}
  b.finish();
  const plate=sign(frame,0,0,.202,5.14,3.21,()=>{});let current,locale;
  function emboss(q,img){
    updateSign(plate,(c,w,h)=>{
      c.fillStyle='#102737';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#ffdb9b';
      if(img){const k=Math.min((w-26)/img.width,(h-78)/img.height);c.drawImage(img,(w-img.width*k)/2,10,img.width*k,img.height*k);}
      else{c.strokeStyle='#a08051';for(const r of [88,94]){c.beginPath();c.arc(w/2,h*.4,r,0,6.29);c.stroke();}
        c.font='italic 59px Georgia';c.fillText('34',w*.5,h*.44);}
      c.font='23px Georgia,serif';c.fillText(q?placeName(q,t)+'   ·   '+caption(q):t('game.waiting'),w/2,h-(q?29:73),712);
    });
  }
  return q=>{
    if(current===q&&locale===document.documentElement.lang)return;
    current=q;locale=document.documentElement.lang;emboss(q);
    if(q){const img=new Image();img.onload=()=>{if(current===q)emboss(q,img);};img.src=q.src;}
  };
}
// Six shared folds with the visitor's actual negative carried on both wings.
// The first camera sits in the exhibition hall. The second banks around the
// *real* island ring; no pre-recorded flyover or separate WebGL context.
export function flightHome(scene){
  const pivot=group(scene),geo=new T.BufferGeometry(),count=6*3;
  const pos=new T.BufferAttribute(new Float32Array(count*3),3),uv=new T.BufferAttribute(new Float32Array(count*2),2);
  geo.setAttribute('position',pos);geo.setAttribute('uv',uv);
  const m=mesh(pivot,geo,basic(null,{side:T.DoubleSide}));m.frustumCulled=false;
  // A little warm paper shows through even when the original is a night exposure.
  const vellum=mesh(pivot,geo,basic(null,{color:0xffdc98,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.DoubleSide}));
  vellum.frustumCulled=false;
  const tail=lights(pivot,Array.from({length:126},(_,i)=>{
    const f=i/126,s=i%2?1:-1;
    return [s*(1.35+.33*f)+.08*f*Math.cos(i),.28+.33*f+.14*f*Math.sin(i*3),f*6.3+1.31,(i%7?.37:.66)*(1-f),'#ffdc82'];
  }));
  const creases=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffe8a1}));
  const edges=new T.BufferAttribute(new Float32Array(16*3),3);creases.geometry.setAttribute('position',edges);creases.frustumCulled=false;pivot.add(creases);
  const ribs=lights(pivot,[[-1.35,.28,1.31,1.23,'#ffc662'],[1.35,.28,1.31,1.23,'#ffc662']]);
  let url;const ease=(v,a,b)=>T.MathUtils.smoothstep(v,a,b);pivot.visible=false;
  return (cam,event)=>{
    pivot.visible=!!event;if(!event)return;
    if(url!==event.src){url=event.src;m.material.map?.dispose();m.material.map=print(url,900);m.material.needsUpdate=true;}
    const t=event.age,k=ease(t,.68,2.98),image=m.material.map.image;
    const aspect=image?image.width/image.height:1.8,width=Math.min(4.86,2.64*aspect);
    let ix=0;
    for(const side of [-1,1]){
      const vertex=(u,v,x,y,z)=>{uv.setXY(ix,.5+u*side*.5,v);pos.setXYZ(ix++,side*(width*.5*u*(1-k)+x*k),(v-.5)*width/aspect*(1-k)+y*k,z*k);};
      const tip=()=>vertex(0,1,0,0,-1.72),fold=()=>vertex(.18,0,.105,0,.74),wing=()=>vertex(1,0,1.35,.28,1.31);
      tip();fold();wing();tip();wing();vertex(1,1,.81,.163,-.04);tip();fold();vertex(0,0,0,-.39,1);
    }
    pos.needsUpdate=uv.needsUpdate=true;
    for(const [i,idx] of [0,5,5,2,2,1,1,0,9,14,14,11,11,10,10,9].entries())edges.copyAt(i,pos,idx);
    edges.needsUpdate=true;creases.visible=k>.1;tail.visible=ribs.visible=t>3.2;
    vellum.material.opacity=k*.36;m.material.color.setScalar(1);m.material.color.r+=k*.51;m.material.color.g+=k*.38;
    pivot.scale.setScalar(1+.35*ease(t,3.3,5));
    if(t<3.28){
      const lift=ease(t,0,2.87);cam.position.set(0,3.64+2.4*lift,backWall+8+Math.max(0,1/cam.aspect-1)*1.78*lift);cam.lookAt(0,5.95,backWall+1);
      pivot.position.set(0,5.95,backWall+.66+lift*4.95);pivot.rotation.set(k*.24,0,-k*.17);
    }else{
      const f=ease(t,3.28,16.1),a=(-5.48+10.96*f)*turn,r=28.2+1.9*Math.sin(f*6.28),{x,z}=polar(a,r);
      const y=12.7+2*Math.cos(f*9)+ease(t,14,16.3)*13;
      pivot.position.set(x,y,z);pivot.rotation.set(.126,-a-Math.PI/2,.23*Math.sin(f*11),'YXZ');
      const back=polar(a-.31,r-1.04);cam.position.set(back.x,y+6.36,back.z);cam.lookAt(x+.8*Math.sin(a),y-1.02,z-.8*Math.cos(a));
    }
  };
}
