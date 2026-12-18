import * as T from 'three';
import {group,mesh,workshop,lights,random,tau} from './art.mjs';
import {polar} from './plan.mjs';
import {survey,brood} from './phenology.mjs';

// A working miniature of island 07's BeiDou boat. The paired foam trails
// sample the previous course, so they bend around the actual turning points.
export function surveyHull(scene){
  const hull=group(scene),b=workshop(hull),enamel='#ffe8bb',trim='#da5823',glass='#14344a';
  const shape=new T.Shape();shape.moveTo(0,1.42);shape.bezierCurveTo(.63,.88,.61,-.78,.44,-1.1);
  shape.lineTo(-.44,-1.1);shape.bezierCurveTo(-.61,-.78,-.63,.88,0,1.42);
  const decks=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:10});
  for(const [base,h,w,color] of [[-.13,.23,.96,glass],[.1,.24,1,enamel],[.26,.056,1.024,trim]]){
    const m=mesh(hull,decks,new T.MeshLambertMaterial({color}),0,base,0,-Math.PI/2);m.scale.set(w,w,h);
  }
  b.add('box',enamel,0,.419,.07,.81,.184,1.14);
  b.add('box',glass,0,.638,.07,.78,.26,1.06);
  b.add('box',trim,0,.79,.07,.88,.078,1.17);
  for(const side of [-1,1]){
    for(const z of [-.46,-.13,.29,.59])b.add('box',enamel,side*.39,.63,z,.044,.29,.038);
    for(let i=0;i<4;i++)b.add('box',glass,side*.204,.839,.014+i*.135,.25,.02,.12);
    b.rod(enamel,.016,[side*.41,.34,-.72],[side*.41,.52,-.72]);
    b.rod(enamel,.016,[side*.41,.52,-.72],[0,.52,-1.27]);
    b.bulb(side*.39,.771,-.44,.038,.62,side===1?'#63ffc6':'#ff5e16');
  }
  b.rod(enamel,.018,[0,.34,-1.27],[0,.52,-1.27]);
  b.add('post',enamel,0,1.1,-.13,.026,.6,.026);
  b.add('post',enamel,0,1.17,-.13,.152,.068,.152);
  b.bulb(0,1.394,-.13,.075,1.01);b.finish();
  const lamp=lights(hull,[[0,1.41,-.13,2.38,'#ff9631'],[0,.68,-.52,1.63,'#ffdb6b']]);
  return {hull,lamp};
}
function launch(scene){
  const {hull,lamp}=surveyHull(scene);
  const wake=new T.BufferGeometry(),v=new T.BufferAttribute(new Float32Array(48*4*3),3),idx=[],colors=[];
  for(let i=0;i<48;i++)for(let side=0;side<2;side++){
    const n=i*4+2*side,k=1-i/48;
    colors.push(.64*k,.81*k,.92*k,.94*k,.86*k,.68*k);
    if(i)idx.push(n-4,n,n+1,n-4,n+1,n-3);
  }
  wake.setAttribute('position',v);wake.setAttribute('color',new T.Float32BufferAttribute(colors,3));wake.setIndex(idx);
  const foam=mesh(scene,wake,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.69,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false}));
  foam.frustumCulled=false;
  return (t,s)=>{
    const p=survey(t);hull.position.set(p.x,-.57+.033*Math.sin(t*3),p.z);
    hull.rotation.set(.041*Math.cos(t*2),p.heading+Math.PI,.046*Math.sin(t*1.56),'YXZ');
    lamp.visible=s.day<.66;
    for(let i=0;i<48;i++){
      const {x,z,heading,speed}=survey(t-i*.061),dx=Math.sin(heading),dz=Math.cos(heading);
      for(let j=0;j<4;j++){
        const w=(j<2?1:-1)*(.39+.031*i+.06*Math.sin(i*1.07-t*4)+(j%2)*(.08+.058*Math.sin(t*3-i*1.6))*speed*.47);
        v.setXYZ(i*4+j,x+dz*w-dx*.76,-.526,z-dx*w-dz*.76);
      }
    }
    v.needsUpdate=true;
  };
}

// A brass and pine viaduct beyond the villages, with tunnels at both ends.
// The train is built on the same curve as the track and moves as one batch.
function railway(scene){
  const track=workshop(scene),train=group(scene),cars=workshop(train),engine=group(train),nose=workshop(engine);
  const rail='#2b383e',copper='#ad6641',cream='#f7cc83',R=61,height=7.4;
  const at=(a,h,r=R)=>{const p=polar(a,r);return [p.x,h,p.z];};
  const step=2.34/24;
  for(let i=0;i<=24;i++){
    const a=.39+i*step;
    if(i%24===0){
      track.add('leaf','#1f4750',...at(a,3),6,10,7);
      continue;
    }
    track.add('box',rail,...at(a,3.5),.69,7.55,1.38,-a);
    track.add('box',copper,...at(a,6.88),1.36,.37,1.64,-a);
    track.add('box',rail,...at(a,7.22),6.12,.38,1.5,-a);
    track.add('box',copper,...at(a,7.38),6.12,.074,1.6,-a);
    for(const sign of [-1,1]){
      track.rod(rail,.17,at(a,4.36),at(a+step*.42*sign,7.2));
    }
    track.bulb(...at(a,7.15,R-.84),.068,1.15);
  }
  for(let i=0;i<5;i++){
    const a=-i*3.48/R;
    cars.add('box',rail,...at(a,height+.21),3.38,.28,1.1,-a);
    cars.add('box',i?'#006a65':'#bc3927',...at(a,height+.91),3.28,1.17,1.18,-a);
    cars.add('box',cream,...at(a,height+.53),3.29,.138,1.21,-a);
    cars.add('box',rail,...at(a,height+1.56),3.39,.21,1.34,-a);
    for(let j=-2;j<=2;j++){
      const b=a+j*.0103;
      cars.add('box','!#ffce73',...at(b,height+1.075),.458,.59,1.2,-b);
    }
    for(const sign of [-1,1])cars.add('orb',rail,...at(a+sign*.016,height+.17),.274,.22,.72,-a);
  }
  nose.bulb(1.66,height+.91,-R,.195,4.6,'#ffc151');
  nose.add('post',copper,.94,height+1.99,-R,.19,.83,.19);
  nose.add('post',rail,.94,height+2.39,-R,.253,.16,.253);
  // Hide the carriages separately inside the tunnel mouths. A single
  // visibility switch would leave a coach floating above each end of the line.
  const panels=[],hidden=new T.Matrix4().makeScale(0,0,0);
  track.finish();nose.finish();cars.finish((_,mesh)=>{
    mesh.computeBoundingSphere();
    for(let i=0;i<mesh.count;i++){
      const pose=new T.Matrix4();mesh.getMatrixAt(i,pose);
      const {x,z}=new T.Vector3().setFromMatrixPosition(pose);
      panels.push({mesh,i,pose,offset:Math.atan2(x,-z),visible:true});
    }
  });
  const steam=group(engine,1,height+2.54,-R),puffs=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0xffe4ce,opacity:.34,transparent:true,depthWrite:false}),15);
  steam.add(puffs);puffs.frustumCulled=false;
  const stamp=new T.Object3D();
  return t=>{
    const angle=.2+((t+6)%32)*2.96/32;train.rotation.y=-angle;
    train.visible=angle>.35&&angle<3.04;
    if(!train.visible)return;
    for(const part of panels){
      const bearing=angle+part.offset,visible=bearing>.39&&bearing<2.73;
      if(part.visible===visible)continue;
      part.visible=visible;part.mesh.setMatrixAt(part.i,visible?part.pose:hidden);
      part.mesh.instanceMatrix.needsUpdate=true;
    }
    engine.visible=angle>.39&&angle<2.73;
    for(let i=0;i<15;i++){
      const u=(i/15+t*.42)%1;
      stamp.position.set(-u*12,2.9*Math.sqrt(u),u*(1+.54*Math.sin(i)));
      stamp.scale.setScalar(.12+.52*Math.sin(Math.PI*u));stamp.updateMatrix();puffs.setMatrixAt(i,stamp.matrix);
    }
    puffs.instanceMatrix.needsUpdate=true;
  };
}

// Low layered washes stay over the water instead of following the camera.
function haze(scene){
  const geo=new T.PlaneGeometry(1,1),r=random(951),grouping=group(scene);
  const opacity={value:0},clock={value:0};
  const gauze=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{opacity,clock},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float opacity,clock;
    void main(){float x=v.x*14.+clock*.21;float y=v.y+.072*sin(x)+.052*sin(x*2.08+clock*.16);
      float wind=.76+.24*sin(x*1.43-clock*.17);float a=1.-smoothstep(.0,.52,length(vec2(v.x-.5,y-.31)));
      gl_FragColor=vec4(1.,.869,.797,opacity*a*wind);}`});
  for(let i=0;i<12;i++){
    const angle=i/12*tau,p=polar(angle,47);
    const w=mesh(grouping,geo,gauze,p.x,.78,p.z);
    w.rotation.y=-angle;w.scale.set(48,3+r()*3.5,1);
  }
  return (t,s)=>{
    opacity.value=Math.max(0,1-Math.abs(s.hour-6)/2.2)*.49+s.rain*.19;
    grouping.visible=opacity.value>0;clock.value=t;grouping.rotation.y=.036*Math.sin(t*.099);
  };
}
function ducklings(scene){
  const pond=group(scene);
  const flock=Array.from({length:4},(_,i)=>{
    const root=group(pond),body=group(root),b=workshop(body),cream=i?'#ffcc56':'#fff1c9';
    b.add('leaf',cream,0,.117,0,.215,.187,.342);
    b.add('leaf',cream,0,.353,.197,.15,.155,.153);
    b.add('leaf','#d86b1c',0,.328,.346,.085,.041,.115);
    b.add('leaf',cream,0,.198,-.29,.094,.068,.12,0,.56);
    for(const side of [-1,1]){
      b.add('leaf',i?'#ef972f':'#edc393',side*.168,.153,-.063,.08,.099,.219,0,.28);
      b.add('leaf','!#2a2632',side*.109,.396,.279,.024,.027,.027);
    }
    b.finish();
    const wash=mesh(root,new T.RingGeometry(.46,.474,32),new T.MeshBasicMaterial({color:0xffefba,transparent:true,depthWrite:false,opacity:.48}),0,0,-.08,-Math.PI/2);
    root.scale.setScalar(i?.72-i*.071:1.21);
    return {root,body,wash};
  });
  return (t,camera)=>{
    pond.visible=Math.hypot(camera.position.x-40,camera.position.z)<37;
    if(!pond.visible)return;
    for(let i=0;i<flock.length;i++){
      const {x,z,heading}=brood(t,i),{root,body,wash}=flock[i];
      root.position.set(x,-.522,z);root.rotation.y=heading;
      body.position.y=.022*Math.cos(t*3-i);body.rotation.z=.122*Math.sin(t*4-i);
      const u=(t*.72+i*.23)%1;
      wash.scale.set(.62+.72*u,1+u,1);wash.position.z=-.16-.38*u;wash.material.opacity=.54*(1-u);
    }
  };
}
export function life(scene){
  const sail=launch(scene),pass=railway(scene),mist=haze(scene),paddle=ducklings(scene);
  return (t,s,camera)=>{sail(t,s);pass(t);mist(t,s);paddle(t,camera);};
}
