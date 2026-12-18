import * as T from 'three';
import {group,mesh,workshop,lights,tau,random} from './art.mjs';
import {surveyHull} from './life.mjs';
import {course,afloat,mooring,bearing,ease,clearShore} from './navigation.mjs';
import {archipelago} from './archipelago.mjs';
import {bayLight} from './bay-light.mjs';
import {starWhale} from './whale.mjs';

function quad(scene){
  const body=group(scene),b=workshop(body),ivory='#fff4ce',ink='#122a3e',red='#e85827';
  const disc=new T.RingGeometry(.31,.407,40),blur=new T.MeshBasicMaterial({color:0xfff1d4,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false});
  const prop=[];
  b.add('leaf',ivory,0,.02,0,.375,.226,.71);
  b.add('box',ink,0,-.14,.08,.41,.13,.76);
  b.add('box',red,0,.122,.02,.182,.143,.94);
  b.add('box',ink,0,-.235,-.46,.22,.19,.2);b.bulb(0,.179,.42,.027,.43,'#69ffff');
  for(const x of [-1,1])for(const z of [-1,1]){
    const a=.79*x,c=.57*z;
    b.rod(ink,.067,[x*.13,0,z*.19],[a,.077,c]);
    b.rod(ivory,.047,[x*.13,.051,z*.19],[a,.117,c]);
    b.rod(ink,.021,[a,.078,c],[a,-.216,c]);
    b.add('post',ivory,a,.097,c,.099,.182,.099);b.add('post',red,a,.19,c,.094,.056,.094);
    b.bulb(a,.021,c+.07,.045,.83,x<0?'#ff4116':'#29ffb9');
    mesh(body,disc,blur,a,.252,c,-Math.PI/2);
    const blades=group(body,a,.255,c),rotor=workshop(blades);
    rotor.add('leaf',ink,0,0,0,.41,.018,.056);rotor.add('post',ivory,0,.014,0,.046,.04,.046);rotor.finish();prop.push(blades);
  }
  b.finish();return (p,v,t,fade)=>{
    body.visible=!afloat(v)&&!v.first;
    if(!body.visible)return;
    const ascent=ease((fade-.26)*1.6);
    body.position.set(p.x+ascent*6,v.y+.039*Math.sin(t*3)+ascent*10,p.z);
    body.rotation.set(-v.speed*.011,-p.angle,-v.bank*.16,'YXZ');
    prop.forEach((m,i)=>{m.rotation.y=t*(i%2?-37:37);});
  };
}
function wake(scene){
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(52*8*3),3),idx=[],colors=[];
  for(let i=0;i<52;i++)for(let j=0;j<8;j++){
    const k=i*8+j,fade=(1-i/52)**1.32;
    colors.push(.49*fade,.95*fade,fade);if(i&&j%2)idx.push(k-9,k-8,k,k-9,k,k-1);
  }
  g.setIndex(idx);g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const m=mesh(scene,g,new T.MeshBasicMaterial({transparent:true,opacity:.82,side:T.DoubleSide,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending}));
  m.frustumCulled=false;
  return v=>{
    g.setDrawRange(0,Math.max(0,v.wake.length-1)*24);
    for(let i=0;i<v.wake.length;i++){
      const {x,z,angle,age,speed}=v.wake[i],dt=v.age-age,amp=Math.max(0,1-dt/2.72)*Math.abs(speed)/10;
      const s=Math.sin(angle),c=Math.cos(angle);
      for(let j=0;j<8;j++){
        const d=(j<4?1:-1)*(.49+dt*(j%4<2?1.36:.87)+(j%2)*amp*(.22+.153*Math.sin(dt*18+j)));
        pos.setXYZ(i*8+j,x-s*.84+c*d,.036,z+c*.84+s*d);
      }
    }
    pos.needsUpdate=true;
  };
}
function swallow(node){
  const b=workshop(node);
  for(const s of [-1,1]){
    const pos=[],inks=[];
    const panel=(c,...points)=>{for(const [x,y,z] of points){pos.push(x*s,y,z);inks.push(...new T.Color(c).toArray());}};
    const tip=[3.3,1.58,-.41],eye=[1.43,.33,.1],head=[0,.28,.36],tail=[0,-.81,0];
    panel(0xffdf81,tip,head,eye);panel(0xd44229,tip,eye,[1.76,-.7,-.2]);
    panel(0x175270,head,eye,tail);panel(0xff8432,tail,eye,[1.76,-.7,-.2]);
    panel(0xf13b22,tail,head,[1.2,-2.56,-.47]);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(inks,3));
    mesh(node,g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    b.rod('!#ffe188',.053,head,[3.3*s,1.58,-.41]);
    b.bulb(1.45*s,.31,.18,.27,3);b.bulb(3.3*s,1.58,-.41,.086,3.4);
    for(let i=0;i<14;i++){
      const at=j=>[s*(1.2+.25*Math.sin(j*.62)),-2.56-j*.23,-.47-j*.27];
      b.rod(i%3?'!#ffbe48':'!#ffe9ad',.051,at(i),at(i+1));
    }
  }
  b.bulb(0,.17,.51,.51,9);b.finish();
}
function buoys(scene){
  const rng=random(894);
  const marks=course.map(({x,y,z},i)=>{
    const node=group(scene,x,y,z),star=group(node),b=workshop(node);
    if(i<3)swallow(star);
    else{
      if(i>3){
        b.add('post','#cf5d2c',0,.11,0,.68,.54,.68);b.add('post','#233d54',0,.45,0,.49,.24,.49);
        b.add('post','#ffdd90',0,1.19,0,.13,1.5,.13);b.bulb(0,1.93,0,.21,4.69);
      }
      mesh(star,new T.OctahedronGeometry(.86),new T.MeshBasicMaterial({color:0xffdb73})).scale.y=1.62;
      const ring=new T.TorusGeometry(1.56,.036,6,64);
      mesh(star,ring,new T.MeshBasicMaterial({color:0xffe391}));
      lights(star,[[0,0,0,12,'#ff9739']]);
    }
    b.finish();
    const motes=lights(node,Array.from({length:97},()=>{const a=rng()*tau,r=2.6+rng()*1.7;return [Math.sin(a)*r,rng()*5-1,Math.cos(a)*r,.12+rng()*.57,'#ffc778'];}));
    return (v,p,t)=>{
      const active=i===v.count,elapsed=t?t-v.chime:1;
      const caught=i<3&&i===v.count-1&&elapsed<.44;
      node.visible=i>3||caught||active||i===v.count+1;
      star.visible=caught||active||i===v.count+1;
      if(!node.visible)return;
      const scale=active?.33+.67*ease(elapsed*2.6):caught?1-ease(elapsed/.44):.33;
      star.scale.setScalar(scale*(active?1-ease(v.change*3+v.scan):1));
      star.position.y=(i>3?4.03:0)+.32*Math.sin(t*1.4+i);
      star.rotation.set(0,Math.atan2(p.x-x,p.z-z),i<3?.16*Math.cos(t*1.72+i):0);
      motes.rotation.y=t*.52;motes.visible=active;
      motes.scale.setScalar(1-ease(v.scan));
    };
  });
  // The paper wings fold into two gilded threads. One reaches the aerial,
  // then the boat sends the same gesture outward as concentric ripples.
  const stream=lights(scene,Array.from({length:160},(_,i)=>[0,0,0,.082+rng()*.27,i%4?'#ffd273':'#ff6d37']));
  stream.frustumCulled=false;
  const pos=stream.geometry.attributes.position;
  const rings=Array.from({length:4},()=>mesh(scene,new T.RingGeometry(.982,1,100),new T.MeshBasicMaterial({side:T.DoubleSide,color:0x66fff6,transparent:true,depthWrite:false}),0,.05,0,-Math.PI/2));
  return (v,p,t)=>{
    marks.forEach(draw=>draw(v,p,t));
    const u=t-v.chime;
    stream.visible=t>0&&v.count>0&&v.count<=3&&u<.94;
    if(stream.visible){
      const from=course[v.count-1],s=Math.sin(p.angle),c=Math.cos(p.angle);
      for(let i=0;i<pos.count;i++){
        const k=ease((u-i*.002)/.62),a=Math.sin(k*Math.PI),r=(i%2?1:-1)*(1.4*(1-k)+a*1.02);
        pos.setXYZ(i,from.x*(1-k)+p.x*k+c*r-s*a,
          from.y*(1-k)+v.y*k+a*(.94+.14*Math.sin(i*6)+r*.48),from.z*(1-k)+p.z*k+s*r+c*a);
      }
      pos.needsUpdate=true;
    }
    rings.forEach((m,i)=>{
      m.visible=!!v.scan||v.change>.5;
      if(!m.visible)return;
      const a=((v.scan||v.change)*1.48+i*.25)%1;m.position.set(p.x,.053,p.z);m.scale.setScalar(.7+a*13);m.material.opacity=.98*(1-a);
    });
  };
}
export function voyage(scene){
  const render=bayLight(scene),shore=archipelago(scene),fly=quad(scene),trails=wake(scene),guide=buoys(scene),whale=starWhale(scene);
  const {hull,lamp}=surveyHull(scene);lamp.visible=true;
  const letter=mesh(scene,new T.OctahedronGeometry(.39),new T.MeshBasicMaterial({color:0xffefba}));
  lights(letter,[[0,0,0,5.6,'#ffa94f']]);
  const draw=(renderer,cam,p,state,time,dt,bob,reduced)=>{
    const v=state.voyage,t=reduced?0:v.age,boat=afloat(v),k=boat?1:ease(v.change);
    shore(t);fly(p,v,t,k);trails(v);guide(v,p,t);whale(v,reduced);
    const ship=boat?p:mooring;
    hull.position.set(ship.x,.027*Math.sin(t*2),ship.z);hull.visible=!(boat&&v.first);
    hull.rotation.set(.02*Math.sin(t*2.8),boat?-p.angle:-bearing(mooring,course[4]),boat?v.bank*.058:0,'YXZ');
    letter.visible=!!v.change;
    if(v.change){
      const a=ease(v.change*1.44);
      letter.position.set(p.x+(mooring.x-p.x)*a,v.y*(1-a)+1.3*a,p.z+(mooring.z-p.z)*a);
      letter.rotation.y=t*3;letter.scale.setScalar(1-ease((v.change-.67)*4));
    }
    const s=Math.sin(p.angle),c=Math.cos(p.angle),portrait=cam.aspect<1;
    const opening=reduced||v.first?0:1-ease(t/1.86);
    const dist=v.first?-.41:(4.94+1.42*k+opening*1.58)*(portrait?1.2:1);
    const height=v.first?(boat?1.23:v.y):v.y*(1-k)+2.22+.52*k+opening*2.54+Math.sin(k*Math.PI)*1.79;
    cam.position.set(p.x-dist*s,height,p.z+dist*c);clearShore(cam.position,.82);
    const pitch=v.first?(boat?-.042:-.163):-.218+.018*k-opening*.19-.208*Math.sin(k*Math.PI);
    const since=v.whale?v.age-v.whale.start:0;
    const lookUp=v.whale ? .157*(reduced?1:ease(since*.5)*(1-ease((since-10)*.5))) : 0;
    cam.rotation.set(p.pitch+pitch+lookUp,-p.angle,0,'YXZ');
    render(renderer,cam,v,t);return true;
  };
  draw.dispose=render.dispose;return draw;
}
