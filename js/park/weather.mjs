import * as T from 'three';
import {random,mesh,group,tau} from './art.mjs';

// One instanced shower in camera-relative coordinates. Its grid is anchored in
// the park, so a flake goes past the lens, not along for the ride.
export function shower(scene,mobile){
  const r=random(721),n=mobile?1250:2400;
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));
  geo.instanceCount=n;
  geo.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:n*4},r),4));
  const uniforms={clock:{value:0},kind:{value:0},opacity:{value:0}};
  const m=mesh(scene,geo,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`attribute vec4 seed;uniform float clock,kind,opacity;varying vec2 st;varying vec4 tinta;
    void main(){
      bool rain=kind==1.,snow=kind==2.;float a=clock*(.7+seed.w)+seed.z*97.;
      vec3 span=vec3(36.,18.,36.);
      vec3 offset=vec3(clock*(rain?-2.:-.82)+sin(a)*.64,-clock*(rain?15.:snow?1.2:1.65)*(.64+seed.w*.54),cos(a*.61));
      vec3 p=mod(seed.xyz*span+offset-cameraPosition+span*.5,span)-span*.5;
      float fade=(1.-smoothstep(12.,18.,length(p)))*smoothstep(.5,2.,length(p))*smoothstep(-.62,.04,p.y+cameraPosition.y);
      vec2 q=position.xy;float s=.054+.088*seed.w;
      vec3 color=mix(vec3(.99,.4,.53),vec3(1.,.91,.85),seed.z);
      if(kind==3.)color=mix(vec3(1.,.34,.06),vec3(1.,.84,.32),seed.z);
      vec4 view=viewMatrix*vec4(p+cameraPosition,1.);
      if(rain){view.xyz+=mat3(viewMatrix)*vec3(q.y*.081,q.y*.66,0.);view.x+=q.x*.027;color=vec3(.73,.91,1.);}
      else if(snow){view.xy+=q*s;color=vec3(.93,.98,1.);}
      else{q.x*=.31+abs(cos(a*2.))*.66;view.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*q*s*1.48;}
      tinta=vec4(color,opacity*fade*(rain?.38:.91)*(.5+.5*seed.x));st=uv-.5;
      gl_Position=projectionMatrix*view;}`,
    fragmentShader:`varying vec2 st;varying vec4 tinta;uniform float kind;
    void main(){float d=length(st);if(kind==1.)d=max(abs(st.x),abs(st.y));
      if(kind==0.||kind==3.)d=length(vec2(st.x*(1.4+st.y),st.y));
      gl_FragColor=vec4(tinta.rgb,tinta.a*(1.-smoothstep(.32,.5,d)));}`
  }));
  m.frustumCulled=false;
  return (s,time,hide)=>{
    const type=['bloom','rain','snow','amber'].indexOf(s.weather);
    m.visible=!hide&&type!==-1;
    uniforms.kind.value=type;uniforms.opacity.value=s.opacity;uniforms.clock.value=time;
  };
}
function fallingStars(scene){
  const sky=group(scene),r=random(78);
  const streams=Array.from({length:9},(_,i)=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-17,6,-.04,0,.36,0,0,0,0,0,.36,0,.48,.19,0],3));
    g.setAttribute('color',new T.Float32BufferAttribute([.9,.87,.6,0,0,0,.65,.86,1,1,1,.9,1,1,.9,1,1,.8],3));
    const pivot=group(sky,0,0,0,i<3?(i-1)*.65:r()*tau);
    const streak=mesh(pivot,g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));
    return {streak,delay:i*1.9,y:32+r()*32};
  });
  return (s,camera,t,hide)=>{
    sky.visible=!hide&&s.weather==='meteors';if(!sky.visible)return;
    sky.position.copy(camera.position);
    for(const {streak,delay,y} of streams){
      const k=((t+17.1-delay)%17.1)/1.55;
      streak.visible=k<1;
      if(k<1){streak.position.set(-42+75*k,y-26*k,-92);streak.material.opacity=Math.sin(k*Math.PI)*s.opacity;}
    }
  };
}
// White paper birds stitched into one moving mesh.
function birds(scene){
  const g=new T.BufferGeometry(),wings=new T.BufferAttribute(new Float32Array(11*18),3);
  g.setAttribute('position',wings);
  const flock=mesh(scene,g,new T.MeshBasicMaterial({color:0xffefca,side:T.DoubleSide}));flock.frustumCulled=false;
  return (s,t)=>{
    flock.visible=s.rain<.45;if(!flock.visible)return;
    flock.rotation.y=-t*.089;
    for(let i=0;i<11;i++){
      const x=-i*1.22,z=-34+(i%2?1:-1)*i*.97,y=12+.44*Math.sin(t*.81+i*.54)+Math.sin(i*29)*1.4;
      const flap=.46*Math.sin(t*4+i*.81);
      for(let j=0;j<2;j++){
        const k=i*6+j*3;wings.setXYZ(k,x+.34,y,z);wings.setXYZ(k+1,x-.43,y-.04,z);
        wings.setXYZ(k+2,x-.15,y+flap,z+(j?1:-1)*.97);
      }
    }
    wings.needsUpdate=true;
  };
}
export function weather(scene,mobile,sun,hemi,rim){
  const flakes=shower(scene,mobile),stars=fallingStars(scene),flock=birds(scene);
  const colors=[0x476883,0x93c8d7,0xffb387,0x69859b,0xffdbab,0xfff6dc,0xff9148].map(c=>new T.Color(c));
  return (s,camera,t,reduced,indoors)=>{
    const {day,dusk,rain}=s;
    scene.fog.color.copy(colors[0]).lerp(colors[1],day).lerp(colors[2],dusk*.72).lerp(colors[3],rain*.74);
    scene.fog.density=.013+rain*.01+(s.weather==='snow'?s.opacity*.008:0)+Math.max(0,1-Math.abs(s.hour-6)/1.3)*.007;
    sun.color.copy(colors[4]).lerp(colors[5],day).lerp(colors[6],dusk);
    sun.intensity=2.04+day*.67-rain*1.19;hemi.intensity=1.64+.48*day;rim.intensity=1.16-.32*day;
    sun.position.set(-12+23*day*Math.sin((s.hour-12)*.28),17-10*dusk,8-18*day);
    flakes(s,t,reduced||indoors);stars(s,camera,t,reduced||indoors);flock(s,reduced?0:t);
  };
}
