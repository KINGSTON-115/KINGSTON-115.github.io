import * as T from 'three';
import {mesh,vec,lights,random} from './art.mjs';
import {lakeMirror} from './mirror.mjs';

// Use the same latitude in the sky and in the reflection, even at the edge of
// a phone's very wide field of view. Water distances are in world space.
export function prismSea(scene,atlas){
  const clock={value:0},night={value:0},map={value:atlas};
  const sky=mesh(scene,new T.SphereGeometry(182,54,28),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{map,night,clock},
    vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 d;uniform sampler2D map;uniform float night,clock;
    void main(){vec3 n=normalize(d);float h=asin(clamp(n.y,-1.,1.));float a=atan(n.x,-n.z);
      vec3 col=texture2D(map,vec2(.5+a/6.2831853,clamp(.63662*h,.001,.997))).rgb;
      float glint=smoothstep(.73,1.,col.b)*smoothstep(.5,.9,col.r);
      col*=mix(vec3(1.),vec3(.18,.32,.614),night*(1.-glint*.75));
      col+=glint*vec3(.084,.074,.06)*sin(17.*a+47.*h+clock*2.);
      gl_FragColor=vec4(col,1.);
    }`
  }));sky.frustumCulled=false;sky.renderOrder=-100;
  const ripples=Array.from({length:6},()=>vec(0,0,-20));
  const ocean=mesh(scene,new T.PlaneGeometry(340,340),new T.ShaderMaterial({
    uniforms:{clock,night,rings:{value:ripples},reflection:{value:null},reflecting:{value:false}},
    vertexShader:`varying vec4 clip; varying vec3 pos;
     void main(){pos=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(pos,1.);gl_Position=clip;}`,
    fragmentShader:`varying vec4 clip;varying vec3 pos;uniform float clock,night;uniform vec3 rings[6];uniform bool reflecting;uniform sampler2D reflection;
      float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
      float noise(vec2 p){vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
        return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),u.x),u.y);}
      vec3 spectrum(float x){return .51+.49*cos(6.28318*(x+vec3(.01,.666,.334)));}
      void main(){
        vec3 eye=cameraPosition-pos;float dist=length(eye);vec3 ray=eye/dist;
        vec2 st=clip.xy/clip.w*vec2(.5,-.5)+.5;
        vec2 uv=pos.xz*vec2(.87,3.1);float time=clock*.44;
        float a=noise(uv-vec2(0.,time)),b=noise(uv*2.8+vec2(time*.33,time));
        float c=noise(uv*6.-vec2(time,0.));float n=(a*.51+b*.32+c*.17)-.5;
        vec2 drift=vec2(.018*(a-.5),.117*n)*mix(1.,.15,smoothstep(10.,110.,dist));
        drift*=smoothstep(.018,.115,ray.y);
        vec3 image=reflecting?texture2D(reflection,clamp(st+drift,.003,.997)).rgb:vec3(.67,.4,.5);
        image=pow(max(vec3(0.),image),vec3(.57));
        float path=pos.x-.055*abs(pos.z)+sin(.217*pos.z+time*.39)*1.84;
        vec3 prism=spectrum(.095*path+n*.124+.19);
        vec3 sea=mix(vec3(.035,.168,.36),vec3(.035,.59,.71),.43+a*.34+.23*sin(pos.z*.49+a));
        sea+=vec3(.25,.22,.19)*n;sea=mix(sea,prism,.53*exp(-.014*path*path));
        vec3 color=mix(sea,image,.29+.61*pow(1.-ray.y,3.));
        color=mix(color,vec3(1.,.72,.55),smoothstep(68.,140.,dist));
        color*=mix(vec3(1.),vec3(.38,.42,.78),night);
        float sun=exp(-pow(12.*abs(ray.x+.054+1.04*n),2.))*smoothstep(.06,.5,ray.z);
        float edge=abs(min(length(pos.xz-vec2(0.,2.6))-5.35,length(pos.xz+vec2(13.,8.))-5.85));
        float foam=smoothstep(.24,.33,n+.21*exp(-edge*2.8));
        color+=sun*vec3(.88,.53,.17)*(.23+c*c)*(.91-night*.58)+foam*vec3(.33,.6,.57);
        for(int i=0;i<6;i++){
          vec3 r=rings[i];float age=clock-r.z;
          if(age>0.&&age<2.3){float dr=length(pos.xz-r.xy)-age*1.3;
            color+=(.4+.65*spectrum(dr*1.7+.2))*exp(-abs(dr+n*.12)*10.)*(1.-age/2.3);
          }
        }
        gl_FragColor=vec4(color,1.);
      }`
  }),0,0,0,-Math.PI/2);
  const reflect=lakeMirror(scene,ocean),rng=random(33861);
  const specks=lights(scene,Array.from({length:1284},()=>[(rng()-.5)*69,rng()**4*9+.067,(rng()-.5)*65,.04+rng()**3*.42,rng()>.55?'#ffef9a':'#b8fff9']));
  let last;
  const update=(renderer,cam,t,shade,reduced)=>{
    sky.position.copy(cam.position);clock.value=t;night.value=shade;
    specks.rotation.y=t*.012;specks.position.y=.042*Math.sin(t*1.5);
    if(!reduced&&last&&Math.hypot(cam.position.x-last.x,cam.position.z-last.z)>.86&&cam.position.y<2.01){
      ripples.push(ripples.shift());ripples[5].set(cam.position.x,cam.position.z,t);last.copy(cam.position);
    }
    last??=cam.position.clone();
    reflect(renderer,cam,t,true,{moving:true});
  };
  update.dispose=reflect.dispose;return update;
}
