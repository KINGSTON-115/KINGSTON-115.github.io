import * as T from 'three';
import {pavilions} from './glasshouses.mjs';
import {byMusic,houseAt} from './paper-song.mjs';
import {fountains} from './fountains.mjs';
import {flightHome} from './return-flight.mjs';
import {waylights} from './plates.mjs';
import {eyeLevel} from './routes.mjs';
import { landing } from './lakeside.mjs';
import { life } from './life.mjs';
import { weather } from './weather.mjs';
import { pickLily } from './impressions.mjs';
import { journey,lanterns } from './journey.mjs';
import { skyLantern } from './sky-lantern.mjs';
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
  const hemi=new T.HemisphereLight(0xfff4e0,0xb8bbd8,1.64);scene.add(hemi);
  const sun=new T.DirectionalLight(0xffdbab,2.04);sun.position.set(-12,17,8);scene.add(sun);
  const rim=new T.DirectionalLight(0x97defa,1.16);rim.position.set(12,4,-9);scene.add(rim);
  const sky=horizon(scene),park=landscape(scene),wheel=ferris(scene),models=showgrounds(scene,state,t),hall=museum(scene,t),flight=planes(scene,state);
  const rng=random(204);const fireworks=Array.from({length:6},()=>lights(scene,Array.from({length:106},()=>[(rng()-.5)*11,(rng()-.5)*10,(rng()-.5)*10,.91,['#ffcc66','#ceff6a','#ffc0bc'][Math.floor(rng()*3)]])));
  const recital=fountains(scene,mobile),venues=pavilions(scene,mobile);
  const season=weather(scene,mobile,sun,hemi,rim),shore=landing(scene),lake=life(scene);
  const fold=flightHome(scene),mail=group(scene);let posts;
  let painting,balloon,homecoming;
  let quality=1,lift=1,focus=0;
  function resize() {
    const w=innerWidth,h=innerHeight;
    const ratio=Math.min(devicePixelRatio,mobile?1.45:1.65,Math.sqrt((mobile?1080000:2110000)/(w*h)))*quality;
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.fov=w<h?82:Math.max(54,Math.min(70,102*h/w+9));camera.updateProjectionMatrix();
  }
  resize();window.addEventListener('resize',resize);
  return {
    pickSong:uv=>venues.pick(camera,uv,state.seated?.phase==='rainCafe'),
    pickLily:(u,v)=>pickLily(camera,u,v),
    pickPrint(tap){
      if(painting?.id!=='rainbow')return;
      const frames=painting.scene.getObjectByName('diya-photos');if(!frames)return;
      const ray=new T.Raycaster();ray.setFromCamera(tap,camera);
      return ray.intersectObjects(frames.children,false)[0]?.object.userData.photo;
    },
    framePoint(tap){
      if(painting?.id!=='studio')return;
      const photo=painting.scene.getObjectByName('prism-frame');if(!photo)return;
      const center=photo.getWorldPosition(new T.Vector3());
      if(tap){
        const ray=new T.Raycaster();ray.setFromCamera(tap,camera);
        if(!ray.intersectObject(photo,false).length||camera.position.distanceTo(center)>6.7)return;
      }
      const p=center.clone().project(camera),top=photo.localToWorld(new T.Vector3(0,.39,0)).project(camera);
      if(p.z>0&&p.z<1)return {x:(1+p.x)*50,y:(1-p.y)*50,h:Math.abs(top.y-p.y)};
    },
    doorSeam({x,z,angle}){
      const q=new T.Vector3(x-4.06*Math.sin(angle),1.52,z+4.06*Math.cos(angle)).project(camera);
      return q.z<1&&q.z>0&&Math.abs(q.y)<.86?50+50*q.x:null;
    },
    // A short dissolve on boarding uses the actual view the player left.
    // Capture once, not every frame; a second WebGL context is unnecessary.
    imprint(sheet){
      const k=Math.min(1,1152/Math.max(canvas.width,canvas.height));
      sheet.width=Math.round(canvas.width*k);sheet.height=Math.round(canvas.height*k);
      renderer.render(painting?.scene??scene,camera);
      sheet.getContext('2d').drawImage(canvas,0,0,sheet.width,sheet.height);
    },
    // Re-render just the photographed frame before the browser discards the
    // drawing buffer. Normal gameplay keeps its adaptive resolution.
    photograph(print){
      const ratio=1920/Math.max(innerWidth,innerHeight);
      try{
        renderer.setDrawingBufferSize(Math.round(innerWidth*ratio),Math.round(innerHeight*ratio),1);
        renderer.render(painting?.scene??scene,camera);
        return print(canvas);
      }finally{resize();}
    },
    lowerQuality(){if(quality>.65){quality-=.18;resize();}},
    draw(p,mode,time,dt,ride,bob,reduced) {
      const flying=p.realm==='delivery';
      const realm=['orbit','lab'].includes(state.contest?.id)?state.contest.id:flying?null:p.realm;
      const far=realm==='orbit'||realm==='voyage'?410:235;
      if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix();}
      if(painting && painting.id!==realm){
        painting.dispose();painting=null;
        camera.zoom=1;camera.clearViewOffset();
      }
      if(realm){
        lift=focus=0;
        if(!painting){
          if(camera.view?.enabled)camera.clearViewOffset();
          if(camera.zoom!==1){camera.zoom=1;camera.updateProjectionMatrix();}
        }
        painting??=journey(realm);
        return painting.draw(renderer,camera,p,state,time,dt,bob,reduced);
      }
      const portrait=camera.aspect<1,opening=mode==='intro'||state.clockView==='intro',card=mode==='card'||state.clockView==='card';
      // Descend from the title view without taking steering away from the visitor.
      if(opening)lift=1;
      else if(state.drone||reduced||distance(p,entrance)>5)lift=0;
      else lift=T.MathUtils.damp(lift,0,6,dt);
      focus=state.drone?0:reduced?Number(card):T.MathUtils.damp(focus,Number(card),10,dt);
      if(p.trip)balloon??=skyLantern(scene);
      if(state.welcome)homecoming??=lanterns(scene,false);
      balloon?.(p,reduced?0:time,true);homecoming?.(time,state.welcome);
      const gondola=wheel(time,ride,state.sky.day);
      const bench=state.seated?.phase==='lake'?state.seated:null;
      const chair=byMusic(state.seated)?state.seated:null;
      const piano=chair?.phase==='musicRoom';
      const eye=state.drone??bench??chair??p;
      // Give the entire dial room on a vertical phone while keeping the
      // horizon and the mouse sensitivity fixed. No reframing on the paths.
      const widen=!state.drone&&!p.trip&&!bench?1-T.MathUtils.smoothstep(Math.hypot(p.x,p.z),9,16):0;
      const fit=portrait?Math.max(.55,camera.aspect*1.29):Math.max(.84,1.94/camera.aspect);
      // Fit the playable fronts of all seven keys, even on a portrait phone.
      let zoom=1-widen*Math.max(0,1-fit);
      if(bench)zoom=portrait?.83:Math.max(.78,Math.min(1,1.81/camera.aspect));
      if(chair){
        const half=Math.tan(camera.fov*Math.PI/360);
        zoom=piano?Math.min(.91,half*camera.aspect*.754):portrait?.73:Math.min(.89,half*1.32);
      }
      if(zoom!==camera.zoom){camera.zoom=zoom;camera.updateProjectionMatrix();}
      if(state.drone)camera.position.set(eye.x,eye.y,eye.z);
      else if(chair)camera.position.set(eye.x,piano?1.59:1.455,eye.z);
      else if(bench)camera.position.set(eye.x-(portrait?.66:0),1.26,eye.z);
      else if(gondola) camera.position.copy(gondola);
      else camera.position.set(p.x,p.trip?p.eye:1.76+state.stride.y+bob+.79*lift,p.z);
      camera.rotation.set(eye.pitch+(portrait?-.025:.055)*lift,-eye.angle+(portrait?0:.135)*lift,0,'YXZ');
      if(bench&&portrait)camera.rotation.y+=.117;
      if(focus>.002) {
        // Give a narrow viewport room for the whole sculpture above its label.
        if(portrait)camera.translateZ(focus*Math.min(2.7,Math.max(0,4.1/camera.aspect-6)));
        const dx=portrait?0:Math.min(.216,innerWidth/2400+.04),dy=portrait?.198:0;
        camera.setViewOffset(innerWidth,innerHeight,-dx*innerWidth*focus,dy*innerHeight*focus,innerWidth,innerHeight);
      }else if(camera.view?.enabled)camera.clearViewOffset();
      mail.visible=flying;
      if(flying){
        posts??=waylights(mail,'delivery');posts(state.chapter,p,time);
        camera.position.y=eyeLevel(state.chapter,p);camera.rotation.set(p.pitch,-p.angle,0,'YXZ');
      }
      fold(camera,state.ending);
      const indoors=!state.drone&&((p.z< -31&&Math.abs(p.x)<7)||!!houseAt(p.x,p.z,3.48));
      season(state.sky,camera,time,reduced,indoors);
      shore(camera,time,bench,reduced,state.sky);
      lake(reduced?(bench?.elapsed??0):time-state.coveStart,state.sky,camera);
      recital(state,camera,time,reduced);park(time,state.sky,camera.position);models(camera.position,time,dt);hall(camera.position,state.journal?.photos[0]);flight(time);
      venues.draw(state,camera.position,time,reduced);
      sky(camera,reduced?0:time,state.sky,renderer,bench);
      fireworks.forEach((m,i)=>{
        const v=(time-state.finished-i*.87)/2.6;m.visible=v>=0&&v<1;
        if(m.visible){m.position.set(p.x+Math.sin(p.angle+(i%3-1)*.47)*18,6+Math.sin(v*3)*4,p.z-Math.cos(p.angle+(i%3-1)*.47)*18);m.scale.setScalar(v);}
      });
      renderer.render(scene,camera);return true;
    }
  };
}
