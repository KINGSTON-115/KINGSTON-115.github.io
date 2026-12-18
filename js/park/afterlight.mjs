import * as T from 'three';
import {mesh,group,print,paint,basic,workshop,lights,random,tau} from './art.mjs';
import {deck,benches} from './pier.mjs';
import {coastRoll} from '../exhibition.mjs';

// At the tripod a 4:3 gate has the exact framing of the photograph. The
// shoreline is at infinity, while the lower part of the negative is projected
// onto the moving surface at y=-.60. Beyond the edges only colours, cloud
// fragments and the water survive: no second copy of the buildings or sun.
function horizon(scene,frame){
  const photo=print(`assets/${frame.id}.webp`,2048,null,`photos/thumbs/${frame.stem}.webp`),clock={value:0};
  photo.colorSpace=T.NoColorSpace;
  const uniforms={plate:{value:photo},waterline:{value:1-frame.horizon},clock,night:{value:frame.id==='lens-harbor'}};
  const sky=mesh(scene,new T.SphereGeometry(199,48,24),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 direction;
      void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 direction;uniform sampler2D plate;uniform float waterline,clock;uniform bool night;
    float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 at(vec2 uv){return texture2D(plate,clamp(uv,vec2(.004),vec2(.996))).rgb;}
    void main(){
      vec3 p=normalize(direction);float a=atan(p.x,-p.z),h=p.y/max(.01,length(p.xz));
      float f=max(.12,-p.z);vec2 uv=vec2(.5,waterline)+p.xy/vec2(1.68,1.26)/f;
      // Continue the last few degrees of sky and coastline at each edge.
      // The night sky sample must stay above the luminous dome in the print.
      float side=abs(a),outside=max(0.,side-.696);
      float wing=smoothstep(.69,1.02,side);
      float x=.49+.46*sin(2.1*sin(a)+a*2.);
      float edgeX=.5+sign(a)*(.496-min(.15,outside*mix(.78,.45,smoothstep(.08,.32,h))));
      uv.x=outside>0.?edgeX:uv.x;
      uv.y=mix(uv.y,waterline+h*(1.04+outside*.45),smoothstep(.69,.87,side));
      vec3 col;
      if(p.y>=0.){
        float low=waterline+(night?.267:.112);
        vec3 wash=at(vec2(.02+.22*x,low+.83*h+.024*sin(a*4.)));
        wash=mix(wash,at(vec2(.4,.98))*.74,smoothstep(.41,1.3,h));
        vec3 source=at(uv);
        col=mix(source,wash,max(wing,smoothstep(.972,1.14,uv.y)));
        float haze=(1.-smoothstep(0.,.19,h))*wing;
        col=mix(col,night?vec3(.20,.25,.32):at(vec2(.11,low)),haze*.68);
        float ridge=.034+.031*sin(a*6.)+.013*sin(a*13.)+.007*sin(a*36.)+.002*sin(a*102.);
        float headland=(1.-smoothstep(ridge-.001,ridge+.002,h))*wing;
        col=mix(col,night?vec3(.06,.093,.14):vec3(.20,.226,.32),headland);
      }else{
        float range=(cameraPosition.y+.6)/max(.0001,-p.y);
        vec2 q=cameraPosition.xz+p.xz*range;
        float w=sin(q.y*5.1+q.x*.9+clock*1.7)+.5*sin(q.x*3.3-q.y*8.4+clock*2.1);
        float spec=hash(floor(q*vec2(.93,11.)+w*.4));
        float moving=smoothstep(.001,.085,-p.y);
        float parallax=clamp(2.34/(cameraPosition.y+.6),.5,1.1);
        uv.y=waterline+(uv.y-waterline)*parallax;
        uv.x+=.0035*cameraPosition.x*(1.-smoothstep(.49,.7,side));
        uv+=moving*vec2(.0019*w,.0024*w+.0013*sin(clock*1.66-q.x*3.));
        // Let the near water take over before the cut-off foreground in
        // the lower corner of the print stretches into the side view.
        float edge=max(wing,1.-smoothstep(.015,.085,uv.y));
        edge=max(edge,smoothstep(.89,.973,uv.x)*(1.-smoothstep(.08,.143,uv.y)));
        vec3 deep=night?vec3(.052,.107,.177):vec3(.123,.207,.277);
        float swell=.42+.29*sin(q.y*2.7+sin(q.x*1.8)+clock*1.55)+.16*w;
        vec3 water=deep+vec3(.13,.13,.17)*swell*(.27+.73*spec);
        col=mix(at(uv),water,edge);
        col+=moving*(.013*w+.036*pow(spec,3.))*vec3(.9,1.,1.1);
        float ribbon=pow(.5+.5*sin(a*93.+sin(a*23.)+.42*w),8.);
        col+=vec3(.82,.53,.32)*ribbon*wing*spec*(1.-smoothstep(0.,.2,-p.y));
        // Long reflections under the lamps on the two arms of the jetty.
        float gold=pow(max(0.,1.-.47*abs(abs(q.x)-25.+w*.37)),3.)*(1.-smoothstep(0.,19.,abs(q.y+12.)));
        col+=vec3(.97,.57,.19)*gold*(.15+spec);
      }
      gl_FragColor=vec4(col,1.);
    }`
  }));sky.renderOrder=-10;
  return (camera,t)=>{sky.position.copy(camera.position);clock.value=t;sky.visible=!!photo.image;return sky.visible;};
}
const dark='#132433',beam='#6a4938',brass='!#efb869';
function town(scene,b,r,slot){
  const stars=[];
  for(let j=0;j<154;j++){
    const a=.875+j*(tau-1.75)/153,d=135+r()*22,x=Math.sin(a)*d,z=-Math.cos(a)*d;
    const h=(slot===1?23:13)*(.24+.43*r()+.33*Math.sin(a*4)**2);
    b.add('box',slot===1?'#152343':'#263744',x,.19,z,8,1.38,8,-a);
    const house=slot===1||r()>.57;
    if(house){
      b.add('box',r()<.5?'#202941':'#213451',x,h*.5-.5,z,5.5,h,6,-a);
      for(let i=0;i<(h-2)*.8;i++){
        const y=i*1.15+1.7;
        if(r()<.65)b.add('box',r()>.33?'!#ffdaa1':'!#93c5da',x-3*Math.sin(a),y,z+3*Math.cos(a),r()*3+.3,.19,.14,-a);
      }
    }
    const light=[x*.95,.58+r()*.88,z*.95];b.bulb(...light,.13,3+r()*3,j%3?'#ffa954':'#82dee1');
    if(slot)for(let k=0;k<4;k++){
      const theta=r()*tau,alt=r()*1.17+.28;
      stars.push([145*Math.cos(alt)*Math.sin(theta),145*Math.sin(alt),-145*Math.cos(alt)*Math.cos(theta),.24+r()**3*1.13,'#d2e7fe']);
    }
  }
  if(stars.length)lights(scene,stars);
}
// Draw grain, the pairs of brass nails and pools of lamplight once. All
// planks use a single instanced material, including those in the side arms.
function timber(scene,r,slot){
  const boards=workshop(scene),lamps=[];
  const grain=paint(1024,96,(c,w,h)=>{
    c.fillStyle='#fff8ee';c.fillRect(0,0,w,h);
    for(let j=0;j<134;j++){
      const x=r()*w,y=r()*h;
      c.strokeStyle=`rgba(42,19,8,${r()*.23})`;c.lineWidth=.3+1.5*r();
      c.beginPath();c.moveTo(x-450,y);c.bezierCurveTo(x-110,y+7,x-32,y-8,x+200,y);c.stroke();
    }
    for(const x of [60,w-60,318,w-318]){
      c.fillStyle='#594231';c.beginPath();c.arc(x,48,4.9,0,tau);c.fill();c.fillStyle='#efc78c';c.fillRect(x-2,45,4,3);
    }
    c.fillStyle='#512f2359';c.fillRect(0,0,w,4);
  });
  function finish(){
    boards.finish((_,m)=>m.material.map=grain);
    const pool=paint(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,'#ffd790ed');g.addColorStop(.38,'#ffad4c8f');g.addColorStop(1,'#db782200');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    });
    const material=basic(pool,{blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:slot===0?.29:.54});
    const patches=new T.InstancedMesh(new T.PlaneGeometry(5,5),material,lamps.length);
    const m=new T.Matrix4().makeRotationX(-Math.PI/2);
    lamps.forEach(([x,z],i)=>patches.setMatrixAt(i,m.setPosition(x,.009,z)));
    scene.add(patches);
  }
  return {boards,lamps,finish};
}
function quay(scene,r,slot){
  const b=workshop(scene),tone=[['#9f7354','#bc8e69','#956449'],['#495678','#70638a','#615d7f'],['#314858','#425970','#324052']][slot];
  town(scene,b,r,slot);
  const wood=timber(scene,r,slot),beams=[];
  for(const [x,z,w,h] of deck){
    const across=w>h,n=Math.ceil((across?w:h)*3.3),stride=(across?w:h)/n;
    b.add('box',dark,x+w*.5,-.28,z+h*.5,w,.49,h);
    for(let j=0;j<n;j++){
      const u=(j+.5)*stride;
      if(across&&Math.abs(x+u)<3.1)continue;
      wood.boards.add('box',tone[Math.floor(r()*3)],x+(across?u:w*.5),-.041,z+(across?h*.5:u),across?stride-.018:w,.082,across?h:stride-.018);
    }
  }
  const posts=new Set();
  function lamp(x,z,h){
    const key=`${x}:${z}`;if(posts.has(key))return;
    posts.add(key);wood.lamps.push([x,z]);
    b.add('post',dark,x,h*.5-.34,z,.136,h+.71,.136);
    b.add('post',brass,x,h-.14,z,.16,.064,.16);
    b.add('post',dark,x,.06,z,.195,.12,.195);
    for(const k of [-1,1])b.add('post',dark,x+k*.12,h+.17,z+.06,.013,.42,.013);
    b.add('post','!#ffeabe',x,h+.17,z,.138,.36,.138);
    b.add('cone',dark,x,h+.46,z,.257,.25,.257);
    b.bulb(x,h+.17,z,.137,2.6);
  }
  function rail(x,z,u,v,n){
    for(let j=0;j<=n;j++){
      const X=x+(u-x)*j/n,Z=z+(v-z)*j/n;
      if(j===0||j===n||j%3===0)lamp(X,Z,1.02);
      else{
        b.add('post',beam,X,.18,Z,.108,1.76,.108);
        b.add('post',brass,X,1.035,Z,.12,.064,.12);
      }
      if(j)for(const y of [.45,.92]){
        const dx=(u-x)/n,dz=(v-z)/n;
        let last=[X-dx,y,Z-dz];
        for(let i=1;i<=6;i++){
          const t=i/6,next=[X-dx*(1-t),y-.72*t*(1-t),Z-dz*(1-t)];
          b.rod('#a17b4e',.028,last,next);last=next;
        }
      }
    }
  }
  for(const k of [-1,1]){
    rail(3*k,-.55,3*k,6,2);rail(3*k,6,22*k,6,6);rail(22*k,6,22*k,-11.8,6);
    rail(27.88*k,-11.8,27.88*k,12,8);rail(27.88*k,12,3*k,12,8);rail(3*k,12,3*k,22,3);
    // A striped beacon at the extremity of each pier, glimpsed from the water.
    const x=k*25,z=-15;
    b.add('post',dark,x,-.38,z,1.92,1.42,1.92);
    for(let j=0;j<8;j++){
      const rad=1.05-j*.06;
      b.add('post',j%3===1?'#b04a37':'#fdd79b',x,.57+j*.73,z,rad,.744,rad);
    }
    b.add('post',dark,x,6.1,z,1.03,.16,1.03);b.add('post','!#fff7bf',x,6.71,z,.52,1.12,.52);
    b.add('cone',dark,x,7.66,z,.98,.91,.98);b.bulb(x,6.7,z,.55,10);
    b.add('post',dark,x,8.35,z,.039,.94,.039);b.bulb(x,8.83,z,.076,1.55,'#ff7c56');
    mesh(scene,new T.TorusGeometry(.95,.032,5,20),new T.MeshBasicMaterial({color:0x132433}),x,6.63,z,Math.PI/2);
    for(let j=0;j<10;j++){
      const a=tau*j/10;
      b.add('post',dark,x+.95*Math.cos(a),6.39,z+.95*Math.sin(a),.028,.52,.028);
      b.add('post',dark,x+.52*Math.cos(a),6.73,z+.52*Math.sin(a),.028,1.14,.028);
    }
    for(const y of [1.4,3.5,5.5]){
      const o=1.11-y*.08;
      b.add('post',dark,x,y,z+o,.146,.094,.146,0,Math.PI/2);
      b.add('post','!#ffd98b',x,y,z+o+.035,.094,.065,.094,0,Math.PI/2);
    }
    if(slot){
      const lamp=group(scene,x,6.93,z);beams.push(lamp);
      const light=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
        vertexShader:`varying vec2 glow;void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          glow=vec2(uv.y,dot(normalMatrix*normal,normalize(p.xyz)));
          gl_Position=projectionMatrix*p;}`,
        fragmentShader:`varying vec2 glow;void main(){
          float k=glow.x*glow.y;
          gl_FragColor=vec4(1.,.78,.45,.105*k*k);}`});
      const ray=mesh(lamp,new T.ConeGeometry(2.4,48,24,1,true),light,0,0,-24,Math.PI/2);
      ray.frustumCulled=false;
    }
    for(const u of benches){
      const z=10.88,x=k*u;
      for(let i=0;i<5;i++)b.add('box',beam,x,.49,z+i*.13,2.9,.105,.116);
      for(const sign of [-1,1])b.add('box',dark,x+sign*1.14,.23,z+.26,.12,.51,.62);
      b.add('box',beam,x,.91,z+.59,2.9,.43,.115);
    }
  }
  for(const z of [13,17.4,21.8]){
    for(const k of [-1,1])b.add('post',dark,k*2.69,1.9,z,.089,3.8,.089);
    b.add('box',beam,0,3.84,z,5.95,.18,.18);
    for(let j=-5;j<=5;j++){
      const h=3.22+j*j*.017;
      b.rod(dark,.012,[j*.46,h,z],[j*.46,3.83,z]);b.bulb(j*.46,h,z,.071,1.15);
    }
  }
  rail(-3,22,3,22,2);b.finish();wood.finish();
  return t=>beams.forEach((light,i)=>light.rotation.y=(i?1:-1)*(.85+.69*Math.sin(.48*t+i*1.8)));
}
function gulls(scene){
  // A rising flock, drawn as a row of folded brushstrokes in a single mesh.
  const geo=new T.BufferGeometry(),count=14,positions=[],colors=[],indices=[];
  const feathers=[0,.19,.39,.6,.78,.87,1];
  for(let i=0;i<count*2;i++)for(const [j,u] of feathers.entries()){
    const n=positions.length/3;
    positions.push(0,0,0,0,0,0);
    const tint=new T.Color(u>.85?'#776460':'#fff4d6');
    colors.push(...tint.toArray(),...tint.multiplyScalar(.68).toArray());
    if(j)indices.push(n-2,n-1,n,n,n-1,n+1);
  }
  const verts=new T.Float32BufferAttribute(positions,3);
  geo.setAttribute('position',verts);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);
  const birds=mesh(scene,geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true}));
  birds.frustumCulled=false;
  return (age,reduced)=>{
    const t=reduced?4:age;
    birds.visible=t>=0&&t<16;if(!birds.visible)return;
    birds.material.opacity=T.MathUtils.smoothstep(t,0,.4)*(1-T.MathUtils.smoothstep(t,13,16));
    let n=0;
    for(let i=0;i<count;i++){
      const phase=i*2.4,span=1+.19*Math.cos(i*7);
      const x=-10+2.28*t+(i-6)*.97,y=2.5+t*1.13+Math.sin(phase)*1.94,z=-18-7*Math.cos(i*42)-t*.63;
      const beat=Math.sin(t*(3.8+i*.083)+phase);
      for(const sign of [-1,1])for(const u of feathers){
        const X=x+sign*u*span,Y=y+u*(.088+.39*beat)+.19*Math.sin(u*3.46),Z=z+.29*u*u;
        verts.setXYZ(n++,X,Y,Z);
        verts.setXYZ(n++,X,Y-.135*(1-u*u),Z+.37*(1-u));
      }
    }
    verts.needsUpdate=true;
  };
}
function sailboats(scene,r){
  const fleet=Array.from({length:5},(_,i)=>{
    const g=group(scene),b=workshop(g),s=1+i*.09;
    b.add('leaf',dark,0,.13,0,1.96,.42,.54);b.add('box',brass,0,.33,0,3.26,.063,.66);b.add('post',beam,0,2.19,0,.036,4.42,.036);
    const cloth=[],colors=[];
    for(const k of [-1,1]){
      const tip=k<0?4.26:3.61;
      const at=(u,v)=>[k*(.075+u*(1-v)*1.58),.68+(tip-.68)*v,(.48*Math.sin(u*Math.PI)+.08*u)*(1-v)];
      for(let j=0;j<6;j++){
        const a=j/6,q=(j+1)/6;
        cloth.push(...at(a,0),...at(q,0),...at(0,1));
        const shade=.71+.29*Math.sin(q*3.2),tint=new T.Color(i%2?'#ffb475':'#fff2cd');
        for(const value of [shade,shade,1])colors.push(...tint.clone().multiplyScalar(value).toArray());
      }
      b.rod(beam,.018,[.07*k,.56,0],[k*1.68,.56,.08]);
      b.rod(beam,.012,[k*1.68,.56,.08],[0,4.32,0]);
    }
    const sail=new T.BufferGeometry();sail.setAttribute('position',new T.Float32BufferAttribute(cloth,3));
    sail.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    mesh(g,sail,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
    for(let j=0;j<12;j++){
      b.add('box',i%2?'!#ce8c69':'!#b6af8e',.15*Math.sin(j*7),.09,.53+j*.126,1.32*r()+.19,.015,.064);
    }
    b.bulb(0,4.36,0,.057,1.65);b.finish();g.scale.setScalar(s);return g;
  });
  return (age,reduced)=>fleet.forEach((g,i)=>{
    g.visible=age>=0&&(reduced||age<32);if(!g.visible)return;
    const t=reduced?6:age;
    g.position.set(6-2.72*t+i*6.6,-.67+.078*Math.sin(t*1.75+i),-29-i*4.1+4*Math.sin(i*3.8));g.rotation.z=.068*Math.sin(t+i);
  });
}
function votives(scene,r){
  // One instance buffer for the lamps and their broken reflections, plus
  // a single point cloud for all the soft halos.
  const count=30,parts=8,body=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),new T.MeshBasicMaterial(),count*parts);
  const lamps=Array.from({length:count},(_,i)=>{
    for(let j=0;j<parts;j++)body.setColorAt(i*parts+j,new T.Color(j===0?'#60392b':j===1?(i%3?'#ffca6d':'#ff8249'):'#d9974b'));
    return {x:r()*2-1,speed:1.22+r(),y:r()};
  });
  const halo=lights(scene,lamps.map(()=>[0,0,0,2.52,'#ffb354']));
  const pos=halo.geometry.attributes.position,place=new T.Matrix4();
  body.frustumCulled=halo.frustumCulled=false;scene.add(body);
  return (age,reduced)=>{
    body.visible=halo.visible=age>=0&&(reduced||age<52);if(!body.visible)return;
    lamps.forEach((lamp,i)=>{
      const t=(reduced?9:age)-i*.17;
      const x=lamp.x*(1+t*1.22)+.23*Math.cos(i+t),z=-2.2-t*lamp.speed;
      const y=t<0||t>46?-1000:-.60+.037*Math.sin(i+2*t);
      pos.setXYZ(i,x,y+.46,z);
      const part=(j,dx,dy,dz,w,h,d)=>body.setMatrixAt(i*parts+j,place.makeScale(w,h,d).setPosition(x+dx,y+dy,z+dz));
      part(0,0,.055,0,.26,.11,.26);part(1,0,.34,0,.178,.46,.178);
      for(let j=0;j<6;j++)part(j+2,.054*Math.sin(i+j+t*4),.012,j*.175+.18,.13-lamp.y*.05,.008,.045);
    });
    pos.needsUpdate=body.instanceMatrix.needsUpdate=true;
  };
}
export function afterlight(scene,frame){
  const slot=coastRoll.indexOf(frame),r=random(394+slot);
  scene.background=new T.Color(0x132439);scene.fog=new T.FogExp2([0x96889a,0x283a68,0x17213f][slot],.006);
  scene.add(new T.HemisphereLight(0xe9efff,0xb68267,slot===0?1.79:1.17));
  const fill=new T.DirectionalLight(0xffcf93,1.23);fill.position.set(12,16,-14);scene.add(fill);
  const sky=horizon(scene,frame),sweep=quay(scene,r,slot),stage=group(scene);
  const perform=[gulls,sailboats,votives][slot](stage,r);
  return (renderer,camera,p,state,time,dt,bob,reduced)=>{
    const t=reduced?0:time;
    const turn=Math.atan2(Math.sin(p.angle),Math.cos(p.angle));
    const match=1-T.MathUtils.smoothstep(Math.hypot(p.x,p.z,turn*3,p.pitch*4),.03,8.7);
    const opening=.63*match+(1-match)*Math.tan(camera.fov*Math.PI/360);
    camera.zoom=Math.tan(camera.fov*Math.PI/360)/opening;
    const atSea=(1-T.MathUtils.smoothstep(Math.abs(turn),.12,1.58))*(1-T.MathUtils.smoothstep(Math.abs(p.pitch),.1,.65));
    const shift=innerWidth<innerHeight&&slot===2?-.27*(innerHeight-innerWidth)*atSea*(1-match):0;
    const rise=(.5-frame.horizon)*match-.058*atSea*(1-match);
    camera.setViewOffset(innerWidth,innerHeight,shift,rise*innerHeight,innerWidth,innerHeight);
    camera.position.set(p.x,1.74+state.stride.y+bob,p.z);camera.rotation.set(p.pitch,-p.angle,0,'YXZ');
    const ready=sky(camera,t);sweep(t);
    const cue=state.cue;stage.visible=!!cue;
    if(cue){
      stage.position.set(cue.x,0,cue.z);stage.rotation.y=-cue.angle;
      perform(time-cue.time,reduced);
    }
    renderer.render(scene,camera);return ready;
  };
}
