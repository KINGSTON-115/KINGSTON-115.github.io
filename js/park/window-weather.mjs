import * as T from 'three';
import {random,paint,mesh,basic,tau} from './art.mjs';

// Two layers: precipitation in the valley and beads caught on the actual
// glass. Never paint the HUD, desk, lamp or cat with a screen-space filter.
export function windowWeather(scene){
  const rng=random(790),n=1080;
  const seeds=Array.from({length:n},()=>[rng()*27-13.5,rng()*14,rng()*13+6,.61+rng()*.79]);
  function buffer(count){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage));
    return geo;
  }
  const rain=new T.LineSegments(buffer(n*2),new T.LineBasicMaterial({color:0xbddcff,transparent:true,depthWrite:false}));
  const flakes=new T.Points(buffer(n),new T.PointsMaterial({size:.105,color:0xfff3db,transparent:true,depthWrite:false,
    map:paint(48,48,c=>{const g=c.createRadialGradient(24,24,9,24,24,24);g.addColorStop(0,'white');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,48,48);})}));
  rain.frustumCulled=flakes.frustumCulled=false;scene.add(rain,flakes);
  const beads=paint(1024,1024,(c,w,h)=>{
    for(let i=0;i<1170;i++){
      const x=rng()*w,y=rng()*h,r=.65+Math.pow(rng(),3)*4;
      if(i%13===0){const flow=c.createLinearGradient(x,y,x,y-94);flow.addColorStop(0,'#d4eaff4f');flow.addColorStop(1,'#d6faff00');c.strokeStyle=flow;c.lineWidth=r*.61;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-1,y-36,x+5,y-64,x+1,y-99);c.stroke();}
      c.fillStyle='#1026458c';c.beginPath();c.ellipse(x,y,r,r*1.36,0,0,tau);c.fill();
      c.fillStyle='#eeffffcc';c.beginPath();c.arc(x+r*.12,y+r*.67,r*.46,0,tau);c.fill();
      c.strokeStyle='#ceeaffb0';c.lineWidth=.94;c.beginPath();c.arc(x,y,r,3.41,4.93);c.stroke();
    }
  });
  const glass=mesh(scene,new T.PlaneGeometry(9.18,8.5),basic(beads,{transparent:true,depthWrite:false}),0,4.25,-5.741);
  const bedroomGlass=mesh(scene,new T.PlaneGeometry(4.32,2.94),glass.material,8.8,2.053,-5.72);
  bedroomGlass.renderOrder=4;glass.renderOrder=4;rain.renderOrder=flakes.renderOrder=3;
  const veil=mesh(scene,new T.PlaneGeometry(72,40),new T.MeshBasicMaterial({color:0x102e53,transparent:true,depthWrite:false}),0,5,-9);
  veil.renderOrder=2;
  const mist=new T.Color(0x94c2e0),storm=new T.Color(0x081b3b);
  return (t,wet,ice)=>{
    glass.visible=bedroomGlass.visible=rain.visible=wet>0;flakes.visible=ice>0;veil.visible=wet+ice>0;
    if(!veil.visible)return;
    veil.material.color.copy(storm).lerp(mist,ice/(ice+wet));veil.material.opacity=.52*wet+.23*ice;
    glass.material.opacity=.93*wet;rain.material.opacity=.37*wet;flakes.material.opacity=.91*ice;
    const drops=rain.geometry.attributes.position,snow=flakes.geometry.attributes.position;
    for(let i=0;i<n;i++){
      const [x,y,z,k]=seeds[i];
      if(wet){
        const h=12-(y+t*k*9.4)%14,u=x+h*.135;
        drops.setXYZ(i*2,u,h,-z);drops.setXYZ(i*2+1,u+.045*k,h+.33*k,-z);
      }
      if(ice)snow.setXYZ(i,x+.42*Math.cos(t*.93+z)+.24*Math.sin(t*1.71+y),12-(y+t*k*.84)%14,-z+.2*Math.cos(t+x));
    }
    drops.needsUpdate=wet>0;snow.needsUpdate=ice>0;
  };
}
