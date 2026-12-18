import * as T from 'three';
import {createModel} from '../spatial-models.js';
import {mesh,group,workshop,random,tau,basic,lights,paint,print} from './art.mjs';
import {oak,brass,paper,pine,bindery,wood} from './joinery.mjs';
import {routes,baseHeight,eyeLevel,maze,cityPrints,landmark} from './routes.mjs';
import {wash} from './wash.mjs';
import {surveyHull} from './life.mjs';

const dark='#142432',gold='!#ffca66',rose='!#f85c3e';
const ring=(g,x,y,z,r,w,c,angle=0)=>mesh(g,new T.TorusGeometry(r,w,6,80),new T.MeshBasicMaterial({color:c}),x,y,z,angle);
function city(scene,b,rng){
  const ads=[];
  // Matching reflected window columns on the wet pavement. Street photographs
  // are actual light boxes; tower windows are batched rather than one DOM layer.
  for(const s of [-1,1])for(let i=0;i<22;i++){
    const x=(i%2?25:11)*s,z=44-Math.floor(i/2)*10,h=12+rng()*45;
    b.add('box',i%2?'#14243d':'#122938',x,h/2,z,9,h,9.5);
    b.add('box',i%3?'!#51adbc':rose,x,h,z,9.2,.09,9.6);
    for(let j=1;j<h-1;j+=1.63)for(let l=-2;l<=2;l++){
      const ink=rng()<.46?'#24415b':rng()<.5?'!#ecc187':'!#66abbb';
      b.add('box',ink,x-4.53*s,j,z+1.64*l,.06,.58,1.2);
      if(i%2)b.add('box',ink,x+1.64*l,j,z+4.79,1.2,.58,.056);
    }
    if(i%2)continue;
    const lit=i%4?'!#fe6d83':'!#65e1fc';
    b.add('box',lit,x-4.61*s,h*.5,z-4.42,.12,h,.11);
    b.add('box',lit,x-4.69*s,3.81,z,.14,.18,9.44);
    for(let n=0;n<56;n++)b.add('box',n%4?'#445469':i%4?'!#db6270':'!#3f9bb1',s*(.33+rng()*5.8),.011+rng()*.012,z+rng()*3,.03+rng()*.41,.012,.052);
  }
  for(let i=0;i<cityPrints.length;i++){
    const s=i%2?1:-1,root=group(scene,6.18*s,2.1,13-i*8,-s*Math.PI/2);
    mesh(root,new T.PlaneGeometry(3.88,2.66),basic(print('photos/thumbs/'+cityPrints[i]+'.webp',620)));
    const ad=group(scene,-6.23*s,10.3,13-i*8,s*Math.PI/2);
    if(i===1||i===2){
      const model=createModel(i===1?'drone':'ship'),stand=group(ad,0,0,1.45);stand.add(model.root);stand.scale.setScalar(1.55);ads.push(model);
    }
    mesh(ad,new T.PlaneGeometry(7.69,5.21),basic(print('assets/print-'+['web','drone','ship','signal','pcb'][i]+'.webp',680)));
  }
  for(const z of [-11,-31]){
    b.add('box','#1b263d',0,19,z,18,16,6.2);
    for(let i=0;i<8;i++)for(let j=-5;j<=5;j++)b.add('box',rng()>.54?'!#f5bc75':'#2e4963',j*1.51,12+i*1.91,z+3.13,.86,.99,.07);
    for(const s of [-1,1])b.add('box','!#63e2ee',0,10.84,z+3*s,16,.17,.19);
  }
  // Lighted stationary spot beneath the high line, visible through the train.
  const desk=group(scene,0,6.7,-35.8),table=workshop(desk);
  table.add('box',oak,0,.83,0,4,.15,1.3);table.add('box',dark,0,1.77,0,2.44,1.38,.16);
  mesh(desk,new T.PlaneGeometry(2.36,1.28),basic(print('docs/readme/park-evening.webp',620)),0,1.77,.1);
  table.bulb(-1.5,1.77,0,.23,3.6);table.finish();
  const car=group(scene),rail=workshop(car);
  for(const s of [-1,1]){
    b.add('box',dark,s*1.74,6.11,0,.32,.56,99);b.add('box','!#8bf4f6',s*1.92,6.26,0,.061,.1,99);
    for(let z=-35;z<40;z+=11)b.add('post','#39415b',s*2.42,2.98,z,.193,6,.193);
    rail.add('box','#fac48e',s*1.43,.52,0,.21,.86,13);
    for(let z=-6;z<=6;z+=2)rail.add('post',brass,s*1.44,1.4,z,.06,2.8,.06);
  }
  rail.add('box',dark,0,.1,0,3,.24,13);rail.add('box','#385269',0,2.86,0,3,.28,13);
  rail.add('box','!#ffcf77',0,2.68,0,.61,.04,12.8);rail.add('box',dark,0,.39,-6.5,3,.78,.1);rail.finish();
  const lift=group(scene,0,0,16),g=workshop(lift);
  for(const s of [-1,1]){
    for(const d of [-1,1])g.add('post',brass,s*2.1,1.8,2*d,.062,3.6,.062);
    g.add('box',gold,0,1,2*s,4.3,.036,.054);
  }
  g.add('box',dark,0,-.06,0,4.4,.18,4.4);g.finish();
  b.add('box','#152d40',0,33.79,16,12,.38,12);
  for(const x of [-5.8,5.8])b.add('box',gold,x,34.04,16,.098,.089,12);
  return (a,p,t)=>{for(const model of ads)model.animate(t,0);car.position.set(0,6.42,a.ride?p.z:43-t*7%90);lift.position.y=34*a.lift;lift.visible=!!(a.lift||a.phase);};
}
function grove(scene,b,rng,id){
  const moon=id==='stag';
  for(let i=0;i<160;i++){
    const s=i%2?1:-1,x=(12+rng()*27)*s,z=38-rng()*87,k=2+rng()*9;
    b.add('post','#202534',x,k*.5,z,k*.031,k,k*.031);
    for(let j=0;j<5;j++){
      const h=k*(.46+.116*j),r=k*(.26-.031*j);
      if(moon)b.add('cone',j%2?'#122840':'#0f2331',x,h,z,r,k*.48,r);
      else for(let l=0;l<6;l++){
        const a=l*1.047+i;b.add('leaf',['#08544c','#257960','#639648','#235740'][l%4],x+r*Math.sin(a),h,z+r*Math.cos(a),r*.37,.29,r,a,.69);
      }
    }
    if(moon)b.add('cone','#142f48',x,.11,z,k*.18,k*.032,k*.71);
  }
  const fireflies=lights(scene,Array.from({length:650},()=>[rng()*30-15,rng()**3*5+.1,rng()*60-34,rng()*.34+.064,moon?'#6cfbfb':'#eeff59']));
  if(!moon){
    // Petals mark a meandering way through the openings in the hedge.
    let px=-1.7,pz=26;
    for(const [,z,gap] of maze){
      for(let j=0;j<58;j++){
        const f=j/58,k=f*f*(3-2*f),x=px+(gap-px)*k+.7*Math.sin(f*6.28),v=pz+(z-pz)*f;
        b.add('leaf',j%3?'#51664e':'#81784e',x,.019,v,1.04,.031,.49,rng());
        for(const s of [-1,1])b.add('leaf',j%4?'#cfa973':'#fd9e91',x+s*(.71+rng()*.85),.076,v,.071,.019,.123,rng()*6);
      }
      px=gap;pz=z;
    }
    for(const [,z,gap] of maze)for(let i=-26;i<27;i++){
      const x=i*.5;if(Math.abs(x-gap)<2.24)continue;
      for(let n=0;n<3;n++){
        const a=rng()*Math.PI,u=x+.21*Math.cos(a),y=2.1+rng()*1.6;
        b.add('leaf',n%2?'#407858':'#518137',u,y-.19,z+.54,.19,.58,.165,0,.19,a);
        if(n===0&&i%3===0){
          for(let v=0;v<7;v++)b.add('leaf',i%2?'#eb7150':'#f7bba9',u+.23*Math.cos(v*tau/7),y+.23*Math.sin(v*tau/7),z+.88,.237,.114,.09,0,0,v*tau/7);
          b.add('orb',gold,u,y,z+.94,.157,.157,.103);
        }
      }
      for(let j=0;j<9;j++)b.add('leaf',['#164b38','#21824f','#94ac42'][j%3],x,.16+j*.29,z+rng()*.44,.41,.64,.55,i*.4,.48);
      if(i%3===0)b.bulb(x,3.14,z+.77,.043,.86);
    }
    for(const [x,z] of routes.dream.path){
      for(const s of [-1,1]){
        b.add('box','#8c7356',x+2*s,2.7,z,.9,5.4,1);
        for(const y of [.32,.65,4.39,4.77])b.add('box','#b1976e',x+2*s,y,z,1.16,.18,1.22);
        b.bulb(x+2*s,4.07,z+.58,.121,2.73);
      }
      b.add('box','#b1a070',x,5.24,z,5.8,1,1.39);b.add('box',gold,x,5.24,z+.71,.7,.7,.07,0,0,.785);
    }
    return (a,p,t)=>{fireflies.rotation.y=.045*Math.sin(t*.47);fireflies.position.y=(a.extra?1.6:.21)*(.8+Math.sin(t));};
  }
  const doe=group(scene),d=workshop(doe),white='!#f6ead1';
  d.add('leaf',white,0,1.14,0,.84,.38,.34);d.rod(white,.21,[.54,1.21,0],[.81,2,0]);d.add('leaf',white,.94,2,.06,.36,.23,.214);
  d.add('orb',dark,1.063,2.09,.228,.043,.043,.043);
  for(const s of [-1,1]){
    for(const z of [-.17,.17])d.rod(white,.061,[s*.66,0,z],[s*.5,1.25,z]);
    d.rod(gold,.032,[.82,2.13,0],[.44,2.72,s*.21]);d.rod(gold,.02,[.65,2.4,.11*s],[.63,2.77,.37*s]);
    d.rod(gold,.03,[.57,2.53,.15*s],[.23,2.56,.26*s]);d.add('leaf',white,.72,2.2,.16*s,.2,.062,.076,0,0,-.37);
  }
  d.finish();lights(doe,[[0,1.25,0,5,'#94fcff']]);
  const reflection=doe.clone();reflection.scale.set(1,1.34,.05);reflection.rotation.x=Math.PI/2;
  reflection.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.22;m.material.depthWrite=false;}});scene.add(reflection);
  const bank=mesh(scene,new T.PlaneGeometry(24,70),new T.MeshBasicMaterial({color:0x24486a,transparent:true,opacity:.48,depthWrite:false}),0,.014,0,-Math.PI/2);
  doe.position.set(-2,0,10);
  return (a,p,t,dt)=>{
    const [x,z]=landmark(a);const k=1-Math.exp(-2.4*dt);
    doe.position.x+=(x-1.79-doe.position.x)*k;doe.position.z+=(z-.3-doe.position.z)*k;doe.position.y=.069+.049*Math.sin(t*3.2);
    reflection.position.copy(doe.position);reflection.position.y=.07;reflection.rotation.y=.04*Math.sin(t*3);bank.material.opacity=a.extra?.18:.49;
    fireflies.position.y=.15*Math.cos(t);fireflies.rotation.y=t*.009;
  };
}
function peaks(scene,b,rng,id){
  const chinese=id==='scroll';
  for(let i=0;i<96;i++){
    const x=(16+rng()*50)*(i%2?1:-1),z=48-rng()*119,h=4+24*rng(),r=2+5*rng();
    for(let j=0;j<4;j++){
      const w=r*(1-.17*j),k=h*(.5+.155*j);
      b.add(chinese?'leaf':'cone',(chinese?['#104560','#146783','#288c7c','#78a86f']:['#384150','#626473','#756c63','#aaa399'])[j],x+j*.66,k*.5-1,z,w,chinese?k*.55:k,w*1.39,0,0,-.07);
    }
  }
  for(let i=-36;i<=32;i++){
    const y=baseHeight(id,0,i);
    const width=chinese?8.45+Math.sin(i*.55)*1.2:9.7+Math.sin(i*.34)*1.8;
    b.add('box',chinese?'#81a27c':'#675c50',0,y-.31,i,width*2,.59,1.09,0,chinese?.129:.22+.077*Math.cos(.32*i));
    for(let l=0;l<17;l++){
      const x=(rng()-.5)*width*2;
      b.add('leaf',chinese?(l%2?'#628871':'#99ab63'):(l%3?'#897359':'#c59a62'),x,y-.034,i+rng()-.5,.256,.105,.149,rng()*4);
    }
    for(const side of [-1,1]){
      const x=side*(width-.24);b.add('leaf',chinese?'#226266':'#595056',x,y-3.22,i,1.65,3.62,1.31);
      if(i%4===0){b.add('post',chinese?oak:dark,x,y+.61,i,.058,1.28,.058);b.bulb(x,y+1.31,i,.109,1.98);}
    }
    for(const s of [-1,1]){
      const x=(10+rng()*2)*s;
      if(!chinese)b.add('leaf',i%3?'#53515a':'#8e8373',x,y-2,i,2.8,3,1.3,rng()*3);
      else if(i%3===0)b.add('cone','#144c4a',x,y+1.4,i,.83,3.8,.83);
    }
  }
  for(const [x,z] of routes[id].path){
    const y=baseHeight(id,x,z);
    if(chinese){
      for(const d of [-1,1])for(const s of [-1,1])b.add('post','#a14d31',x+1.96*d,y+1.72,z+1.96*s,.139,3.61,.139);
      for(let j=0;j<2;j++)b.add('cone','#1c4645',x,y+4.21+j*1.18,z,3.68-j,1.83,3.68,.39);
      b.bulb(x,y+3,z,.19,4);
    }else for(let i=0;i<4;i++)b.add('leaf','#807a72',x+1.55,y+.34+i*.43,z,.71-i*.104,.28,.61-i*.09,i);
  }
  const cloud=group(scene),m=workshop(cloud);
  for(let j=0;j<245;j++)m.add('leaf',chinese?'#eddcaa':'#f6e0bd',(18+rng()*43)*(j%2?1:-1),rng()*7-1,rng()*100-50,7,1.65,5);
  m.finish();return (a,p,t)=>{cloud.position.z=Math.sin(t*.16)*4;};
}
function harbour(scene,b,rng,id){
  const bridge=id==='shower',rough=id==='squall',morning=id==='dawnSail';
  if(bridge)for(let i=-35;i<=32;i++){
    const y=baseHeight(id,0,i);
    b.add('box',i%2?'#633e33':'#684339',0,y-.184,i,7.5,.34,1.028,0,.154*Math.sin((i+3)*.057));
    for(let j=0;j<24;j++){
      const offset=rng()-.5,ink=j%3?'#765040':'#492d2c';
      b.add('box',ink,6.48*rng()-3.24,baseHeight(id,0,i+offset)-.006,i+offset,.24+rng()*.89,.011,.027);
    }
    for(const s of [-1,1])b.add('box',brass,s*3.22,y+.013,i,.046,.024,1.1,0,.154*Math.sin((i+3)*.057));
    for(const s of [-1,1]){
      b.add('box',dark,s*3.5,y+1.04,i,.174,.12,1.09);b.add('post',dark,s*3.51,.54*y,i,.118,y+2,.118);
      if(i%7===0){b.add('post',dark,s*3.54,y+2,i,.079,4,.079);b.add('post',rose,s*3.46,y+3.35,i,.31,.86,.31);b.bulb(s*3.44,y+3.37,i,.29,4.9);}
    }
  }
  for(let i=0;i<36;i++){
    const x=(16+rng()*35)*(i%2?1:-1),z=35-rng()*80,k=2+rng()*8;
    if(morning){
      b.add('box','#795762',x,.63,z,3.21,1.26,1.7);b.add('post','#605565',x,k*.5,z,.11,k,.11);
      b.rod('#765862',.07,[x,k,z],[x+3,k*.8,z]);b.rod('#765862',.064,[x,k,z],[x-1.52,.3,z]);
    }else{
      b.add('leaf',rough?'#252535':pine,x,-.08,z,4,k*.31,3.62);
      if(i%3===0){b.add('box','#663f38',x,k*.32,z,3,2.32,2.21);b.add('cone',dark,x,k*.32+1.63,z,2.72,1.49,2.72);b.bulb(x,k*.32,z+1.12,.31,5);}
    }
  }
  if(morning)for(let i=0;i<5;i++){
    const x=i*6-11,z=-33-rng()*14;b.add('leaf','#402f42',x,.13,z,2.2,.52,.57);b.add('orb',dark,x,.84,z,.29,.69,.3);
    b.rod(dark,.051,[x-1,.02,z],[x+1,1.7,z]);
  }
  const beams=[];
  if(rough)for(const [x,z] of routes.squall.path){
    for(let i=0;i<6;i++)b.add('post',i%2?'#ac4033':paper,x+3.2,i*1.48,z,1.22-i*.093,1.51,1.22-i*.093);
    b.add('cone',dark,x+3.2,9.18,z,1.48,1.62,1.48);b.bulb(x+3.2,8.5,z,.64,10);
    const beam=group(scene,x+3.2,8.5,z);beams.push(beam);mesh(beam,new T.ConeGeometry(3.4,35,20,1,true),new T.MeshBasicMaterial({color:0xffe7b2,transparent:true,opacity:.105,depthWrite:false,side:T.DoubleSide}),0,-1.21,-17.4,Math.PI*.47);
  }
  const ship=group(scene),boat=workshop(ship);
  const foam=bridge?null:lights(ship,Array.from({length:190},(_,i)=>{
    const f=i/190;return [(i%2?1:-1)*(.44+f*2.41+rng()*.41),-.09,.11+6*f,.28*rng()*(1-f),morning?'#ffd399':'#b5faff'];
  }));
  if(bridge){
    const cloth=new T.ConeGeometry(2.14,.74,24,1,true);mesh(ship,cloth,new T.MeshBasicMaterial({color:0xc44028,side:T.DoubleSide}),0,0,0);
    for(let i=0;i<24;i++)boat.rod(brass,.018,[0,.33,0],[2.13*Math.sin(i*tau/24),-.37,2.13*Math.cos(i*tau/24)]);
    boat.rod(oak,.032,[.65,-1.92,-.25],[0,.33,0]);
  }else if(id==='survey'){const {hull}=surveyHull(ship);hull.rotation.y=Math.PI;hull.scale.setScalar(1.37);}
  else{
    boat.add('leaf',oak,0,.19,0,.91,.47,2.21);boat.rod(brass,.044,[0,.43,-.36],[0,3.51,-.36]);
    const sail=new T.Shape();sail.moveTo(.08,3.47);sail.lineTo(1.46,.88);sail.lineTo(.08,.83);
    mesh(ship,new T.ShapeGeometry(sail),new T.MeshBasicMaterial({color:0xffdf9c,side:T.DoubleSide}),0,0,-.32);
  }
  boat.finish();return (a,p,t)=>{
    if(foam){foam.position.z=.44*Math.cos(t*3);foam.scale.x=1+.14*Math.cos(t*2);}
    for(const beam of beams)beam.rotation.y=t*.74;
    ship.visible=!bridge||a.extra;ship.position.set(p.x,bridge?eyeLevel(a,p)+1.08:.24+.12*Math.sin(t*2),p.z);ship.rotation.y=-p.angle;ship.rotation.z=.055*Math.cos(t*2);
  };
}
function machinery(scene,b,rng,id){
  const gears=[],ink=id==='archive',pcb=id==='copper';
  if(ink)for(const s of [-1,1])for(let i=0;i<11;i++){
    const root=group(scene,s*8.4,0,20-i*5,-s*Math.PI/2),rack=workshop(root);
    for(let j=0;j<15;j++){
      rack.add('box',oak,0,j*.74,0,4.92,.14,.63);bindery(rack,rng,0,.07+j*.74,0,39);
    }
    rack.add('post',brass,2.48,6,.37,.114,12,.114);rack.bulb(2.29,3,.69,.165,3);rack.finish();
    b.rod(brass,.085,[s*8.3,11.51,20-i*5],[0,16,20-i*5]);
    if(s>0)b.bulb(0,15.8,20-i*5,.25,5);
  }
  if(pcb)for(let i=0;i<111;i++){
    const x=(9+rng()*19)*(i%2?1:-1),z=24-rng()*60,h=1+rng()*16;
    b.add(i%3?'post':'box',dark,x,h/2,z,1.74,h,1.85);
    for(const y of [h,h*.93,.34])b.add('post',i%4?'!#35ffd0':gold,x,y,z,1.77,.137,1.9);
    for(let j=0;j<8;j++)b.add('box',brass,x+(x<0?1.88:-1.88),.183,z-1+j*.29,1.3,.356,.142);
  }
  if(id==='codex')for(let i=0;i<19;i++){
    const r=1.39+rng()*3.12,x=i%2?8.63:-8.63,y=r+rng()*6,z=18-i*3.4;
    const wheel=group(scene,x,y,z),g=workshop(wheel);gears.push(wheel);
    for(const k of [.18,.88,1])ring(wheel,0,0,0,k*r,.082,k===1?'#603418':'#8d5625');
    for(let n=0;n<32;n++){
      const a=n*tau/32;g.add('box',oak,Math.sin(a)*r,Math.cos(a)*r,0,.28,.64,.56,0,0,-a);
      if(n%4===0)g.rod(brass,.087,[0,0,0],[Math.sin(a)*r,Math.cos(a)*r,0]);
    }
    g.add('post',brass,0,0,-4,.16,8,.16,0,Math.PI/2);g.finish();
  }
  if(ink){
    mesh(scene,new T.PlaneGeometry(17,65),basic(wood(1024,1536)),0,.011,-4,-Math.PI/2);
    const rug=paint(512,512,(c,w,h)=>{
      c.fillStyle='#7a3025';c.fillRect(0,0,w,h);c.strokeStyle='#cd9457';
      for(const x of [18,28,63,449,484,494])c.strokeRect(x,0,2,h);
      for(let j=0;j<8;j++)for(const x of [45,467]){c.save();c.translate(x,j*64+32);c.rotate(.785);c.strokeRect(-12,-12,24,24);c.restore();}
      c.translate(256,256);for(let i=0;i<16;i++){c.rotate(Math.PI/8);c.beginPath();c.ellipse(0,73,29,92,0,0,tau);c.stroke();}
    });rug.wrapT=T.RepeatWrapping;rug.repeat.y=11;
    mesh(scene,new T.PlaneGeometry(5.6,62),basic(rug),0,.024,-3,-Math.PI/2);
    for(let i=0;i<106;i++){
      const x=rng()*12-6,y=4+rng()*8,z=22-rng()*49;
      b.add('box',paper,x,y,z,.47,.032,.34,rng(),rng(),rng());b.bulb(x,y+.14,z,.034,.74);
    }
  }
  if(pcb)for(let j=-6;j<=6;j++)for(let i=-35;i<=25;i+=4){
    const x=j*1.18,k=i%3?0:1;b.rod(j%2?brass:gold,.033,[x,.03,i],[x+k,.03,i+1]);b.rod(brass,.043,[x+k,.03,i+1],[x,.03,i+4]);b.add('post',brass,x,.049,i,.112,.061,.112);
  }
  return (a,p,t)=>gears.forEach((g,i)=>g.rotation.z=(i%2?-1:1)*(.1+a.done*.29)*t);
}
export function waylights(scene,id){
  const route=routes[id];
  const boat=id==='delivery'?surveyHull(scene).hull:null;
  const stops=route.path.map(([x,z,y],i)=>{
    const node=group(scene,x,y??baseHeight(id,x,z)+1.52,z),hoop=ring(node,0,0,0,id==='delivery'?2.26:.48,.037,route.ink);
    const beacon=lights(node,[[0,0,0,2.36,route.ink]]);
    const jewel=mesh(node,new T.OctahedronGeometry(.246),new T.MeshBasicMaterial({color:0xffdf94}));
    const lit=group(node),b=workshop(lit);
    for(let j=0;j<18;j++){
      const a=tau*j/18;b.bulb(Math.sin(a),Math.cos(a),0,.038,.7,route.ink);
      if(route.quiz)b.rod('!'+route.ink,.016,[0,0,0],[Math.sin(a)*7,7+Math.cos(a)*6,-2]);
    }
    b.finish();return (a,p,t)=>{
      const open=i===a.order&&a.done<3;lit.visible=!!(a.mask&(1<<i));
      if(boat&&i===2){
        node.position.x=x+2.7*Math.sin(a.age*.46);boat.position.set(node.position.x,-.23,z);boat.rotation.y=Math.PI/2;
      }
      beacon.visible=open;hoop.material.color.set(open?route.ink:lit.visible?'#ffda72':'#897067');
      jewel.rotation.y=t*1.3;jewel.position.y=.19*Math.cos(t*1.8);jewel.visible=open;
    };
  });
  return (a,p,t)=>stops.forEach(refresh=>refresh(a,p,t));
}
export function plate(scene,id){
  const b=workshop(scene),rng=random(1891),sky=wash(scene,id);
  const build=id==='metro'?city:routes[id].quiz?machinery:['stag','dream'].includes(id)?grove:['scroll','mist'].includes(id)?peaks:harbour;
  const tick=build(scene,b,rng,id),stops=id!=='metro'&&waylights(scene,id);b.finish();
  let wings;
  if(id==='mist'||id==='scroll'){
    wings=group(scene);const aero=workshop(wings);
    for(const s of [-1,1]){
      for(let j=0;j<11;j++){
        const x=.79+j*.14,y=-.36+.039*j,z=-.64-j*.04;
        aero.add('leaf',j%2?'#e3b468':'#ffe5b0',s*x,y,z,.11,.026,.59-j*.029,-s*.24,.14);
        aero.rod(brass,.011,[s*.18,-.36,-.46],[s*x,y+.021,z-.21]);
      }
      aero.rod(oak,.028,[s*.19,-.42,-.59],[s*2.48,.13,-1.29]);
    }
    aero.finish();
  }
  return (renderer,cam,p,state,time,dt,bob,reduced)=>{
    const a=state.chapter,t=reduced?0:a.age,boat=['squall','survey','dawnSail'].includes(id),dist=boat?4.8:0;
    const y=eyeLevel(a,p)+(boat?1.74:0)+(a.ride?6.53:0);
    cam.position.set(p.x-Math.sin(p.angle)*dist,y,p.z+Math.cos(p.angle)*dist);
    cam.rotation.set(p.pitch-(boat?.27:0),-p.angle,reduced?0:boat?.021*Math.sin(t*2):0,'YXZ');
    if(wings){wings.visible=a.air;wings.position.copy(cam.position);wings.quaternion.copy(cam.quaternion);wings.translateZ(-.41-.1*Math.sin(t*2));}
    sky(t,cam,a);tick(a,p,t,dt);if(stops)stops(a,p,t);
    renderer.render(scene,cam);return true;
  };
}
