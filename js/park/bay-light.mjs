import * as T from 'three';
import {mesh,random,paint,tau,vec} from './art.mjs';
import {lakeMirror} from './mirror.mjs';

// A cylindrical gouache plate. Clouds wrap at the join; each bank has a
// cooler shadow, a fine illuminated edge and horizontal dry-brush marks.
function cirrus(){
  const rand=random(73195);
  const plate=paint(3072,672,(c,w,h)=>{
    for(let i=0;i<74;i++){
      const x=w*rand(),y=h-35-320*rand()**1.8,r=(18+rand()*60)*(1-(h-y)/880);
      for(const offset of [-w,0,w]){
        if(x+offset< -300||x+offset>w+300)continue;
        c.save();c.translate(x+offset,y);c.scale(r,r*(.21+rand()*.36));
        for(let j=0;j<42;j++){
          const u=rand()*5-2.5,v=(1-.16*u*u)*rand(),s=.04+.48*rand();
          c.fillStyle=`rgba(255,233,190,${.28+rand()*.49})`;
          c.beginPath();c.ellipse(u,-v,s*1.67,s,0,0,tau);c.fill();
          c.fillStyle=`rgba(107,81,140,${.28+rand()*.52})`;
          c.beginPath();c.ellipse(u,-v-.065,s*1.66,s*.96,0,0,tau);c.fill();
        }
        for(let j=0;j<38;j++){
          c.fillStyle=rand()>.32?'#fff2be97':'#89478c6a';
          c.fillRect(rand()*6-3,rand()**2*.45,rand()*1.1+.2,.009+rand()*.066);
        }
        c.restore();
      }
    }
    for(let i=0;i<6800;i++){
      c.fillStyle=`rgba(255,249,215,${rand()})`;const r=.32+rand()**7*1.39;
      c.fillRect(w*rand(),h*rand(),r,r);
    }
  });
  plate.wrapS=T.RepeatWrapping;plate.colorSpace=T.NoColorSpace;return plate;
}
export function bayLight(scene){
  const night={value:0},sun={value:vec(0,0,0)},time={value:0};
  const sky=mesh(scene,new T.SphereGeometry(389,40,24),new T.ShaderMaterial({
    uniforms:{plate:{value:cirrus()},night,sun},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;uniform sampler2D plate;uniform float night;uniform vec3 sun;
    void main(){
      vec3 d=normalize(v);float a=atan(d.x,-d.z),h=asin(clamp(d.y,-1.,1.));
      vec4 cloud=texture2D(plate,vec2(.5+a/6.283185,h*.728));
      float n=smoothstep(.02,.98,night),u=smoothstep(-.05,.52,h);
      vec3 dusk=mix(vec3(1.,.65,.32),vec3(.96,.4,.37),smoothstep(-.04,.25,h));
      dusk=mix(dusk,vec3(.23,.26,.55),smoothstep(.14,.64,h));
      vec3 col=mix(dusk,mix(vec3(.27,.34,.54),vec3(.027,.072,.21),u),n);
      col=mix(col,vec3(.055,.078,.22),smoothstep(.45,1.19,h));
      float r=length(d-normalize(sun));
      float light=exp(-r*3.4)*(1.-n);
      col+=vec3(.55,.54,.33)*light;
      vec3 ink=mix(vec3(.89,.31,.32)+cloud.rgb*.43,vec3(.19,.16,.4)+cloud.rgb*.33,u);
      ink=mix(ink,vec3(.045,.076,.22)+cloud.rgb*vec3(.25,.48,.55),n);
      col=mix(col,ink+light*vec3(.66,.62,.35),cloud.a*.78*smoothstep(.005,.094,h)*(1.-smoothstep(1.,1.31,h)));
      float fine=pow(max(0.,cos((r-.108)*535.)),10.)*(1.-smoothstep(.107,.226,r))*step(.105,r);
      col+=vec3(1.,.75,.41)*(fine*.39+.54*exp(-r*8.))*(1.-n);
      col=mix(col,vec3(1.,1.,.79),1.-smoothstep(.099,.101,r));
      // A second light rises behind the hills when the water samples come in.
      float moon=length(d-normalize(vec3(-.91,.313,-.65)));
      col+=vec3(.74,.92,1.)*(.65*exp(-moon*6.)+1.-smoothstep(.067,.069,moon))*n;
      float arc=.42+.11*sin(4.*a)+.03*sin(9.*a);
      float curtain=a+.22*sin(6.*h+2.*a)+.048*sin(13.*h-3.*a);
      col+=vec3(.045,.62,.46)*n*exp(-abs(h-arc)*9.)*(.54+.14*sin(34.*curtain)+.08*cos(69.*curtain));
      col+=vec3(.03,.31,.28)*n*exp(-abs(h-arc-.031*sin(16.*a))*62.);
      gl_FragColor=vec4(col,1.);
    }`
  }));
  const sea=mesh(scene,new T.PlaneGeometry(620,620),new T.ShaderMaterial({
    uniforms:{time,night,sun,reflection:{value:null},reflecting:{value:false}},
    vertexShader:`varying vec3 pos,screen;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);screen=gl_Position.xyw;}`,
    fragmentShader:`varying vec3 pos,screen;uniform float time,night;uniform vec3 sun;uniform sampler2D reflection;uniform bool reflecting;
    float hash(vec2 x){vec3 p=fract(x.xyx*vec3(.1031,.113,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    void main(){
      vec2 p=pos.xz,v=p-cameraPosition.xz;float d=length(v);vec2 dir=normalize(v);
      float wave=sin(p.y*3.2+p.x*.9-time*2.)+.7*sin(p.y*6.1-p.x*1.1+time*2.5)+.35*sin(p.x*5.2+p.y*9.-time);
      float grain=mix(hash(floor(p*vec2(1.72,7.4)+wave*.51)),hash(floor(p*vec2(7.4,1.72)+wave*.51)),dir.x*dir.x);
      wave=mix(wave,sin(p.x*4.3+p.y*.79-time*2.)+.72*sin(p.x*7.-p.y+.95*time),dir.x*dir.x);
      float k=grain+.23*wave;
      float glow=pow(max(0.,dot(dir,normalize(sun.xz))),48.)*(1.-night);
      float moon=pow(max(0.,dot(dir,normalize(vec2(-.9,-.61)))),55.)*night;
      vec3 blue=mix(vec3(.043,.35,.43),vec3(.019,.085,.21),night);
      vec3 col=blue+(.048*wave+.085*grain)*vec3(.42,.91,1.);
      if(reflecting){
        vec2 uv=.5+screen.xy/screen.z*vec2(.5,-.5);
        uv+=vec2(.004*wave,.026*(.45*wave+grain-.5))*(1.-smoothstep(50.,210.,d));
        vec3 r=texture2D(reflection,clamp(uv,.001,.999)).rgb;
        r=mix(r,sqrt(r),.38)*vec3(.96,.94,1.);
        col=mix(col,r,clamp(.36+.39*smoothstep(2.,39.,d)-.11*wave,.19,.86));
      }
      col+=(vec3(1.,.65,.24)*glow+vec3(.42,.85,1.)*moon)*(.26+.46*k+smoothstep(.69,1.27,k));
      col+=vec3(.32,.89,.92)*smoothstep(1.08,1.44,k)*.6;
      gl_FragColor=vec4(col,1.);
    }`
  }),0,0,0,-Math.PI/2);
  const mirror=lakeMirror(scene,sea),sunset=new T.Color(0xffac88),dark=new T.Color(0x324469);
  const hemi=new T.HemisphereLight(0xffe1c5,0xa4c1dd,1.88),key=new T.DirectionalLight(0xffd191,1.77);
  key.position.set(-45,38,-32);scene.add(hemi,key);scene.fog=new T.FogExp2(0xffb385,.0055);
  const render=(renderer,cam,v,t)=>{
    time.value=t;night.value=v.night;sun.value.set(.212,.218-.43*v.night,-1);
    sky.position.copy(cam.position);scene.fog.color.copy(sunset).lerp(dark,v.night);
    hemi.intensity=1.93-.81*v.night;key.intensity=1.96-1.37*v.night;
    mirror(renderer,cam,t,true,{moving:true});renderer.render(scene,cam);
  };
  render.dispose=mirror.dispose;return render;
}
