import * as T from 'three';
import {mesh,random,tau,basic,paint} from './art.mjs';
const patterns=[[[.66,.19],[.58,-.18],[.17,-.19],[.04,.06],[-.21,.14],[-.48,.33],[-.73,.29]],
 [[-.47,-.53],[-.18,-.18],[.21,.19],[.48,.56],[.21,.19],[-.18,-.18],[-.56,.21],[-.18,-.18],[.28,-.48]],
 Array.from({length:37},(_,i)=>{const a=tau*i/36;return [.55*Math.sin(a)**3,-.036*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2.5)];})];
export function ocular(scene){
  const rnd=random(73),sky=paint(1280,1280,(c,w,h)=>{
    c.fillStyle='#060f22';c.fillRect(0,0,w,h);
    for(let i=0;i<2300;i++){
      const a=rnd()*w,b=a*.48+270+330*(rnd()+rnd()-1),r=9+rnd()*134;
      const g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,['#407dde15','#b0519012','#3adee50d'][i%3]);g.addColorStop(1,'#151b6500');
      c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2);
    }
    for(let i=0;i<3900;i++){c.fillStyle=i%4?'#b8e6fff0':'#ffdd9e';const r=.46+3.1*rnd()**8;c.fillRect(w*rnd(),h*rnd(),r,r);}
  });
  const plate=paint(1280,1280,()=>{}),g=mesh(scene,new T.PlaneGeometry(1,1),basic(plate,{transparent:true,depthTest:false,depthWrite:false}));
  // The lens lives on film as well as on the screen. Crop only its black mat.
  g.renderOrder=400;const c=plate.image.getContext('2d');let last;
  return (cam,room,time,reduced)=>{
    g.visible=room.eye!=null;if(!g.visible)return;
    g.position.copy(cam.position);g.quaternion.copy(cam.quaternion);g.translateZ(-.12);
    const ratio=Math.max(cam.aspect,1/cam.aspect),size=.24*Math.tan(cam.fov*Math.PI/360)*Math.max(cam.aspect,1)/cam.zoom;
    g.scale.setScalar(size);const v=Math.min(1,(time-room.focusAt)/2.6),key=room.eye+':'+Math.floor(v*30)+':'+ratio;
    if(key===last)return;last=key;const dots=patterns[room.eye],radius=545/ratio;
    c.save();c.fillStyle='#050e18';c.fillRect(0,0,1280,1280);c.translate(640,640);c.scale(radius,radius);
    function ring(r,color,width=.002){c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();}
    c.save();c.beginPath();c.arc(0,0,1,0,tau);c.clip();c.rotate(room.eye*2);c.drawImage(sky.image,-1,-1,2,2);c.restore();
    for(let i=0;i<120;i++){c.rotate(tau/120);c.fillStyle='#fadca2';c.fillRect(-.002,1.012,.004,i%5?.023:.056);}
    ring(1,'#f2c88d',.009);ring(1.084,'#ba8751',.006);ring(.82,'#fff4cd75');ring(.27,'#defaff55');
    const n=reduced?dots.length:Math.floor(1+v*dots.length);
    c.lineWidth=.005;c.strokeStyle='#ffdc92';c.shadowBlur=12;c.shadowColor='#ff9a5a';c.beginPath();
    dots.forEach(([x,y],i)=>{if(i<n)c.lineTo(x,y);});c.stroke();
    dots.forEach(([x,y],i)=>{c.fillStyle=i<n?'#fff6cc':'#91a7b6';c.beginPath();c.arc(x,y,i<n?.018:.008,0,tau);c.fill();});
    c.restore();plate.needsUpdate=true;
  };
}
