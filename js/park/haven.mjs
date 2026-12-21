import * as T from 'three';
import {mesh,group,lights,vec,random} from './art.mjs';
import {prismSea} from './prism-sea.mjs';
import {landing} from './strands.mjs';
import {king} from './king.mjs';
import {bridge} from './bridge.mjs';
import {atHome,inGlass} from './uranus.mjs';
import {chimeIsle} from './chime-isle.mjs';
import {halfFrame,bench} from './wind-song.mjs';
import {diyaHouse} from './diya-house.mjs';
import {inside} from './excursions.mjs';
import {interior} from './interiors.mjs';
import {landscapeAt} from './ports.mjs';
import {kitePoint,flightLength,deckLevel,starsOverhead,swing} from './promise.mjs';

// A thread from the first journey. When it lifts the visitor, leave the star
// streamers in view but never steer the camera against mouse or touch input.
function swallow(scene){
  const kite=group(scene),geo=new T.BufferGeometry(),coords=[],colors=[];
  const corners=[[0,1,0],[-1.17,.475,-.19],[-.42,-.014,.01],[-.554,-.706,-.084],[0,-.291,0],[.554,-.706,-.084],[.42,-.014,.01],[1.17,.475,-.19]];
  for(const [i,p] of corners.entries()){
    coords.push(0,.172,.166,...p,...corners[(i+1)%8]);
    const color=new T.Color(['#ffc240','#f6412d','#ffb428','#fc2c20','#ff783d','#e32634','#f28335','#ff5726'][i]);
    colors.push(...new T.Color('#fff3b7').toArray(),...color.toArray(),...color.toArray());
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh(kite,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  const string=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:33},()=>vec(0,0,0))),new T.LineBasicMaterial({color:'#ffefba',opacity:.68,transparent:true}));
  scene.add(string);string.frustumCulled=false;
  const tails=['#ff465e','#ffd364','#ffe6b0','#68fade','#439bff','#ad78ff'].map(color=>{
    const ribbon=mesh(kite,new T.PlaneGeometry(1,1,1,31),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:.85}));
    ribbon.frustumCulled=false;return ribbon.geometry.attributes.position;
  });
  lights(kite,[[0,.15,.18,.8,'#ffde96']]);
  return (t,flying,cam)=>{
    const start=flying?cam.position:vec(-3.04,1.69,-1.54);
    if(!flying)kite.position.set(-6+Math.sin(t*.333)*.794,4.33+.52*Math.sin(t*.65),-10.31);
    else kite.position.copy(cam.position).add(vec(-2.9,2.14,-8.34).applyQuaternion(cam.quaternion));
    if(flying)kite.rotation.copy(cam.rotation);else kite.rotation.set(0,.24,0);kite.rotateZ(.18*Math.sin(t*1.43));kite.rotateX(.29);
    const attr=string.geometry.attributes.position;
    for(let i=0;i<=32;i++){
      const a=i/32,p=start.clone().lerp(kite.position,a);attr.setXYZ(i,p.x,p.y-1.35*Math.sin(a*Math.PI),p.z);
    }
    attr.needsUpdate=true;string.visible=!flying;
    tails.forEach((p,j)=>{
      for(let i=0;i<64;i++){
        const a=(i>>1)/31;
        p.setXYZ(i,(j-2.5)*.064+(i%2?.027:-.027)+a*(Math.sin(a*8-t*3+j*.21)*.68+.27*j-.96),-.22-a*2.14,-a*1.78+.32*Math.sin(a*12+t*3)*a);
      }
      p.needsUpdate=true;
    });
  };
}
function fallingStars(scene){
  const rng=random(991),g=group(scene);
  const shower=lights(g,Array.from({length:420},(_,i)=>[0,0,0,(i%14===0?.64:.46)*(1-i%14/14),['#8eebff','#ffdf9d','#ffbebb'][Math.floor(i/14)%3]]));
  shower.frustumCulled=false;
  const pos=shower.geometry.attributes.position,paths=Array.from({length:30},()=>[rng()*46-9,rng()*14+5,-15-rng()*13,rng()*6]);
  return (shower,time,reduced)=>{
    const age=time-(shower?.time??-100);
    g.visible=age>=0&&age<=10;if(!g.visible)return;
    g.position.set(shower.x,0,shower.z);g.rotation.y=-shower.angle;
    for(const [i,[x,y,z,d]] of paths.entries())for(let j=0;j<14;j++){
      const t=(reduced?3.3:age)-d-j*.012;pos.setXYZ(14*i+j,x-10*t,t<0?-9:y-6*t,z+1.62*t);
    }
    pos.needsUpdate=true;
  };
}
export function haven(scene,release){
  const manager=new T.LoadingManager(),loader=new T.TextureLoader(manager);
  let ready=false;manager.onLoad=()=>{ready=true;};
  const sky=loader.load('assets/prism-firmament.webp');
  scene.background=new T.Color('#344d94');scene.fog=new T.FogExp2('#eaa1ae',.015);
  scene.add(new T.HemisphereLight(0xfff0e7,0x939bdd,1.84));
  const sun=new T.DirectionalLight(0xffdeb1,2.12);sun.position.set(-4,8,4);scene.add(sun);
  const rim=new T.DirectionalLight(0xff9758,2.71);rim.position.set(2,4,-7);scene.add(rim);
  const water=prismSea(scene,sky),petals=landing(scene),ship=king(scene),kite=swallow(scene),stars=fallingStars(scene);
  const shore=new T.Group(),haze=scene.fog;
  shore.add(...scene.children.slice());scene.add(shore);
  // Keep the same Scene for the postcard camera and the mirror. Only one of
  // the landing sets (or the bridge) can own GPU resources at any given time.
  let wasFlying=false,stage,place,update;
  function change({ship,log,stamps}){
    const next=ship?.isle?'isle':inside(ship)?'walk-'+ship.course:ship?.land?ship.course:ship?'bridge':undefined;
    if(next===place)return;
    if(stage){update.dispose?.();scene.remove(stage);release(stage);stage=update=null;}
    place=next;shore.visible=!next;scene.fog=haze;
    if(next){
      stage=group(scene);scene.fog=null;
      update=ship.isle?chimeIsle(scene,stage):atHome(ship)?diyaHouse(scene,stage):inside(ship)?interior(scene,stage,ship):ship.land?landscapeAt(scene,stage,ship):bridge(stage,log,stamps);
    }
  }
  const draw=(renderer,cam,p,state,time,dt,bob,reduced)=>{
    const sea=state.rainbow,age=time-sea.since,t=reduced?0:age,flight=sea.flight;
    const portrait=1-T.MathUtils.smoothstep(cam.aspect,.5,1.18);
    change(sea);
    if(sea.ship){
      wasFlying=false;
      const glass=inGlass(sea.ship);
      const zoom=Math.tan(cam.fov*Math.PI/360)*(sea.ship.harp?bench.z/halfFrame(cam.aspect):glass?Math.min(1,cam.aspect):1/(.622+portrait*.59));
      if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix();}
      if(glass){cam.position.set(0,0,0);cam.rotation.set(0,0,0);}
      else{
        cam.position.set(p.x,(sea.ship.harp?1.75:sea.ship.memory!=null?1.424:sea.ship.seat?1.873:sea.ship.land?1.63:1.76)+state.stride.y+bob,p.z);
        cam.rotation.set(p.pitch,-p.angle,0,'YXZ');
      }
      update(sea.ship,time,reduced,renderer,cam,p);renderer.render(scene,cam);return true;
    }
    if(wasFlying&&!flight)starsOverhead(sea,p,time);
    wasFlying=!!flight;
    const arc=reduced?0:Math.sin(t*1.162)*.068;
    const night=Math.max(0,time-(sea.shower?.time??-90));
    const dusk=flight&&!reduced?Math.sin(Math.PI*flight.age/flightLength)**2:
      reduced?0:T.MathUtils.smoothstep(night,0,1.73)*(1-T.MathUtils.smoothstep(night,7.6,12.2));
    const zoom=Math.tan(cam.fov*Math.PI/360)/(.534+portrait*.65);
    if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix();}
    const level=deckLevel(p.x,p.z),seat=sea.rest&&!flight;
    const swingShift=seat?Math.sin(arc)*3.4:0;
    cam.position.set(p.x+Math.sin(swing.angle)*swingShift,
      flight?kitePoint(flight.age).y:level+(seat?1.43:1.41)+state.stride.y+bob,
      p.z-Math.cos(swing.angle)*swingShift);
    cam.rotation.set(p.pitch+(seat?arc*.123:0),-p.angle,0,'YXZ');
    petals(t,arc);ship(t);kite(t,flight,cam);stars(sea.shower,time,reduced);
    water(renderer,cam,t,dusk,reduced);renderer.render(scene,cam);return ready;
  };
  draw.dispose=()=>{update?.dispose?.();water.dispose();};return draw;
}
