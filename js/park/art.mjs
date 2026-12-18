import * as T from 'three';
import { lakeMirror } from './mirror.mjs';
export const tau = 2*Math.PI;
export const vec = (x,y,z)=>new T.Vector3(x,y,z);
export function random(seed) {
  return ()=> (seed=Math.imul(16807,seed)>>>0)/4294967296;
}
export function group(parent,x=0,y=0,z=0,yaw=0) {
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw;parent.add(g);return g;
}
export function mesh(parent,shape,material,x=0,y=0,z=0,rx=0) {
  const m=new T.Mesh(shape,material);m.position.set(x,y,z);m.rotation.x=rx;parent.add(m);return m;
}
export function paint(w,h,draw) {
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}
export function basic(map,options) {
  return new T.MeshBasicMaterial({map,toneMapped:false,...options});
}
// Resize large prints before GPU upload. The 960px gallery thumbs are only
// decoded in walking range; the full-resolution original is never a texture.
export function print(url,max=1024,after,fallback) {
  const map=new T.Texture();
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  const image=new Image();image.decoding='async';
  image.onload=()=>{
    const scale=Math.min(1,max/Math.max(image.width,image.height));
    const c=document.createElement('canvas');map.image=c;c.width=Math.round(image.width*scale);c.height=Math.round(image.height*scale);
    c.getContext('2d').drawImage(image,0,0,c.width,c.height);map.needsUpdate=true;after?.();
  };
  if(fallback)image.onerror=()=>{image.onerror=null;image.src=fallback;};
  image.src=url;return map;
}
export const sign=(parent,x,y,z,w,h,draw)=>mesh(parent,new T.PlaneGeometry(w,h),basic(paint(768,Math.round(768*h/w),draw)),x,y,z);
export function updateSign(m,draw) {
  const tex=m.material.map, c=tex.image;
  draw(c.getContext('2d'),c.width,c.height);tex.needsUpdate=true;
}
const up=vec(0,1,0);
// Bake repeated details into a few draw calls instead of one object per
// flower, plank, lightbulb or balcony rail. Coordinates are local to parent.
export function workshop(parent,lightRange) {
  const shapes={box:new T.BoxGeometry(),post:new T.CylinderGeometry(1,1,1,10),
    cone:new T.ConeGeometry(1,1,8),leaf:new T.DodecahedronGeometry(1,0),
    orb:new T.IcosahedronGeometry(1,0),circle:new T.CylinderGeometry(1,1,1,64)};
  const buckets=new Map(), glow=[], tmp=new T.Object3D();
  const matt=new T.MeshLambertMaterial({flatShading:true});
  const light=new T.MeshBasicMaterial({toneMapped:false});
  function add(kind,ink,x,y,z,w,h,d,ry=0,rx=0,rz=0) {
    const lit=ink[0]==='!'; const key=kind+(lit?'!':'');
    if(!buckets.has(key)) buckets.set(key,{kind,lit,items:[]});
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
    if(ry?.isQuaternion) tmp.quaternion.copy(ry);else tmp.rotation.set(rx,ry,rz,'YXZ');
    tmp.updateMatrix();buckets.get(key).items.push([tmp.matrix.clone(),new T.Color(lit?ink.slice(1):ink)]);
  }
  function rod(ink,r,a,b) {
    const start=vec(...a),end=vec(...b),dir=end.clone().sub(start),mid=start.lerp(end,.5);
    add('post',ink,mid.x,mid.y,mid.z,r,dir.length(),r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  }
  function bulb(x,y,z,r=.08,halo=r*10,color='#ffcd74') {
    add('orb','!#fff5ca',x,y,z,r,r,r);glow.push([x,y,z,halo,color]);
  }
  function finish(onBatch) {
    for(const {kind,items,lit} of buckets.values()) {
      const m=new T.InstancedMesh(shapes[kind],lit?light:matt,items.length);
      items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color);});parent.add(m);onBatch?.(kind,m);
    }
    if(glow.length) lights(parent,glow,lightRange);
  }
  return {add,rod,bulb,finish};
}
export function lights(parent,points,range=1000) {
  const geo=new T.BufferGeometry(),coords=[],colors=[],sizes=[];
  for(const [x,y,z,s,color] of points){coords.push(x,y,z);colors.push(...new T.Color(color).convertLinearToSRGB().toArray());sizes.push(s);}
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geo.setAttribute('ink',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('diameter',new T.Float32BufferAttribute(sizes,1));
  const material=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{height:{value:800},range:{value:range}},vertexShader:`
    attribute vec3 ink; attribute float diameter; varying vec3 tint; uniform float height,range;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.); tint=ink*(1.-smoothstep(.65*range,range,-p.z));
      gl_PointSize=clamp(diameter*height*projectionMatrix[1][1]*.5/max(.1,-p.z),1.,220.);
      gl_Position=projectionMatrix*p;gl_Position.z-=.06;}`,
    fragmentShader:`varying vec3 tint;void main(){float a=max(0.,1.-length(gl_PointCoord-.5)*2.);
      gl_FragColor=vec4(tint,a*a*a*.55+pow(a,15.)*.7);}`});
  const pointsMesh=new T.Points(geo,material);parent.add(pointsMesh);
  pointsMesh.onBeforeRender=r=>{material.uniforms.height.value=r.getRenderTarget()?.height??r.domElement.height;};return pointsMesh;
}
export function horizon(scene) {
  const texture=print('assets/overture-valley.webp',2048);texture.colorSpace=T.NoColorSpace;

  const dusk={value:0},time={value:0},day={value:0},rain={value:0},bow={value:0},sunDir={value:vec(.48,.42,-1)};
  const air={time,dusk,day,rain,bow,sunDir};
  const sky=mesh(scene,new T.SphereGeometry(180,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{engraving:{value:texture},...air},
    vertexShader:`varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D engraving;uniform float dusk,day,rain,bow;uniform vec3 sunDir;varying vec3 pos;
    void main(){vec3 v=normalize(pos);float a=atan(v.x,-v.z);
      float altitude=smoothstep(3.,44.,cameraPosition.y);
      float h=asin(clamp(v.y,-1.,1.))+.24*altitude*(1.-abs(v.y));
      // Fold mirrored UVs before sampling, keeping derivatives continuous at +/- pi.
      float u=.568+a*1.5/3.14159265+.5*sign(a)*smoothstep(2.35,3.14159265,abs(a));
      vec3 ink=texture2D(engraving,vec2(1.-abs(mod(u,2.)-1.),.338+h*.93)).rgb;
      vec3 sky=mix(vec3(.095,.24,.36),vec3(.018,.038,.105),smoothstep(.0,.88,h));
      vec3 col=mix(sky,ink,1.-smoothstep(.38,.72,h));
      col+=vec3(.08,.03,.12)*smoothstep(.0,.55,h);
      // The same whorls become clouds and amber brushstrokes as time passes.
      float stroke=smoothstep(.14,.69,dot(ink,vec3(.26,.61,.13)))*(1.-smoothstep(.35,.7,h));
      vec3 blue=mix(vec3(.95,.92,.74),vec3(.13,.56,.83),smoothstep(-.08,.53,h));
      blue=mix(blue,vec3(1.,.98,.85),stroke*.83);
      col=mix(col,blue,day*.89);
      vec3 amber=mix(vec3(1.,.53,.19),vec3(.28,.2,.48),smoothstep(.04,.67,h));
      col=mix(col,amber+vec3(.5,.31,.15)*stroke,dusk*.86);
      col=mix(col,vec3(.23,.32,.46)+vec3(.61,.66,.73)*stroke*.48+day*.09,rain*.74);
      vec3 haze=mix(vec3(.18,.31,.41),vec3(.66,.8,.84),day);
      haze=mix(haze,vec3(.89,.57,.39),dusk);
      col=mix(haze,col,smoothstep(-.23,.01,h));
      float arc=length(v.xy-vec2(-.087,-.125));
      vec3 spectrum=.56+.41*cos(arc*86.+vec3(0.,2.,4.));
      col+=spectrum*bow*max(0.,-v.z)*.42*smoothstep(.015,.18,h)*(1.-smoothstep(.012,.051,abs(arc-.67)));
      float r=length(v-normalize(sunDir));
      col+=vec3(1.,.56,.19)*(.36*exp(-r*5.)+.22*exp(-r*13.));
      col=mix(col,vec3(1.,.93+v.y*.15,.50+v.y*.84),1.-smoothstep(.081,.083,r));
      float line=pow(max(0.,cos((r-.09)*710.)),5.)*(1.-smoothstep(.09,.16,r))*step(.086,r);
      col+=line*vec3(.36,.24,.12);col*=1.-rain*.18;gl_FragColor=vec4(col,1.);}`
  }));sky.renderOrder=-10;
  const water=mesh(scene,new T.CircleGeometry(163,144),new T.ShaderMaterial({
    uniforms:{...air,reflection:{value:null},reflecting:{value:false}},
    vertexShader:`varying vec3 pos,screen;void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;screen=gl_Position.xyw;}`,
    fragmentShader:`varying vec3 pos,screen;uniform float time,day,dusk,rain;uniform vec3 sunDir;
    uniform bool reflecting;uniform sampler2D reflection;
    float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){vec2 v=pos.xz-cameraPosition.xz;float d=length(v);vec2 p=pos.xz;
      float a=sin(p.x*1.7+p.y*5.+time*.9)+sin(p.x*.9-p.y*9.+time*1.2);
      float n=hash(floor(p*vec2(1.6,12.)+a*.38));float rip=smoothstep(.52,1.,n);
      float light=pow(max(0.,dot(normalize(v),normalize(sunDir.xz))),28.);
      vec3 col=mix(vec3(.025,.117,.166),vec3(.14,.41,.47),smoothstep(-2.,26.,d));
      col+=vec3(.03,.09,.1)*(rip+.38*a)+vec3(.3,.65,.64)*smoothstep(1.78,2.,a)*(.2+rip);
      col=mix(col,vec3(.07,.39,.49)+vec3(.16,.32,.28)*(rip+.19*a),day*.71);
      col+=vec3(.99,.55,.23)*(light+.32*dusk)*(.15+1.2*rip);
      if(reflecting){
        vec2 uv=.5+screen.xy/screen.z*vec2(.5,-.5);
        // Break the reflected scene into short, overlapping brushstrokes.
        float wave=.42*a+.75*(n-.5)+.34*sin(p.y*16.+time*1.8);
        uv+=vec2(.0031*a+.005*(n-.5),.022*wave)*smoothstep(0.,.18,1.-uv.y);
        vec3 paint=texture2D(reflection,clamp(uv,.001,.999)).rgb;
        paint=mix(paint,sqrt(paint),.37)*vec3(.78,.88,.97);
        col=mix(col,paint,.72-.44*rip);
        col+=vec3(.87,.47,.16)*(.42*rip*light+.43*pow(max(0.,paint.r),3.));
      }
      // Broken reflections from the twelve strings of brass lamps.
      float lamp=pow(max(0.,cos(atan(p.x,p.y)*12.+3.14+a*.22)),16.);
      col+=vec3(1.,.55,.16)*lamp*(.12+.91*rip)*(1.-smoothstep(.1,5.5,abs(length(p)-20.)))*(1.-day*.89);
      if(rain>.001){
        vec2 cell=p*1.55;float age=fract(time*1.76+hash(floor(cell)));
        float ripple=abs(length(fract(cell)-.5)-.46*age);
        col=mix(col,col*.56+vec3(.08,.15,.22),rain);
        col+=vec3(.52,.78,.87)*rain*(1.-age)*(1.-smoothstep(.0,.034,ripple))*(1.-smoothstep(6.,26.,d));
      }
      // Soften subpixel glints and the remote horizon from a high gondola.
      col=mix(col,vec3(.127,.296,.362),.52*smoothstep(18.,72.,d));
      vec3 haze=mix(vec3(.18,.31,.41),vec3(.66,.8,.84),day);
      haze=mix(haze,vec3(.89,.57,.39),dusk);
      col=mix(col,haze,smoothstep(52.,99.,length(p)));
      gl_FragColor=vec4(col,1.);}`
  }),0,-.54,0,-Math.PI/2);
  const rng=random(671), stars=[];
  for(let i=0;i<1100;i++) {
    const a=tau*rng(),b=rng()*1.42+.1,r=106*Math.cos(b);
    stars.push([Math.cos(a)*r,Math.sin(b)*106,Math.sin(a)*r,.45+rng()**5*1.4,'#ffefc2']);
  }
  const field=lights(sky,stars),mirror=lakeMirror(scene,water);
  return (camera,t,s,renderer,bench)=>{
    sky.position.copy(camera.position);time.value=t;dusk.value=s.dusk;day.value=s.day;rain.value=s.rain;
    bow.value=Math.min(1,s.bow*3)*(1-s.rain);field.visible=s.day<.65;
    // In morning light the disc climbs out of the gap in the painted hills.
    sunDir.value.set(.266+.45*s.day*Math.sin((s.hour-12)*.255),.448+s.day*.26-s.dusk*.152,-1);
    mirror(renderer,camera,t,bench,s);
  };
}
