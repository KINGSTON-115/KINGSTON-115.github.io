import * as T from 'three';
import {mesh,group,lights,random,tau,workshop} from './art.mjs';
import {crossings,rise,buildings} from './regions.mjs';
import {skiff,leapLength} from './interludes.mjs';
import {shower} from './weather.mjs';

const white='!#f8f6ea',ink='#182c37',bark='#413039',red='!#d52c1b',gold='!#ffd88a';
function banks(scene,b,r){
  for(const side of [-1,1]){
    b.add('box',white,side*55,-.65,0,88,1.3,208);
    for(let i=0;i<155;i++){
      const z=r()*176-88,x=side*(10.79+r()*1.08),w=.3+r()*.98;
      b.add('leaf','#384e56',x,-.3,z,w,.27+w*.3,w*1.5);
      b.add('leaf',white,x,-.15,z,w,.2+w*.25,w*1.5);
      b.add('leaf','#374651',x-side*w*.85,-.26,z+.58,w*.54,.26*w,w*.61);
      const dx=side*(33+r()*27),h=2+r()**3*14;
      b.add('leaf',i%3?'#486068':'#395560',dx,h*.11,z,4+r()*8,h,10);
      b.add('leaf',white,dx,h*.24,z,6,h*.94,9);
      if(i%2===0)for(let j=0;j<8;j++){
        const a=x-side*1.04+r()*.2,stem=r()*.8;
        b.rod('#806854',.014,[a,-.24,z],[a+stem*.39,stem,z+j*.071]);
      }
    }
    for(let i=0;i<112;i++){
      const x=side*(26+r()*18),z=r()*164-82,h=3+r()**2*10;
      b.add('post',ink,x,h*.32,z,.18,h*.72,.18);
      for(let j=0;j<5;j++){
        const y=h*(.39+.135*j),w=h*(.23-.032*j);
        b.add('cone',ink,x,y,z,w,h*.32,w);
        b.add('cone',white,x,y+.34,z,w*.91,h*.29,w*.91);
      }
    }
  }
  for(const z of crossings.snow){
    for(let j=-30;j<=30;j++){
      const x=j/2,y=rise('snow',x),slope=Math.atan(rise('snow',x+.5)-rise('snow',x-.5));
      b.add('box',ink,x,y-.51,z,.58,.96,5.4,0,0,slope);
      b.add('box',white,x,y-.06,z,.58,.12,5.4,0,0,slope);
      for(const sign of [-1,1]){
        const edge=z+sign*2.48;
        b.add('box',bark,x,y+.83,edge,.59,.11,.1,0,0,slope);
        if(j%4===0)b.add('post',bark,x,y+.51,edge,.09,1.24,.09);
      }
    }
  }
  for(const {x,z} of buildings.snow){
    for(let i=0;i<(x<0?3:5);i++){
      const y=i*3,w=3.7-i*.37;
      b.add('box',ink,x,y+1.28,z,w*1.18,2.55,w*1.18);
      for(let j=-2;j<=2;j++)for(const side of [-1,1]){
        b.add('box',gold,x+j*.53,y+1.42,z+side*w*.6,.31,1.08,.06);
        b.add('box',gold,x+side*w*.6,y+1.42,z+j*.53,.06,1.08,.31);
      }
      b.add('cone',ink,x,y+3.24,z,w*1.4,2.2,w*1.4);
      b.add('cone',white,x,y+3.59,z,w*1.42,2.41,w*1.42);
    }
  }
}
// Twisted plum boughs frame the negative space. No two clusters repeat.
function plum(b,r,x,z,side){
  const twig=(a,angle,len,w,n)=>{
    const end=[a[0]+side*len*Math.cos(angle),a[1]+len*Math.sin(angle),a[2]+(r()-.5)*len];
    b.rod(bark,w,a,end);
    if(w>.045)b.rod(white,w*.47,[a[0],a[1]+w,a[2]],[end[0],end[1]+w,end[2]]);
    if(n<3)for(let i=0;i<6;i++){
      const u=r(),color=[red,'!#ad2626','!#fa6b57'][i%3],rad=.035+r()*.069;
      b.add('orb',color,...end.map((v,j)=>v*u+a[j]*(1-u)+r()*.25-.125),rad,rad,rad);
    }
    if(n){twig(end,angle-.56+r()*.6,len*.74,w*.69,n-1);twig(end,angle+.77-r()*.56,len*.72,w*.61,n-1);}
  };
  twig([x,0,z],1.84,2.68,.27,6);twig([x,1.36,z],.49,2.27,.16,5);
}
function current(scene){
  const clock={value:0};
  mesh(scene,new T.PlaneGeometry(22.1,290),new T.ShaderMaterial({uniforms:{clock},
    vertexShader:`varying vec3 pos;void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform float clock;varying vec3 pos;
    float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){vec2 p=pos.xz;vec2 v=p-cameraPosition.xz;float d=length(v);
      float ripple=.48*sin(p.y*24.+clock*2.+sin(p.x*2.))+sin(p.y*5.+p.x*.6+clock*.7);
      float dry=hash(floor(p*vec2(.74,14.)+ripple*.44));
      float edge=smoothstep(6.,11.,abs(p.x)+ripple*.49+dry*.92);
      vec3 col=mix(vec3(.24,.41,.46),vec3(.76,.84,.82),smoothstep(0.,32.,d));
      col=mix(col,vec3(.09,.21,.25),edge*.92);col+=.06*ripple+.071*dry;
      float sun=pow(max(0.,dot(normalize(v),vec2(.5,-.866))),64.);
      col+=vec3(1.,.51,.31)*sun*pow(dry,4.5)*1.74;
      col+=smoothstep(.94,.99,dry)*.41;
      vec2 boat=vec2(p.x+1.7+.07*(p.y-6.),p.y-6.)+vec2(.18*ripple,.26*dry);
      float reflection=length(boat*vec2(.71,.25));
      col=mix(col,vec3(.09,.14,.16),.77*(1.-smoothstep(.83,1.12,reflection)));
      col+=vec3(.97,.22,.07)*max(0.,1.-length((boat+vec2(.9,2.8))*vec2(1.9,.9)))*dry;
      col=mix(col,vec3(.88,.9,.86),smoothstep(26.,82.,d));gl_FragColor=vec4(col,1.);}`
  }),0,-.24,0,-Math.PI/2);
  return time=>clock.value=time;
}
function boat(scene){
  const root=group(scene,skiff.x,0,skiff.z,-skiff.angle),b=workshop(root);
  for(let j=-14;j<=14;j++){
    const z=j*.26,w=1.23-.0039*j*j,y=.0019*j*j;
    b.add('box',bark,0,y-.31,z,2*w,.57,.29);
    b.add('box',j%3?'#926b4c':'#715138',0,y,z,2*w,.07,.25);
    for(const k of [-1,1])b.add('box',ink,k*w,y+.15,z,.12,.41,.3);
  }
  for(let j=0;j<15;j++){
    const a=j*Math.PI/14;
    b.add('box',j%2?'#5a4330':'#a98955',Math.cos(a)*1.23,.27+Math.sin(a)*1.7,2.12,.4,.09,2.35,0,0,a+Math.PI/2);
  }
  b.add('post',ink,-.8,.85,-2.27,.046,1.71,.046);
  b.add('orb',red,-.8,1.34,-2.27,.19,.27,.19);b.bulb(-.8,1.29,-2.27,.09,2.76,'#ff8138');b.finish();
  const person=group(root,0,.14,-1.14),coat=workshop(person);
  coat.add('cone','#67462d',0,.52,0,.6,1.56,.64);coat.add('orb',ink,0,1.17,0,.23,.27,.23);
  coat.add('cone','#bf8038',0,1.45,0,.67,.43,.67);
  coat.rod(bark,.034,[0,.54,-.11],[1.78,2.42,-4.36]);coat.rod(ink,.009,[1.78,2.42,-4.36],[1.78,-.54,-4.36]);coat.finish();
  const kit=group(root),pole=group(kit),f=workshop(pole);
  const tip=[.67,2.4,-5.89];
  f.rod('#b7712e',.042,[.53,.66,-.86],tip);
  f.rod('#2a2223',.062,[.52,.45,-.28],[.55,.99,-1.81]);
  f.finish();
  const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(...tip),new T.Vector3(0,-.24,-8.35)]),new T.LineBasicMaterial({color:0x382a28}));
  kit.add(line);
  const float=group(kit,0,0,-8.35),p=workshop(float);
  p.add('post',red,0,.23,0,.047,.43,.047);p.add('orb',red,0,.05,0,.116,.15,.116);
  p.add('post',gold,0,.33,0,.053,.075,.053);p.finish();
  const rings=Array.from({length:3},()=>mesh(kit,new T.TorusGeometry(1,.013,4,64),new T.MeshBasicMaterial({transparent:true,color:0xffecae}),0,0,-8.35,Math.PI/2));
  const fish=group(kit),g=workshop(fish);
  for(const k of [-1,1]){
    g.add('leaf','!#ff6520',-.1,k*.222,0,.24,.095,.052,0,0,k*.4);
    g.add('leaf','!#fff6b2',-.18,-.075,k*.156,.178,.066,.04,0,0,.61);
    g.add('orb','!#fff0b0',.39,.049,k*.117,.05,.05,.036);
    g.add('orb',ink,.4,.055,k*.151,.025,.025,.022);
  }
  g.add('orb','!#ff9d23',0,0,0,.68,.256,.17);g.add('orb',gold,.12,.037,.04,.46,.18,.156);
  for(const k of [-1,1])g.add('leaf',red,-.64,k*.14,0,.28,.117,.052,0,0,-k*.59);
  lights(fish,[[0,0,0,4,'#ff9521']]);g.finish();
  return (s,t,reduced)=>{
    root.position.y=.045*Math.sin(t*1.29);person.visible=!s;kit.visible=!!s;if(!s)return;
    const bite=s.phase==='bite',jump=s.phase==='caught';
    const level=-.226-root.position.y;
    float.visible=!jump&&s.phase!=='lantern';float.position.y=level+(bite?-.29+.11*Math.sin(t*17):.044*Math.cos(t*2.6));
    rings.forEach((m,i)=>{const v=(t*(bite?1:.39)+i/3)%1;m.position.y=level;m.scale.setScalar(.08+v*(bite?1.9:1));m.material.opacity=(1-v)*(bite?1:.69);});
    fish.visible=jump||s.phase==='lantern';
    const a=jump&&!reduced?Math.min(1,s.t/leapLength):1;
    pole.rotation.x=fish.visible?Math.min(1,a*6)*.74:0;
    pole.visible=!fish.visible||a<.34;line.visible=!fish.visible;
    fish.position.set(1.2*Math.sin(a*tau),level+1.55*a+2*Math.sin(a*Math.PI),-8.35+a*3.46);
    fish.rotation.z=.43*Math.cos(t*2.8);fish.rotation.y=-.5*Math.sin(t*3.38);
  };
}
export function riverSnow(scene){
  const b=workshop(scene),r=random(208);
  banks(scene,b,r);
  for(const [x,z,k] of [[-16.2,12,1],[-15.7,-15,1],[16,28,-1],[15,1,-1],[16,-29,-1],[-14,36,1],[-14,-53,1]])plum(b,r,x,z,k);
  b.finish();const water=current(scene),skiffView=boat(scene),flakes=shower(scene,matchMedia('(pointer:coarse)').matches);
  return (s,time,reduced)=>{
    const t=reduced?0:time;water(t);skiffView(s,t,reduced);flakes({weather:'snow',opacity:.88},t,reduced);
  };
}
