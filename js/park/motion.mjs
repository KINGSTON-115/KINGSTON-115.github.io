import * as T from 'three';
import { landscape,ferris } from './scenery.mjs';
import { showgrounds,museum } from './exhibits.mjs';
import { horizon,lights,group,mesh,random } from './art.mjs';
import { projects,entrance,distance } from './plan.mjs';

function planes(scene,state){
  const web=projects.find(s=>s.id==='web');
  const flock=group(scene,web.x,2.4,web.z,-web.angle);
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute([
    -1,0,.6, 0,0,-1.6, -.08,0,.69, -.08,0,.69, 0,0,-1.6, 0,-.39,.72,
    1,0,.6, .08,0,.69, 0,0,-1.6, .08,0,.69, 0,-.39,.72, 0,0,-1.6
  ],3));shape.computeVertexNormals();
  const material=new T.MeshLambertMaterial({color:0xffebb5,emissive:0x573312,side:T.DoubleSide});
  const paper=Array.from({length:12},()=>mesh(flock,shape,material));
  return time=>paper.forEach((m,i)=>{
    const t=(time-state.flight-i*.18)/4;
    m.visible=t>=0&&t<1;if(!m.visible)return;
    m.position.set(Math.sin(i*2.4)*t*8,Math.sin(t*3)*2.6+(i%3-1)*t,1+13*t);
    m.scale.setScalar(Math.min(.26,3*t,1-t));m.rotation.set(.25,Math.PI+.44*Math.sin(i*2.4),Math.sin(i+t*6)*.5);
  });
}
export function buildWorld(canvas,state,t) {
  const mobile=matchMedia('(pointer:coarse)').matches;
  const renderer=new T.WebGLRenderer({canvas,antialias:!mobile,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(66,1,.06,235);
  scene.fog=new T.FogExp2(0x476883,.013);
  scene.add(new T.HemisphereLight(0xfff4e0,0xb8bbd8,1.64));
  const sun=new T.DirectionalLight(0xffdbab,2.04);sun.position.set(-12,17,8);scene.add(sun);
  const rim=new T.DirectionalLight(0x97defa,1.16);rim.position.set(12,4,-9);scene.add(rim);
  const sky=horizon(scene),park=landscape(scene),wheel=ferris(scene),models=showgrounds(scene,state,t),hall=museum(scene,t),flight=planes(scene,state);
  const rng=random(204);const fireworks=Array.from({length:6},()=>lights(scene,Array.from({length:106},()=>[(rng()-.5)*11,(rng()-.5)*10,(rng()-.5)*10,.91,['#ffcc66','#ceff6a','#ffc0bc'][Math.floor(rng()*3)]])));
  let quality=1,sunset=0,lift=1,focus=0;
  function resize() {
    const w=innerWidth,h=innerHeight;
    const ratio=Math.min(devicePixelRatio,mobile?1.45:1.65,Math.sqrt((mobile?1080000:2110000)/(w*h)))*quality;
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.fov=w<h?82:Math.max(54,Math.min(70,102*h/w+9));camera.updateProjectionMatrix();
  }
  resize();window.addEventListener('resize',resize);
  return {
    lowerQuality(){if(quality>.65){quality-=.18;resize();}},
    draw(p,mode,time,dt,ride,bob,reduced) {
      const portrait=camera.aspect<1,opening=mode==='intro',card=mode==='card';
      // Descend from the title view without taking steering away from the visitor.
      if(opening)lift=1;
      else if(reduced||distance(p,entrance)>5)lift=0;
      else lift=T.MathUtils.damp(lift,0,6,dt);
      focus=reduced?Number(card):T.MathUtils.damp(focus,Number(card),10,dt);
      const gondola=wheel(time,ride);
      if(gondola) camera.position.copy(gondola);
      else camera.position.set(p.x,1.76+bob+.79*lift,p.z);
      camera.rotation.set(p.pitch+(portrait?-.025:.055)*lift,-p.angle+(portrait?0:.135)*lift,0,'YXZ');
      if(focus>.002) {
        // Give a narrow viewport room for the whole sculpture above its label.
        if(portrait)camera.translateZ(focus*Math.min(2.7,Math.max(0,4.1/camera.aspect-6)));
        const dx=portrait?0:Math.min(.216,innerWidth/2400+.04),dy=portrait?.198:0;
        camera.setViewOffset(innerWidth,innerHeight,-dx*innerWidth*focus,dy*innerHeight*focus,innerWidth,innerHeight);
      }else if(camera.view?.enabled)camera.clearViewOffset();
      sunset=T.MathUtils.damp(sunset,Number(state.dusk),2,dt);
      sky(camera,time,sunset);park(time);models(camera.position,time,dt);hall(camera.position);flight(time);
      fireworks.forEach((m,i)=>{
        const v=(time-state.finished-i*.87)/2.6;m.visible=v>=0&&v<1;
        if(m.visible){m.position.set(p.x+Math.sin(p.angle+(i%3-1)*.47)*18,6+Math.sin(v*3)*4,p.z-Math.cos(p.angle+(i%3-1)*.47)*18);m.scale.setScalar(v);}
      });
      renderer.render(scene,camera);
    }
  };
}
