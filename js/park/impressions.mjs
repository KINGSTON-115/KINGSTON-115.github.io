import * as T from 'three';
import {group,lights,mesh,paint,basic,random,tau,workshop} from './art.mjs';
import {panorama} from './panorama.mjs';
import {crossings,floorAt,rise,wheatHill,wheatPath} from './regions.mjs';
import {flightFrame,hoops} from './challenges.mjs';

// The pond is painted in horizontal dabs, with reflected willows near each bank.
function pond(scene,r){
  const tex=paint(1024,2048,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0);
    ['#244855','#528b80','#92b6b5','#87abd1','#b7ced1','#61958d','#27465c'].forEach((v,i)=>g.addColorStop(i/6,v));
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<38000;i++){
      const x=r()*w,y=r()*h;
      c.globalAlpha=.14+r()*.52;c.fillStyle=['#477584','#4a8e8e','#b9ddda','#d7b3cd','#ffefbb','#a1b168','#718eb9'][i%7];
      c.beginPath();c.ellipse(x,y,r()*27+3,1+4*r(),.14*r(),0,tau);c.fill();
    }
  });
  tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.NoColorSpace;
  const m=new T.ShaderMaterial({uniforms:{paper:{value:tex},time:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform sampler2D paper;uniform float time;
    void main(){vec2 p=v*vec2(1.,3.);float r=sin(p.y*309.+sin(p.x*57.+time)*2.+time*.72)+sin(p.x*41.+p.y*207.-time);
      vec3 col=texture2D(paper,p+vec2(r*.003,r*.001)).rgb;
      col+=vec3(.83,.67,.38)*smoothstep(1.75,2.,r)*(.25+smoothstep(.37,.48,.5-abs(p.x-.68)));
      float z=(.5-v.y)*192.+r*.15;
      float below=min(abs(z),min(abs(z-43.),abs(z+42.)));
      col*=.52+.48*smoothstep(1.,4.7,below);
      col=mix(col,vec3(.09,.29,.35),.4*smoothstep(.32,.5,abs(v.x-.5)));
      gl_FragColor=vec4(col,1.);}`});
  mesh(scene,new T.PlaneGeometry(18.2,192),m,0,-.22,0,-Math.PI/2);
  return time=>m.uniforms.time.value=time;
}
function bridge(b,z){
  const green='#367e6f',gold='!#f4d79b';
  for(let j=-30;j<=30;j++){
    const x=j*.5,y=rise('garden',x);
    b.add('box',j%2?'#588678':'#518170',x,y-.13,z,.54,.23,5.1,0,0,-x*.036);
    if(j%3)continue;
    for(const s of [-1,1]){
      const a=z+s*2.36;
      b.add('post',green,x,y+.49,a,.092,1.63,.092);b.add('orb',gold,x,y+1.33,a,.128,.12,.128);
      if(j===30)continue;
      const next=rise('garden',x+1.5);
      for(const h of [-.4,.44,1.12,1.22])b.rod(h===1.22?gold:green,h===1.22?.026:h<0?.24:.077,[x,y+h,a],[x+1.5,next+h,a]);
      if(j%9===0)b.add('post',green,x,y/2-.24,a,.14,y+.62,.14);
    }
  }
}
const tones=['#ff827a','#ffd455','#85ebf4','#c595ff'];
const bloomX=i=>(i-1.5)*2.55;
// Project through the live camera: a tap still lands on its flower after a
// change of orientation, field of view or adaptive rendering resolution.
export function pickLily(camera,u,v){
  const point=i=>new T.Vector3(bloomX(i),.24,13).project(camera);
  const radius=(point(1).x-point(0).x)*.5;
  return tones.findIndex((_,i)=>{
    const p=point(i);return Math.hypot(2*u-1-p.x,(1-2*v-p.y)/camera.aspect)<radius;
  });
}
function lily(b,x,z,y,size,tone){
  b.add('post','#477e50',x,y,z,.96*size,.028,.83*size,x);
  for(let i=0;i<14;i++){
    const a=i*2.4,k=i<8?.31:.165;
    b.add('orb',i<8?tone:'!#fff4de',x+Math.sin(a)*k*size,y+size*(i<8?.14:.24),z+Math.cos(a)*k*size,size*.121,size*.105,size*.291,a,i<8?-.34:-.78);
  }
  b.add('orb','!#ffc544',x,y+size*.36,z,size*.14,size*.135,size*.14);
}
// Billows of individually painted leaves instead of solid green curtains.
function cascades(scene,strands,pink){
  const brush=random(358);
  const leaves=paint(128,512,c=>{
    const inks=pink?['#ad7ca7','#ceabe1','#ffd1d6','#ead8ff']:['#4d8269','#8bac53','#aacb73','#c0ce75'];
    for(let k=0;k<7;k++){
      const x=brush()*84+22,h=brush()*207+279;
      c.strokeStyle=inks[0];c.beginPath();c.moveTo(x,-2);c.lineTo(x-7,h);c.stroke();
      for(let j=0;j<h;j+=6+brush()*5){
        c.fillStyle=inks[Math.floor(4*brush())];c.beginPath();
        c.ellipse(x-7*j/h+brush()*14-7,j,3+brush()*3,9+brush()*8,brush()-.5,0,tau);c.fill();
      }
    }
  });
  const batch=new T.InstancedMesh(new T.PlaneGeometry(1,1),basic(leaves,{side:T.DoubleSide,alphaTest:.39}),strands.length);
  const obj=new T.Object3D();
  strands.forEach(([x,y,z,d,side],i)=>{
    obj.position.set(x,y-d/2,z);obj.scale.set(.6+brush()*.86,d,1);
    obj.rotation.set(0,brush()*Math.PI,side*.1);obj.updateMatrix();batch.setMatrixAt(i,obj.matrix);
  });scene.add(batch);
}
function garden(scene,r){
  const water=pond(scene,r),b=workshop(scene),willows=[],wisteria=[];
  const grass=paint(768,768,(c,w,h)=>{
    c.fillStyle='#678454';c.fillRect(0,0,w,h);
    for(let i=0;i<11000;i++){c.fillStyle=['#91ae66','#4f7a50','#416f61','#ccbf7d','#84a776'][i%5];c.fillRect(r()*w,r()*h,r()*21,1+r()*5);}
  });grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(7,16);
  for(const side of [-1,1]){
    mesh(scene,new T.BoxGeometry(68,.9,185),basic(grass),43*side,-.46);
    for(let i=0;i<720;i++){
      const x=side*(9+r()*.53),z=r()*145-72;
      if(!crossings.garden.some(k=>Math.abs(z-k)<3))b.add('leaf',i%2?'#507852':'#8caa61',x,-.21,z,.57,r()*.81,.56);
    }
    for(let i=0;i<247;i++){
      const x=side*(13+r()**1.7*55),z=r()*163-81,y=5+8*r();
      if(Math.abs(x)<18&&crossings.garden.some(k=>Math.abs(z-k)<5))continue;
      const willow=Math.abs(x)<23;
      b.rod('#534c39',.32,[x,-1,z],[x-side*1.4,y,z]);
      for(let j=0;j<7;j++){
        const u=x-side*(r()*7-1),v=z+5*r()-2.5,h=y+r()*3;
        const pink=i%6===1;
        b.add('leaf',(pink?['#bc8eac','#f5c6d5','#e595b6']:['#427557','#6d9c63','#a4b957','#457869'])[j%(pink?3:4)],u,h,v,2+r()*2,1.1+r()*2.4,3.4);
        if(!willow)continue;
        for(let n=0;n<10;n++){
          const a=u+r()*4-2,c=v+r()*4-2,d=h*(.21+r()*.69);
          if(Math.abs(a)>7&&n<4)(pink?wisteria:willows).push([a,h,c,Math.min(d,h-3.25),side]);
        }
      }
    }
    for(let i=0;i<1750;i++){
      const x=(11.6+32*r()**2)*side,z=r()*129-64;
      if(crossings.garden.some(k=>Math.abs(z-k)<3)||Math.abs(x)<12)continue;
      const h=.25+r()*.57;b.add('leaf','#527952',x,h*.39,z,.4,h*.7,.48);
      b.add('orb',['#caa6ea','#efd2ed','#a488dd','#ffd892','#fff2e4'][i%5],x,h,z,.18,.19,.18);
    }
  }
  cascades(scene,willows,false);cascades(scene,wisteria,true);
  for(const z of crossings.garden)bridge(b,z);
  for(let i=0;i<1160;i++){
    const x=(r()<.5?1:-1)*(8.9-8.8*r()**1.8),z=r()*136-68;
    if(Math.abs(z-13)<2.4&&Math.abs(x)<6)continue;
    const y=-.205+r()*.06;
    if(i%6===0)lily(b,x,z,y,.48+r()*.46,i%4?'#ed9da4':'#fff8cd');
    else b.add('post',['#60926a','#517f64','#95aa57','#4d7552'][i%4],x,y,z,.13+r()*.38,.026,.18+r()*.32,x);
  }
  b.finish();
  const petals=group(scene),drift=workshop(petals);
  for(let i=0;i<820;i++)drift.add('orb',i%3?'!#ffccd9':'!#fff0cc',r()*27-13.5,r()*8,r()*136-68,.056,.012,.036,r()*tau,r()*tau);
  drift.finish();
  const notes=tones.map((color,i)=>{
    const g=group(scene,bloomX(i),-.14,13),l=workshop(g);lily(l,0,0,0,1.21,'!'+color);l.finish();
    const glow=lights(g,[[0,.68,0,5.5,color],[0,.51,0,2.1,'#fff8dc']]);
    const wave=mesh(g,new T.RingGeometry(1,1.019,56),new T.MeshBasicMaterial({color:0xfff7cd,side:T.DoubleSide}),0,.04,0,-Math.PI/2);
    return {g,wave,glow};
  });
  const motes=lights(scene,Array.from({length:320},()=>[r()*29-14.5,r()*5,r()*121-60,r()*.33+.09,'#fff0b0']));
  return (c,time,camera)=>{
    petals.position.set(Math.sin(time*.33)*1.8,.6*Math.sin(time*.54),.48*Math.sin(time*.42));water(time);motes.position.y=.25*Math.sin(time);
    notes.forEach(({g,wave,glow},i)=>{
      const lit=c?.phase==='done'?c.hearts>0:c?.key===i&&c.flash>0;
      glow.visible=wave.visible=lit;g.position.y=-.11+.03*Math.sin(time*2+i)+(lit?.18:0);
      g.scale.setScalar(lit?1.27:1);if(lit)wave.scale.setScalar(1+(.39-c.flash)*1.53);
    });
    if(!c)return;
    const d=Math.max(8.3,6.7/camera.aspect);
    camera.position.set(0,2.56,13+d);camera.lookAt(0,.74,13);
  };
}


function wheat(scene,r){
  const b=workshop(scene),geo=new T.PlaneGeometry(186,186,148,148);geo.rotateX(-Math.PI/2);
  const ground=geo.attributes.position;
  for(let i=0;i<ground.count;i++)ground.setY(i,wheatHill(ground.getX(i),ground.getZ(i)));
  const soil=paint(1024,1024,(c,w,h)=>{
    c.fillStyle='#b27a34';c.fillRect(0,0,w,h);
    for(let i=0;i<30000;i++){c.fillStyle=['#d19d46','#b38840','#815538','#deba63','#9b6936'][i%5];c.fillRect(r()*w,r()*h,r()*7,3+r()*20);}
  });soil.wrapS=soil.wrapT=T.RepeatWrapping;soil.repeat.set(7,7);mesh(scene,geo,basic(soil));
  // A painted margin continues the field where the individual stalks end.
  const margin=paint(1024,1024,(c,w,h)=>{
    c.fillStyle='#cd9231';c.fillRect(0,0,w,h);
    for(let i=0;i<42000;i++){
      const x=r()*w,y=r()*h;c.strokeStyle=['#ffd750','#b67b1e','#ffe291','#f4ab28'][i%4];c.lineWidth=r()*3+1;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+3*Math.sin(x*.08+y*.05),y+4+r()*14);c.stroke();
    }
  });
  mesh(scene,new T.PlaneGeometry(330,330),basic(margin),0,-1.94,0,-Math.PI/2);
  // Write directly into GPU-ready arrays; don't keep two million boxed numbers
  // alive while switching paintings on a phone.
  const count=118000,points=new Float32Array(count*9),tints=new Float32Array(count*9);
  let used=0;
  const palette=['#f4bb26','#ffdf62','#cf861c','#e5a523','#f4c533','#d88111'].map(v=>new T.Color(v));
  for(let j=0;j<count;j++){
    const x=r()*180-90,z=r()*180-90;
    if(Math.abs(x-wheatPath(z))<1.38||z<10&&Math.abs(Math.abs(x)-(10-z)*.75)<1.53)continue;
    const y=wheatHill(x,z)-.12,h=.57+r()*.52+.15*Math.sin(x+z*.72),w=.15+r()*.18;
    points.set([x-w,y,z,x+w,y,z+.17,x+.28,y+h,z-.05],used);
    const col=palette[Math.floor(r()*6)];
    for(const s of [.46,.69,1.35]){tints[used++]=s*col.r;tints[used++]=s*col.g;tints[used++]=s*col.b;}
    if(j%49===0){
      const poppy=j%147===0;
      b.add('orb',poppy?'!#ea4421':'!#fff1b2',x+.21,y+h,z,.118,.085,.125);
      if(poppy)b.add('orb','#47253d',x+.21,y+h+.055,z,.064,.042,.064);
    }
  }
  const straw=new T.BufferGeometry();
  straw.setAttribute('position',new T.BufferAttribute(points.subarray(0,used),3));
  straw.setAttribute('color',new T.BufferAttribute(tints.subarray(0,used),3));
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  const wind={value:0};material.onBeforeCompile=s=>{
    s.uniforms.wind=wind;s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      if(gl_VertexID%3==2)transformed.x+=.23*sin(wind*1.7+position.z*.71+position.x*.34);`);
  };mesh(scene,straw,material);
  for(let j=0;j<135;j++){
    const a=tau*r(),rad=66+19*r(),x=rad*Math.cos(a),z=rad*Math.sin(a),h=4+13*r();
    for(let k=0;k<5;k++)b.add('leaf',k%2?'#305646':'#163c37',x+r()*1.7,h*.43+r()*2,z,1.56,h*.64,1.87,0,0,.14*r());
  }
  for(const [x,z] of [[-14,9],[-16,6],[17,-10],[18,-12],[-15,-17],[41,44]])for(let i=0;i<10;i++){
    const h=5+6*r();b.add('leaf',['#143d3c','#376048','#153938'][i%3],x+r()*1.9,h/2+wheatHill(x,z),z+r()*1.6,.84,h*.64,.92,0,.12*r(),-.1+r()*.19);
  }
  b.finish();
  const flock=Array.from({length:18},(_,i)=>{
    const g=group(scene),wings=[-1,1].map(s=>mesh(g,new T.ConeGeometry(.12,.86,3),new T.MeshBasicMaterial({color:0x102035}),s*.31,0,0));
    return {g,wings,i};
  });
  const plane=group(scene),paper=new T.BufferGeometry();
  paper.setAttribute('position',new T.Float32BufferAttribute([-1.41,.18,.81,0,0,-1.31,-.12,0,.51, 0,-.4,.69,0,0,-1.31,-.12,0,.51, 1.41,.18,.81,0,0,-1.31,.12,0,.51, 0,-.4,.69,0,0,-1.31,.12,0,.51],3));paper.computeVertexNormals();
  mesh(plane,paper,new T.MeshLambertMaterial({color:0xfff7cd,side:T.DoubleSide}));
  const seam=workshop(plane);for(const side of [-1,1])seam.rod('!#f46430',.032,[0,0,-1.31],[1.41*side,.18,.81]);seam.finish();
  const pollen=lights(plane,Array.from({length:48},(_,i)=>{
    const a=i*2.4;return [2*Math.cos(a),2*Math.sin(a),.52*Math.sin(i*9),.3+i%5*.22,i%2?'#ffbf43':'#ffe5a4'];
  }));
  const ribbons=[-1,1].map(side=>{
    const geom=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(32*6),3);
    geom.setAttribute('position',pos);
    const index=[];for(let i=0;i<62;i+=2)index.push(i,i+1,i+2,i+2,i+1,i+3);
    geom.setIndex(index);
    const m=mesh(scene,geom,new T.MeshBasicMaterial({color:0xfffbe4,side:T.DoubleSide,transparent:true,opacity:.74,depthWrite:false}));
    m.frustumCulled=false;
    return {side,m,pos};
  });
  const rings=hoops.map(({x,y,at})=>{
    const {x:u,z,heading}=flightFrame(at),g=group(scene,u+x*Math.cos(heading),y,z+x*Math.sin(heading),-heading);
    mesh(g,new T.TorusGeometry(2.54,.111,6,60),new T.MeshBasicMaterial({color:0xffd443}));
    mesh(g,new T.TorusGeometry(2.79,.034,5,60),new T.MeshBasicMaterial({color:0xfffbbe}));
    lights(g,Array.from({length:24},(_,i)=>[Math.sin(i*tau/24)*2.55,Math.cos(i*tau/24)*2.55,0,1.1,'#ffbd42']));return g;
  });
  return (c,time,camera)=>{
    wind.value=time;
    for(const {g,wings,i} of flock){
      const a=i*.25+.19*time;g.position.set(22*Math.sin(a),8+i*.3+Math.sin(i+time),14*Math.cos(a)-9);g.rotation.y=-a;
      wings.forEach((w,k)=>w.rotation.z=(k?-1:1)*(1.64+Math.sin(time*5+i)*.55));
    }
    plane.visible=!!c;
    pollen.visible=!!time&&!!c&&c.flash>0&&!c.bad;
    if(pollen.visible){pollen.scale.setScalar(2.25-2.4*c.flash);pollen.position.z=2.5-c.flash*6;}
    for(const {m,pos,side} of ribbons){
      m.visible=!!c&&c.d>0;if(!m.visible)continue;
      for(let i=0;i<32;i++){
        const prev=flightFrame(c.d-i*.16),offset=c.x+side*1.36;
        for(let j=0;j<2;j++)pos.setXYZ(i*2+j,prev.x+Math.cos(prev.heading)*offset-Math.sin(prev.heading)*.79,
          c.y+.18-.74*side*c.bank+.105*j*(1-i/32),prev.z+Math.sin(prev.heading)*offset+Math.cos(prev.heading)*.79);
      }
      pos.needsUpdate=true;
    }
    rings.forEach((m,i)=>m.visible=!!c&&hoops[i].at>=c.d-1&&hoops[i].at-c.d<65);
    if(!c)return;
    const {x,z,heading}=flightFrame(c.d),s=Math.sin(heading),a=Math.cos(heading);
    plane.position.set(x+a*c.x,c.y,z+s*c.x);plane.rotation.set(0,-heading,-c.bank*.58,'YXZ');
    camera.position.set(x+a*c.x*.87-6*s,c.y+2.3,z+s*c.x*.87+6*a);
    const ahead=flightFrame(c.d+9);camera.lookAt(ahead.x+c.x*a*.72,c.y+.25,ahead.z+c.x*s*.72);
  };
}
export function impression(scene,id,tokens){
  const lilies=id==='garden',r=random(lilies?194:841);
  scene.fog=new T.FogExp2(lilies?0xa3c7b8:0xd3b06c,lilies?.022:.011);
  scene.add(new T.HemisphereLight(lilies?0xfff9df:0xffefbe,0x708c99,1.74));
  const light=new T.DirectionalLight(0xffedbc,1.92);light.position.set(-6,11,4);scene.add(light);
  const sky=panorama(scene,id),animate=lilies?garden(scene,r):wheat(scene,r);
  return (renderer,camera,p,state,time,dt,bob,reduced)=>{
    camera.position.set(p.x,floorAt(id,p.x,p.z)+state.stride.y+1.73+bob,p.z);camera.rotation.set(p.pitch,-p.angle,0,'YXZ');
    animate(state.contest,reduced?0:time,camera);tokens(state,time,!state.contest);
    const ready=sky(camera,time);renderer.render(scene,camera);return ready;
  };
}
