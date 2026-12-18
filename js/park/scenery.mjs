import * as T from 'three';
import { group,mesh,workshop,lights,paint,basic,random,tau } from './art.mjs';
import { beacon } from './beacon.mjs';
import { aerostats } from './aerial.mjs';
import { polar,spokes,projects,pierAngle,coveAngle,west,turn,wheel } from './plan.mjs';

const gold='#dfa567',metal='#234657',light='!#ffce77';
function brassDeck() {
  return paint(1024,1024,(c,w)=>{
    c.translate(512,512);
    const gradient=c.createRadialGradient(0,0,80,0,0,512);
    ['#49716f','#192f40','#355455','#1b3139'].forEach((v,i)=>gradient.addColorStop(i/3,v));
    c.fillStyle=gradient;c.fillRect(-512,-512,w,w);
    for(let i=0;i<48;i++) {
      c.rotate(tau/48);c.strokeStyle='#b9b48770';c.lineWidth=1;
      c.beginPath();c.moveTo(0,0);c.lineTo(0,510);c.stroke();
      c.fillStyle='#f6c77b';c.fillRect(-1.5,420,3,i%3?20:46);
      if(i%3===0) {
        c.beginPath();c.moveTo(-65,160);c.lineTo(0,i%6?311:417);c.lineTo(65,160);c.lineTo(0,140);c.closePath();
        c.fillStyle=i%6?'#bf935543':'#cbb57579';c.fill();c.strokeStyle='#ffd690';c.lineWidth=2;c.stroke();
      }
    }
    for(const r of [143,150,189,240,312,333,388,415,447,454,478,489,500]) {
      c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=r%2===0?2:4;c.strokeStyle=r%3?'#bb975e':'#ffdc97';c.stroke();
    }
  });
}
function planks(){
  const rng=random(72034);
  const tex=paint(512,512,(c,w,h)=>{
    c.fillStyle='#291e26';c.fillRect(0,0,w,h);
    for(let i=0;i<16;i++) {
      c.fillStyle=['#845941','#90664e','#815a49','#745345'][Math.floor(rng()*4)];c.fillRect(0,i*32,w,30);
      c.fillStyle='#e1b17288';c.fillRect(0,i*32,w,1);
      for(let j=0;j<76;j++){c.fillStyle=rng()>.5?'#1e162524':'#ffde9c17';c.fillRect(rng()*512-80,i*32+rng()*29,rng()*194,.8);}
      for(const x of [14,498]) {c.fillStyle='#271f20';c.fillRect(x,i*32+12,3,4);}
    }
  });tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex;
}
function lantern(b,x,z,h) {
  b.add('post',metal,x,h/2,z,.076,h,.076);
  for(const [y,r,l,col] of [[.2,.19,.4,metal],[.43,.14,.08,gold],[h-.09,.13,.22,gold],[h,.29,.10,metal],[h+.31,.22,.51,'!#ffdf8e'],[h+.6,.3,.09,gold]])
    b.add('post',col,x,y,z,r,l,r);
  b.add('cone',metal,x,h+.81,z,.39,.42,.39);
  b.bulb(x,h+1.05,z,.059);b.bulb(x,h+.32,z,.13,2.4);
  for(let j=0;j<4;j++) b.add('post',gold,x+Math.sin(j*1.57)*.22,h+.3,z+Math.cos(j*1.57)*.22,.018,.58,.018);
}
function blossom(b,x,z,s,rng,autumn=false) {
  const bark='#593538';
  b.rod(bark,.19*s,[x,0,z],[x+.21*s,1.85*s,z]);
  const colors=autumn?['#ffac4c','#dd663b','#b84a42','#ef7b31']:['#ffa9a7','#e87685','#ab4465','#ffbec0'];
  for(let j=0;j<7;j++) {
    const angle=j*2.4,dx=Math.sin(angle)*s*1.14,dz=Math.cos(angle)*s*1.14;
    const y=(j===6?4.05:2.4+rng())*s;
    b.rod(bark,.10*s,[x+.16*s,1.36*s,z],[x+dx,y,z+dz]);
    for(let k=0;k<5;k++) {
      const r=(.46+rng()*.67)*s;
      b.add('leaf',colors[(k+j)%4],x+dx+(rng()-.5)*1.42*s,y+rng()*.86*s,z+dz+(rng()-.5)*1.42*s,r,r*.75,r,rng()*6);
    }
    if(j%2) {b.rod(gold,.009,[x+dx,y,z+dz],[x+dx,y-.51*s,z+dz]);b.bulb(x+dx,y-.53*s,z+dz,.098,1.3);}
  }
}
function flowerbed(b,x,z,s,rng) {
  for(let i=0;i<25;i++) {
    const a=rng()*tau,r=Math.sqrt(rng())*s;
    const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
    b.add('leaf',i%2?'#216462':'#305548',px,.21,pz,.42,.28+rng()*.28,.49,a);
    b.add('orb',['#ff9459','#ffbe9c','#f2748c','!#ffc974'][i%4],px,.48+rng()*.22,pz,.13,.11,.13);
  }
}
function bridge(scene,b,tex,angle,from,to,width,lamps=true) {
  const mid=polar(angle,(to+from)/2),length=to-from;
  const surface=tex.clone();surface.repeat.set(1,length/5.5);surface.needsUpdate=true;
  const g=group(scene,mid.x,0,mid.z,-angle);
  mesh(g,new T.PlaneGeometry(width,length),basic(surface),0,0,0,-Math.PI/2);
  b.add('box',metal,mid.x,-.35,mid.z,width,.65,length,-angle);
  const at=(r,k)=>[Math.sin(angle)*r+Math.cos(angle)*k,-Math.cos(angle)*r+Math.sin(angle)*k];
  for(const d of [-1,1]) {
    const span=angle===coveAngle&&d===-1?length-1.45:length;
    const edge=width/2-.1, [x,z]=at(from+span/2,d*edge);
    for(const [k,h,w,col] of [[0,.09,.18,gold],[0,.85,.09,metal],[0,.90,.04,light],[0,.4,.045,gold],[-.34,.012,.05,light],[-.42,.012,.02,gold]]) {
      const px=x+d*k*Math.cos(angle),pz=z+d*k*Math.sin(angle);
      b.add('box',col,px,h,pz,w,w,span,-angle);
    }
    const count=Math.round(span/1.65);
    for(let i=0;i<=count;i++) {
      const [x,z]=at(from+i*span/count,d*edge);
      b.add('box',metal,x,.54,z,.16,1.08,.16,-angle);
      b.add('box',gold,x,1.04,z,.2,.08,.2,-angle);b.bulb(x,1.134,z,.062,.86);
      if(lamps && i%3===0 && i!==count)lantern(b,x,z,1.89);
    }
  }
}
// A chain of hamlets runs along the forest edge. The windows share a
// single points buffer and disappear in daylight; the houses stay put.
function lakeshore(scene,b){
  const r=random(64091),windows=[],panes=workshop(scene),delays=[];
  for(let j=0;j<15;j++){
    const a=(j+.5)*tau/15;
    if(Math.cos(a)>.95)continue;
    for(let i=-3;i<=3;i++){
      const angle=a+i*.046,rad=51+r()*3.7;
      const {x,z}=polar(angle,rad),h=1.45+2.3*r(),w=1.3+.66*r();
      b.add('leaf','#143e46',x,-.89,z,4,1.7,3.6);
      b.add('box',i%3?'#315563':'#754c4c',x,h*.5,z,w,h,1.98,-angle);
      b.add('cone',i%2?'#112b40':'#9f4c32',x,h+.63,z,1.63,1.55,1.63);
      for(let k=0;k<2;k++){
        const lamp=polar(angle+(k-.5)*.015,rad-1.05);
        windows.push([lamp.x,h-.5,lamp.z,1.68,'#ffb258']);
        delays.push((Math.cos(a)*.5+.5)*.68+r()*.32);
        panes.add('box','!#ffda89',lamp.x,h-.5,lamp.z,.27,.49,.09,-angle);
      }
      if(!i){
        b.add('post','#ce9565',x,h+2,z,.6,4,.6);
        b.add('cone','#823c24',x,h+5.55,z,.98,3.2,.98);
        windows.push([x,h+7.17,z,3.8,'#ffdb91']);
      }
    }
  }
  const glow=lights(scene,windows,114),sizes=glow.geometry.attributes.diameter;
  let glass,last;
  panes.finish((kind,m)=>glass=m);
  const tint=new T.Color(),gold=new T.Color(0xffda89),blue=new T.Color(0x568094);
  return s=>{
    const level=Math.round(42*T.MathUtils.clamp(1.18-s.day*1.6+s.rain*.64,0,1))/42;
    if(level===last)return;
    last=level;glow.visible=level>0;
    for(let i=0,j=0;i<windows.length;i++){
      const lighthouse=windows[i][3]>2;
      const fade=lighthouse?.3+.7*level:T.MathUtils.smoothstep(level,delays[j]*.76,delays[j]*.76+.23);
      sizes.setX(i,windows[i][3]*fade);
      if(!lighthouse)glass.setColorAt(j++,tint.copy(blue).lerp(gold,fade));
    }
    sizes.needsUpdate=glass.instanceColor.needsUpdate=true;
  };
}
export function landscape(scene) {
  const b=workshop(scene),rng=random(76001),deck=basic(brassDeck()),wood=planks();
  // The lake meets a continuous cut-paper ridge, even from the wheel's summit.
  const ridge=[],inks=[],triangles=[],noise=random(1315);
  for(let i=0;i<=192;i++) {
    const a=i*tau/192,p=polar(a,81+3*Math.cos(6*a));
    // Leave space behind the long gallery, but no open seam in the skyline
    // when the visitor descends towards the wheel from the south.
    if(p.z<0&&Math.abs(p.x)<25)p.z-=32*(1-Math.abs(p.x)/25);
    const y=9+2.4*Math.sin(11*a)+2*Math.cos(17*a)+noise()*3;
    // Fold the paper back into a slope; a vertical wall gives away the
    // illusion when seen from the drone. Dark ink gathers at the foot.
    const q=polar(a,59+4*Math.cos(8*a));
    if(q.z<0&&Math.abs(q.x)<24)q.z-=51*(1-Math.abs(q.x)/24);
    ridge.push(q.x,-1,q.z,p.x,y,p.z);
    const stroke=.86+.14*Math.cos(87*a);
    inks.push(.008,.039,.051,.08*stroke,.19*stroke,.27*stroke);
    if(i) {
      const j=2*i;triangles.push(j-2,j-1,j,j,j-1,j+1);
    }
  }
  const paper=new T.BufferGeometry();
  paper.setAttribute('position',new T.Float32BufferAttribute(ridge,3));paper.setIndex(triangles);
  paper.setAttribute('color',new T.Float32BufferAttribute(inks,3));
  mesh(scene,paper,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  for(let i=0;i<96;i++) {
    const a=i*tau/96,r=68+rng()*36, p=polar(a,r),h=6+rng()**2*22;
    // The glass gallery continues north through the belt of islands.
    if(p.z<0 && Math.abs(Math.sin(a))<.4){
      for(const side of [-1,1]){
        const z=-46-i%10*6.2,offset=side*(14+noise()*7);
        b.add('leaf','#193e4a',offset,-1,z,8,2+noise()*4,9);
        for(let k=-2;k<=2;k++)b.add('cone','#16383c',offset+k,3,z+noise()*3,1.2,5+noise()*7,1.2);
      }
      continue;
    }
    b.add('cone',i%2?'#324762':'#245466',p.x,h*.39,p.z,6+rng()*12,h,10,a);
    const x=polar(a,54+rng()*9);
    b.add('leaf','#143544',x.x,-.8,x.z,9,2+rng()*2,6,a);
    for(let k=0;k<9;k++) {
      const t=polar(a+rng()*.11,52+rng()*7),s=2+rng()*6.5;
      b.add('cone',k%2?'#16383c':'#102934',t.x,s*.36,t.z,s*.2,s,s*.2);
    }
  }
  for(const r of [10.98,10.84,3.05,2.8,2.51]) {
    const h=r>10?-.02:r===3.05?.24:r===2.8?.34:.45;
    b.add('circle',metal,0,(h-.8)/2,0,r,h+.8,r);
    b.add('circle',r===2.51?'#1e7980':light,0,h,0,r+.015,.05,r+.015);
  }
  mesh(scene,new T.CircleGeometry(10.94,96),deck,0,.021,0,-Math.PI/2);
  // A ribbon of tiles wraps the circular promenade without stretching its UVs.
  const road=new T.RingGeometry(21,27,192,1);
  const tex=wood.clone();tex.repeat.set(1,30);tex.needsUpdate=true;
  for(let j=0;j<2;j++) for(let i=0;i<=192;i++) road.attributes.uv.setXY(j*193+i,j,i/192);
  mesh(scene,road,basic(tex),0,.016,0,-Math.PI/2);
  for(const r of [21,21.36,26.64,27]) {
    mesh(scene,new T.RingGeometry(r-.044,r+.044,192),new T.MeshBasicMaterial({color:0xffcd78}),0,.036,0,-Math.PI/2);
    if(r===21||r===27) mesh(scene,new T.CylinderGeometry(r,r,.76,192,1,true),new T.MeshBasicMaterial({color:0x193e49,side:T.DoubleSide}),0,-.38);
  }
  for(const a of spokes) bridge(scene,b,wood,a,10.56,21.42,5.55);
  bridge(scene,b,wood,0,26.68,32.4,5.55);
  bridge(scene,b,wood,pierAngle,26.68,40.3,4.45);
  const tower=beacon(scene);
  bridge(scene,b,wood,west,26.68,36.19,3.46,false);
  bridge(scene,b,wood,coveAngle,26.68,40.51,3.4,false);
  // The garden beds sit between the six open bridge landings.
  for(let i=0;i<12;i++) {
    const a=i*turn;
    if(i%2) {
      const p=polar(a,9.85);flowerbed(b,p.x,p.z,1.37,rng);blossom(b,p.x,p.z,1.12,rng,i===1||i===7);
    }
    const q=polar((i+.5)*turn,20.1);
    b.add('circle',metal,q.x,-.43,q.z,2.2,1.16,2.2);flowerbed(b,q.x,q.z,1.8,rng);
    if(i%3!==1 && i!==6 && i!==5)blossom(b,q.x,q.z,1.33,rng,i%2===0);
    const lamp=polar((i+.5)*turn,20.83);lantern(b,lamp.x,lamp.z,2.07);
    if(i!==1&&i!==3&&i!==8){const post=polar((i+.5)*turn,27.15);lantern(b,post.x,post.z,2.6);}
  }
  for(const p of projects) {
    b.add('circle',metal,p.x,-.5,p.z,6,1,6);
    b.add('circle',gold,p.x,-.08,p.z,6.05,.12,6.05);
    mesh(scene,new T.CircleGeometry(6,64),deck,p.x,.049,p.z,-Math.PI/2);
    for(const side of [-1,1]) {
      const e=polar(p.angle+side*.166,30.2);flowerbed(b,e.x,e.z,.85,rng);
      lantern(b,e.x,e.z,1.5);
    }
  }
  // Catenaries of tiny bulbs between the flowering islands.
  for(let i=0;i<12;i++) {
    const a=polar((i-.5)*turn,20.1),c=polar((i+.5)*turn,20.1);
    b.add('post',gold,a.x,2.28,a.z,.045,4.56,.045);
    let last;
    for(let j=0;j<=16;j++) {
      const t=j/16,x=T.MathUtils.lerp(a.x,c.x,t),z=T.MathUtils.lerp(a.z,c.z,t),y=4.6-4*t*(1-t)*1.52;
      const next=[x,y,z]; if(last)b.rod('#8f664d',.018,last,next);
      b.bulb(x,y-.064,z,.064,.91);last=next;
    }
  }
  const village=lakeshore(scene,b);
  const leaves=[];
  b.finish((kind,m)=>{if(kind==='leaf')leaves.push(m);});
  const flies=lights(scene,Array.from({length:440},()=>[rng()*66-33,rng()*6,rng()*63-31,.14+rng()*.29,'#ffdc6f']));
  const balloons=aerostats.map(([x,y,z,r],i)=>{
    const g=group(scene,x,y,z);g.scale.setScalar(r);
    const lathe=new T.LatheGeometry([[.14,-1.14],[.21,-.91],[.52,-.6],[.88,-.04],[1,.43],[.91,.91],[.59,1.23],[0,1.35]].map(([a,b])=>new T.Vector2(a,b)),24);
    const cloth=paint(512,256,(c,w,h)=>{
      for(let j=0;j<12;j++){c.fillStyle=j%2?'#ffd594':i%2?'#169297':'#e55137';c.fillRect(j*w/12,0,w/12+1,h);}
      for(const v of [14,24,141,151,211]){c.fillStyle='#dc8f44';c.fillRect(0,v,w,4);}
    });
    mesh(g,lathe,new T.MeshLambertMaterial({map:cloth,emissive:0x481609}));
    mesh(g,new T.BoxGeometry(.32,.23,.3),new T.MeshLambertMaterial({color:0xbb7342}),0,-1.36);
    lights(g,[[0,-1.14,0,2,'#ff9e2e']]);return {g,y};
  });
  // The canopies are instanced: colour the original blossom ink once per
  // season change without allocating another set of trees.
  const colors=[0xf5faff,0xffbb25,0xf15116].map(c=>new T.Color(c));
  const trees=leaves.flatMap(m=>{
    const list=[];
    for(let i=0;i<m.count;i++){
      const color=new T.Color();m.getColorAt(i,color);
      if(color.r>color.g*1.5&&color.r>.28)list.push({i,m,color});
    }
    return list;
  });
  let last='';const tint=new T.Color();
  return (t,s)=>{
    const season=s.weather+Math.round(10*s.opacity);
    if(season!==last){
      last=season;
      for(const {i,m,color} of trees){
        const winter=s.weather==='snow',fall=s.weather==='amber';
        tint.copy(color);
        if(winter||fall)tint.lerp(colors[winter?0:i%2?1:2],s.opacity*(.64+i%4*.075));
        m.setColorAt(i,tint);
      }
      for(const m of leaves)m.instanceColor.needsUpdate=true;
    }
    tower(t);village(s);flies.visible=s.day<.7;flies.rotation.y=t*.016;flies.position.y=.32*Math.sin(t*.7);
    balloons.forEach(({g,y},i)=>{g.position.y=y+Math.sin(t*.25+i)*.88;g.rotation.y=t*.06;});};
}

export function ferris(scene) {
  const base=group(scene,wheel.x,0,wheel.z,-pierAngle),frame=workshop(base);
  const axle=group(base,0,14.5,0),rotor=workshop(axle),cars=[];
  for(const side of [-1,1]) {
    for(const depth of [-1.15,1.15]) {
      frame.rod(metal,.41,[side*6,-.8,depth*2],[0,14.5,depth]);
      frame.rod(gold,.13,[side*5.48,-.8,depth*2],[0,14.5,depth]);
    }
    for(const r of [12.94,12.31,5,2.2]) mesh(axle,new T.TorusGeometry(r,.075,6,84),new T.MeshBasicMaterial({color:r===12.31?0xff9456:0xffde8b}),0,0,side*.59);
  }
  for(let i=0;i<18;i++) {
    const a=tau*i/18,xy=(r,z,da=0)=>[r*Math.sin(a+da),r*Math.cos(a+da),z];
    for(const side of [-1,1]) {
      rotor.rod('#d78046',.065,xy(1,.35*side),xy(12.9,side*.59));
      rotor.rod(light,.032,xy(2.2,.35*side),xy(12.3,side*.59,side*tau/18));
      for(let j=0;j<6;j++)rotor.bulb(...xy(12.93,side*.68,j*tau/108),.092,.98);
    }
    const g=group(axle,...xy(13,0));cars.push(g);
    const mat=new T.MeshBasicMaterial({color:i%2?0xef7850:0x19989a});
    mesh(g,new T.CylinderGeometry(.84,.6,.68,8),mat,0,-.72);
    mesh(g,new T.CylinderGeometry(.71,.7,.92,8),new T.MeshBasicMaterial({color:0xffdc89}),0,.08);
    mesh(g,new T.ConeGeometry(.9,.48,8),mat,0,.73);
  }
  mesh(axle,new T.CylinderGeometry(1.65,1.65,2.6,32),new T.MeshBasicMaterial({color:0xffb659}),0,0,0,Math.PI/2);
  frame.add('circle',metal,0,-.42,0,3.1,.86,3.1);frame.finish();rotor.finish();
  // The view moves with a hanging basket. Its low rail gives a stable
  // reference for the horizon while the visitor is free to turn around.
  const basket=group(base);
  const cabin=workshop(basket);
  for(const h of [-1.58,-1.02])mesh(basket,new T.TorusGeometry(1.21,.025,6,40),new T.MeshBasicMaterial({color:0xffc579}),0,h,0,Math.PI/2);
  cabin.add('circle',metal,0,-1.76,0,1.25,.29,1.25);
  for(let i=0;i<12;i++) {
    const a=tau*i/12,x=1.21*Math.sin(a),z=1.21*Math.cos(a);
    cabin.add('post',gold,x,-1.32,z,.026,.69,.026);
    if(i%3===1)cabin.bulb(x,-.95,z,.049,.49);
  }
  cabin.finish();let rider=null;
  const bulbs=[];axle.traverse(m=>{if(m.isPoints)bulbs.push(m);});
  return (t,ride,day)=>{
    for(const m of bulbs)m.visible=day<.65;
    const spin=ride===null?t*.083:ride*tau;
    axle.rotation.z=spin;cars.forEach(g=>{g.rotation.z=-spin;});
    basket.visible=ride!==null;
    if(ride===null){if(rider)rider.visible=true;rider=null;return;}
    rider=cars[9];rider.visible=false;
    basket.position.set(13*Math.sin(spin),14.5-13*Math.cos(spin),2.64);
    return basket.getWorldPosition(new T.Vector3());
  };
}
