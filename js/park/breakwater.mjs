import * as T from 'three';
import {mesh,print} from './art.mjs';
import {lakeMirror} from './mirror.mjs';

// Shared sunlight for the painted sky and the moving lane of broken colour
// on the sea. Paint and mirror samples are blended in display space here.
export function breakwater(scene){
  // A slow or unavailable sky must not lock out the remaining bells.
  const deadline=performance.now()+3000;
  let ready=false;
  const plate=print('assets/sky-rouge.webp',4096,()=>{ready=true;});
  const dark=print('assets/sky-night.webp',2048);
  plate.colorSpace=dark.colorSpace=T.NoColorSpace;
  plate.wrapS=dark.wrapS=T.RepeatWrapping;
  const uniforms={dawn:{value:plate},stars:{value:dark},light:{value:0},clock:{value:0},
    sun:{value:new T.Vector3()},beat:{value:new T.Vector3()},reflection:{value:null},reflecting:{value:false}};
  const sky=mesh(scene,new T.SphereGeometry(174,52,30),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;uniform sampler2D dawn,stars;uniform float light,clock;uniform vec3 sun;
    void main(){
      vec3 d=normalize(dir);float u=atan(d.x,-d.z)*.15915494+.5;
      vec3 pigment=texture2D(dawn,vec2(u,.244+d.y*.88)).rgb;
      vec3 night=texture2D(stars,vec2(u+.14,.314+d.y*.97)).rgb;
      if(dot(pigment,pigment)==0.)pigment=mix(vec3(1.,.8,.6),vec3(.32,.46,.58),smoothstep(.0,.81,d.y));
      if(dot(night,night)==0.)night=mix(vec3(.21,.4,.57),vec3(.07,.10,.2),smoothstep(.0,.68,d.y));
      vec3 c=mix(night,pigment,smoothstep(.0,.88,light));
      float a=length(d-sun),grain=dot(pigment,vec3(.23,.57,.2));
      float mist=smoothstep(.16,.62,light)*(1.-smoothstep(.66,.8,light));
      c=mix(c,vec3(.746,.786,.84),mist*.83*(1.-smoothstep(.0,.46,d.y)));
      c+=vec3(.2,.063,.01)*exp(-a*6.)*light;
      c=mix(c,vec3(1.,.255+.092*grain,.092),smoothstep(.47,.83,light)*(1.-smoothstep(.057,.062,a+.017*(grain-.71))));
      gl_FragColor=vec4(c,1.);
    }`
  }));
  const sea=mesh(scene,new T.PlaneGeometry(332,332),new T.ShaderMaterial({uniforms,
    vertexShader:`varying vec3 point;varying vec4 clip;
      void main(){point=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(point,1.);gl_Position=clip;}`,
    fragmentShader:`varying vec3 point;varying vec4 clip;uniform float clock,light;uniform vec3 sun,beat;
      uniform bool reflecting;uniform sampler2D reflection;
      float hash(vec2 p){return fract(sin(dot(mod(p,512.),vec2(41.1,137.35)))*6375.51);}
      float flakes(vec2 p){
        vec2 cell=floor(p),uv=fract(p);float n=hash(cell);
        return (1.-smoothstep(.09,.49,length((uv-.5)*vec2(.81,1.52))))*n;
      }
      void main(){
        vec2 p=point.xz;float t=clock,distanceToEye=length(point-cameraPosition);
        vec3 eye=normalize(point-cameraPosition);
        float swell=sin(4.2*p.y+.67*sin(p.x*1.26-t)+t*2.2)+.62*cos(6.1*p.y+p.x*.68+t*1.67);
        vec2 brush=vec2(p.x*.86+.3*swell,p.y*5.2+t*.48);
        float ink=flakes(brush)+.5*flakes(brush*1.66-.1*t);
        float lane=eye.x*sun.z-eye.z*sun.x;
        float gold=exp(-abs(lane+.029*swell)*15.)*smoothstep(.12,.73,-eye.z);
        float fade=1.-smoothstep(22.,78.,distanceToEye);
        vec3 water=mix(vec3(.024,.09,.20),vec3(.24,.48,.57),light);
        water=mix(water,vec3(.64,.66,.72),light*(1.-fade)*.66);
        vec3 c=water;
        if(reflecting){
          vec2 uv=.5+clip.xy/clip.w*vec2(.5,-.5);
          uv+=vec2(.0037*swell,.022*swell+.029*(ink-.3))*fade;
          vec3 paint=texture2D(reflection,clamp(uv,.001,.999)).rgb;
          c=mix(water,paint,.56-.16*ink*fade);
        }
        c+=vec3(.15,.18,.22)*(ink+.19*swell)*fade;
        c+=vec3(.25,.056,.01)*gold*light;
        float fleck=smoothstep(.18,.42,ink+.17*swell)*fade;
        c=mix(c,vec3(1.,.41+.28*ink,.12),light*smoothstep(.1,.62,gold)*(.14+fleck*.85));
        float ring=abs(length(p-beat.xy)-beat.z*6.5);
        c+=vec3(.96,.62,.32)*(1.-smoothstep(.02,.34,ring))*(1.-smoothstep(.6,4.3,beat.z));
        gl_FragColor=vec4(c,1.);
      }`
  }),0,-.94,0,-Math.PI/2);
  const mirror=lakeMirror(scene,sea);
  function render(renderer,cam,time,day,tone){
    sky.position.copy(cam.position);sea.position.x=cam.position.x;
    uniforms.clock.value=time;uniforms.light.value=day;
    uniforms.sun.value.set(.121,.026+.194*day,-1).normalize();
    uniforms.beat.value.set(...tone);
    mirror(renderer,cam,time,true,{moving:true});return ready||performance.now()>deadline;
  }
  render.dispose=mirror.dispose;return render;
}
