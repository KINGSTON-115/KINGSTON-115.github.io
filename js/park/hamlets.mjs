import * as T from 'three';
import { group,workshop,lights,sign,random,tau } from './art.mjs';
import { channel,hill,width,buildings,span,rise,crossings,stallsAt } from './regions.mjs';
const tile='#264657',lacquer='#943a29',brass='!#e8ab55',timber='#613329',beam='#df8a46';
const sides=[-1,1];
function lantern(b,x,y,z,s=1){
  b.add('orb','!#f74b26',x,y,z,.33*s,.48*s,.33*s);
  for(const k of [-.32,0,.32])b.add('post',brass,x,y+k*s,z,(k?.22:.33)*s,.05*s,(k?.22:.33)*s);
  b.add('post',beam,x,y-.58*s,z,.033*s,.42*s,.033*s);b.bulb(x,y,z,.035*s,2.3*s,'#ff5a20');
}
export function village(scene,b,rng){
  let rotor;
  for(const [i,{x,z,w,d,h,church,mill}] of buildings.night.entries()){
    const y=hill(x,z),top=y+h;
    b.add('box',church?'#89a1ab':['#50708d','#a56944','#608081','#917959'][i%4],x,y+h/2-1,z,w,h+2,d);
    // Infill the gable and let a few chimneys break the roof line.
    for(let k=0;k<8;k++)b.add('box','#5e6075',x,top+k*.17,z,w*(.82-k*.098),.2,d-.04);
    if(!church&&!mill)b.add('box','#764938',x-1.86,top+.92,z+1.6,.64,2.32,.68);
    for(const s of sides){
      b.add('box',i%3?'#263851':'#823e31',x+s*w*.255,top+.37,z,w*.69,.26,d+.85,0,0,-s*.54);
      for(const k of [-1,0,1]){
        const c=(i+k)%4?'!#ffb439':'!#fff1a2';
        b.add('box',c,x+1.83*k,top-1.38,z+s*(d/2+.01),.82,1.19,.05);
        b.add('box',c,x+s*(w/2+.01),top-1.38,z+1.83*k,.05,1.19,.76);
        b.add('box',tile,x+1.83*k,top-1.38,z+s*(d/2+.06),.073,1.2,.05);
      }
      b.bulb(x,top-1,z+s*(d/2+.12),.045,4,'#ffbd44');
    }
    b.add('box','#243343',x,y+1,z+d/2+.1,1.38,2.8,.23);
    if(church){
      b.add('box','#648395',x,y+5.5,z+4,3.9,13,3.9);
      b.add('cone','#132b44',x,y+16.5,z+4,3.25,10,3.25,.785);
      b.add('post',brass,x,y+21.5,z+4,.05,2.4,.05);b.bulb(x,y+22.6,z+4,.15,4);
      for(let i=-1;i<=1;i++)b.add('box','!#ffcf55',x+i*.92,y+9.4,z+6,.45,2.3,.1);
      b.add('post',brass,x,y+5.3,z+6,1.19,.16,1.19,0,Math.PI/2);
      b.add('post','#19405d',x,y+5.3,z+6.1,1.02,.13,1.02,0,Math.PI/2);
      for(let i=0;i<8;i++)b.rod(brass,.04,[x,y+5.3,z+6.19],[x+Math.sin(i*tau/8),y+5.3+Math.cos(i*tau/8),z+6.19]);
    }
    if(mill){
      rotor=group(scene,x,top,z+3.4);const sails=workshop(rotor);
      for(let j=0;j<4;j++){
        const a=tau*j/4;
        sails.add('box','#ffe3a5',Math.cos(a)*3.5,Math.sin(a)*3.5,0,5.3,1.05,.13,0,0,a);
        sails.rod(brass,.07,[0,0,.1],[Math.cos(a)*6.3,Math.sin(a)*6.3,.1]);
      }
      sails.finish();
    }
  }
  // Cypress silhouettes up the slope, with a gap for the path to the belfry.
  for(let i=0;i<144;i++){
    const x=i<4?[-8,-10,13,15][i]:(rng()-.5)*137,z=i<4?22-i*2:135*rng()-70;
    if(z>45||Math.abs(x)<7||Math.abs(x)<20&&z>16&&i>=4)continue;
    const y=hill(x,z),h=i<2?15-i*4:3+rng()*10;
    for(let j=0;j<4;j++){
      const s=(1.1-j*.16)*h*.13;
      b.add('cone',j%2?'#0c2638':'#153e40',x+Math.sin(j*2)*s*.37,y+h*(.28+j*.14),z,s,h*.78,s);
    }
  }
  // Wheat growing in curved furrows either side of the winding road.
  for(const side of sides)for(let row=0;row<20;row++)for(let i=0;i<94;i++){
    const z=15+i*.33,x=side*(2.66+row*.52)+Math.sin(z*.21)*2+.19*rng(),y=hill(x,z);
    b.add('orb',row%4===2?'#eeac46':i%2?'#b17632':'#b9983c',x,y+.21,z,.07,.22+rng()*.28,.065,0,0,.22+.27*Math.sin(z*.61));
  }
  for(let i=0;i<1100;i++){
    const x=(rng()-.5)*88,z=70*rng()-14,y=hill(x,z);
    if(z>46||Math.abs(x-2*Math.sin(z*.21))<2)continue;
    b.add('orb',i%3?'#d1a03e':'#879638',x,y+.19,z,.066,.22+rng()*.27,.075,0,0,.4);
  }
  for(let i=0;i<200;i++){
    const z=50-i*.32,x=Math.sin(z*.21)*2;
    b.add('leaf',i%2?'#96815b':'#75654c',x,hill(x,z)-.09,z,2.12,.18,.87);
  }
  const sparks=lights(scene,Array.from({length:680},()=>[rng()*114-57,1+rng()*19,rng()*118-59,rng()*.57+.18,'#ffd452']));
  return t=>{rotor.rotation.z=t*.36;sparks.position.y=Math.sin(t*.4)*.72;};
}
function bridge(b,id,z){
  const extent=span(id),x=channel(id,z),count=50,step=extent*2/count;
  const point=(i,d,h)=>[x+i*step,h+rise(id,i*step),z+d];
  const ink=id==='jade'?'#96533a':lacquer;
  for(let i=-count/2;i<count/2;i++){
    const [px,y]=point(i+.5,0,0),slope=Math.atan2(rise(id,(i+1)*step)-rise(id,i*step),step);
    b.add('box',i%2?'#ba7449':'#c7875a',px,y-.15,z,step/Math.cos(slope)+.026,.3,5.2,0,0,slope);
    for(const side of sides){
      const p=(offset,h)=>point(i+offset,side*2.42,h);
      for(const h of [-.77,-.28,.43,.98])b.rod(h===.98?brass:ink,h<0?.2:.075,p(0,h),p(1,h));
      if(i%2===0){b.rod(ink,.095,p(0,-.67),p(0,1.17));b.add('orb',brass,...p(0,1.23),.15,.18,.15);}
      if(i%4===0 && i<22){
        b.rod(beam,.07,p(0,-.7),p(4,-.2));b.rod(beam,.07,p(0,-.2),p(4,-.7));
      }
      if(i%10===0){b.rod(ink,.073,p(0,0),p(0,2.65));lantern(b,...p(0,2.48),.88);}
    }
  }
}
// Rising eaves: the last two courses curl back up, and gold corner ribs
// trace the roof against the sky. Every tier shares the same batched pieces.
function roof(b,x,y,z,r){
  for(let i=0;i<7;i++){
    const q=i/6,s=r*(1-q*.67),h=y+q*q*r*.39;
    b.add('box',i?tile:timber,x,h,z,s*2,.26+q*.46,s*2);
  }
  for(const a of sides)for(const d of sides){
    b.rod('#bc9158',.078,[x+a*r*.3,y+r*.41,z+d*r*.3],[x+a*r,y,z+d*r]);
    b.rod(brass,.066,[x+a*r,y,z+d*r],[x+a*r*1.16,y+.42,z+d*r*1.16]);
    b.add('box',beam,x+a*r,y-.1,z,.11,.19,r*2);
    b.add('box',beam,x,y-.1,z+d*r,r*2,.19,.11);
  }
}
function house(b,x,z,y,h,r){
  b.add('box','#ebca90',x,y+h/2,z,2*r,h,2*r);
  for(const s of sides)for(let k=-2;k<=2;k++){
    const d=k*r*.5;
    if(k<2){
      b.add('box','!#ffb953',x+d+r*.25,y+h*.56,z+s*(r+.035),r*.35,h*.55,.1);
      b.add('box','!#ffb953',x+s*(r+.035),y+h*.56,z+d+r*.25,.1,h*.55,r*.35);
    }
    b.add('post',lacquer,x+d,y+h/2,z+s*r,.13,h,.13);
    b.add('post',timber,x+s*r,y+h/2,z+d,.13,h,.13);
  }
  for(const k of [.22,.69,.82]){
    b.add('box',timber,x,y+h*k,z,2*r+.21,.13,2*r+.21);
  }
  roof(b,x,y+h,z,r*1.47);
}
function skiff(b,x,z,s){
  b.add('box',timber,x,.02,z,1.74*s,.77,6.7*s);
  for(const side of sides){
    b.add('box',beam,x+side*.87*s,.32,z,.12,.23,6.84*s);
    b.add('box',timber,x,.18,z+side*3.66*s,1.56*s,.58,1.48*s,0,-side*.32);
  }
  b.add('post',timber,x,3.5*s,z,.07,6.8*s,.07);
  for(let k=0;k<9;k++){
    const u=(k+.5)/9;
    b.add('box',k%2?'#fbd99d':'#fff0c6',x+.63*s*Math.sin(u*Math.PI),s*(1.75+u*4.8),z,.16,s*.54,s*(3.4-u*.85));
  }
  lantern(b,x,.94,z+2.9*s,.71);
}
function pine(b,x,z,h,rng,jade){
  b.rod(timber,.18,[x,-.5,z],[x+.8,h,z]);
  for(let j=0;j<7;j++){
    const a=j*2.4,q=(1-j/8)*h*.56,y=h*(.52+j*.082),px=x+.8+Math.sin(a)*q,pz=z+Math.cos(a)*q;
    b.rod(timber,.094,[x+.34,y-.92,z],[px,y,pz]);
    const s=1.42+rng()*.68;
    b.add('leaf',jade?['#13534b','#2a7059','#638352'][j%3]:['#b54227','#e4762a','#a65427'][j%3],px,y,pz,s,jade?.64:1.52,s);
  }
}
function stalls(scene,b){
  const names=['纸墨','茶坊','绣庄','香铺','书局','酒肆','灯市','客栈'];
  for(const side of sides)for(const [i,z] of stallsAt.entries()){
    const x=side*17;
    b.add('box',i%2?'#3c7276':lacquer,x,3.16,z,3.7,.14,6.9,0,0,side*.13);
    b.add('box',timber,x,.56,z,1.51,1.12,6.35);
    for(const k of sides){
      b.add('post',timber,x-side*1.5,1.55,z+3*k,.095,3.1,.095);
      lantern(b,x-side*1.66,2.56,z+2.67*k);
    }
    for(let k=-4;k<=4;k++)b.add('orb',k%2?'#ec7c29':'#f4bf5c',x,1.21,z+k*.65,.46,.27,.41);
    const signpost=group(scene,x-side*1.87,3.11,z,-side*Math.PI/2);
    sign(signpost,0,0,0,2.44,.95,(c,w,h)=>{
      c.fillStyle='#382324';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#ffdc87';c.lineWidth=8;c.strokeRect(11,11,w-22,h-22);
      c.textAlign='center';c.font='bold 195px SimSun,serif';c.fillText(names[side<0?i:7-i],w/2,h*.74);
    });
  }
}
export function riverside(scene,b,id,rng){
  const jade=id==='jade';
  for(const z of crossings[id])bridge(b,id,z);
  for(const {x,z,h,floors} of buildings[id]){
    if(jade){
      for(let j=0;j<floors;j++){
        house(b,x,z,j*3.48,3.22,3-j*.26);
        for(const a of sides)for(const d of sides)lantern(b,x+a*(3.75-j*.33),j*3.48+2.61,z+d*(3.75-j*.33),.8);
      }
      b.add('cone',brass,x,floors*3.48+2,z,.42,4,.42);
    }else house(b,x,z,0,h,4);
  }
  if(!jade)stalls(scene,b);
  if(jade){
    const bank=random(826);
    for(const side of sides)for(let i=0;i<380;i++){
      const z=bank()*148-74;
      if(crossings[id].some(k=>Math.abs(k-z)<4))continue;
      const x=channel(id,z)+side*(6.26+bank()*.94),size=.12+bank()*.28;
      b.add('leaf',i%2?'#517456':'#9bb662',x,-.389,z,size,.055,size);
      if(i%5===0)b.add('orb','!#ff9e91',x,-.27,z,.11,.14,.11);
      if(i%3===0)b.add('leaf','#436357',x+side*.74,-.21,z,.57,.36,.43);
      if(i%4===0)for(let j=0;j<4;j++)b.add('cone',j%2?'#53753e':'#92974b',x+side*.76,0,z+j*.14,.085,1.24*bank()+.5,.07,0,0,.25);
    }
  }
  for(const side of sides){
    for(let z=-83;z<84;z++){
      const x=channel(id,z)+side*width(id);
      b.add('box',jade?'#385a57':timber,x+side*.1,-.66,z,.48,1.38,1.16,Math.atan((channel(id,z+1)-channel(id,z-1))/2));
      if(z%6===0&&!crossings[id].some(k=>Math.abs(k-z)<5)){
        b.add('post',timber,x,.44,z,.12,1.63,.12);
        if(!jade)lantern(b,x,1.55,z,.78);
      }
    }
    for(let i=0;i<(jade?97:43);i++){
      const x=(jade?14+rng()*52:44+rng()*27)*side,z=rng()*146-73;
      if((jade&&z>47)||crossings[id].some(v=>Math.abs(v-z)<3.6&&Math.abs(x)<22))continue;
      if(buildings[id].some(h=>Math.abs(h.x-x)<6&&Math.abs(h.z-z)<6))continue;
      pine(b,x,z,3.7+rng()*6.5,rng,jade);
    }
    for(const z of [-60,-29,16,61]){
      if(jade&&z===61)continue;
      const mooring=!jade&&z===16&&side<0?26:z+side*2;
      skiff(b,channel(id,mooring)+side*(width(id)-(jade?2.8:1.86)),mooring,jade?.68:.86);
    }
  }
  if(!jade){
    for(const z of [-58,-29,-12,33,57]){
      let last;
      for(let i=-10;i<=10;i++){
        const x=i*1.76,y=6.52+x*x*.0058;
        if(last)b.rod(timber,.027,last,[x,y,z]);last=[x,y,z];
        if(i%2===0)lantern(b,x,y-.4,z,1.1);
      }
    }
  }
}

// The walkers share eight batches. Each bridge has two lanes; the merchants
// linger on the quay rather than following the player like quest markers.
export function passersBy(scene){
  const rng=random(318);
  const people=[];
  for(const z of crossings.bian)for(const side of sides)for(let i=0;i<4;i++){
    people.push({bridge:z,side,offset:i*.25+rng()*.085});
  }
  for(const bank of sides)for(const z of stallsAt){
    people.push({bank,z,offset:rng()*6});
    people.push({bank,z,offset:rng()*6,walking:true});
  }
  const palette=[0x2c7472,0xbf593b,0x42526d,0x9d4d57,0x888554,0xf1b465];
  const geo=(radius,base,h)=>new T.CylinderGeometry(radius,base,h,8);
  const parts=[
    [geo(.15,.32,.88),.62,null],[geo(.26,.18,.48),1.12,null],
    [geo(.242,.245,.11),.94,0x492e2d],[geo(.176,.14,.32),1.51,0xd18952],
    [geo(.186,.18,.107),1.613,0x321e25],[geo(.06,.37,.215),1.77,0xcc9453],[geo(.09,.14,.57),1.08,null,-.244],
    [geo(.09,.14,.57),1.08,null,.244],
  ].map(([geometry,y,color,x=0])=>{
    geometry.translate(x,y,0);
    const m=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),people.length);
    m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    people.forEach((_,i)=>m.setColorAt(i,new T.Color(color??palette[i%palette.length])));
    scene.add(m);return m;
  });
  const object=new T.Object3D();
  return time=>{
    people.forEach(({bridge,side,offset,bank,z,walking},i)=>{
      const t=time*.034+offset;
      let x,y=0,yaw;
      if(bridge!=null){
        const phase=t%1;
        x=side*(4*Math.abs(phase-.5)-1)*14.84;
        z=bridge+side*1.32*Math.tanh(6*Math.sin(tau*phase));
        yaw=side*(phase<.5?-1:1)*Math.PI/2;
        y=rise('bian',x);
      }else{
        x=bank*(walking?10.73:14.67);
        z+=Math.sin(t*4)*(walking?5.6:1.2);
        yaw=walking?(Math.cos(t*4)<0?Math.PI:0):bank*Math.PI/2;
      }
      const scale=.9+.03*(i%6);
      object.position.set(x,y+.031*Math.sin(t*223),z);
      object.rotation.set(0,yaw,.035*Math.sin(t*127),'YXZ');object.scale.setScalar(scale);object.updateMatrix();
      parts.forEach(m=>m.setMatrixAt(i,object.matrix));
    });
    parts.forEach(m=>m.instanceMatrix.needsUpdate=true);
  };
}
