import * as T from 'three';
import {group,mesh,random,workshop,lights,basic,paint,print} from './art.mjs';

// A moving paper theatre beyond the observatory. Only the furthest layer
// wraps around the room. The nearer cuts slide against it as you walk.
export function nightTrain(scene){
  const rng=random(352),b=workshop(scene);
  const sky=print('assets/sky-night.webp',3072);
  mesh(scene,new T.CylinderGeometry(65,65,72,88,1,true),basic(sky,{side:T.BackSide}),0,17).rotation.y=.74;
  const shore=paint(3072,768,(c,w,h)=>{
    for(let i=0;i<3;i++){
      c.fillStyle=['#426492','#254778','#102a4d'][i];c.beginPath();
      for(let x=0;x<=w;x+=2){
        const y=330+i*62+50*Math.sin(x*.016+i)+32*Math.sin(x*.024-i)+15*Math.sin(x*.042)+13*rng();c.lineTo(x,y);
        if(i===2&&rng()<.62){c.lineTo(x+2,y-rng()*36);c.lineTo(x+4,y+5);}
      }
      c.lineTo(w,h);c.lineTo(0,h);c.fill();
    }
    for(let i=0;i<440;i++){
      const x=rng()*w,y=438+30*Math.sin(x*.011)+rng()*79,a=13+rng()*18;
      c.fillStyle=['#38456a','#1e3553','#405578','#713e48'][i%4];c.fillRect(x,y,a,80);
      c.fillStyle='#121e3d';c.beginPath();c.moveTo(x-3,y);c.lineTo(x+a*.53,y-a*(i%18?.64:2.36));c.lineTo(x+a+3,y);c.fill();
      for(let j=0;j<2;j++)for(let k=0;k<4;k++)if(rng()<.68){c.fillStyle=k%2?'#ffb461':'#ffe5ae';c.fillRect(x+a*(.16+.42*j),y+4+k*11,a*.24,6);}
    }
    c.fillStyle='#132843';c.fillRect(0,544,w,h);
    for(let i=0;i<6800;i++){c.fillStyle=['#294772','#365f88','#5185ae','#ffc677','#7899b4'][i%5];c.globalAlpha=.18+rng()*.69;c.fillRect(rng()*w,544+rng()*224,rng()*24,rng()*3.1);}
  });
  // When the eye is right up to either window the landscape must still
  // reach the horizon. Wrap the town and let the arches land in real water.
  mesh(scene,new T.CylinderGeometry(43,43,28,112,1,true,Math.PI/2,Math.PI),basic(shore,{transparent:true,side:T.BackSide}),0,6,0);
  const water=paint(1536,768,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#132843');g.addColorStop(1,'#0a192e');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<4600;i++){
      const x=rng()*w,y=rng()*h;c.fillStyle=i%11?'#497da757':'#ffd6937a';c.fillRect(x,y,1+rng()*15,1+rng()*1.7);
    }
  });
  mesh(scene,new T.PlaneGeometry(103,49),basic(water),0,-2.53,-29,-Math.PI/2);
  // Low wooded headlands conceal both ends of the moving train.
  for(const side of [-1,1]){
    const bank=paint(1024,384,(c,w,h)=>{
      c.fillStyle='#0d2438';c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w;x+=3){
        const y=182+Math.cos(x*.013)*39+Math.sin(x*.024)*26+158*Math.exp(-x/62);
        c.lineTo(x,y);if(rng()<.35){c.lineTo(x+6,y-rng()*75);c.lineTo(x+10,y);}
      }
      c.lineTo(w,h);c.fill();
    });
    mesh(scene,new T.PlaneGeometry(22,9),basic(bank,{transparent:true,side:T.DoubleSide}),side*29,1.77,-23.7).scale.x=side;
  }
  const bridge=paint(2048,256,(c,w,h)=>{
    c.fillStyle='#0d2036';c.fillRect(0,0,w,h);c.fillStyle='#987c5b';c.fillRect(0,4,w,4);
    c.globalCompositeOperation='destination-out';
    for(let x=64;x<w;x+=128){c.beginPath();c.arc(x,94,53,Math.PI,Math.PI*2);c.lineTo(x+53,h);c.lineTo(x-53,h);c.fill();}
  });
  mesh(scene,new T.PlaneGeometry(57,7.125),basic(bridge,{transparent:true}),0,-2.91,-25);
  for(let i=-7;i<=7;i++)b.bulb(3.56*i,.59,-24.9,.053,.97);
  const train=group(scene,0,.68,-25),car=workshop(train);
  for(let i=0;i<4;i++){
    const x=-2.41*i;
    car.add('box','#ac3d21',x,.3,0,2.36,.52,.49);
    car.add('box','#213858',x,.59,0,2.37,.13,.52);
    for(let j=-3;j<=3;j++)car.add('box','!#ffcb70',x+j*.307,.39,.26,.213,.239,.04);
  }
  car.bulb(1.25,.28,.24,.099,2);car.finish();b.finish();
  return t=>{train.position.x=(t*1.66+21)%55-23;};
}

// The desk's copper traces climb out through the window. Each twig is
// timestamped, so a daughter circuit only lights after its parent reaches it.
export function signalGarden(scene){
  const rng=random(576),wire=[],tips=[];
  function branch(x,y,z,len,side,depth,when){
    const X=x+side*len*.46,Y=y+len*(.79+rng()*.35),Z=z+(rng()-.5)*len*.41;
    const end=when+len*.29;
    const mid=[X,y+len*.51,Z];
    wire.push([when,[x,y,z],mid,depth],[when+len*.14,mid,[X,Y,Z],depth]);
    if(depth){
      branch(X,Y,Z,len*(.565+rng()*.31),side*.63-.91,depth-1,end);
      branch(X,Y,Z,len*(.57+rng()*.31),side*.61+.91,depth-1,end);
    }else tips.push([end,X,Y,Z]);
  }
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const x=side*(1.64+.18*i),pos=[[x,.024,-1.95],[x,.024,-1.25+i*.16],[x+side*1.55,.024,-1.25+i*.16],[x+side*1.55,.024,-4.08],[x+side*.47,.024,-5.61]];
      for(let j=1;j<pos.length;j++)wire.push([i*.089+j*.13,pos[j-1],pos[j],4]);
    }
    for(let i=0;i<3;i++)branch(side*(3.64+i*1.35),-.43,-8.76-i*4,[1.95,3.62,2.33][i],side*.096,6,1.14+i*.54);
  }
  const coords=[],colors=[];
  for(const [,start,end,depth] of wire.sort((a,b)=>a[0]-b[0])){
    coords.push(...start,...end);
    const color=new T.Color(depth<2?'#ffe295':depth<4?'#8dfff2':'#56dbfe');colors.push(...color,...color);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const branches=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true}));scene.add(branches);
  tips.sort((a,b)=>a[0]-b[0]);
  const blooms=lights(scene,tips.map(([,x,y,z],i)=>[x,y,z,.4+rng()*.82,i%3?'#ff9931':'#41ece1']));
  const spark=lights(scene,wire.slice(0,24).map(([,a])=>[...a,.29,'#78ffe6']));
  spark.frustumCulled=false;
  let lines=0,flowers=0;
  return age=>{
    while(wire[lines]?.[0]<=age)lines++;
    while(tips[flowers]?.[0]<=age)flowers++;
    // Run a small current down each of the new traces, once.
    spark.visible=lines>0&&age<wire.at(-1)[0]+.25;
    if(spark.visible){
      const points=spark.geometry.attributes.position;
      for(let i=0;i<points.count;i++){
        const [at,a,b]=wire[Math.max(0,Math.min(wire.length-1,lines-1-i))];
        const k=T.MathUtils.clamp((age-at)*6,0,1);
        points.setXYZ(i,a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);
      }
      points.needsUpdate=true;
    }
    geo.setDrawRange(0,lines*2);blooms.geometry.setDrawRange(0,flowers);
    blooms.position.y=age>0?Math.sin(age*1.8)*.032:0;
  };
}
