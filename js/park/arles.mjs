import * as T from 'three';
import {workshop,mesh,group,random,paint,basic,sign,tau,lights} from './art.mjs';
import {buildings,tables} from './regions.mjs';
import {eighth} from '../tides.mjs';

const iron='#182241',trim='!#f9ae35',gold='!#ffe19a',porcelain='!#faebce';
const lamps=[[-2.7,9],[-2.7,1],[-2.7,-6.8],[5.8,16],[5.8,4.9],[5.8,-6],[5.8,-19],[-5.8,-25],[-18,-15],[18,-15],[27,-9],[-24,-9]];
// Bake the pools of light into the paving. Every stone has a cold edge,
// a warm face and a few dabs catching an imaginary reflection of the sky.
function street(scene,r){
  const ground=paint(2048,2048,(c,w,h)=>{
    c.fillStyle='#18234b';c.fillRect(0,0,w,h);c.lineCap='round';
    const blue=['#394586','#1d4577','#32618e','#456596','#293970','#5166a0','#357481'];
    const yellow=['#ba6934','#d99642','#dd8743','#faad4e','#e6af58','#ffe073','#c58049'];
    for(let j=0;j<180;j++)for(let i=-1;i<100;i++){
      const u=(i+(j%2)*.5)*21,v=j*11.4,x=u/32-32,z=v/32-34;
      if(Math.abs(x)>9&&(z< -17||z> -7))continue;
      let warm=.98*Math.exp(-((x+5)**2/17+(z-2)**4/10700));
      for(const [a,b] of lamps)warm+=.67*Math.exp(-((x-a)**2+(z-b)**2)/8);
      const k=Math.min(1,warm),l=Math.floor(7*r());
      c.save();c.translate(u,v);c.rotate((r()-.5)*.12);
      c.fillStyle=blue[l];c.fillRect(0,0,19,10);c.globalAlpha=k;c.fillStyle=yellow[l];c.fillRect(0,0,20,10);
      for(let p=0;p<3;p++){
        c.strokeStyle=p===0?'#111a44':r()<k?'#ffec8a':'#9ccece';c.globalAlpha=.15+r()*.48;
        c.lineWidth=1.4+r()*1.9;c.beginPath();c.moveTo(2+r()*6,p*3.5+1);c.lineTo(11+r()*8,p*3.5+r()*3);c.stroke();
      }
      c.restore();
    }
    for(const x of [-2,5]){c.fillStyle='#1b212d88';c.fillRect((x+32)*32,0,4,h);c.fillStyle='#f7cf8377';c.fillRect((x+32)*32+4,0,4,h);}
    for(const z of tables){
      const g=c.createRadialGradient(879,(z+34)*32,5,879,(z+34)*32,51);
      g.addColorStop(0,'#260f2adf');g.addColorStop(1,'#260f2a00');c.fillStyle=g;c.fillRect(820,(z+34)*32-55,120,110);
    }
  });
  mesh(scene,new T.PlaneGeometry(64,64),basic(ground),0,0,-2,-Math.PI/2);
}
function facade(b,house,r){
  const {x,z,w,d,h,cafe,tower}=house,side=Math.abs(x)===12;
  const yaw=side?-Math.sign(x)*Math.PI/2:z>0||z===-3?Math.PI:0,len=side?d:w;
  const wall=cafe?'!#e79e32':['#54609e','#a4594d','#27477d','#456592','#bb7144','#243967'][Math.floor(r()*6)];
  const sill=cafe?gold:'#8f96ae',panel=cafe?'#116865':'#173262';
  b.add('box',wall,x,h/2,z,w,h,d);
  b.add('box',iron,x,h+.12,z,w+.16,.26,d+.16);
  b.add('box','#454270',x-2,h+.69,z,.8,1.29,.7);
  const box=(color,u,y,v,W,H,D)=>{
    const l=(side?w:d)/2+v;
    b.add('box',color,x+u*Math.cos(yaw)+l*Math.sin(yaw),y,z-u*Math.sin(yaw)+l*Math.cos(yaw),W,H,D,yaw);
  };
  for(const y of [.26,3.75,h-.32])box(sill,0,y,.045,len,.15,.22);
  for(let i=-1;i<=1;i++){
    const u=i*len*.317;
    for(const y of [1.74,5.2,8.22]){
      if(y+1>h)continue;
      const street=y<3,lit=cafe||r()<.44,W=street?2.19:1.04,H=street?3.16:1.88;
      const glass=lit?(street?(cafe?'!#ffda50':'!#ffb54a'):'!#ffd76c'):'#101b43';
      box(panel,u,y,.081,W+.24,H+.22,.18);box(glass,u,y,.18,W,H,.05);
      box(panel,u,y,.224,.064,H,.044);box(panel,u,y+.44,.227,W,.073,.044);
      if(street){
        box(panel,u,.58,.22,W,.9,.06);
        for(let j=0;j<7;j++)box(cafe?'#885030':iron,u+(r()-.5)*1.87,1.25,.229,.1+r()*.11,.14+r()*.46,.04);
      }else for(const s of [-1,1]){
        box(panel,u+s*.84,y,.11,.44,H,.1);
        for(let j=0;j<5;j++)box('#388398',u+s*.84,y-.61+j*.3,.17,.42,.044,.04);
      }
      box(sill,u,y-H/2-.05,.16,W+.35,.16,.35);
    }
  }
  // Ironwork, window boxes and scarlet geraniums along the balcony.
  for(let i=-1;i<=1;i++){
    if(!cafe&&(i+Math.abs(z))%2===0)continue;
    const u=i*len*.317;
    box(iron,u,4.14,.35,2.04,.11,.76);box(iron,u,4.81,.71,2.04,.048,.05);
    box('#9c4a32',u,4.31,.45,1.81,.32,.4);
    for(let k=-5;k<=5;k++){
      box(iron,u+k*.192,4.46,.71,.025,.65,.036);
      box(k%3?'#166451':'#467642',u+k*.16,4.5,.62,.19,r()*.45+.21,.24);
      if(r()>.3)box(k%3?'!#e95526':gold,u+k*.16,4.6+r()*.19,.73,.133,.122,.11);
    }
  }
  if(tower){
    b.add('box','#8a746d',0,14,z,4.8,9,5);
    b.add('box',gold,0,18.46,z,5.4,.33,5.5);b.add('cone',iron,0,21.3,z,3.51,5.6,3.51,Math.PI/8);
    b.bulb(0,24.15,z,.19,5);b.add('circle',gold,0,15,z+2.52,1.65,.12,1.65,0,Math.PI/2);
    for(let j=0;j<12;j++)b.add('box',iron,1.38*Math.sin(j*tau/12),15+1.38*Math.cos(j*tau/12),z+2.6,.09,.27,.05,0,0,-j*tau/12);
    b.rod(iron,.094,[0,15,z+2.62],[.78,15.73,z+2.62]);b.rod(iron,.083,[0,15,z+2.61],[-1.16,15.43,z+2.61]);
  }
}
function furniture(scene,b,z,r){
  const x=-4.55;
  b.add('circle',iron,x,.77,z,.77,.09,.77);b.add('circle',porcelain,x,.837,z,.765,.048,.765);
  b.add('post',iron,x,.41,z,.085,.83,.085);b.add('circle',iron,x,.034,z,.36,.07,.36);
  for(const k of [-1,1]){
    b.add('circle','#944220',x,.46,z+k*1.02,.36,.092,.36);
    for(const a of [-1,1]){
      for(const j of [-1,1])b.rod(iron,.024,[x+a*.26,0,z+k*1.02+j*.27],[x+a*.17,.44,z+k*1.02+j*.17]);
      b.rod(iron,.031,[x+a*.23,.47,z+k*1.18],[x+a*.24,1.09,z+k*1.37]);
    }
    for(const y of [.86,1.05])b.add('box','#a45529',x,y,z+k*1.34,.64,.114,.055);
  }
  const cx=x+.24,cz=z+.32;
  b.add('circle','!#bf925b',cx,.88,cz,.22,.028,.22);
  b.add('circle','!#c1a878',cx,.977,cz,.135,.019,.135);
  b.add('circle','!#764338',cx,1.019,cz,.135,.009,.135);
  b.add('circle',porcelain,cx,.962,cz,.134,.165,.134);
  b.add('circle','!#682911',cx,1.046,cz,.117,.004,.117);
  b.add('circle','!#ba6833',cx,1.05,cz,.088,.004,.091);
  for(const side of [-1,1])b.add('orb',porcelain,cx+side*.017,1.054,cz,.023,.003,.04,side*.5);
  mesh(scene,new T.TorusGeometry(.066,.013,6,24),new T.MeshBasicMaterial({color:0xffeed1}),cx+.137,.97,cz);
  b.add('post','#1b8896',x-.3,1.036,z-.21,.094,.36,.094);
  for(let j=0;j<5;j++){
    const tip=[x-.3+(r()-.5)*.45,1.31+r()*.24,z-.21+(r()-.5)*.43];
    b.rod('#356444',.012,[x-.3,1.11,z-.21],tip);
    b.add('orb',j%2?'!#eb572b':trim,...tip,.104,.11,.104);
  }
}
function canopy(scene,b,r,bulbs){
  for(let i=0;i<48;i++){
    const z=-7.32+i*.373,color=i%3?'!#ffbe29':'!#ffe271';
    b.add('box',color,-5.04,3.78,z,5.07,.115,.38,0,0,-.18);
    b.add('box',color,-2.57,3.19,z,.1,.33,.38);
    b.add('post',color,-2.57,3.04,z,.185,.1,.185,0,0,Math.PI/2);
    if(i%4===0){
      b.rod(iron,.019,[-2.83,3.3,z],[-2.83,2.86,z]);b.bulb(-2.83,2.77,z,.099,1.74);
      bulbs[11-i/4].push([-2.83,2.77,z,2.86,'#ffce62']);
    }
    if(i%12===0){
      b.add('post',iron,-2.61,1.67,z,.058,3.35,.058);
      b.rod(iron,.04,[-2.61,2.45,z],[-3.45,3.5,z]);
      b.add('cone',trim,-5.21,2.96,z,.46,.53,.46);b.bulb(-5.21,2.74,z,.18,3.1);
    }
  }
  b.add('box',trim,-5.04,3.72,10.45,5.07,.28,.12,0,0,-.18);
  b.add('box',iron,-3.68,4.48,9.56,2.74,1.36,.14);
  for(const x of [-4.68,-2.68])b.rod(iron,.034,[x,3.45,9.56],[x,4.4,9.56]);
  sign(scene,-3.68,4.48,9.65,2.66,1.29,(c,w,h)=>{
    c.fillStyle='#193854';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#ffda71';c.lineWidth=5;c.strokeRect(12,12,w-24,h-24);
    c.textAlign='center';c.font='italic 164px Georgia,serif';c.fillText('Café',w/2,211);c.font='44px Georgia,serif';c.fillText('✦   A  R  L  E  S   ✦',w/2,303);
  });
  // A climbing vine breaks up the hard seam between the canopy and the street.
  for(let j=0;j<200;j++){
    const a=r()*tau,z=r()*17.7-7.27;
    const y=3.28+.28*Math.sin(z*1.64)+.32*r();
    b.add('leaf',j%8?j%2?'#246047':'#59974d':'!#ed4932',-2.49+r()*.17,y,z,.11,.17,.095,a,0,r()-.45);
  }
  for(const z of tables)furniture(scene,b,z,r);
  for(const z of [-7.1,-.1,9.7]){
    b.add('post','#95492a',-3.58,.32,z,.43,.64,.43);
    for(let i=0;i<54;i++){
      const a=r()*tau,d=r()*.48;
      b.add('leaf',i%9?i%3?'#2c6051':'#58904b':'!#ff5521',-3.58+d*Math.cos(a),.71+r()*.51,z+d*Math.sin(a),.16,.23,.12,a,0,r()*1.6);
    }
  }
}
function observatory(scene,b){
  const x=25,z=-12,globe=group(scene,x,2.61,z);
  b.add('circle',iron,x,.34,z,1.51,.68,1.51);
  b.add('circle',trim,x,.74,z,1.57,.13,1.57);
  b.add('circle','!#468b9a',x,.85,z,1.51,.11,1.51);
  b.bulb(x,2.61,z,.23,5);
  const brass=new T.MeshBasicMaterial({color:0xffc766});
  for(let j=0;j<4;j++){
    const ring=mesh(globe,new T.TorusGeometry(1.15+j*.095,.024,6,72),brass);
    ring.rotation.set(j*.43,j*.86,j*.2);
    const sun=mesh(ring,new T.IcosahedronGeometry(.116,1),brass,1.15+j*.095);
    lights(sun,[[0,0,0,1.45,'#ffbd43']]);
  }
  return globe;
}
// Layer short, dry strokes on the rendered walls and awning as well as the sky.
function plaster(r){
  return paint(384,384,(c,w,h)=>{
    c.fillStyle='#fffcf7';c.fillRect(0,0,w,h);c.lineCap='round';
    for(let i=0;i<7400;i++){
      const x=r()*w,y=r()*h;
      c.strokeStyle=i%3?'#583257':'#fab043';c.globalAlpha=r()**2*.28;
      c.lineWidth=.5+r()*2.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+3+r()*11,y+2*Math.sin(y*.066+x*.044));c.stroke();
    }
  });
}
export function terrace(scene){
  const r=random(1888),b=workshop(scene);
  street(scene,r);
  for(const house of buildings.arles)if(house.h)facade(b,house,r);
  const globe=observatory(scene,b);
  // A catenary of bulbs, each one a note of the two-bar phrase.
  const bulbs=Array.from({length:12},()=>[]);
  canopy(scene,b,r,bulbs);
  for(const z of [-5,-18,17]){
    let last=[-7.5,6.6,z];
    for(let j=1;j<=25;j++){
      const x=j*.6-7.5,y=4.56+2.04*(x/7.5)**2,next=[x,y,z];b.rod(iron,.021,last,next);last=next;
      if(j%2===0){b.bulb(x,y-.12,z,.095,1.5);bulbs[j/2-1].push([x,y-.12,z,4.1,'#ffab2f']);}
    }
  }
  for(const [x,z] of lamps.slice(3)){
    b.add('post',iron,x,1.9,z,.085,3.8,.085);b.add('post',iron,x,.48,z,.16,.95,.16);
    b.add('post',gold,x,3.94,z,.23,.6,.23);b.add('cone',iron,x,4.48,z,.48,.53,.48);
    b.bulb(x,3.94,z,.25,5.15);
  }
  for(const x of [-30,30]){
    b.add('box','#303e69',x,2.4,-12,1.5,5,10);
    for(let j=0;j<22;j++)b.add('leaf',j%3?'#115451':'#236464',x+r()*2-1,5+r()*2,-16+r()*8,.96,1+r()*4,.84);
  }
  const notes=bulbs.map(row=>lights(scene,row));
  const pigment=plaster(r);
  b.finish((kind,m)=>{if(kind==='box')m.material.map=pigment;});
  const steam=new T.InstancedMesh(new T.SphereGeometry(.012,5,4),new T.MeshBasicMaterial({color:0xfffbee,transparent:true,opacity:.1,depthWrite:false}),30);
  scene.add(steam);const dash=new T.Object3D();
  return (s,time,reduced,beat)=>{
    const t=reduced?0:time;
    const active=s&&!reduced?(beat??Math.floor(s.t/eighth)%12):-1;
    for(const [i,m] of notes.entries())m.visible=i===active;
    globe.rotation.y=t*.33;
    for(let i=0;i<steam.count;i++){
      const a=(i/steam.count+t*.44)%1;
      dash.position.set(-4.31+Math.sin(t*3+a*8)*.048*a,1.08+a*.39,3.52+Math.sin(t*2+a*7)*.05*a);
      dash.scale.setScalar(1.38*Math.sin(a*Math.PI));dash.updateMatrix();steam.setMatrixAt(i,dash.matrix);
    }
    steam.instanceMatrix.needsUpdate=true;
  };
}
