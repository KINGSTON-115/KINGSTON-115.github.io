import * as T from 'three';
import {tau,vec,mesh,lights,workshop,group,random} from './art.mjs';
import {lap,gates,rivalAt,finish} from './challenges.mjs';

const path=a=>{
  const r=87+19*Math.cos(3*a+.86);
  return vec(r*Math.cos(a),19*Math.sin(2*a+.2),-r*Math.sin(a));
};
// The local right and up vectors reverse together after one revolution. Build
// the road only once, draw both faces and keep the chase camera on the frame.
export function ribbon(d){
  const a=d*tau/lap,p=path(a),f=path(a+.001).sub(path(a-.001)).normalize();
  const x=f.clone().cross(vec(0,1,0)).normalize().applyAxisAngle(f,-a*.5+.17*Math.sin(3*a));
  const y=x.clone().cross(f),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,f.clone().negate()));
  const at=(w,h=0)=>p.clone().addScaledVector(x,w).addScaledVector(y,h);
  return {at,q,f,x,y};
}
function road(scene){
  const b=workshop(scene),samples=Array.from({length:lap+1},(_,i)=>ribbon(i));
  const edges=[-5.8,-5.54,-5.22,-4.95,-4.86,-1.55,-1.47,1.47,1.55,4.86,4.95,5.22,5.54,5.8];
  const colors=['#fff3ba','#ed7350','#193046','#87f6ef','#233249','#668995','#192a42','#668995','#233249','#87f6ef','#193046','#ed7350','#fff3ba'];
  const pos=[],inks=[];
  for(let i=0;i<lap;i++){
    const {at,q}=samples[i];
    for(let j=0;j<colors.length;j++){
      const c=new T.Color(colors[j]).multiplyScalar(i%4===0?.79:1);
      for(const [k,l] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
        pos.push(...samples[i+k].at(edges[j+l]).toArray());inks.push(c.r,c.g,c.b);
      }
    }
    if(i%4===0)for(const side of [-1,1]){
      b.add('box','!#ffb66a',...at(5.69*side).toArray(),.15,1.16,.16,q);
      if(i%16===0)b.bulb(...at(5.69*side,.62).toArray(),.095,2.2,'#ff8a53');
    }
    if(i%32===0){
      for(let j=0;j<36;j++){
        const c=j*tau/36;
        b.rod(j%3?'!#497c90':'!#ffc776',.069,at(8.1*Math.sin(c),8.1*Math.cos(c)).toArray(),at(8.1*Math.sin(c+.166),8.1*Math.cos(c+.166)).toArray());
      }
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(inks,3));
  mesh(scene,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  for(let i=0;i<24;i++)for(let j=0;j<2;j++)b.add('box',(i+j)%2?'!#e5ffff':'!#162038',...samples[0].at((i-11.5)*.4).addScaledVector(samples[0].f,j*.45).toArray(),.4,.06,.45,samples[0].q);
  b.finish();
}
function cosmos(scene){
  const r=random(352);
  const sky=mesh(scene,new T.SphereGeometry(219,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;
    float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec3 k=vec3(0,1,0);return mix(mix(mix(hash(i),hash(i+k.yxx),f.x),mix(hash(i+k),hash(i+k.yyx),f.x),f.y),
      mix(mix(hash(i+k.xxy),hash(i+k.yxy),f.x),mix(hash(i+k.xyy),hash(i+1.),f.x),f.y),f.z);}
    void main(){vec3 d=normalize(v),p=d*4.;float s=0.;for(int i=0;i<5;i++){s+=abs(noise(p)-.5)*pow(.58,float(i));p=p*2.22+.33;}
      float lane=d.y+.24*sin(4.*d.x+d.z)+.35*s;
      vec3 neb=mix(vec3(.11,.72,.83),vec3(.96,.33,.59),smoothstep(-.78,.56,d.x+.42*d.z));
      vec3 c=vec3(.015,.036,.11)+neb*(.1+s*s*1.7)*exp(-3.8*abs(lane))+.045*s;
      float h=distance(d,normalize(vec3(-.42,.22,-1.)));
      c+=vec3(1.,.59,.19)*(.42*exp(-3.*h)+.5*exp(-22.*abs(h-.2)));
      c=mix(c,vec3(1.,.84,.54)+d.y*.43,1.-smoothstep(.194,.196,h));
      c+=vec3(1.,.78,.48)*smoothstep(.994,1.,cos(h*305.))*(1.-smoothstep(.23,.42,h));
      gl_FragColor=vec4(c,1.);}` }));
  // Even the nearest ring must be farther away than the opposite bend.
  sky.renderOrder=-10;sky.scale.setScalar(1.8);
  lights(sky,Array.from({length:6200},()=>{const a=r()*tau,y=r()*2-1,k=191*Math.sqrt(1-y*y);return [k*Math.cos(a),y*191,k*Math.sin(a),1.8*(.4+3.5*r()**7),r()<.3?'#ffc899':'#ddf6ff'];}));
  for(const [x,y,z,size,col] of [[.53,.32,-1,18,0x5777b4],[-.49,-.3,1,31,0xca6d5a],[1,-.3,.1,13,0x5a999d]]){
    const globe=group(sky);globe.position.copy(vec(x,y,z).normalize().multiplyScalar(155));
    mesh(globe,new T.SphereGeometry(size,52,32),new T.MeshPhongMaterial({color:col}));
    // Etch all 22 bands into a single annulus instead of 22 transparent meshes.
    const disk=mesh(globe,new T.RingGeometry(1.25,1.954,128),new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`varying vec2 ring;void main(){ring=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 ring;void main(){float u=(length(ring)-1.25)/.032;
        float j=floor(u), width=.52+.34*cos(j*8.6);
        vec3 ink=mod(j,5.)<.5?vec3(.6,.87,.93):vec3(1.,.81,.57);
        float blur=max(.01,fwidth(u)*.4);
        float stripe=1.-smoothstep(width-blur,width+blur,fract(u));
        gl_FragColor=vec4(ink,(.62+.24*sin(j*3.7))*stripe);}`
    }));
    disk.scale.setScalar(size);disk.rotation.set(1.42,.34,.15);
  }
  return sky;
}
function coupe(scene,ghost=false){
  const car=group(scene),b=workshop(car),ink=ghost?'!#ff815e':'#d9f3ee',neon=ghost?'!#ffe48c':'!#66fcff';
  b.add('box','#122038',0,.44,0,1.78,.38,3.4);
  b.add('box',ink,0,.69,-.14,1.8,.36,3.42,0,-.067);
  b.add('leaf','#081e31',0,.85,-.08,1.03,.61,1.66);
  for(const side of [-1,1]){
    b.add('box',ink,side*.84,.77,.25,.33,.36,2.83,0,-.11);
    b.add('box',neon,.92*side,.57,.06,.14,.1,3.05);
    b.add('box','#111123',side*.69,1.05,1.36,.09,.41,.23);
    b.add('box','!#ff5352',side*.61,.8,1.64,.58,.13,.06);
    b.bulb(side*.61,.78,1.71,.062,1.48,'#ff343a');
    for(const z of [-1.1,1.12]){
      b.add('post','#0d1524',side*.92,.37,z,.4,.32,.4,0,0,Math.PI/2);
      b.add('post',neon,side*1.09,.37,z,.26,.03,.26,0,0,Math.PI/2);
    }
  }
  b.add('box',ink,0,1.27,1.38,2.24,.09,.46);b.add('box',neon,0,1.26,1.62,2.23,.08,.04);
  b.add('box','#151529',0,.54,1.74,1.33,.28,.14);
  for(let i=-3;i<=3;i++)b.add('box',neon,i*.15,.51,1.83,.07,.13,.04);
  b.finish();return car;
}
export function orbit(scene){
  scene.add(new T.HemisphereLight(0xf8dbff,0x898ac7,1.2));
  const sun=new T.DirectionalLight(0xffdc91,2.7);sun.position.set(-1,1,-.4);scene.add(sun);
  const sky=cosmos(scene);road(scene);
  const car=coupe(scene),ghost=coupe(scene,true),jets=group(car);
  for(const x of [-.58,.58])mesh(jets,new T.ConeGeometry(.16,2.1,8),new T.MeshBasicMaterial({color:0x64faff}),x,.45,2.63,Math.PI/2);
  const sparks=lights(car,Array.from({length:36},(_,i)=>{
    const a=i*2.4;return [Math.cos(a)*2,1.4+1.5*Math.sin(a),Math.sin(i*9)*2,.35+i%4*.16,i%2?'#ffdf76':'#57ffff'];
  }));
  const pickups=gates.map(({at,x,hazard})=>{
    const frame=ribbon(at),g=group(scene),b=workshop(g);g.position.copy(frame.at(x,.05));g.quaternion.copy(frame.q);
    if(hazard){
      b.add('box','#331e34',0,.48,0,2.7,.91,.51);
      for(let i=-2;i<=2;i++)b.add('box','!#ff423b',i*.5,.5,.27,.27,.98,.06,0,0,-.4);
      for(const s of [-1,1])b.bulb(s*1.26,1,0,.13,3,'#ff2828');
    }else{
      for(let j=-3;j<=3;j++)for(const s of [-1,1])b.add('box','!#58faff',s*.61,.022,j*.63,.99,.03,.28,-s*.54);
      for(const s of [-1,1])b.bulb(1.24*s,.29,0,.09,1.67,'#41fffb');
      mesh(g,new T.OctahedronGeometry(.61),new T.MeshBasicMaterial({color:0xffdc66}),0,1.29).scale.y=1.5;
      lights(g,[[0,1.3,0,4,'#ffc45e']]);
    }
    b.finish();return g;
  });
  return (renderer,camera,state,reduced)=>{
    const c=state.contest,frame=ribbon(c.d),ahead=ribbon(c.d+12),width=camera.aspect<1?1.28:1;
    car.position.copy(frame.at(c.x,.05));car.quaternion.copy(frame.q);car.rotateY(-c.bank*.15);
    jets.visible=c.boost>0;
    sparks.visible=!reduced&&c.flash>0&&!c.bad;
    if(sparks.visible){sparks.scale.setScalar(1.69-2.42*c.flash);sparks.position.z=4-9*c.flash;}
    const rival=rivalAt(c.time),gap=rival-c.d;
    const barrier=gates.find(g=>g.hazard&&Math.abs(g.at-rival)<16);
    let lane=2.82*Math.cos(rival*.045);
    if(barrier){
      const safe=barrier.x===0?3*Math.sign(Math.cos(barrier.at*.045)):0;
      lane+=(safe-lane)*Math.min(1,(16-Math.abs(barrier.at-rival))/10);
    }
    ghost.visible=rival<finish&&gap>-4&&gap<95&&(Math.abs(gap)>3.6||Math.abs(lane-c.x)>2.2);
    if(ghost.visible){const other=ribbon(rival);ghost.position.copy(other.at(lane,.05));ghost.quaternion.copy(other.q);}
    pickups.forEach((m,i)=>{const d=gates[i].at-c.d;m.visible=d>-.25&&d<108;});
    camera.position.copy(frame.at(c.x*.87,3.36*width)).addScaledVector(frame.f,-7.5*width-(c.boost&&!reduced?.7:0));
    camera.up.copy(frame.y);camera.lookAt(ahead.at(c.x*.72,.15));camera.up.set(0,1,0);
    sky.position.copy(camera.position);renderer.render(scene,camera);return true;
  };
}
