import * as T from 'three';
import {mesh,random,tau,paint} from './art.mjs';
import {centre,trees,benchZ} from './cat-trail.mjs';

// Paint the shadow of a canopy once, then project the same light through the
// paving, flowers and the tips of the grass. No per-leaf shadow maps.
function canopy(r){
  const map=paint(1024,1024,c=>{
    c.translate(512,512);c.scale(25.6,25.6);
    c.fillStyle='#fff';c.fillRect(-20,-20,40,40);
    function spot(x,z,w,h,color,angle=0){
      c.save();c.translate(x,z);c.rotate(angle);c.scale(w,h);
      const g=c.createRadialGradient(0,0,.28,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'#0000');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    for(const [x,z,s] of trees){
      spot(x,z,4*s,5*s,'#000c');spot(x-1.6,z+5,1.02*s,8,'#000e',.32);
      for(let i=0;i<115;i++){
        const u=x-1.4+r()*10-5,v=z+r()*9;
        spot(u,v,1.05,.63,'#0007',.35);
        for(let j=0;j<12;j++)spot(u+r()*2-1,v+r()-.5,r()*.4+.18,r()*.19+.08,'#0009',.35);
      }
    }
    spot(-.6,benchZ+.93,6.26,2.1,'#000f',.06);
    spot(.2,-13.1,2.86,1.54,'#000f');
  });
  map.colorSpace=T.NoColorSpace;return map;
}
export function meadow(scene){
  const r=random(83463),shadow=canopy(r),clock={value:0};
  const pos=[],ink=[],flex=[],indices=[];
  function point(x,y,z,color,f=0){
    pos.push(x,y,z);ink.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255);flex.push(f);
  }
  // A folded blade, narrowed to a brush point. A shared root keeps the
  // stems and their corollas together when a gust goes through the lawn.
  function blade(x,z,h,w,a,curl,col){
    const i=flex.length,u=w*Math.cos(a),v=w*Math.sin(a),dx=-Math.sin(a)*curl,dz=Math.cos(a)*curl;
    point(x-u,-.04,z-v,0x204538);point(x+u,-.04,z+v,0x204538);
    point(x+dx*.3-u*.62,h*.57,z+dz*.3-v*.62,col,h*.22);
    point(x+dx*.3+u*.62,h*.57,z+dz*.3+v*.62,col,h*.22);
    point(x+dx,h,z+dz,col,h);
    indices.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4);
  }
  const grasses=[0x9bbd3e,0x489558,0x69b449,0xb5cd42,0x488552,0xced949];
  const petals=[0xff936f,0xffab94,0xffefc6,0xff7991,0xffb440,0xfff1ce,0xf66564];
  function flower(x,z,h,size,col){
    blade(x,z,h,.012,0,0,0x66a640);
    const tilt=r()*1.25+.1,yaw=r()*2.6-1.3,ct=Math.cos(tilt),st=Math.sin(tilt),cy=Math.cos(yaw),sy=Math.sin(yaw);
    function petal(a,d,up,colour){
      const u=Math.cos(a)*d*size,v=Math.sin(a)*d*size,b=up*size;
      point(x+u*cy+(b*st-v*ct)*sy,h+v*st+b*ct,z-u*sy+(b*st-v*ct)*cy,colour,h);
    }
    for(let j=0;j<8;j++){
      const a=j*tau/8,i=flex.length;
      petal(a,0,.04,0xff9931);petal(a-.41,.69,.09,col);petal(a-.16,1,.26,col);
      petal(a+.16,.99,.26,col);petal(a+.41,.69,.1,col);
      petal(a-.4,.32,.14,0xf99525);petal(a+.4,.32,.14,0xffc636);petal(a,0,.31,0xffda56);
      indices.push(i,i+1,i+2,i,i+2,i+3,i,i+3,i+4,i+5,i+6,i+7);
    }
  }
  for(let i=0;i<16400;i++){
    const x=r()*25-12.5,z=r()*42-21,edge=Math.abs(x-centre(z));
    const field=Math.min(1,Math.max(0,(edge-1.04)*.72));
    const size=(.34+.8*r())*(.11+field*.77)*(.77+.29*Math.sin(z*1.7+x*2));
    if(Math.hypot((x+.42)*.76,z-10.6)<1.63||edge<.86||Math.hypot(x,z+13.55)<1.66)continue;
    const a=r()*tau;
    if(field>.3&&r()<.065){
      flower(x,z,.34+size*1.37,.085+r()*.21,petals[Math.floor(r()*petals.length)]);
    }else{
      blade(x,z,size,.031+size*.068,a,size*r()*.72,grasses[i%6]);
      if(i%2)blade(x,z,size*.75,.034+size*.056,a+2.37,size*.46,grasses[(i+2)%6]);
    }
  }
  for(let i=0;i<51;i++){
    const x=-2.42+r()*4.4,z=-14.4+r()*2.13;
    if(x>-.21||x< -1.39){
      const h=r()*.35+.09;
      blade(x,z,h,.063,r()*tau,.15,grasses[i%6]);
      if(i%4===0)flower(x,z,h+.06,.079+r()*.071,petals[i%7]);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [key,values,n] of [['position',pos,3],['ink',ink,3],['flex',flex,1]])geo.setAttribute(key,new T.Float32BufferAttribute(values,n));
  geo.setIndex(indices);
  const light=`
    uniform sampler2D shade;
    varying vec3 pigment;varying float depth;
    vec3 expose(vec3 ink,vec3 p){
      float sun=texture2D(shade,.5+vec2(p.x+.35*p.y,-p.z+p.y)/40.).r;
      vec3 under=ink*vec3(.22,.45,.49)+vec3(.01,.042,.093);
      return mix(under,ink*vec3(1.1,.98,.72)+vec3(.06,.02,0.),sun*.94+.06);
    }`;
  const haze=`
    vec3 haze(vec3 col){return mix(col,vec3(1.,.804,.522),1.-exp(-.00145*depth*depth));}`;
  mesh(scene,geo,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock,shade:{value:shadow}},vertexShader:light+`
    uniform float clock;attribute float flex;attribute vec3 ink;
    void main(){vec3 p=position;
      p.x+=flex*(.097*sin(clock*1.86+p.z*1.6+p.x)+.06*sin(p.x*3.2-clock*2.1));
      pigment=expose(ink,p)*(.76+.48*smoothstep(.03,.77,p.y));
      vec4 v=modelViewMatrix*vec4(p,1.);depth=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying vec3 pigment;varying float depth;`+haze+`void main(){gl_FragColor=vec4(haze(pigment),1.);}`}));
  // Each punctuation mark in the path is a petal, an ochre pebble or a
  // small print. Keep the canvas out of sRGB decoding for hand-mixed inks.
  const ground=paint(2048,2048,c=>{
    c.translate(1024,1024);c.scale(51.2,51.2);c.fillStyle='#78963c';c.fillRect(-20,-20,40,40);
    function dab(x,z,w,h,a,color){
      c.fillStyle=color;c.beginPath();c.ellipse(x,z,w,h,a,0,tau);c.fill();
    }
    for(let j=0;j<680;j++){
      const z=r()*40-20,x=centre(z)+r()*2.3-1.15;
      dab(x,z,.58,.44,r(),'#dba65f55');
    }
    for(let i=0;i<20000;i++){
      const z=r()*40-20,x=r()*20-10,edge=Math.abs(x-centre(z));
      dab(x,z,r()*.146+.009,r()*.033+.009,r()*tau,edge<1.33?(i%2?'#79543955':'#ffe7aa85'):i%2?'#e8e95477':'#17673066');
      if(i%11===0)dab(x,z,.085,.042,r()*tau,i%3?'#ffca99':'#fd745d');
    }
    for(let j=-16;j<17;j++){
      const z=j*.92,x=centre(z)+(j%2?.19:-.19);
      dab(x,z,.102,.084,0,'#72442695');
      for(let k=-1;k<=1;k++)dab(x+.096*k,z-.131+Math.abs(k)*.036,.036,.046,.32*k,'#72442698');
    }
  });ground.colorSpace=T.NoColorSpace;
  mesh(scene,new T.PlaneGeometry(40,40),new T.ShaderMaterial({uniforms:{shade:{value:shadow},ground:{value:ground}},
    vertexShader:`varying vec2 at;varying float depth;void main(){at=uv;vec4 v=modelViewMatrix*vec4(position,1.);depth=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader:light+haze+`
    varying vec2 at;uniform sampler2D ground;void main(){vec3 p=vec3((at.x-.5)*40.,0.,(.5-at.y)*40.);
    gl_FragColor=vec4(haze(expose(texture2D(ground,at).rgb,p)),1.);}`}),0,-.013,0,-Math.PI/2);
  return t=>{clock.value=t;};
}
