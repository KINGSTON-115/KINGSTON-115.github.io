import * as T from 'three';
import { paint,basic,print,random,mesh,tau,lights } from './art.mjs';
import { channel,hill,width } from './regions.mjs';

// Project one wrap of the original engraving around the eye, never the floor.
export function panorama(scene,id){
  const tex=print(`assets/sky-${id}.webp`,4096);
  tex.colorSpace=T.NoColorSpace;tex.wrapS=T.RepeatWrapping;
  const sky=mesh(scene,new T.SphereGeometry(195,48,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{painting:{value:tex},clock:{value:0},night:{value:id==='night'},haze:{value:scene.fog.color.clone().convertLinearToSRGB()}},
    vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
    fragmentShader:`varying vec3 v;uniform sampler2D painting;uniform float clock;uniform bool night;uniform vec3 haze;
    void main(){vec3 p=normalize(v);float a=atan(p.x,-p.z);float h=asin(p.y);
      // Keep the far wash touching the foothills, even high above the river.
      h+=.224*smoothstep(3.,27.,cameraPosition.y)*(1.-smoothstep(-.16,.37,h));
      vec2 uv=vec2(.5+a/6.283185,.223+h/1.570796);
      uv.x+=.0009*sin(clock*.29+a*5.+h*9.);
      vec3 ink=textureLod(painting,uv,0.).rgb;
      float seam=smoothstep(.482,.5,abs(fract(uv.x)-.5));
      if(seam>0.)ink=mix(ink,textureLod(painting,vec2(1.-uv.x,uv.y),0.).rgb,.5*seam);
      ink=mix(ink,textureLod(painting,vec2(.5,.98),0.).rgb,smoothstep(.88,1.38,h));
      if(!night)ink=mix(ink,haze,.86*(1.-smoothstep(-.16,.062,p.y)));
      if(night)ink*=1.+.027*sin(19.*a+h*4.+clock*.8);
      gl_FragColor=vec4(ink,1.);}`
  }));sky.renderOrder=-10;
  if(id==='night'){
    const rng=random(151);
    lights(sky,Array.from({length:2000},()=>{
      const a=tau*rng(),b=.24+rng()*1.32,r=120*Math.cos(b);
      return [r*Math.sin(a),120*Math.sin(b),r*Math.cos(a),.3+rng()**5*2.6,'#fff4a1'];
    }));
  }
  scene.background=scene.fog.color;
  return (camera,time)=>{
    sky.visible=!!tex.image;
    sky.position.copy(camera.position);sky.material.uniforms.clock.value=time;
    return sky.visible;
  };
}
function pigment(id,rng){
  const tile=paint(512,512,c=>{
    const night=id==='night',jade=id==='jade';
    c.fillStyle=night?'#294251':jade?'#728e66':'#a57b58';c.fillRect(0,0,512,512);
    for(let i=0;i<6500;i++){
      const x=rng()*512,y=rng()*512;
      c.fillStyle=night?(rng()<.42?'#abcd7955':'#426ca799'):jade?(rng()<.5?'#eec88252':'#22595655'):(rng()<.55?'#ffc79955':'#69494955');
      c.save();c.translate(x,y);c.rotate(.32*Math.sin(y*.039)+rng()*.23);c.fillRect(0,0,3+rng()*23,1+rng()*3);c.restore();
    }
    if(!night&&!jade)for(let i=0;i<16;i++){
      c.fillStyle='#31272888';c.fillRect(0,i*32,512,2);
      for(let j=0;j<6;j++){c.fillRect(j*96+(i%2)*48,i*32,1.5,32);c.fillStyle='#47302799';}
    }
  });tile.wrapS=tile.wrapT=T.RepeatWrapping;return tile;
}
// High, ink-washed vertical faces in the mountain scroll; broken foothills
// frame the village. The entire skyline is a single vertex-coloured mesh.
function ridges(scene,id,rng){
  const jade=id==='jade',night=id==='night';
  const pos=[],color=[],index=[];
  const tones=jade?['#0b5355','#157c7b','#61aa91','#dae1a0']:night?['#101e39','#142d49','#254c75','#5a8394']:['#4b3448','#6d4c55','#855659','#ce845c'];
  for(let j=0;j<76;j++){
    const a=j*tau/76,rad=92+27*rng(),x=rad*Math.sin(a),z=rad*Math.cos(a);
    const w=9+rng()*13,h=(jade?11+rng()*32:night?7+rng()*17:4+rng()*9);
    const start=pos.length/3,lean=rng()*13-6;
    for(let i=0;i<32;i++){
      const t=i/32*tau,r=.86+rng()*.25;
      for(let k=0;k<6;k++){
        const q=k/5,f=w*r*((jade?.31:.06)+Math.pow(1-q,jade?1.6:1)*.86);
        pos.push(x+Math.sin(t)*f+q*lean,h*q*(.81+.13*Math.sin(t*2+j)+rng()*.09)-2,z+Math.cos(t)*f);
        const ink=new T.Color(tones[Math.min(3,Math.floor(q*2.6+rng()*.88))]);
        color.push(...ink.multiplyScalar((jade?.5:.75)+rng()*.46).toArray());
        // Close the last face onto the first spoke, not a new random profile.
        if(k){const a=start+i*6+k,b=start+(i+1)%32*6+k;index.push(a-1,a,b-1,a,b,b-1);}
      }
      if(i>1)index.push(start+5,start+6*i-1,start+6*i+5);
    }
  }
  const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(pos,3));shape.setAttribute('color',new T.Float32BufferAttribute(color,3));shape.setIndex(index);
  mesh(scene,shape,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
}
export function landscape(scene,id){
  const rng=random(9327),night=id==='night',jade=id==='jade';
  ridges(scene,id,rng);
  const texture=pigment(id,rng);texture.repeat.set(night?14:7,16);
  for(const side of night?[1]:[-1,1]){
    const shape=new T.PlaneGeometry(1,1,night?120:1,170);shape.rotateX(-Math.PI/2);
    const p=shape.attributes.position;
    for(let i=0;i<p.count;i++){
      const z=p.getZ(i)*208,x=night?p.getX(i)*208:channel(id,z)+side*width(id)+(p.getX(i)+side*.5)*104;
      p.setXYZ(i,x,night?hill(x,z):0,z);
    }
    mesh(scene,shape,basic(texture));
  }
  if(night)return ()=>{};
  const water=mesh(scene,new T.PlaneGeometry(63,212),new T.ShaderMaterial({
    uniforms:{clock:{value:0},ink:{value:new T.Vector3(...(jade?[.094,.42,.42]:[.24,.2,.28]))}},
    vertexShader:`varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
    fragmentShader:`varying vec3 v;uniform float clock;uniform vec3 ink;
    void main(){vec2 p=v.xz;float t=clock*.75;vec2 dir=normalize(p-cameraPosition.xz);
      float a=sin(p.x*1.8+p.y*10.+t)+sin(p.x*.84-p.y*6.+t*.57);
      float ripple=fract(sin(dot(floor(p*vec2(1.5,16.)+a*.42),vec2(12.9898,78.233)))*43758.54);
      vec3 base=ink+vec3(.065,.078,.052)*(a*.53+ripple);
      float r=pow(max(0.,dot(dir,normalize(vec2(.44,-1.)))),31.);
      base+=vec3(1.,.68,.25)*(.21+1.2*smoothstep(.65,1.,ripple))*(r+.12);
      base+=vec3(.45,.51,.47)*smoothstep(1.75,2.,a)*ripple;
      gl_FragColor=vec4(base,1.);}`
  }),0,-.42,0,-Math.PI/2);
  return time=>water.material.uniforms.clock.value=time;
}
