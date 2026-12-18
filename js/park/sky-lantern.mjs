import * as T from 'three';
import { group,mesh,workshop,basic,paint,random,lights,tau } from './art.mjs';

// The late ferry is a lantern big enough for a passenger. The hills are dyed
// into the silk, not a screen overlay: they turn with the envelope in the wind.
function silk(){
  return paint(1536,768,(c,w,h)=>{
    const rng=random(754),wash=c.createLinearGradient(0,0,0,h);
    ['#9b2821','#ff6f32','#ffe89b','#ffac32','#c5351d'].forEach((color,i)=>wash.addColorStop(i/4,color));
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    for(let i=0;i<560;i++){
      c.fillStyle='#ffffcb90';c.beginPath();c.arc(rng()*w,rng()*h,1+rng()**4*3,0,tau);c.fill();
    }
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w;x+=3){
        const t=x*tau/w;
        c.lineTo(x,407+j*50+48*Math.sin(t*4+j)+31*Math.sin(t*9-j)+16*Math.cos(t*23)+rng()*8);
      }
      c.lineTo(w,h);c.closePath();c.fillStyle=['#e4782a99','#be432aa8','#8c2925b5','#4f2024cd'][j];c.fill();
      c.lineWidth=3;c.strokeStyle='#fff5ac';c.stroke();
    }
    for(let j=0;j<8;j++){
      const x=(j+.5)*w/8,y=254+Math.cos(j*Math.PI)*65;
      c.fillStyle='#fff7b9';c.beginPath();c.moveTo(x,y-57);c.quadraticCurveTo(x+5,y-4,x+34,y);c.quadraticCurveTo(x+6,y+4,x,y+57);
      c.quadraticCurveTo(x-6,y+4,x-34,y);c.quadraticCurveTo(x-5,y-4,x,y-57);c.fill();
    }
    for(let i=0;i<16;i++){
      c.fillStyle='#7b221e9a';c.fillRect(w*i/16,0,6,h);c.fillStyle='#fff2a6';c.fillRect(w*i/16+6,0,2,h);
    }
    for(const y of [110,126,638,656,710])c.fillRect(0,y,w,6);
  });
}
export function skyLantern(scene){
  const basket=group(scene),rig=workshop(basket);
  const paper=mesh(basket,new T.LatheGeometry([[.76,4.3],[1.99,5.3],[2.91,7.39],[3.12,9.51],[2.76,10.78],[1.96,11.86],[.85,12.55],[0,12.66]].map(([x,y])=>new T.Vector2(x,y)),48),basic(silk(),{side:T.DoubleSide}));
  for(const k of [-1,1]){
    for(const h of [-.1,.64,.85]){
      rig.add('box','!#eab859',k*1.43,h,0,.1,.08,2.9);
      rig.add('box','!#eab859',0,h,k*1.43,2.9,.08,.1);
    }
    for(let i=-8;i<=8;i++){
      rig.add('box',i%2?'#843e25':'#9e492a',i*.163,.29,k*1.44,.155,.71,.07);
      rig.add('box',i%2?'#843e25':'#9e492a',k*1.44,.29,i*.163,.07,.71,.155);
    }
    for(const j of [-1,1]){
      rig.rod('#7e402d',.042,[k*1.43,.53,j*1.43],[k*1.63,6.42,j*1.63]);
      rig.add('orb','!#ffc756',k*1.45,.95,j*1.45,.128,.21,.128);
      rig.bulb(k*1.45,.95,j*1.45,.04,1);
      rig.rod('#ca4d26',.052,[k*1.63,6.2,j*1.63],[k*1.63,4.9,j*1.63]);
      rig.add('cone','!#f3762c',k*1.63,4.58,j*1.63,.18,.81,.18);
    }
  }
  rig.add('box','#7b3627',0,-.14,0,2.95,.27,2.95);
  for(const h of [4.27,4.46])rig.add('post','#7e2a13',0,h,0,.85,.11,.85);
  rig.add('orb','!#ffdf77',0,4.13,0,.59,.27,.59);rig.bulb(0,3.91,0,.16,6.2,'#ff8e34');
  rig.finish();
  const rng=random(292);
  lights(basket,Array.from({length:70},()=>[(rng()-.5)*6,rng()*6.1,(rng()-.5)*6,.07+rng()*.31,'#ffc243']));
  return (p,time,home=false)=>{
    const rising=p.trip?.leg==='ascent';
    basket.visible=rising||!home;
    if(!basket.visible)return;
    // Move up to the front rail to look down, rather than into the basket.
    const lean=rising?Math.min(1,p.trip.t/2):0;
    basket.position.set(rising?p.x:-6.8,rising?p.eye-1.65-.44*lean:.83+.16*Math.sin(time),rising?p.z+.65*lean:7);
    paper.rotation.y=time*.089;
    if(home)basket.position.y-=Math.max(0,p.trip.t-14.8)*1.55;
  };
}
