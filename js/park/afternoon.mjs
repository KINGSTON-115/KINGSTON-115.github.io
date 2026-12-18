import * as T from 'three';
import {mesh,group,workshop,random,lights,tau,paint,basic} from './art.mjs';
import {calico} from './lakeside.mjs';
import {benchZ,seatHeight,trees,boxes,moments,subject} from './cat-trail.mjs';
import {meadow} from './meadow.mjs';

const gold='#daa357',bark='#552e32',thread='#693626',iron='#24333a';
const sun=new T.Vector3(.265,.276,-1).normalize();
function afternoon(scene,b,r){
  scene.fog=new T.FogExp2(0xffcd85,.033);
  scene.add(new T.HemisphereLight(0xfff4d1,0xb1b3f9,1.48));
  const key=new T.DirectionalLight(0xffdf96,2.35);key.position.copy(sun);scene.add(key);
  const sky=mesh(scene,new T.SphereGeometry(140,38,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{sun:{value:sun}},
    vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;uniform vec3 sun;void main(){vec3 v=normalize(dir);float d=distance(v,sun);
      vec3 c=mix(vec3(1.,.79,.46),vec3(.17,.51,.69),smoothstep(.04,.74,v.y));
      c+=vec3(1.,.64,.18)*exp(-d*4.7)+vec3(.82,.66,.36)*exp(-d*10.);
      gl_FragColor=vec4(mix(c,vec3(1.,1.,.89),1.-smoothstep(.068,.071,d)),1.);}` }));
  // Slivers of morning's fairground, seen from the far side of the grass.
  for(let i=0;i<68;i++){
    const a=tau*i/68,x=29*Math.cos(a),z=32*Math.sin(a);
    b.add('leaf','#426063',x,-1,z,5,r()*6+3,5,a);
    b.add('leaf',i%2?'#315143':'#607c3e',x*.72,1,z*.74,2.22,1+r()*2.1,1.87);
  }
  for(let i=0;i<12;i++){
    const x=-21+3.85*i,z=-22-r()*5,y=1+r()*2;
    b.add('box',i%2?'#ffce87':'#bd7965',x,y/2,z,3.65,y,3);
    for(const k of [-1,1])b.add('box','#924139',x+k*1.08,y+.46,z,2.6,.26,3.76,0,0,-.53*k);
    b.add('box','#814639',x+1.26,y+1.08,z,.53,1.6,.67);
    for(let k=-1;k<=1;k++)b.add('box','!#ffdda5',x+k*.89,y-.62,z+1.53,.52,.91,.05);
  }
  // Different scales of individual leaves along the lower edge keep the
  // foliage legible when looking straight up from the ground.
  const greens=['#0b5047','#215547','#578032','#91a72c','#ccbd38','#61772a'];
  for(const [x,z,s] of trees){
    const side=Math.sign(x),fork=[x+.24*side,4.08*s,z+.45];
    b.rod(bark,s,[x,-.38,z],fork);
    for(let k=0;k<7;k++){
      const a=k*tau/7;
      b.rod(k%2?'#784332':bark,s*.27,[x+Math.cos(a)*.71*s,1.5,z+Math.sin(a)*.71*s],[x+Math.cos(a)*1.88*s,-.22,z+Math.sin(a)*1.88*s]);
    }
    for(let j=0;j<7;j++){
      const a=j*2.4,h=(5.7+r()*2.65)*s;
      const elbow=[x+1.77*Math.cos(a),h-.86,z+1.7*Math.sin(a)],tip=[x+4.82*Math.cos(a),h,z+4.88*Math.sin(a)];
      b.rod(j%2?'#65352b':bark,.33*s,fork,elbow);b.rod(bark,.178,elbow,tip);
      for(let k=0;k<14;k++){
        const u=tip[0]+r()*3.8-1.9,v=h+.65+r()*1.49,w=tip[2]+r()*3.2-1.6;
        const col=Math.floor(r()*6),size=.78+r()*1.55;
        b.add('leaf',greens[col],u,v,w,size,size*.67,size,r()*tau);
        for(let i=0;i<12;i++){
          const dx=r()*2-1,dz=r()*2-1;
          const tint=i%6===0?'!#f8cc50':greens[(col+i)%6];
          b.add('orb',tint,u+dx*size,v-size*(.5+r()*.42),w+dz*size,.12+r()*.28,.052,.14,r()*tau,0,dx*.94);
        }
      }
    }
  }
  // The ornaments hang lower than they would to a human eye.
  for(const [a,d,h,z] of [[-4.8,5.4,3.26,9.2],[-5.8,5.9,3.56,-2],[-5.6,5.5,3.71,-12.6]]){
    let prev;
    for(let i=1;i<32;i++){
      const u=i/32,x=a+(d-a)*u,y=h+4.8*(u-.5)**2,w=z+.64*Math.cos(u*3.14),p=[x,y,w];
      if(prev)b.rod(thread,.019,prev,p);prev=p;
      if(i%4===2){
        b.add('post',iron,x,y-.068,w,.085,.17,.085);b.bulb(x,y-.212,w,.118,1.45,'#ff9c2b');
      }else if(i%4===0&&i%8===0){
        b.rod(thread,.011,p,[x,y-.47,w]);b.add('leaf','!#fe6e3f',x,y-.71,w,.238,.322,.238);
        for(const k of [-1,1])b.add('post',gold,x,y-.71+k*.27,w,.136,.066,.136);
        b.add('box','#ed4926',x+.054,y-1.23,w,.101,.46,.04,0,.1,.22);b.bulb(x,y-.71,w+.209,.043,1.94,'#ff731d');
      }
    }
  }
  const rays=paint(256,512,(c,w,h)=>{
    for(let i=0;i<54;i++){
      const x=r()*w,size=2+r()*29,alpha=.035+r()*.089;
      const g=c.createLinearGradient(x-size,0,x+size,0);
      g.addColorStop(0,'#ffd98500');g.addColorStop(.5,`rgba(255,215,115,${alpha})`);g.addColorStop(1,'#ffd98500');
      c.fillStyle=g;c.fillRect(x-size,0,2*size,h);
    }
    c.globalCompositeOperation='destination-in';const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#fff0');g.addColorStop(.32,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  const beam=basic(rays,{blending:T.AdditiveBlending,transparent:true,opacity:.29,depthWrite:false,fog:false,side:T.DoubleSide});
  for(const [x,z] of [[-2.6,7],[3,1],[-2,-7],[3,-14]]){
    const ray=mesh(scene,new T.PlaneGeometry(4.6,12),beam,x,4.35,z);ray.rotation.z=-.5;
  }
  const dust=lights(scene,Array.from({length:660},(_,i)=>[r()*20-10,r()**2*5+.18,r()*42-21,.068+r()**3*.38,i%2?'#ffe692':'#ffd99d']),23);
  const flare=lights(scene,[[0,0,0,9,'#ffb33b'],[0,0,0,5,'#ffd957']]);
  return (cam,t)=>{
    sky.position.copy(cam.position);flare.position.copy(sun).multiplyScalar(12).add(cam.position);
    dust.position.set(Math.sin(t*.6),.13*Math.sin(t),Math.cos(t*.63));
    beam.opacity=.27+.07*Math.sin(t*.86);
  };
}
function carpentry(b){
  for(const side of [-1,1]){
    const x=3.48*side;
    for(const d of [-.73,.73]){
      b.add('post',iron,x,1,benchZ+d,.175,2,.175);
      for(const h of [.12,.32,1.77,1.9])b.add('post',gold,x,h,benchZ+d,.208,.081,.208);
    }
    b.rod(iron,.113,[x,1.72,benchZ-.68],[x,3.77,benchZ-1.48]);
    b.add('box',iron,x,1.95,benchZ,.31,.18,2.28);
  }
  for(let i=0;i<6;i++){
    const wood=i%2?'#b8532c':'#d7793f';
    b.add('box',wood,0,seatHeight-.1,benchZ-.94+i*.377,8.64,.2,.347);
    if(i<4)b.add('box',wood,0,2.564+i*.348,benchZ-.924-i*.126,8.64,.32,.137,0,-.343);
    for(const side of [-1,1])b.add('post',gold,side*3.48,seatHeight+.008,benchZ-.94+i*.377,.058,.022,.058);
  }
  for(const [x,z,w,d,h] of boxes){
    b.add('box','#79372c',x,h*.5,z,w-.1,h-.02,d-.1);
    for(let i=0;i<5;i++)b.add('box',i%2?'#c67b3a':'#ba602c',x,h-.046,z+d*((i+.5)/5-.5),w,.092,d/5-.018);
    for(const k of [-1,1]){
      for(let j=0;j<3;j++)b.add('box','#c47b43',x,(j+.5)*h/3,z+k*(d/2-.04),w,h/3-.036,.08);
      for(const l of [-1,1])b.add('box','#daa768',x+l*(w/2-.093),h/2,z+k*d/2,.157,h,.055);
    }
  }
  for(const k of [-1,1])for(let i=0;i<20;i++){
    const x=k*9.42,z=(i-10)*1.96;
    b.add('post','#733528',x,.85,z,.144,1.89,.144);
    for(const y of [.62,1.48])b.add('box','#943f28',x,y,z,.113,.177,2);
  }
}
function fountain(scene,b,r){
  const {x,z}=moments[0],splash={value:-10},clock={value:0};
  const water=mesh(scene,new T.CircleGeometry(1,64),new T.ShaderMaterial({
    uniforms:{clock,splash},vertexShader:`varying vec2 uvw;void main(){uvw=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 uvw;uniform float clock,splash;
      void main(){vec2 p=uvw;float d=length(p);float a=atan(p.y,p.x);
        if(d>.94+.04*cos(5.*a)+.014*sin(11.*a))discard;
        float rings=sin(69.*d-clock*4.)*.009+cos(p.y*104.+sin(p.x*43.)+clock*2.)*.02;
        float touch=exp(-40.*pow(abs(d-splash*.62),2.));rings+=touch*.073*sin(70.*d-splash*37.);
        float light=abs(p.x-.19-.34*p.y+rings*3.);
        vec3 c=mix(vec3(.065,.23,.26),vec3(.19,.62,.63),smoothstep(-.62,.53,p.y+rings));
        c+=vec3(.39,.23,.16)*smoothstep(.1,.86,p.y)+vec3(1.,.75,.34)*exp(-light*7.);
        c+=vec3(.71,.61,.31)*smoothstep(.91,.99,sin(135.*p.y+sin(13.*p.x+clock)*3.+clock+23.*rings))*exp(-light*2.);
        c+=vec3(.65,.71,.52)*(touch*smoothstep(.6,.96,sin(70.*d-splash*37.))+.32*smoothstep(.88,.97,d));
        gl_FragColor=vec4(c,1.);}`}),x,.012,z,-Math.PI/2);water.scale.set(2.36,1.74,1);
  for(let i=0;i<78;i++){
    const a=r()*tau,l=r()*.27+.96;
    b.add('leaf',i%2?'#74644e':'#38565a',x+Math.cos(a)*l*2.33,0,z+Math.sin(a)*l*1.68,.063+r()*.193,r()*.149,.14,a);
  }
  const blossoms=group(scene,x,.035,z),f=workshop(blossoms);
  for(const [u,v,s] of [[0,0,1],[-1.13,-.48,.73],[1.15,-.69,.61]]){
    for(let i=0;i<5;i++){
      const a=tau*i/5+u,dx=Math.sin(a),dz=Math.cos(a);
      f.add('leaf','#fff4df',u+dx*.34*s,.143*s,v+dz*.34*s,.196*s,.076*s,.344*s,a+.33,-.38,.24);
      f.add('leaf','#ffb818',u+dx*.192*s,.152*s,v+dz*.192*s,.11*s,.044*s,.16*s,a+.3,-.3,.24);
    }
    f.bulb(u,.172*s,v,.058,.33);
  }
  f.finish();
  return (t,age)=>{
    clock.value=t;splash.value=age;
    const a=age<0?0:Math.sin(age*6)*Math.exp(-age*1.6);
    blossoms.position.y=.039+.018*Math.cos(t*1.7)+.16*Math.abs(a);blossoms.rotation.y=.07*Math.cos(t)+.64*a;
  };
}
function chimes(scene,b){
  const {x,z}=moments[1],bells=[],string='#ae4530';
  b.rod(bark,.117,[5.64,3.62,-4.1],[x-1.34,4.1,z]);
  for(let i=-1;i<2;i++){
    const g=group(scene,x+i*.94,3.96-i*.09,z),f=workshop(g),y=-1.74+Math.abs(i)*.45;
    f.rod(string,.015,[0,0,0],[0,y-.94,0]);
    f.add('leaf',i===0?'#f54025':'#078b88',0,y,0,.31,.31,.31);
    for(const k of [-1,1])f.add('post',gold,0,y+k*.21,0,k===-1?.348:.238,.06,k===-1?.348:.238);
    f.add('post','#d53c23',0,y-.43,0,.074,.096,.074);f.bulb(0,y-.52,0,.07,1.52);
    f.add('box',i===0?'!#f65e31':'!#ffda89',0,y-1.02,0,.206,.776,.017);
    for(let n=0;n<3;n++)f.add('box',i===0?'!#fff7c1':'#af3f20',0,y-.868-n*.153,.021,.074,.074,.026,0,0,.78);
    f.finish();bells.push(g);
  }
  return (t,age)=>bells.forEach((g,i)=>{
    const a=age<0?0:Math.sin(age*6+i*.31)*Math.exp(-age*.84);
    g.rotation.z=.063*Math.sin(t*1.6+i)+a*.359;g.rotation.x=.074*Math.sin(t+i)+a*.183;
  });
}
// A glass negative: a second pair of ears appears in the coated lens.
function glass(scene,b,x,z){
  const leather=paint(768,480,c=>{
    const r=random(620),g=c.createLinearGradient(0,0,130,480);
    g.addColorStop(0,'#463d35');g.addColorStop(.54,'#222831');g.addColorStop(1,'#11181b');
    c.fillStyle=g;c.fillRect(0,0,768,480);
    for(let i=0;i<36000;i++){
      c.fillStyle=i%3?'#d7b77c1c':'#0b192e59';c.fillRect(r()*768,r()*480,3,3);
    }
    c.strokeStyle='#d3a570';c.lineWidth=2;c.setLineDash([9,6]);c.strokeRect(10,14,748,452);
    c.setLineDash([]);c.fillStyle='#f6d392';c.font='italic 40px Georgia';c.fillText('Lumen',36,97);
    c.font='22px monospace';c.fillText('P – 0 9',40,136);
    c.beginPath();c.arc(662,104,26,0,tau);c.fill();c.fillStyle='#f05435';c.beginPath();c.arc(662,104,20,0,tau);c.fill();
    c.fillStyle='#fff6dd';c.font='italic 24px Georgia';c.fillText('C',654,112);
  });
  mesh(scene,new T.PlaneGeometry(1.958,1.139),basic(leather),x,.78,z+.408);
  const dial=paint(512,512,c=>{
    c.translate(256,256);c.fillStyle='#182128';c.fillRect(-256,-256,512,512);
    for(let i=0;i<120;i++){
      c.rotate(tau/120);c.fillStyle=i%5?'#907451':'#ffe6ae';c.fillRect(-1.6,-251,3.2,i%5?12:25);
    }
    c.fillStyle='#f0d5a6';c.font='20px Georgia';c.textAlign='center';
    for(const [line,a] of [['L U M E N   /   1 : 1 . 8',-.99],['A F T E R N O O N',2.48]]){
      c.save();c.rotate(a);for(const letter of line){c.fillText(letter,0,-201);c.rotate(.093);}c.restore();
    }
  });
  mesh(scene,new T.CircleGeometry(.442,64),basic(dial),x,.79,z+.71);
  const lens=paint(512,512,c=>{
    c.translate(256,256);
    const g=c.createRadialGradient(-31,-24,80,0,0,256);
    for(const [t,h] of [[0,'#11172a'],[.37,'#214660'],[.6,'#135659'],[.68,'#e69958'],[.72,'#445671'],[.88,'#1a3042'],[1,'#111528']])g.addColorStop(t,h);
    c.fillStyle=g;c.fillRect(-256,-256,512,512);
    for(let i=0;i<9;i++){
      c.rotate(tau/9);c.fillStyle='#0d213879';c.fill(new Path2D('M0 -126L64 -119L186 -20L175 4Z'));
    }
    for(let i=0;i<5;i++){
      c.lineWidth=i%2?4:2;c.strokeStyle=i%2?'#8effede3':'#ffe5a4cc';
      c.beginPath();c.arc(0,0,246-i*13,.21+i*.11,1.64+i*.13);c.stroke();
    }
    c.fillStyle='#ffeabb72';c.fill(new Path2D('M-94 85Q-143 48 -116 -20L-121 -126L-48 -72Q0 -82 48 -72L121 -126L116 -20Q143 48 94 85Q0 148 -94 85Z'));
    c.fillStyle='#fcad80';c.fill(new Path2D('M-13 31H13L0 45Z'));
    for(const [u,v,w,h,col] of [[-116,-133,72,30,'#aafdf9b3'],[-49,-185,36,17,'#fffedebd'],[117,114,23,13,'#ffa676d2']]){
      c.fillStyle=col;c.beginPath();c.ellipse(u,v,w,h,-.68,0,tau);c.fill();
    }
  });
  mesh(scene,new T.CircleGeometry(.305,64),basic(lens),x,.79,z+1.01);
  for(const k of [-1,1]){
    for(const h of [.081,1.48])b.add('box','!#dbb075',x,h,z+.448,2,.026,.012);
    b.add('box','#b17638',x+k*.999,.981,z+.033,.126,.176,.126);
  }
  // Close the reflected eyes just before the shutter, leaving both open
  // in the exposure. The lens texture itself never has to be uploaded again.
  const reflection=group(scene,x,.779,z+1.014),eyes=workshop(reflection);
  for(const side of [-1,1]){
    eyes.add('leaf','!#ffedaf',side*.071,0,0,.022,.026,.004);
    eyes.add('leaf','!#1c273e',side*.071,0,.004,.009,.024,.003);
  }
  eyes.finish();
  b.bulb(x+.723,1.11,z+.411,.024,.28,'#ff723b');
  const shadow=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,22,64,64,64);g.addColorStop(0,'#151127e3');g.addColorStop(1,'#15112700');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  mesh(scene,new T.PlaneGeometry(3.66,2.68),basic(shadow,{transparent:true,depthWrite:false}),x,0,z+.26,-Math.PI/2);
  return reflection;
}
function portrait(scene,b){
  const x=.94,z=-13.54;
  b.add('box',iron,x,.78,z,1.97,1.28,.81);
  b.add('box',iron,x,.044,z,1.88,.108,.78);
  for(const y of [.14,1.42])b.add('box',gold,x,y,z,2.03,.159,.89);
  for(const [u,w] of [[-.657,.21],[.83,.12]])b.add('post',iron,x+u,1.54,z,w,.193,w);
  b.add('post','!#f34424',x-.657,1.667,z,.12,.07,.12);
  b.add('box',iron,x,1.604,z,.79,.31,.73);
  b.add('box','#53777c',x,1.619,z+.37,.55,.16,.06);
  for(const [i,radius] of [.564,.54,.51,.448,.414,.36,.348,.296].entries()){
    const color=['#e7b27b',iron,'#416472',iron,gold,iron,'!#095060','!#192442'][i];
    b.add('circle',color,x,.79,z+.45+i*.072,radius,.094,radius,0,Math.PI/2);
  }
  const reflection=glass(scene,b,x,z);
  // A low string of lights behind the portrait frames the last clearing.
  let prev;
  for(let i=0;i<37;i++){
    const u=i/36,pos=[-4.2+9.7*u,2.81+4.5*(u-.5)**2,-17+u*2];
    if(prev)b.rod(bark,.013,prev,pos);prev=pos;
    if(i%3===1){
      const [a,y,d]=pos;
      b.add('post',iron,a,y-.084,d,.043,.17,.043);b.bulb(a,y-.216,d,.081,1.61,'#ffa226');
    }
  }
  b.bulb(x+.155,.64,z+1.015,.012,.23,'#66bfff');
  const g=group(scene,moments[2].x,.014,moments[2].z),watch=calico(g,true);g.scale.setScalar(1.61);
  const flash=lights(scene,[[1.55,1.43,z+.46,5,'#fff3ba']]);
  return (t,age,reduced)=>{
    const awake=age>=0;g.rotation.y=awake ? .97 : 1.73;
    watch(t,awake?t-Math.min(3,age):-100,reduced);
    reflection.scale.y=reduced?1:.06+.94*T.MathUtils.smoothstep(Math.abs(age-.75),.05,.24);
    flash.visible=!reduced&&age>.78&&age<.95;
  };
}
function wool(scene){
  const ball=group(scene),b=workshop(ball),r=random(819);
  b.add('leaf','#d71539',0,0,0,.433,.433,.433);
  // Wind curved strands around three spindles. These are batched with the
  // ball, not hundreds of separate draw calls, even at paw distance.
  for(let j=0;j<3;j++){
    const q=new T.Quaternion().setFromEuler(new T.Euler(.29+j*1.18,.74*j,.37+j*.68));
    for(let i=-5;i<=5;i++){
      const h=i*.041,rad=Math.sqrt(.38**2-h*h)+j*.007;
      const ink=['#ed2440','#ff4b43','#c11b37','#ff7156'][Math.floor(r()*4)];
      let prev;
      for(let n=0;n<=24;n++){
        const a=n*tau/24,pos=new T.Vector3(Math.cos(a)*rad,h,Math.sin(a)*rad).applyQuaternion(q).toArray();
        if(prev)b.rod(ink,.016,prev,pos);prev=pos;
      }
    }
  }
  b.finish();
  const pool=paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'#0c0e1de6');g.addColorStop(1,'#130e1500');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const shadow=mesh(scene,new T.PlaneGeometry(1.27,1.1),basic(pool,{transparent:true,depthWrite:false}),0,.022,0,-Math.PI/2);
  const thread=new T.BufferGeometry(),points=new Float32Array(42*3);
  thread.setAttribute('position',new T.BufferAttribute(points,3));
  const tail=new T.Line(thread,new T.LineBasicMaterial({color:0xff4639}));tail.frustumCulled=false;scene.add(tail);
  let last;
  return (toy,t,reduced)=>{
    const age=t-toy.kick,h=reduced?0:Math.max(0,1-age*1.49)*.28*Math.abs(Math.sin(age*9));
    ball.position.set(toy.x,.406+h,toy.z);ball.rotation.set(toy.turnX,0,toy.turnZ);
    shadow.position.set(toy.x,.022,toy.z);
    if(last!==toy){
      last=toy;
      for(let j=0;j<42;j++)thread.attributes.position.setXYZ(j,toy.x+.32*Math.sin(j*.174),.036,toy.z+j*.034);
    }
    // A loose end trails behind, with a fixed maximum segment length.
    thread.attributes.position.setXYZ(0,toy.x,.21+h,toy.z);
    for(let j=3;j<points.length;j+=3){
      const dx=points[j]-points[j-3],dz=points[j+2]-points[j-1],k=Math.min(1,.047/Math.max(.001,Math.hypot(dx,dz)));
      points[j]=points[j-3]+k*dx;points[j+1]=Math.max(.035,points[j-2]-.042);points[j+2]=points[j-1]+k*dz;
    }
    thread.attributes.position.needsUpdate=true;
  };
}
function butterfly(scene){
  const moth=group(scene),wings=[];
  for(const side of [-1,1]){
    const wing=group(moth),b=workshop(wing);
    for(const [y,w,h,angle] of [[.084,.143,.195,-.79],[-.097,.11,.123,-1.97]]){
      b.add('leaf','!#ff8d19',side*w,y,0,w*.64,h,.034,0,0,angle*side);
      b.add('leaf','!#ffe884',side*w,y,.022,w*.51,h*.92,.027,0,0,angle*side);
      b.add('orb','!#fffde7',side*w*1.46,y*1.73,.027,w*.33,h*.28,.024);
    }
    b.rod('!#ffefb4',.008,[0,.033,0],[side*.052,.185,0]);b.finish();wings.push(wing);
  }
  lights(moth,[[0,0,0,1.56,'#ff9724'],[0,0,0,.77,'#fff979']]);
  const trail=lights(scene,Array.from({length:58},(_,i)=>[0,0,0,.114*(1-i/58)+.023,i%2?'#ff9326':'#fff89a']));
  trail.frustumCulled=false;const {position}=trail.geometry.attributes;
  return (cam,story,t)=>{
    const m=subject(story);moth.visible=trail.visible=!!m&&!story.shot;
    if(!moth.visible)return;
    const d=Math.hypot(m.x-cam.position.x,m.z-cam.position.z),k=Math.min(1,3.36/Math.max(.01,d));
    for(let i=0;i<58;i++){
      const u=t-i*.035,x=T.MathUtils.lerp(cam.position.x,m.x,k)+.68*Math.sin(u*1.42),z=T.MathUtils.lerp(cam.position.z,m.z,k)+.38*Math.cos(u*1.82);
      const y=(1-k)*1.29+k*(m.y+.39)+.158*Math.cos(u*2.6);
      position.setXYZ(i,x+.057*Math.sin(i*32),y-.006*i,z);if(!i)moth.position.set(x,y,z);
    }
    position.needsUpdate=true;moth.quaternion.copy(cam.quaternion);
    moth.rotateZ(.34*Math.cos(t*2.51));wings.forEach((w,i)=>w.rotation.y=(i?1:-1)*(.58+.49*Math.cos(t*21)));
  };
}
function paws(scene){
  const g=group(scene),feet=[];
  for(const side of [-1,1]){
    const f=group(g),b=workshop(f),coat=side<0?'#452f36':'#f18a31';
    b.add('leaf',coat,0,0,.065,.047,.046,.115);b.add('leaf','!#ecb98d',0,.01,-.027,.055,.042,.061);
    b.add('leaf',side<0?'!#573d3c':'!#e58027',side*.016,.044,-.013,.031,.013,.034);
    for(let i=-1;i<=1;i++)b.add('leaf','!#ffdfb7',i*.029,.009,-.071+.009*Math.abs(i),.022,.031,.03);
    b.finish();feet.push(f);
  }
  return (cam,walk,v,reach)=>{
    g.position.copy(cam.position);g.quaternion.copy(cam.quaternion);
    const scale=Math.tan(T.MathUtils.degToRad(cam.getEffectiveFOV()/2));g.scale.setScalar(scale);
    feet.forEach((f,i)=>{
      const side=i?1:-1,swing=walk*side,lift=i?reach:0;
      f.position.set(side*(Math.min(.188,cam.aspect*.151)-.12*lift),-.265+.017*swing+.007*Math.min(6,Math.abs(v))+.118*lift,-.264/scale);
      f.rotation.set(.14+lift*.52+.083*swing,side*.24,side*.14);
    });
  };
}
export function afternoonWalk(scene){
  const b=workshop(scene),r=random(2401),wind=meadow(scene),sky=afternoon(scene,b,r);
  carpentry(b);
  const toy=wool(scene),water=fountain(scene,b,r),ring=chimes(scene,b),cat=portrait(scene,b),guide=butterfly(scene),feet=paws(scene);
  b.finish();
  const seeds=lights(scene,Array.from({length:136},(_,i)=>[r()-.5,r()*.83,r()-.5,.12+r()*.46,i%3?'#ffc34a':'#ffffb2']));
  return (renderer,cam,p,state,time,dt,bob,reduced)=>{
    const story=state.cat,t=reduced?0:time,shot=story.shot;
    const age=shot?Math.min(2.2,time-shot.start):-1;
    const progress=i=>shot?.index===i?age:story.prints.length>i?10:-1;
    const start=reduced?0:1-T.MathUtils.smoothstep(time-story.start,.65,2.03);
    const zoom=cam.aspect>2 ? .87 : cam.aspect<1 ? .81 : 1;
    if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix();}
    cam.position.set(p.x,.81+state.stride.y+.82*start+bob,p.z);
    // After exposing the print, return the gaze to the path, not the
    // last subject. Do not spin a visitor who prefers reduced motion.
    const ease=shot&&shot.index<2&&!reduced?T.MathUtils.smoothstep(age,1.34,2.18):0;
    cam.rotation.set(T.MathUtils.lerp(p.pitch,.04,ease)-.11*start,-p.angle*(1-ease),bob*.53,'YXZ');
    const splash=time-story.yarn.wet;
    sky(cam,t);wind(t);toy(story.yarn,time,reduced);
    water(t,reduced?-1:splash<1.5?splash:progress(0));ring(t,reduced?-1:progress(1));cat(t,progress(2),reduced);
    guide(cam,story,t);feet(cam,bob*34,reduced?0:state.stride.v,reduced?0:Math.sin(Math.min(.99,Math.max(0,age))*3.17));
    seeds.visible=!reduced&&!!shot;
    if(seeds.visible){
      const m=moments[shot.index];seeds.position.set(m.x,m.y,m.z);
      seeds.rotation.y=age*1.5;seeds.scale.setScalar(4.41*Math.sin(age*Math.PI/2.26));
    }
    renderer.render(scene,cam);return true;
  };
}
