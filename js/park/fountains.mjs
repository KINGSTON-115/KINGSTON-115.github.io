// The inlaid paths and water organ share a single clock with the score. The
// entire show is part of the plaza, also visible from the wheel and the drone.
import * as T from 'three';
import {group,mesh,lights,workshop,paint,basic,random,tau} from './art.mjs';
import {spokes,projects,polar} from './plan.mjs';
import {keyRadius,performing,score,concertLength,waveAt,poolNote} from './water-clock.mjs';

const brass='#cb904b',night='#113540',edge='!#ffdb88';
const enamel=['#92ffdf','#9fd6ff','#ffaca5','#ffda83','#afaaff','#9cf9fb','#ffd7e9'];
function stave(scene){
  // A single tile repeated down each bridge; a fan of five lines is folded
  // into the centre seam like the teeth of a music-box comb.
  const ink=basic(paint(1024,320,c=>{
    c.translate(512,160);
    for(const side of [-1,1]){
      c.scale(-1,1);
      for(let k=-2;k<=2;k++){
        c.beginPath();c.moveTo(34,0);c.bezierCurveTo(149,0,224,k*18,362,k*18);
        c.bezierCurveTo(398,k*18,454,k*4,510,k*4);
        c.strokeStyle=k?'#ffd5828a':'#ffda8fdf';c.lineWidth=k?1.4:3;c.stroke();
      }
      for(const x of [112,268,417]){
        c.beginPath();c.moveTo(x-10,0);c.lineTo(x,-8);c.lineTo(x+10,0);c.lineTo(x,8);c.closePath();
        c.fillStyle='#ffdd9f';c.fill();
      }
    }
    for(const r of [47,40,30]){
      c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=r===40?'#153d47':'#19383a';c.fill();
      c.lineWidth=r===40?5:2;c.strokeStyle='#ffd593';c.stroke();
    }
    c.beginPath();c.moveTo(0,-85);c.quadraticCurveTo(6,-6,57,0);c.quadraticCurveTo(6,6,0,85);
    c.quadraticCurveTo(-6,6,-57,0);c.quadraticCurveTo(-6,-6,0,-85);c.fillStyle='#ffdfa2';c.fill();
  }),{transparent:true,depthWrite:false});
  const tile=new T.InstancedMesh(new T.PlaneGeometry(4.18,1.306),ink,36),dummy=new T.Object3D();scene.add(tile);
  const jewels=[],b=workshop(scene);
  spokes.forEach((angle,i)=>{
    for(let k=0;k<6;k++){
      const {x,z}=polar(angle,keyRadius(k)),color=enamel[score[i][k]];
      dummy.position.set(x,.018,z);dummy.rotation.set(-Math.PI/2,-angle,0,'YXZ');dummy.updateMatrix();
      tile.setMatrixAt(i*6+k,dummy.matrix);
      b.add('orb','!'+color,x,.031,z,.068,.024,.068,angle);
      jewels.push([x,.07,z,.64,color]);
    }
  });
  b.finish();
  // Continue the six notes across the brass floor towards the water.
  for(const angle of spokes)for(let k=6;k<12;k++){
    const {x,z}=polar(angle,keyRadius(k));jewels.push([x,.11,z,0,'#ffdfa0']);
  }
  const glow=lights(scene,jewels,30),size=glow.geometry.attributes.diameter;
  return (clock,t,reduced)=>{
    const active=!reduced&&clock.strike&&t-clock.strike.time<1.2;
    const show=!reduced&&performing(clock,t);
    let response=0;
    for(let i=0;i<6;i++){
      if(active)response=Math.max(response,waveAt(clock,i,3,t));
      for(let k=0;k<12;k++){
        const index=i*6+k,slot=k<6?index:36+i*6+(k-6);
        const passing=active?waveAt(clock,i,keyRadius(k),t):0;
        const sweep=show?((t-clock.since)*5.4+12-k)%12:12;
        let key=0;
        if(k<6){
          const dt=t-clock.keys[index];
          key=.49+(dt<1.4?(reduced?1.1:1.91*(1-dt/1.4)**2):0);
        }
        size.setX(slot,key+2.1*passing+(sweep<1?1.61*Math.sin(sweep*Math.PI):0));
      }
    }
    size.needsUpdate=true;
    return response;
  };
}
function basin(scene,b){
  const jets=[];
  for(const [r,h,y,color] of [[2.97,.18,.218,night],[2.89,.045,.315,brass],[2.75,.112,.383,night],[2.63,.038,.455,edge]])
    b.add('circle',color,0,y,0,r,h,r);
  for(let i=0;i<120;i++){
    const a=tau*i/120,x=Math.sin(a),z=Math.cos(a);
    b.add('orb',i%3?brass:edge,2.836*x,.347,2.836*z,.046,.046,.046);
  }
  // A lily for each island; flowers keep their colour once a stamp is earned.
  for(const [i,site] of projects.entries()){
    const angle=(i-4.5)*tau/10,{x,z}=polar(angle,2.31);
    b.add('post',night,x,.5,z,.18,.051,.18);
    for(let k=0;k<8;k++){
      const a=tau*k/8+angle;
      b.add('leaf',k%2?'#f4bd62':'#298782',x+Math.sin(a)*.16,.57,z+Math.cos(a)*.16,.083,.04,.192,a,-.49);
    }
    b.add('post',brass,x,.59,z,.058,.156,.058);
    jets.push([x,.701,z,.6,site.color]);
  }
  const flowers=lights(scene,jets),sizes=flowers.geometry.attributes.diameter;
  const pool=mesh(scene,new T.CircleGeometry(2.52,96),new T.ShaderMaterial({
    uniforms:{clock:{value:0},intensity:{value:0}},
    vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float clock,intensity;
      void main(){float r=length(p),a=atan(p.y,p.x);float k=sin(5.*a-1.7*clock)+cos(8.*p.y+clock);
      float ray=sin(29.*r-4.5*clock+k*.82);float gleam=pow(.5+.5*ray,5.);
      float wave=.5+.5*cos(10.*a+2.*sin(3.*r+clock));
      vec3 col=mix(vec3(.045,.26,.32),vec3(.062,.72,.74),.34*wave+.11*k+.35*gleam);
      col+=vec3(.57,.69,.56)*gleam*(.41+.32*intensity+.35*wave);
      col+=vec3(.92,.66,.29)*pow(.5+.5*cos(a*10.),5.)*smoothstep(1.9,2.6,r);
      gl_FragColor=vec4(col,1.);}`
  }),0,.489,0,-Math.PI/2);
  return (seen,t,intensity)=>{
    pool.material.uniforms.clock.value=t;pool.material.uniforms.intensity.value=intensity;
    for(let i=0;i<projects.length;i++)sizes.setX(i,(seen.has(projects[i].id)?2.01:.44)+intensity*.69);
    sizes.needsUpdate=true;
  };
}
// One particle batch: ten three-strand fountains, their spray, and two arcs
// that meet at the top. Their origin never leaves the physical pool.
function streams(scene,mobile){
  const rng=random(2113),points=[],flow=[],ink=[],counts=mobile?49:86;
  function drop(x,y,z,a,k,u,kind,color){
    points.push(x,y,z);flow.push(a,k,u,rng());ink.push(...new T.Color(color).convertLinearToSRGB().toArray(),kind);
  }
  for(let i=0;i<10;i++){
    const a=(i-4.5)*tau/10,{x,z}=polar(a,2.31);
    for(let j=-1;j<=1;j++)for(let n=0;n<counts;n++){
      const u=n/counts;
      drop(x,.66,z,a,j,u,0,j===0?'#adfffc':projects[i].color);
      if(n%2===0)drop(x,.66,z,a,j,u,1,n%4?'#6fdfff':'#ffda86');
    }
  }
  for(const side of [-1,1])for(let i=0;i<counts*7;i++)drop(0,0,0,side,0,i/(counts*7),2,i%3?'#ffb45c':'#ffe0cf');
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('flow',new T.Float32BufferAttribute(flow,4));geo.setAttribute('ink',new T.Float32BufferAttribute(ink,4));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{clock:{value:0},act:{value:0},heart:{value:0},bearing:{value:0},height:{value:800},visited:{value:new Float32Array(10)}},
    vertexShader:`attribute vec4 flow,ink;uniform float clock,act,heart,bearing,height,visited[10];varying vec3 tint;varying float alpha;
      void main(){float a=flow.x,k=flow.y,rnd=flow.w;vec3 p=position;float width=.086;
        float u=fract(flow.z+clock*(.69+.04*k));float h=4.*u*(1.-u);
        float w=.5+.5*sin(3.*a-clock*2.83);
        tint=ink.rgb;alpha=1.;
        if(ink.w>1.5){
          u=flow.z;float q=(1.-u)*3.141593;
          float drift=.07*sin(36.*q+clock*3.)+.18*(rnd-.5);
          p.x=a*(4.22*sin(q)*sin(q)*sin(q)+drift);
          p.y=4.67+.232*(13.*cos(q)-5.*cos(2.*q)-2.*cos(3.*q)-cos(4.*q))+drift;
          p.z=1.29+.105*sin(q*13.+clock*1.5);
          float c=cos(bearing),s=sin(bearing);p.xz=mat2(c,-s,s,c)*p.xz;
          tint=mix(vec3(1.,.13,.19),vec3(1.,.88,.46),pow(rnd,4.));
          alpha=smoothstep(u,u+.09,heart)*(.67+.57*rnd);width=.106+.159*rnd;
        }else{
          int idx=int(floor(5.+a*1.591549));float lit=visited[idx];
          float j=sin(a*2.+clock*1.31)*.11;
          float boost=(.45+.55*w)*act;
          float lift=(.47+.3*w+.28*lit+boost*(1.38+2.7*abs(sin(a))))*(1.-.33*abs(k));
          float arc=(.79+.56*w+.28*k+boost*.67)*u;
          float curl=(.35*k+j+.4*act)*sin(u*3.14159);
          p+=vec3(-sin(a)*arc+cos(a)*curl,lift*h-.17*u,cos(a)*arc+sin(a)*curl);
          if(ink.w>.5){
            p+=vec3(cos(rnd*321.),sin(rnd*91.),sin(rnd*321.))*(.06+.22*h+.11*act)*rnd;
            width=.042+.073*rnd;alpha=.61;
          }else{width=.097+.072*rnd;alpha=.39+.21*rnd;}
          tint=mix(vec3(.22,.71,.88),ink.rgb,.22+.48*lit+.23*act);
          alpha*=.73+.24*lit+.28*act;
        }
        vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(height*.5*projectionMatrix[1][1]*width/max(.1,-v.z),1.,70.);
      }`,
    fragmentShader:`varying vec3 tint;varying float alpha;void main(){float d=length(gl_PointCoord-.5)*2.;
      float glow=max(0.,1.-d);gl_FragColor=vec4(tint,alpha*(.54*glow*glow+.46*pow(glow,8.)));}`
  });
  const mist=new T.Points(geo,mat);mist.frustumCulled=false;scene.add(mist);
  mist.onBeforeRender=r=>{mat.uniforms.height.value=r.getRenderTarget()?.height??r.domElement.height;};
  return (seen,t,act,heart,bearing)=>{
    const u=mat.uniforms;u.clock.value=t;u.act.value=act;u.heart.value=heart;u.bearing.value=bearing;
    for(let i=0;i<projects.length;i++)u.visited.value[i]=Number(seen.has(projects[i].id));
  };
}
export function fountains(scene,mobile){
  const keys=stave(scene),g=group(scene),b=workshop(g),pool=basin(g,b),jets=streams(g,mobile);
  b.finish();
  return (state,cam,t,reduced)=>{
    const organ=state.organ,age=t-organ.since,show=performing(organ,t);
    g.visible=cam.position.length()<54;
    const strike=keys(organ,t,reduced);if(!g.visible)return;
    const smooth=T.MathUtils.smoothstep;
    const power=!show?0:reduced?.56:smooth(age,0,3.1)*(1-smooth(age,concertLength-4,concertLength));
    const heart=!show?0:reduced?1.1:1.11*smooth(age,9,15)*(1-smooth(age,20,23.6));
    const phase=reduced?0:t;
    const bell=show&&!reduced?poolNote(organ,t):null;
    const accent=bell?.19*bell.swell:0;
    pool(state.found,phase,power+.53*strike+accent);
    jets(state.found,phase,(power+accent)*(1-.68*heart)+.41*strike,heart,organ.bearing);
  };
}
