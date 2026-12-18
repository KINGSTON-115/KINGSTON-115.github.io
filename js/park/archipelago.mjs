import * as T from 'three';
import {workshop,random,tau,group,mesh,lights} from './art.mjs';
import {islets} from './navigation.mjs';
const ivory='#ffdfa5',brick='#cc5736',ink='#233049',gold='#e5a454',teal='#185863';

// Warm pools of light run along the coast, so there is something to find
// even if the visitor turns away from the intended route.
function port(b,rng,x,z,r,i){
  const lighthouse=i%3===0;
  b.add('leaf','#3b4253',x,-1.6,z,r,6,r,i);
  b.add('leaf','#566d54',x,.27,z,r*.92,4.63,r*.92,i);
  for(let k=0;k<42;k++){
    const a=k*2.4,dx=Math.sin(a),dz=Math.cos(a),d=r*(.42+.56*rng()),u=x+dx*d,w=z+dz*d;
    const h=1+(1-d/r)*4.7;
    if(k<11&&i!==5){
      const y=h+rng()*1.9,roof=k%3?brick:teal;
      b.add('box',k%2?'#ed9b60':ivory,u,y-2,w,2.7,6,2.4);
      b.add('cone',roof,u,y+2.1,w,2.14,2.68,2.14,-a);
      for(const side of [-1,1]){
        b.add('box','!#ffcf6f',u+side*.63,y+.03,w+1.22,.44,.69,.064);
        b.add('box','!#ffe892',u+1.23,y+.1,w+side*.5,.054,.64,.35);
      }
    }else{
      const size=.64+rng()*.92;
      b.add('leaf',k%2?'#253443':'#65606a',u,h-1.68,w,size*1.6,1.7,size*1.64,a);
      if(d<r*.88){
        b.add('leaf',k%3?'#124348':'#287369',u,h+size,w,.76*size,size*2.3,.82*size);
        b.add('leaf','#103e45',u-.96,h+size*.67,w+.3,.62*size,size*1.73,.6*size);
      }
      if(k%4===1)b.bulb(u,h+.27,w,.104,3.8);
    }
  }
  if(lighthouse){
    const top=22;
    for(let j=0;j<5;j++){
      const s=3.18-j*.28;
      b.add('post',j%2?brick:ivory,x,4+j*3.46,z,s,3.53,s);
      b.add('post',ink,x,5.65+j*3.46,z,s+.05,.18,s+.05);
      for(let n=0;n<6;n++){
        const a=tau*n/6;
        b.add('box',ink,x+s*Math.sin(a),4+j*3.46,z+s*Math.cos(a),.49,1,.15,a);
      }
    }
    b.add('post',ink,x,top-2.47,z,3.08,.52,3.08);
    b.add('post','!#fff1af',x,top-.51,z,1.49,3.5,1.49);
    for(let n=0;n<12;n++){
      const a=tau*n/12;
      b.add('post',ink,x+1.61*Math.sin(a),top-.51,z+1.61*Math.cos(a),.089,3.6,.089);
      b.add('post',gold,x+2.93*Math.sin(a),top-1.71,z+2.93*Math.cos(a),.056,1,.056);
    }
    b.bulb(x,top,z,1.69,18,'#ffba3d');
    b.add('cone',brick,x,top+3.43,z,2.86,4.82,2.86);
    b.add('post',gold,x,top+5,z,.09,4.9,.09);
    b.bulb(x,top+7.42,z,.28,5.9);
  }else if(i!==5){
    b.add('box',ivory,x,8,z,4,12,4);
    for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
      for(const u of [-.71,.71])b.add('box',ink,x+u*Math.cos(a)+2*Math.sin(a),12,z+2*Math.cos(a)-u*Math.sin(a),.79,2.77,.11,a);
      b.bulb(x+2.04*Math.sin(a),9,z+2.04*Math.cos(a),.61,5);
    }
    b.add('cone',teal,x,18,z,3.62,9,3.62);b.bulb(x,22.64,z,.28,5);
  }
}
function viaduct(scene,b){
  // Solve each semicircle in the same frame as its connecting parapet.
  const tint='#793e44';
  for(let i=-8;i<=8;i++){
    const x=i*18;
    b.add('box',tint,x,5,-127,3.5,15,4.35);
    b.add('box',ink,x,1,-127,4.58,2.32,4.87);
    for(let n=0;n<16;n++){
      const a=Math.PI*(n+.5)/16;
      b.add('box',n%4?tint:'#a45746',x+9+8.66*Math.cos(a),4.41+8.66*Math.sin(a),-127,1.86,2.77,4,0,0,a-Math.PI/2);
    }
    b.add('box',tint,x,13,-127,18.04,2.28,4);
    b.add('box',ink,x,14.3,-127,18.04,.57,4.5);
    for(let j=0;j<4;j++)b.bulb(x-9+j*4.5,14.46,-124.65,.16,4);
  }
  const train=group(scene,0,14.62,-127),cars=workshop(train);
  for(let i=0;i<7;i++){
    const x=-i*9.66;
    cars.add('box',teal,x,1.45,0,9.4,2.7,2.95);cars.add('box',brick,x,2.84,0,9.64,.46,3.28);
    for(let j=0;j<6;j++)cars.add('box','!#ffe393',x-3.71+j*1.47,1.71,0,1.12,1.34,3.04);
  }
  cars.bulb(4.82,1.6,0,.39,11);cars.finish();return train;
}
function balloon(scene,x,y,z,r,color){
  const node=group(scene,x,y,z),b=workshop(node);
  const shape=new T.SphereGeometry(1,36,20);
  const pos=shape.attributes.position,vert=[];
  for(let i=0;i<pos.count;i++){
    const h=pos.getY(i),k=i%37;
    pos.setXYZ(i,pos.getX(i)*(.89+.21*h),h*1.14,pos.getZ(i)*(.89+.21*h));
    const c=new T.Color(Math.abs(h+.52)<.073||h>.93?gold:Math.floor(k/3)%2?color:ivory);
    vert.push(c.r,c.g,c.b);
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(vert,3));
  mesh(node,shape,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));
  b.add('post',ink,0,-1.054,0,.29,.14,.29);b.add('box',brick,0,-1.56,0,.37,.3,.36);
  for(const s of [-1,1])b.rod(ink,.012,[s*.32,-1,0],[s*.15,-1.51,0]);
  b.bulb(0,-1.25,0,.072,1.23);b.finish();node.scale.setScalar(r);
  return t=>{node.position.y=y+Math.sin(t*.42+x)*1.3;node.rotation.z=.083*Math.cos(t*.26+x);};
}
// Three folded ridgelines, with irregular snow shelves lit on one face.
// Deliberately leave a saddle to the west for the moon above the last buoy.
function ridges(scene){
  const rng=random(7326),pos=[],colors=[];
  function face(a,b,c,color){
    pos.push(...a,...b,...c);const ink=new T.Color(color);for(let i=0;i<3;i++)colors.push(ink.r,ink.g,ink.b);
  }
  for(let layer=0;layer<3;layer++){
    const cols=[],n=216,base=145+layer*39;
    for(let i=0;i<n;i++){
      const a=i*tau/n,turn=layer*4.31;
      const swell=1+.33*Math.sin(a*6+turn)+.31*Math.sin(a*13+turn)+.18*Math.sin(a*29-turn);
      const h=(11+layer*16)*(swell+.42*rng())*(1-.36*Math.max(0,-Math.sin(a))**4);
      const here=(u,d,y)=>[d*Math.sin(u),y,-d*Math.cos(u)];
      const radius=base+rng()*13;
      cols.push([here(a,base-19,-2),here(a+.02*rng(),radius-13,h*(.32+.25*rng())),
        here(a-.03,radius-5,h*(.68+rng()*.23)),here(a-.037,radius,h)]);
    }
    for(let i=0;i<n;i++)for(let j=0;j<3;j++){
      const u=cols[i],v=cols[(i+1)%n],snow=layer===2&&j===2&&u[3][1]>45;
      const lighter=v[3][1]<u[3][1];
      face(u[j],v[j],v[j+1],snow?(lighter?'#f7d7ae':'#a49abc'):lighter?'#765270':'#363563');
      face(u[j],v[j+1],u[j+1],snow?(lighter?'#ffdcb6':'#b2aac8'):lighter?'#684468':'#40446a');
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh(scene,g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));
}
export function archipelago(scene){
  const rng=random(1138),b=workshop(scene);
  ridges(scene);
  for(let i=0;i<54;i++){
    const a=i*tau/54,d=146+13*Math.sin(i*7.3),x=Math.sin(a)*d,z=Math.cos(a)*d;
    b.add('leaf','#2d3957',x,0,z,21,3+10*rng(),19,a);
    for(let j=0;j<13;j++){
      const y=5+rng()**2*16,u=x+18*rng()-9,v=z+15*rng()-7;
      b.add('cone','#1e384a',u,y*.52,v,3,y,2.4);
      if(j%4===1){
        const px=u*.92,pz=v*.92;
        b.add('box',j%2?'#a76650':'#dfb377',px,1,pz,4,6,4);
        b.add('cone',teal,px,5.38,pz,3.15,3,3.15);
        for(const s of [-1,1]){
          b.add('box','!#ffce73',px+s,2.78,pz,.63,.91,4.1);
          b.add('box','!#ffdb99',px,1.15,pz+s,4.1,.73,.56);
        }
        b.bulb(px,3,pz,.12,3.18);
      }
    }
  }
  islets.forEach(([x,z,r],i)=>port(b,rng,x,z,r,i));
  const train=viaduct(scene,b);b.finish();
  const balloons=[[-93,41,-68,10,brick],[61,36,-110,7,teal],[51,40,-7,9,brick],[-42,64,17,6,brick],[53,39,68,9,teal],[-116,64,19,9,teal]]
    .map(args=>balloon(scene,...args));
  const dust=lights(scene,Array.from({length:1600},()=>[(rng()-.5)*216,.15+rng()**4*16,(rng()-.5)*210,.16+.74*rng()**3,rng()<.4?'#ffaa55':'#5edeee']),66);
  return t=>{
    train.position.x=(t*9+151)%414-171;
    for(const drift of balloons)drift(t);
    dust.position.set(Math.sin(t*.46)*.93,.088*Math.sin(t*1.2),Math.sin(t*.26)*1.24);
  };
}
