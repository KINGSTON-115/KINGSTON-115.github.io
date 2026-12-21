import * as T from 'three';
import { group,workshop,mesh,random,lights } from './art.mjs';
import {haven} from './haven.mjs';
import {routes} from './routes.mjs';
import {plate} from './plates.mjs';
import { daybreak } from './daybreak.mjs';
import { atelier } from './atelier.mjs';
import { voyage } from './voyage.mjs';
import { afternoonWalk } from './afternoon.mjs';
import { riverSnow } from './river-snow.mjs';
import { onFilm } from '../exhibition.mjs';
import { afterlight } from './afterlight.mjs';
import { terrace } from './arles.mjs';
import { impression } from './impressions.mjs';
import { circuit } from './circuit.mjs';
import { orbit } from './orbit.mjs';
import { fuji } from './fuji.mjs';
import { railway } from './railway.mjs';
import { skyLantern } from './sky-lantern.mjs';
import { village,riverside,passersBy } from './hamlets.mjs';
import { landscape,panorama } from './panorama.mjs';
import { floorAt,marks,stampKey } from './regions.mjs';

function ferry(scene){
  const hull=group(scene),b=workshop(hull);
  b.add('box','#5c3226',0,.01,0,2,.61,5.6);
  for(let j=-6;j<=6;j++)b.add('box',j%2?'#a25932':'#9d512f',0,.35,j*.41,1.94,.08,.4);
  for(const side of [-1,1]){
    b.add('box','#5c3226',side,.43,0,.11,.34,5.63);
    b.add('box','!#ffc066',side,.63,0,.12,.06,5.63);
    b.add('post','#652e19',.82*side,.81,-2.54,.06,.88,.06);
    b.add('orb','!#ea5d23',.82*side,1.28,-2.54,.15,.22,.15);b.bulb(.82*side,1.28,-2.54,.035,1.4);
  }
  b.finish();return hull;
}
export function lanterns(scene,ambient=true){
  const sky=group(scene),b=workshop(sky),rng=random(5669);
  const groups=Array.from({length:14},(_,i)=>{
    const lantern=group(sky),size=.24+rng()*.21;
    const shell=mesh(lantern,new T.CylinderGeometry(size*.84,size,1.49*size,6),new T.MeshBasicMaterial({color:i%2?0xff932d:0xff5827}));
    lights(lantern,[[0,-size*.55,0,2.1,'#ffa32c']]);
    mesh(shell,new T.CylinderGeometry(size,size*.9,.06,6),new T.MeshBasicMaterial({color:0xffea95}),0,-size*.73);
    return {lantern,u:rng()-.5,w:rng(),speed:1.35+rng()*1.72};
  });
  if(ambient)for(let i=0;i<105;i++){
    const x=rng()*130-65,y=10+rng()*26,z=rng()*140-70;
    b.add('box','!#ff9536',x,y,z,.4,.55,.4);b.bulb(x,y-.23,z,.074,2.1,'#ff8336');
  }
  b.finish();
  return (time,release)=>{
    for(const [i,{lantern,u,w,speed}] of groups.entries()){
      const dt=release?time-release.time-i*.17:-1;
      lantern.visible=dt>=0&&dt<19;if(!lantern.visible)continue;
      const lateral=u*(4+dt*.63),forward=3+w*4+dt*.7,s=Math.sin(release.angle),c=Math.cos(release.angle);
      lantern.position.set(release.x+lateral*c+s*forward,release.y+1.1+dt*speed,release.z+lateral*s-c*forward);
      lantern.scale.setScalar(Math.min(1,.3+dt*3,19-dt));lantern.rotation.z=.12*Math.sin(time+i);
    }
  };
}
function discoveries(scene,id){
  const metal=new T.MeshBasicMaterial({color:0xffdd78});
  const tokens=marks[id].map(([x,z])=>{
    const stamp=group(scene,x,0,z);
    const ring=new T.TorusGeometry(.66,.018,5,48);
    mesh(stamp,ring,metal);mesh(stamp,ring,metal).rotation.y=1.1;
    mesh(stamp,new T.OctahedronGeometry(.31),metal).scale.y=1.66;
    lights(stamp,[[0,0,0,4.6,'#ffdd49'],[0,0,0,1.53,'#fffa9c']]);
    return stamp;
  });
  return (state,time,show=true)=>tokens.forEach((m,i)=>{
    m.visible=show&&!state.visited.has(stampKey(id,i));
    m.position.y=floorAt(id,m.position.x,m.position.z)+1.8+.19*Math.sin(time*1.3+i);
    m.rotation.y=time*.68;
  });
}
// Only the current canvas is resident beside the park. Release textures,
// geometry and instance buffers on each crossing, including shader uniforms.
function release(scene){
  const objects=new Set();
  scene.traverse(m=>{
    if(m.isInstancedMesh)objects.add(m);
    if(m.geometry)objects.add(m.geometry);
    if(m.material){
      objects.add(m.material);if(m.material.map)objects.add(m.material.map);
      for(const u of Object.values(m.material.uniforms??{}))if(u.value?.isTexture)objects.add(u.value);
    }
  });
  objects.forEach(o=>o.dispose());
}
export function journey(id){
  const scene=new T.Scene(),jade=id==='jade',night=id==='night';
  if(id==='rainbow'||id==='voyage'||id==='rouge'){
    const draw=id==='rainbow'?haven(scene,release):id==='rouge'?daybreak(scene):voyage(scene);
    return {id,scene,draw,dispose(){draw.dispose();release(scene);}};
  }
  if(Object.hasOwn(routes,id))return {id,scene,dispose:()=>release(scene),draw:plate(scene,id)};
  if(id==='studio')return {id,scene,dispose:()=>release(scene),draw:atelier(scene)};
  if(id==='cat')return {id,scene,dispose:()=>release(scene),draw:afternoonWalk(scene)};
  const film=onFilm(id);
  if(film)return {id,scene,dispose:()=>release(scene),draw:afterlight(scene,film)};
  if(id==='snow'||id==='arles'){
    const winter=id==='snow';
    scene.fog=new T.FogExp2(winter?0xd9e2de:0x1c3672,winter?.021:.019);
    scene.add(new T.HemisphereLight(winter?0xe0f1ff:0xd8dfff,winter?0xa2b8bc:0xb2737f,1.96));
    const sun=new T.DirectionalLight(winter?0xffead9:0xffd99b,1.37);
    sun.position.set(9,15,6);scene.add(sun);
    const sky=panorama(scene,id),animate=winter?riverSnow(scene):terrace(scene),tokens=discoveries(scene,id);
    return {id,scene,dispose:()=>release(scene),draw(renderer,camera,p,state,time,dt,bob,reduced){
      const s=state.seated,eye=s??p;
      camera.position.set(eye.x,s?(winter?1.5:1.26):floorAt(id,p.x,p.z)+state.stride.y+1.74+bob,eye.z);
      // Keep the cup inside the frame through a portrait / landscape turn.
      const framing=s&&!winter?T.MathUtils.clamp((1-camera.aspect)*.65,0,.4):0;
      camera.rotation.set(eye.pitch,framing-eye.angle,0,'YXZ');
      const ready=sky(camera,reduced?0:time);
      animate(s,time,reduced,state.music?.beat());tokens(state,reduced?0:time,!s);
      renderer.render(scene,camera);return ready;
    }};
  }
  if(id==='lab')return {id,scene,dispose:()=>release(scene),draw:circuit(scene)};
  if(id==='orbit'){
    const draw=orbit(scene);
    return {id,scene,dispose:()=>release(scene),draw:(r,c,p,state,time,dt,bob,reduced)=>draw(r,c,state,reduced)};
  }
  if(id==='garden'||id==='gold')return {id,scene,dispose:()=>release(scene),draw:impression(scene,id,discoveries(scene,id))};
  if(id==='fuji')return {id,scene,dispose:()=>release(scene),draw:fuji(scene)};
  scene.fog=new T.FogExp2(jade?0xc6dbb6:night?0x204161:0xc77855,jade?.011:night?.012:.014);
  scene.add(new T.HemisphereLight(night?0xa5ceff:0xffe2aa,jade?0x85abab:0xad7993,night?1.52:1.95));
  const sun=new T.DirectionalLight(night?0xffdea6:0xffdc9f,night?1.12:1.8);sun.position.set(-16,20,6);scene.add(sun);
  const sky=panorama(scene,id),land=landscape(scene,id),tokens=discoveries(scene,id);
  const b=workshop(scene),rng=random(171);
  const mill=night?village(scene,b,rng):null;
  if(!night)riverside(scene,b,id,rng);
  b.finish();
  const crowd=id==='bian'?passersBy(scene):null;
  const transit=id==='bian'?skyLantern(scene):railway(scene,id);
  const boat=night?null:ferry(scene),fest=id==='bian'?lanterns(scene):null;
  let lift=0;
  return {id,scene,dispose:()=>release(scene),draw(renderer,camera,p,state,time,dt,bob,reduced){
    const height=floorAt(id,p.x,p.z);
    lift=reduced?Number(p.air):T.MathUtils.damp(lift,Number(p.air),2.7,dt);
    const eye=p.trip?p.eye:p.sailing?1.47:T.MathUtils.lerp(height+state.stride.y+1.74+bob,26.4,lift);
    camera.position.set(p.x,eye,p.z);camera.rotation.set(p.pitch,-p.angle,0,'YXZ');
    if(boat){
      boat.visible=p.sailing||p.trip?.leg==='river';
      boat.position.set(p.x,reduced?0:Math.sin(time*1.43)*.044,p.z);
      boat.rotation.y=-p.heading;
    }
    transit(p,reduced?0:time);
    const ready=sky(camera,time);
    crowd?.(reduced?0:time);land(time);mill?.(time);fest?.(time,state.release);tokens(state,time);
    renderer.render(scene,camera);return ready;
  }};
}
