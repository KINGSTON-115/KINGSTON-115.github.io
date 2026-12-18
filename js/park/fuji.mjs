import * as T from 'three';
import { group,workshop,paint,basic,mesh,random,tau } from './art.mjs';
import { trail,legSize,summit,wind } from './course.mjs';
import { tide } from './tide.mjs';

const cinnabar='#db3620',black='#1a2332',gold='!#ffd074',ivory='!#fff2ce';
// A different woodcut for each ascent: overlapping waves, pine needles,
// and plum blossom. The white feather points to the next landing.
function lacquer(stage){
  return paint(512,512,c=>{
    c.translate(256,256);
    const arc=(x,y,r,a=0,b=tau)=>{c.beginPath();c.arc(x,y,r,a,b);c.stroke();};
    c.fillStyle=['#196987','#205551','#a03631','#e1a457','#632d47'][stage];c.fillRect(-256,-256,512,512);
    c.strokeStyle='#f9d798';c.globalAlpha=.42;c.lineWidth=2;
    for(let j=-8;j<=8;j++)for(let k=-5;k<=5;k++){
      const x=k*68+34*(j%2),y=j*34;
      if(stage===0)for(let i=1;i<=5;i++)arc(x,y,i*7,Math.PI,tau);
      else if(stage===1){
        for(let i=0;i<=10;i++){
          const a=i*.22+.47;c.beginPath();c.moveTo(x,y);c.lineTo(x+32*Math.cos(a),y-32*Math.sin(a));c.stroke();
        }
      }else for(let i=0;i<5;i++)arc(x+9*Math.cos(i*tau/5),y+9*Math.sin(i*tau/5),6);
    }
    c.globalAlpha=1;c.strokeStyle='#ffe5a1';c.lineWidth=7;arc(0,0,245);c.lineWidth=2;arc(0,0,230);arc(0,0,88);
    c.fillStyle='#142e43';c.beginPath();c.arc(0,0,79,0,tau);c.fill();c.stroke();
    c.fillStyle='#ffe8ae';
    if(stage===4){
      c.fill(new Path2D('M0 -115L36 8L0 -10L-36 8ZM-7 26L-147 -47L-90 38L0 80L90 38L147 -47L7 26L0 16Z'));
      c.fillStyle='#fff5ce';c.fill(new Path2D('M-147 -47L-90 38L0 80ZM147 -47L90 38L0 80Z'));
    }else c.fill(new Path2D('M0 -63L42 29L0 4L-42 29ZM-24 31L0 17L24 31L0 52Z'));
    for(let i=0;i<24;i++){
      c.rotate(tau/24);c.fillStyle=i%6?'#fff2bd':'#fffadb';
      c.fillRect(-3,-239,6,i%6?6:27);
    }
  });
}
function drums(scene,b){
  const geometry=new T.CircleGeometry(1,64);
  for(let stage=0;stage<5;stage++){
    const indices=trail.filter((_,i)=>(wind(i)?4:Math.floor(i/legSize))===stage);
    const batch=new T.InstancedMesh(geometry,basic(lacquer(stage)),indices.length),obj=new T.Object3D();
    indices.forEach(({x,y,z,r,angle},i)=>{
      obj.position.set(x,y,z);obj.rotation.set(-Math.PI/2,-angle,0,'YXZ');obj.scale.setScalar(r);obj.updateMatrix();batch.setMatrixAt(i,obj.matrix);
      const base=stage!==4&&i===0?.98:.49;
      b.add('circle',black,x,y-base/2-.02,z,r,base,r);
      b.add('circle',stage===4?'!#ffb435':cinnabar,x,y-base*.54,z,r+.012,base*.55,r+.012);
      for(const offset of [.072,base-.054])b.add('circle',gold,x,y-offset,z,r+.02,.034,r+.02);
      for(let j=0;j<20;j++){
        const a=j*tau/20;
        b.add('orb',gold,x+r*Math.sin(a),y-base*.51,z+r*Math.cos(a),.049,.053,.049);
      }
      if(i||stage===4){
        b.add('cone','#754331',x,y-.96,z,r*.8,1,r*.8,0,Math.PI);
        b.add('orb',gold,x,y-1.54,z,.085,.16,.085);
      }
    });
    scene.add(batch);
  }
}
function torii(b,x,y,z,scale=1){
  const timber=(ink,X,Y,w,h,d)=>b.add('box',ink,x+X*scale,y+Y*scale,z,w*scale,h*scale,d*scale);
  for(const s of [-1,1]){
    const X=x+3.45*s*scale;
    b.add('post',cinnabar,X,y+1.35*scale,z,.315*scale,8.5*scale,.315*scale);
    for(const [v,h,r,c] of [[-.65,2.66,.42,black],[.69,.12,.44,gold],[4.86,.41,.39,black],[5.05,.06,.41,gold]])b.add('post',c,X,y+v*scale,z,r*scale,h*scale,r*scale);
    for(let i=0;i<6;i++){
      const a=i*.53,H=i*i*.017;
      const add=(color,offset,w,h)=>b.add('box',color,x+s*(2.44+a)*scale,y+(H+offset)*scale,z,.56*scale,h*scale,w*scale,0,0,s*i*.061);
      add(cinnabar,5.27,.58,.38);add(black,5.57,.89,.25);add(gold,5.4,.93,.052);
    }
    for(let j=0;j<=6;j++){
      const u=j*.428*s,v=(j+1)*.428*s;
      const anchor=k=>[x+k*scale,y+(3.19+k*k*.056)*scale,z];
      b.rod('#e9b771',.044*scale,anchor(u),anchor(v));
      if(j%2){
        const [a,h,c]=anchor(u);
        for(let k=0;k<4;k++)b.add('box',ivory,a+(k%2)*.06*scale,h-(k*.12+.075)*scale,c,.13*scale,.17*scale,.026,0,0,-.42);
      }
    }
    timber(black,s*4.65,4.12,.14,.41,.41);
  }
  timber(cinnabar,0,4.12,9.26,.29,.31);timber(cinnabar,0,4.63,.42,1.04,.42);
  timber(cinnabar,0,5.27,4.45,.38,.58);timber(black,0,5.57,4.45,.25,.89);timber(gold,0,5.4,4.45,.05,.93);
  b.add('box',gold,x,y+4.54*scale,z+.26*scale,.78*scale,1.23*scale,.14*scale);
  b.add('box',black,x,y+4.54*scale,z+.3*scale,.71*scale,1.16*scale,.14*scale);
  b.add('box',gold,x,y+4.54*scale,z+.38*scale,.32*scale,.32*scale,.08,0,0,.7854);
}
function beacon(b,x,y,z){
  b.add('post',black,x,y+.62,z,.085,1.24,.085);
  b.add('post',gold,x,y+.83,z,.105,.051,.105);
  b.add('box',black,x,y+.93,z,.58,.115,.58);
  b.add('box','!#ffaf57',x,y+1.26,z,.41,.56,.41);
  for(const i of [-1,1])for(const j of [-1,1])b.add('box',cinnabar,x+.195*i,y+1.26,z+.195*j,.043,.58,.043);
  b.add('box',black,x,y+1.58,z,.68,.092,.68);b.add('cone',black,x,y+1.81,z,.4,.43,.4);
  b.bulb(x,y+1.97,z,.07,1.3);b.bulb(x,y+1.25,z,.1,2.2,'#ff9846');
}
function grove(b,r,x,y,z,h,s,flower=false){
  const pos=(u,v,w)=>[x+u*h*s,y+v*h,z+w*h];
  const twig=(p,q,size)=>b.rod('#39252b',size*h,pos(...p),pos(...q));
  const trunk=[[0,-.24,0],[-.09,.26,0],[.05,.45,0],[-.03,.64,.04],[.13,.87,.09],[.09,1,.11]];
  for(let i=0;i<5;i++)twig(trunk[i],trunk[i+1],.057-i*.009);
  for(let j=0;j<9;j++){
    const a=trunk[2+Math.floor(j/3)],top=j>=6;
    const v=.47+j*.066,u=a[0]+(j%2===0?-1:1)*r(.18,top?.3:.49),w=r(-.28,.32);
    const p=[a[0]+(u-a[0])*.74,v-.081,w*.81];
    twig(a,p,.019);twig(p,[u,v,w],.012);
    for(let i=0;i<13;i++){
      const t=r()*tau,d=r()*.18,scale=r()*.11+.07;
      const color=flower?['#ac4555','#ef7585','#ffa99e','#ffd3b9']:['#102d35','#1b4e47','#296550','#639365'];
      b.add('leaf',color[Math.floor(i/3.3)],...pos(u+d*Math.sin(t),v+i*.007,w+d*Math.cos(t)),scale*h,scale*h*(flower?.66:.33),scale*h,t);
    }
  }
}
function islands(b,r){
  for(const [idx,s,dist,h,bloom] of [[0,-1,8,5,true],[0,1,9.5,6],[6,1,11,6],[12,1,14,7],[16,1,8,7,true],[18,-1,6,6],[21,1,8,8],[23,-1,11,9],[26,-1,6,5,true],[28,1,8,7],[30,1,11,10],[32,-1,8,8],[35,1,9,6,true],[37,-1,8,9],[42,1,10,8,true],[46,-1,9,7],[51,-1,12,6,true],[54,-1,10,6,true],[54,1,9.7,5]]){
    const t=trail[idx],x=t.x+s*dist*Math.cos(t.angle),y=t.y-1.2,z=t.z+s*dist*Math.sin(t.angle)-(idx===0?5.8:idx===54?6.5:0);
    for(let i=0;i<8;i++){
      const u=x+r()*4-2,v=z+r()*4-2;
      b.add('leaf',i%2?'#344254':'#424961',u,y-3.8-r(),v,1+r(),4+r(),1.2+r(),i);
      b.add('leaf','#52634b',u,y-.42-r(),v,1.44,.57,1.45,i);
    }
    grove(b,r,x,y,z,h,-s,bloom);
  }
  // Five eaves become visible after passing the first gate.
  for(const [x,y,z] of [[14,8,-108],[-49,12,-144],[48,13,-203],[-31,19,-268]]){
    b.add('leaf','#3a4752',x,y-13,z,11,15,10);
    for(let j=0;j<5;j++){
      const h=y+2+j*3,w=6-j*.55;
      b.add('box',cinnabar,x,h,z,w,3,w);
      b.add('box','!#ffb462',x,h+.04,z,w+.1,1.24,w+.1);
      for(let u=-2;u<=2;u++)for(const k of [-1,1]){
        b.add('box',black,x+u*w*.235,h,z+k*w*.51,.14,2,.14);
        b.add('box',black,x+k*w*.51,h,z+u*w*.235,.14,2,.14);
      }
      for(let k=0;k<5;k++)b.add('box',k?black:gold,x,h+.85+.31*k,z,1.53*w-k*.68,.36,1.53*w-k*.68);
    }
    b.add('post',black,x,y+18,z,.12,7,.12);b.bulb(x,y+21.6,z,.25,4);
  }
}
// The same wings printed on each launch drum open into an arch of gold
// leaves in midair. Keep the centre clear so the landing stays in view.
function updraft(scene){
  const arc=group(scene),b=workshop(arc);
  for(let j=0;j<22;j++)for(const k of [-1,1]){
    const f=j/21,x=k*(1.37+Math.sin(f*Math.PI)*.51),y=4*f*(1-f)*2.02+f*.69,z=-f*9.8;
    b.add('orb',j%3?gold:ivory,x,y+.21,z,.045,.038,.18,0,(.5-f)*1.52);
    if(j%4===1){
      b.bulb(x,y+.24,z,.046,1.07);
      for(let a=0;a<4;a++)b.add('leaf',a%2?ivory:gold,x+k*a*.18,y+.32+a*.135,z+.04*a,.23,.026,.09,-k*.39,0,k*.62);
    }
  }
  b.finish();
  return (s,time)=>{
    const i=wind(s.index)?s.index:s.index+1;
    arc.visible=wind(i)&&s.tour==null;
    if(!arc.visible)return;
    const {x,y,z,angle}=trail[i];arc.position.set(x,y+.095*Math.sin(time*2),z);arc.rotation.y=-angle;
  };
}
function scout(scene){
  const craft=group(scene),b=workshop(craft);
  b.add('box',ivory,0,0,0,.46,.19,.64);b.add('box',black,0,-.12,0,.41,.12,.43);
  b.add('orb',black,0,-.2,.28,.092,.11,.11);
  b.add('orb','!#90dedd',0,-.2,.36,.052,.051,.052);
  for(const u of [-1,1])for(const v of [-1,1]){
    const x=u*.48,z=v*.4;
    b.rod(black,.044,[x,.09,z],[0,0,0]);b.add('post',cinnabar,x,.1,z,.074,.18,.074);
    b.add('circle',black,x,.201,z,.244,.012,.244);b.bulb(x,.04,z,.042,.6);
  }
  b.finish();
  return (s,time,dt,p)=>{
    craft.visible=s.index!==summit;
    const pad=trail[s.index+1]||trail[summit],air=s.tour!=null;
    const x=air?p.x+2.1:pad.x-1.18,z=air?p.z-5:pad.z-.9,y=(air?s.y+1:pad.y+1.86)+.19*Math.sin(time*2.4);
    if(!craft.userData.ready||air!==craft.userData.air)craft.position.set(x,y,z);
    craft.userData.ready=true;craft.userData.air=air;
    craft.position.lerp(new T.Vector3(x,y,z),1-Math.exp(-6*dt));craft.rotation.set(.09,-pad.angle,.08*Math.cos(time*2.4));
  };
}
function cranes(scene,r){
  const peak=trail[summit],flock=group(scene,peak.x,peak.y,peak.z);
  const birds=[];
  // The folds are actual triangles, with a different ink on the underside.
  const wings=new T.BufferGeometry();
  wings.setAttribute('position',new T.Float32BufferAttribute([
    0,0,.35, 0,.08,-.41, 1,.24,-.29, 0,0,.35, 1,.24,-.29, .51,-.04,.15,
    0,0,.35, 0,.08,-.41, 0,-.2,0, 0,.08,-.41, 0,.41,-.72, 0,-.2,0,
    0,.41,-.72, 0,.33,-.61, 0,.28,-.93, 0,0,.35, 0,-.2,0, 0,.22,.93
  ],3));
  wings.computeVertexNormals();
  const papers=[0xfff3ce,0xff7650,0xffd473].map(color=>new T.MeshLambertMaterial({color,side:T.DoubleSide}));
  for(let i=0;i<21;i++){
    const bird=group(flock);
    for(const k of [-1,1])mesh(bird,wings,papers[i%4===0?1:i%3===0?2:0]).scale.x=k;
    birds.push({bird,u:r()-.5,v:r(),lag:i*.33});
  }
  return (elapsed,time)=>{
    flock.visible=elapsed>=0;if(!flock.visible)return;
    for(const {bird,u,v,lag} of birds){
      const t=elapsed-lag;
      bird.visible=t>=0;if(t<0)continue;
      const h=1-Math.exp(-t*.23);
      bird.position.set(3*u+h*37*u+Math.sin(time*.52+lag)*3,1.3+h*(3+v*9)+Math.cos(time+lag)*.7,-3-h*(17+v*12));
      bird.scale.setScalar(.52+1.12*h);bird.rotation.set(.3-h*.37,-u+Math.cos(time+lag)*.22,.16*Math.sin(lag+t));
      bird.children.forEach(m=>m.rotation.z=m.scale.x*.44*Math.sin(t*4.4));
    }
  };
}
function petals(scene,r){
  const petals=new T.InstancedMesh(new T.CircleGeometry(1,5),new T.MeshBasicMaterial({side:T.DoubleSide}),380);
  const leaf=new T.Object3D(),seeds=[];
  for(let i=0;i<petals.count;i++){
    seeds.push([r()*32,r()*15,r()*31,r()*6]);
    petals.setColorAt(i,new T.Color([0xfff3d6,0xff9e98,0xffcdc0,0xffbc56][i%4]));
  }
  scene.add(petals);petals.frustumCulled=false;
  return (cam,t,dawn)=>{
    petals.count=55+Math.floor(325*dawn);
    for(let i=0;i<petals.count;i++){
      const [a,b,c,k]=seeds[i];
      leaf.position.set((a+t*1.4+Math.sin(k+t)-cam.x%32+64)%32-16+cam.x,(b-t%15-cam.y%15+45)%15-5+cam.y,(c+t*.32-cam.z%31+62)%31-15.5+cam.z);
      leaf.rotation.set(t+k,t*1.5+c,k-t*.73);leaf.scale.set(.034,.066,1);leaf.updateMatrix();petals.setMatrixAt(i,leaf.matrix);
    }
    petals.instanceMatrix.needsUpdate=true;
  };
}
export function fuji(scene){
  scene.fog=new T.FogExp2(0xe5b999,.0185);scene.background=scene.fog.color;
  scene.add(new T.HemisphereLight(0xffedcf,0xb5bcd8,1.84));
  const sun=new T.DirectionalLight(0xffdea0,1.93);sun.position.set(-14,20,10);scene.add(sun);
  const sea=tide(scene),r=random(516),b=workshop(scene,51);
  drums(scene,b);islands(b,r);torii(b,.2,.75,-11.5,1.06);
  trail.forEach(({x,y,z,r,angle},i)=>{
    if(i&&i%legSize===0)torii(b,x,y+.81,z+(i===summit?6:.05),1.31);
    if(i%legSize===0){for(const k of [-1,1])beacon(b,x+k*r*.7,y,z-r*.61);}
    else if(i%3===0){const d=(i%2?1:-1)*(r-.18);beacon(b,x+d*Math.cos(angle),y,z+d*Math.sin(angle));}
  });
  b.finish();
  // Dissolve distant islands into the print instead of leaving silhouettes
  // hanging across the sun. Shared instance materials keep one draw per ink.
  scene.traverse(m=>{
    if(!m.isInstancedMesh)return;
    m.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
        #include <fog_fragment>
        float fade=smoothstep(39.,62.,vFogDepth);
        float fibre=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        if(fade>fibre)discard;
      `);
    };
  });
  const air=updraft(scene),pilot=scout(scene),fold=cranes(scene,r),drift=petals(scene,r);
  let gaze=0,alt=0;
  return (renderer,camera,p,state,time,dt,bob,reduced)=>{
    const s=state.stride,t=reduced?0:time,elapsed=s.sunrise==null?-1:reduced?12:time-s.sunrise;
    const dawn=T.MathUtils.smoothstep(elapsed,0,6);
    // Let the player see the next ellipse on the descent without taking
    // their yaw. Keep the distant ridge steady during the arc.
    const target=s.tour!=null?s.y:trail[s.index].y;
    const tilt=Math.min(.27,Math.max(0,(s.y-target)*.14));
    gaze=reduced||s.tour!=null||s.index===summit?0:T.MathUtils.damp(gaze,tilt,12,dt);
    alt=T.MathUtils.damp(alt,target,3.2,dt);
    camera.position.set(p.x,s.y+1.68,p.z);camera.rotation.set(Math.max(-1.37,p.pitch-gaze),-p.angle,0,'YXZ');
    const ready=sea(camera,t,dawn,alt);
    air(s,t);pilot(s,t,dt,p);fold(elapsed,t);drift(camera.position,t,dawn);
    renderer.render(scene,camera);return ready;
  };
}
