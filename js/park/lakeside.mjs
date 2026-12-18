import * as T from 'three';
import {group,mesh,workshop,lights,random,tau,paint,basic} from './art.mjs';
import {firefly} from './phenology.mjs';
import {lakeside} from './plan.mjs';

const wood='#7b422b',brass='#eab663',iron='#163d48',bark='#4c282c';
// A small reading platform at the end of the fourth bay. All dimensions
// below are local to the middle slat of the bench, facing the open water.
function wharf(root){
  const b=workshop(root),r=random(9167);
  b.add('box',iron,0,-.3,.07,4.9,.66,3.94);
  for(let i=-7;i<=7;i++){
    b.add('box',['#a15d36','#a96844','#8c4b33'][(i+9)%3],0,.047,.07+i*.26,4.9,.055,.248);
    for(const side of [-1,1])b.add('post',brass,side*2.18,.078,.07+i*.26,.017,.012,.017);
  }
  for(const side of [-1,1]){
    for(const z of [-.25,.25])b.add('box',iron,side*1.1,.32,z,.076,.58,.084);
    b.rod(iron,.047,[side*1.1,.46,.25],[side*1.1,1.13,.39]);
    b.rod(brass,.022,[side*1.1,.35,-.18],[side*1.1,.78,-.18]);
    b.add('box',wood,side*1.1,.79,.02,.13,.077,.63);
    for(const z of [-1.8,1.93]){
      b.add('post',iron,side*2.32,-.07,z,.135,1.5,.135);
      b.add('post',brass,side*2.32,.61,z,.15,.054,.15);
      b.bulb(side*2.32,.72,z,.062,.57);
    }
  }
  for(let i=0;i<5;i++){
    b.add('box',i===2?brass:wood,0,.53,(i-2)*.121,2.63,.07,.114);
    b.add('box',i===4?brass:wood,0,.65+i*.126,.25+i*.035,2.63,.113,.068,0,.258);
  }
  // A striped kingfisher perch. The cat has since claimed it.
  for(const [y,h,r,ink] of [[-.08,1.02,.19,iron],[.39,.065,.212,brass],[.49,.136,.45,wood],[.56,.028,.452,brass]])
    b.add('post',ink,-1.21,y,-2.48,r,h,r);
  for(let i=0;i<6;i++)b.add('post',wood,-1.21,.11+.033*i,-2.48,.204,.026,.204);
  // Curved flowering boughs and a string of lamps over the right edge.
  const fork=[2.55,2.42,-1.67];
  b.add('post',iron,2.65,-.36,-1.8,.72,.68,.72);
  b.rod(bark,.26,[2.69,-.4,-1.8],[2.82,1.42,-1.86]);
  b.rod(bark,.20,[2.82,1.38,-1.86],fork);
  for(let j=0;j<7;j++){
    const tip=[[.72,4.17,-3.7],[2.39,3.44,-3.65],[2.76,3.66,-2.6],[3.19,2.92,-3.22],[3.36,3.26,-1.48],[1.95,3.99,-1.55],[1.83,3.69,-2.8]][j];
    const mid=tip.map((v,i)=>(v+fork[i])*.5+(i===1?.19:0));
    b.rod(bark,.094,fork,mid);b.rod(bark,.051,mid,tip);
    for(let k=0;k<15;k++){
      const x=tip[0]+r()*1.28-.64,y=tip[1]+r()*.49-.17,z=tip[2]+r()*.86-.43;
      const size=.15+r()*.36;
      b.add('leaf',['#e77676','#fba699','#a63051','#f18a8d','#ffe3cc'][k%5],x,y,z,size,size*.63,size,r()*tau);
      for(let n=0;n<4;n++)b.add('orb',n%2?'#ffaf89':'!#fff2ca',x+r()*.38-.19,y-size*.54-r()*.19,z+r()*.38-.19,.034,.023,.029,r()*tau);
    }
    if(j%2){
      const [x,y,z]=tip;
      b.rod(brass,.006,tip,[x,y-.79,z]);
      b.bulb(x,y-.81,z,.077,.86,'#ffa433');
      b.add('post',iron,x,y-.74,z,.055,.049,.055);
    }
  }
  for(let i=0;i<64;i++){
    const a=i*2.4,x=2.77+Math.sin(a)*r()*.82,z=-1.85+Math.cos(a)*r()*.79,y=r()*.35;
    b.add('leaf',i%2?'#226457':'#238479',x,y,z,.098,.37,.066,a,0,.83);
    if(i%3===0)b.add('orb',i%2?'#ff9874':'!#f1c075',x,y+.26,z,.071,.063,.071);
  }
  b.finish();
}

export function calico(root,onGrass=false){
  const orange='#e08330',milk='#ffebc5',coal='#382a32',rose='#ea7268';
  const body=onGrass?group(root):group(root,-1.21,.578,-2.48,1.17),cat=workshop(body);
  const head=group(body,0,.582,.085),face=workshop(head);
  const eyes=group(head,0,.016,.205),gaze=workshop(eyes);
  const tail=group(body,-.06,.114,-.18),brush=workshop(tail);
  cat.add('leaf',orange,0,.246,-.026,.239,.285,.264);
  cat.add('leaf',milk,0,.298,.072,.186,.253,.191);
  cat.add('post','#a52c26',0,.419,.083,.19,.07,.191);
  cat.bulb(0,.368,.268,.04,.29);
  face.add('leaf',milk,0,0,0,.289,.231,.236);
  for(const side of [-1,1]){
    const coat=side===1?orange:coal;
    cat.add('leaf',coat,side*.172,.148,-.071,.122,.144,.194);
    cat.add('leaf',milk,side*.107,.16,.164,.071,.161,.078);
    cat.add('leaf',milk,side*.107,.047,.211,.085,.048,.105);
    face.add('leaf',coat,side*.135,.091,0,.173,.167,.201,.06*side,0,-.32*side);
    face.add('cone',coat,side*.202,.203,.004,.124,.284,.114,0,.034,-.32*side);
    face.add('cone',rose,side*.208,.23,.068,.068,.16,.051,0,.034,-.32*side);
    face.add('leaf',milk,side*.048,-.057,.197,.086,.055,.05);
    gaze.add('leaf','!#271e23',side*.118,0,0,.034,.046,.032);
    gaze.add('orb','!#fffbe5',side*.118+.005,.013,.022,.01,.012,.01);
    for(let j=0;j<3;j++)face.rod('#784335',.0026,[side*.123,-.053-j*.017,.201],[side*.316,-.066+(1-j)*.052,.218]);
  }
  face.add('leaf','#a04c42',0,-.034,.251,.025,.018,.015);
  let prev=[0,0,0];
  for(let i=1;i<=16;i++){
    const a=i*.135,next=[-.43*Math.sin(a),.062*Math.sin(a*2)-.41*Math.max(0,a-1),-.34+.34*Math.cos(a)];
    if(onGrass)next[1]=-.04+.06*Math.sin(a*2);
    const ink=i>12?milk:i%6<3?coal:orange;
    brush.rod(ink,.055,prev,next);brush.add('orb',ink,...next,.062,.062,.062);prev=next;
  }
  for(const b of [cat,face,gaze,brush])b.finish();
  const shadow=paint(64,64,c=>{
    const fill=c.createRadialGradient(32,32,11,32,32,32);fill.addColorStop(0,'#260e0daa');fill.addColorStop(1,'#230b0800');
    c.fillStyle=fill;c.fillRect(0,0,64,64);
  });
  mesh(body,new T.PlaneGeometry(.83,.83),basic(shadow,{transparent:true,depthWrite:false}),0,.002,0,-Math.PI/2);
  const gleam=lights(head,Array.from({length:18},(_,i)=>[.14*Math.cos(i),.2+Math.sin(i*31)*.12,.11,.18,i%3?'#ffeaa9':'#ff7458']));
  return (t,call,reduced,nearby=false)=>{
    const age=t-call;if(reduced)t=5.4;
    const listen=reduced?Number(age<5):age<5?T.MathUtils.smoothstep(age,0,.54)*(1-T.MathUtils.smoothstep(age,3.4,5)):0;
    const own=T.MathUtils.smoothstep(Math.cos(t*.44-.64),-.03,.86);
    const turn=reduced?0:T.MathUtils.smoothstep(age,0,.44)*(1-T.MathUtils.smoothstep(age,7,8));
    const look=own*(1-turn)+listen*turn+(reduced?listen:0);
    head.rotation.y=1.52-2.26*look+.12*Math.sin(t*.91);
    head.rotation.z=.071*Math.sin(t*1.42)-.26*listen;
    head.rotation.x=.062*Math.sin(t*1.08)-.074*look-.26*turn*(1-look);
    eyes.scale.y=1-.95*T.MathUtils.smoothstep(Math.cos(1.82*t+1.2),.976,.999);
    tail.rotation.y=.29*Math.sin(2.4*t)-.18;tail.rotation.z=.24*Math.sin(1.84*t+.75);
    if(nearby){
      head.rotation.y=.29*Math.sin(t*.86)*(1-listen);
      head.rotation.z+=.39*listen;eyes.scale.y*=1-.87*listen;
    }
    body.scale.y=1+.019*Math.sin(t*2.3);
    gleam.visible=!reduced&&age<1.75;
    if(gleam.visible){gleam.position.y=age*.49;gleam.scale.setScalar(Math.sin(age*Math.PI/1.75)*1.6);gleam.rotation.y=age*2;}
  };
}
// Little amber moths over the shallows. One firefly borrows the cat's bell
// and draws in the air. Each point keeps the birth time of its own stroke.
function moths(root){
  const rng=random(418),n=220,dots=lights(root,Array.from({length:n},(_,i)=>[0,0,0,.3,i%5?'#ffbf51':'#fff9a7']));
  const {position,diameter}=dots.geometry.attributes;dots.frustumCulled=false;
  const pen=group(root),wings=[];
  for(const side of [-1,1]){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([0,0,0, .18*side,.18,0, .155*side,.02,0, 0,0,0, .117*side,-.081,0, .15*side,.02,0],3));
    wings.push(mesh(pen,g,new T.MeshBasicMaterial({color:0xffeb99,side:T.DoubleSide})));
  }
  lights(pen,[[0,0,0,1.24,'#ffaf1f']]);
  const seeds=Array.from({length:n},(_,i)=>{
    const when=i<50?2.5*i/50:2.5+3.2*(i-50)/(n-51);
    return {when,...firefly(when),a:rng()*tau,b:rng(),c:rng()};
  });
  const flies=lights(root,Array.from({length:97},()=>[0,0,0,.15,'#ffe86b']));flies.frustumCulled=false;
  return (t,call,reduced,s)=>{
    const elapsed=t-call,age=reduced?6:elapsed-.42;
    flies.visible=s.day<.65&&s.rain<.1;
    if(flies.visible){
      const {position,diameter}=flies.geometry.attributes,beat=reduced?0:t;
      for(let i=0;i<position.count;i++){
        const {a,b,c}=seeds[i];
        position.setXYZ(i,1+Math.sin(a)*4+.5*Math.sin(beat*.63+a),-.23+2.45*c+.27*Math.sin(beat+a),-3-b*13);
        diameter.setX(i,Math.max(0,(.65-s.day)*(.42+.34*Math.cos(beat*1.65+a))));
      }
      position.needsUpdate=diameter.needsUpdate=true;
    }
    dots.visible=elapsed<10.4&&age>=0;pen.visible=dots.visible&&age<5.7;
    if(!dots.visible)return;
    if(pen.visible){
      const {x,y,z}=firefly(age);pen.position.set(x,y,z);
      pen.scale.setScalar((.46+.21*age)*Math.min(1,age*4));
      pen.rotation.z=.35*Math.sin(age*4);
      for(const [i,m] of wings.entries())m.rotation.y=(i?-1:1)*(.39+.92*Math.cos(age*24));
    }
    for(let i=0;i<n;i++){
      const {x,y,z,when,a,b,c}=seeds[i],dt=age-when;
      const release=i<50?dt:Math.max(0,age-6.85-b*.83);
      const fade=Math.max(0,1-release/(i<50?1.45:1.6+.68*c));
      position.setXYZ(i,x+release*Math.cos(a)*1.6,y+release*(.5+1.12*c),z+release*Math.sin(a)*2);
      diameter.setX(i,dt<0?0:(i<50?.23:.65)*(.88+.27*Math.cos(a+age*2))*fade);
    }
    position.needsUpdate=diameter.needsUpdate=true;
  };
}
export function landing(scene){
  const root=group(scene,lakeside.x,0,lakeside.z);wharf(root);
  const close=group(root),watch=calico(close),glow=moths(close);
  return (camera,t,bench,reduced,s)=>{
    const d=camera.position.distanceToSquared(root.position);
    close.visible=d<820;
    if(!close.visible)return;
    watch(t,bench?.call??-100,reduced);
    glow(t,bench?.call??-100,reduced,s);
  };
}
