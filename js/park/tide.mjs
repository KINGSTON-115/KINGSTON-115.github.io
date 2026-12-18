import * as T from 'three';
import { mesh,print,random,basic,paint } from './art.mjs';

// Thin horizontal runs of cloud, in three receding bands below the trail.
function cloudBank(scene,r){
  const paper=paint(768,192,c=>{
    for(let j=0;j<17;j++){
      const x=96+j*34,y=119-r()*28,w=34+r()*62,h=15+r()*37;
      c.fillStyle=['#ffd2a5','#ffe8bd','#ffe3ba'][j%3];c.strokeStyle='#fff1d4';
      c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
      for(let k=0;k<3;k++){
        c.lineWidth=k?1.5:3;c.beginPath();c.ellipse(x,y,w-k*6,h-k*4,0,Math.PI,Math.PI*2);c.stroke();
      }
    }
    c.fillStyle='#ffe2b4';c.fillRect(71,106,621,25);
    for(let i=0;i<24;i++){
      c.fillStyle=i%2?'#ffe6bc':'#fff5d9';c.fillRect(7+r()*254,127+r()*32,345+r()*138,r()*4+1);
    }
  });
  const mat=basic(paper,{transparent:true,depthWrite:false,fog:false,side:T.DoubleSide});
  const shape=new T.PlaneGeometry(1,1),layers=[];
  for(let i=0;i<67;i++){
    const x=(i%2?-1:1)*(12+r()*51),z=-74-r()*217;
    const y=Math.min(33,-z*.144-4+r()*5);
    const m=mesh(scene,shape,mat,x,y,z);m.scale.set(15+r()*31,3+r()*5,1);layers.push([m,x]);
  }
  return (cam,t)=>{
    mat.opacity=.76*T.MathUtils.smoothstep(cam.y,11,27);
    layers.forEach(([m,x],i)=>{
      m.visible=mat.opacity>0&&Math.abs(m.position.z-cam.z)<80&&Math.hypot(cam.x-x,cam.z-m.position.z)>11;
      if(!m.visible)return;
      m.position.x=x+Math.sin(.11*t+i)*3;
      m.rotation.y=Math.atan2(cam.x-m.position.x,cam.z-m.position.z);
    });
  };
}

// The disk starts below the ridge. The metallic rays catch on the paper
// before the sun clears it; the sea uses the same clock and bearing.
export function tide(scene){
  const tex=print('assets/sky-fuji.webp',4096);
  tex.colorSpace=T.NoColorSpace;tex.wrapS=T.RepeatWrapping;
  const uniforms={altitude:{value:0},paper:{value:tex},clock:{value:0},dawn:{value:0}};
  const sky=mesh(scene,new T.SphereGeometry(194,52,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
    fragmentShader:`varying vec3 v;uniform sampler2D paper;uniform float dawn,clock,altitude;
    void main(){
      vec3 d=normalize(v);float a=atan(d.x,-d.z),h=asin(d.y);
      float lift=.052*smoothstep(1.,40.,altitude);
      vec2 uv=vec2(.5+(a+lift*4.05)/6.283185,.223+(h+lift)/1.570796);
      vec3 c=textureLod(paper,uv,0.).rgb;
      uv.x=fract(uv.x);float seam=smoothstep(.488,.5,abs(uv.x-.5));
      if(seam>0.)c=mix(c,textureLod(paper,vec2(1.-uv.x,uv.y),0.).rgb,.5*seam);
      vec2 p=vec2(a*cos(h),h+lift)-vec2(-.078,.04+.343*dawn);
      float dist=length(p),rays=pow(abs(cos(atan(p.y,p.x)*24.+clock*.04)),14.);
      float glow=exp(-dist*3.6);
      c=mix(c,vec3(1.,.54,.24),dawn*.36*glow);
      c+=vec3(.48,.31,.08)*glow*dawn*(.7+rays*.72);
      c=mix(c,vec3(1.,.31+dawn*.57,.17+dawn*.37),1.-smoothstep(.109,.111,dist));
      c+=vec3(1.,.8,.4)*step(.111,dist)*(1.-smoothstep(.112,.146,dist))*(.23+.25*cos(dist*775.));
      c=mix(c,vec3(.078,.18,.31),smoothstep(.94,1.38,h));
      c=mix(vec3(.94,.73,.54),c,smoothstep(-.115,.042,h+lift));
      gl_FragColor=vec4(c,1.);
    }`
  }));sky.renderOrder=-10;
  const surface=mesh(scene,new T.CircleGeometry(184,120),new T.ShaderMaterial({uniforms,
    vertexShader:`varying vec3 v;void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 v;uniform float clock,dawn,altitude;
    float noise(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){
      vec2 delta=v.xz-cameraPosition.xz;float d=length(delta);
      vec2 p=v.xz;float a=sin(p.x*.7+p.y*3.+clock)+.45*sin(p.x*2.5-p.y*.93+clock*.61);
      float stroke=noise(floor(vec2(p.x*.6+a*.44,p.y*5.+a*1.4)));
      float r=pow(max(0.,dot(normalize(delta),normalize(vec2(-.078,-1.)))),22.);
      float foam=smoothstep(1.22,1.4,a)*stroke*stroke*(1.-smoothstep(7.,25.,d));
      vec3 c=mix(vec3(.048,.19,.33),vec3(.22,.58,.68),.17+.66*stroke+.21*a);
      c+=vec3(.72,.76,.62)*foam+vec3(.05,.09,.12)*step(.935,stroke);
      c=mix(c,vec3(.17,.44,.57),.83*smoothstep(19.,100.,d));
      c+=vec3(1.,.65,.31)*r*(.12+smoothstep(.7,1.,stroke))*(.65+.46*dawn);
      float cloud=smoothstep(11.,31.,altitude);
      c=mix(c,vec3(1.,.84,.69),cloud*(.81+.15*sin(p.x*.28+p.y*.4+sin(p.x*.27+clock*.1))));
      c=mix(c,vec3(.94,.73,.54),smoothstep(42.,165.,d));
      gl_FragColor=vec4(c,1.);
    }`
  }),0,-1.35,0,-Math.PI/2);
  const surf=print('assets/fuji-surf.webp',1320),r=random(5721);
  const block=basic(surf,{side:T.DoubleSide,alphaTest:.32,fog:false});
  const shape=new T.PlaneGeometry(1,1),waves=[];
  function breaker(x,z,w,angle){
    const h=Math.abs(w)*.72,m=mesh(scene,shape,block,x,h*.37-1.36,z);
    m.rotation.y=angle;m.scale.set(w,h,1);waves.push([m,m.position.y]);
  }
  breaker(-16,-24,24,.14);breaker(31,-22,-16,-.49);
  breaker(-14,-60,27,.44);breaker(44,-54,-31,-.84);
  for(const side of [-1,1])for(let j=0;j<4;j++)breaker(side*r(47,59),18-j*21,-side*r(20,32),-side*r(.7,1.87));
  const clouds=cloudBank(scene,r);
  return (camera,time,dawn,altitude)=>{
    clouds(camera.position,time);uniforms.altitude.value=altitude;
    uniforms.clock.value=time;uniforms.dawn.value=dawn;
    sky.position.copy(camera.position);sky.visible=!!tex.image;
    surface.position.z=camera.position.z;surface.position.x=camera.position.x;
    waves.forEach(([m,y],i)=>{
      const dist=camera.position.distanceTo(m.position),height=1-T.MathUtils.smoothstep(dist,35,65);
      m.visible=height>0;
      m.position.y=y+.32*Math.sin(.82*time+i*3)-m.scale.y*(1-height);
    });
    return sky.visible&&!!surf.image;
  };
}
