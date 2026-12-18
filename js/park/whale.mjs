import * as T from 'three';
import {group,mesh,lights,random,tau,vec} from './art.mjs';
import {course,ease} from './navigation.mjs';

// Draw the flukes and long pectoral fins as folded fans. The animal is
// modelled in profile along +X; there is a full second flank around the back.
function fin(parent,root,tip,outer,inner,rise){
  const g=new T.BufferGeometry(),pos=[],idx=[],colors=[];
  for(let i=0;i<=20;i++){
    const t=i/20;
    for(let j=0;j<3;j++){
      const q=root.clone().lerp(tip,t).addScaledVector(j===0?outer:inner,4*t*(1-t)*(j===1?.19:1));
      if(j===1)q.y+=Math.sin(t*Math.PI)*rise;
      pos.push(...q.toArray());
      const color=new T.Color(j===2?'#8fbfbf':j===1?'#175783':'#57c4d2');colors.push(...color.toArray());
      const k=i*3+j;if(i&&j)idx.push(k-4,k-1,k,k-4,k,k-3);
    }
  }
  g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh(parent,g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
}
function cetacean(scene){
  const body=group(scene),rng=random(370),g=new T.BufferGeometry(),pos=[],ink=[],idx=[],stars=[];
  const profile=new T.CatmullRomCurve3([[9,.12,.01],[8.62,.13,.99],[7,.08,1.78],[4,0,2.48],[1,0,2.63],[-2,.18,2.18],[-5,.42,1.29],[-8,.8,.66],[-10,1.62,.4],[-11,2.25,.14]].map(p=>vec(...p)));
  const skin=(u,a)=>{
    const {x,y,z:r}=profile.getPoint(u);return vec(x,y+r*Math.sin(a),r*.86*Math.cos(a));
  };
  for(let i=0;i<=64;i++)for(let j=0;j<=64;j++){
    const u=i/64,a=tau*j/64,h=Math.sin(a),k=i*65+j;
    const f=skin(u,a);pos.push(...f.toArray());
    const c=new T.Color('#103057').lerp(new T.Color('#42b7c2'),Math.max(0,h)**2);
    if(h<-.22-u*.43)c.set(j%2?'#749fbc':'#e0d9c5').lerp(new T.Color('#225688'),u*u);
    if(j===62||j===34)c.set('#fab96e');
    ink.push(...c.toArray());if(i&&j)idx.push(k-66,k-65,k,k-66,k,k-1);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(ink,3));g.setIndex(idx);
  mesh(body,g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  for(let i=0;i<740;i++){
    const p=skin(.06+rng()*.94,rng()*3.68-.26);p.z*=1.02;p.y+=.026;
    stars.push([...p.toArray(),.06+.36*rng()**4,i%3?'#9bffff':'#ffda92']);
  }
  for(const s of [-1,1]){
    fin(body,vec(1.4,-.94,s*1.71),vec(-4.67,-4.18,s*5.46),vec(-1,.23,0),vec(.79,-.77,0),.42);
    fin(body,vec(-10,1.69,0),vec(-12.5,3.49,s*4.19),vec(.75,.28,0),vec(-1.16,.32,0),.29);
    const eye=vec(4.54,.035,s*2.08);
    mesh(body,new T.SphereGeometry(.22,12,8),new T.MeshBasicMaterial({color:0x071931}),...eye.toArray());
    stars.push([eye.x+.047,.091,s*2.29,.45,'#ffe37e']);
  }
  fin(body,vec(-2.2,2.23,0),vec(-4.38,2.99,0),vec(-.86,-.99,0),vec(.18,.12,0),0);
  lights(body,stars);return body;
}
export function starWhale(scene){
  const root=group(scene),body=cetacean(root),rng=random(751),dust=[];
  // Unfold the exact chart that the pilot has just traced on the water.
  const stars=group(root,0,16.4,-7),line=course.map(({x,z})=>vec(z*.195+3,-x*.136,0));
  line.push(line[3]);
  const thread=new T.Line(new T.BufferGeometry().setFromPoints(line),new T.LineBasicMaterial({color:0xffdb9c,transparent:true}));stars.add(thread);
  lights(stars,line.slice(0,7).map(p=>[...p.toArray(),3.4,'#ffcd72']));
  for(const p of line.slice(0,7)){
    mesh(stars,new T.OctahedronGeometry(.23),new T.MeshBasicMaterial({color:0xfff5ba}),...p.toArray());
  }
  for(let i=0;i<1100;i++){
    const a=tau*rng(),r=2+rng()*7;
    dust.push([r*Math.sin(a),rng()**3*5,Math.cos(a)*r,.18+.77*rng(),rng()>.7?'#ffd382':'#50f9ff']);
  }
  const spray=lights(root,dust),trail=lights(body,Array.from({length:540},()=>{
    const d=rng()*15;return [-10-d,2+Math.cos(d*.45)*1.03+(rng()-.5)*d*.34,(rng()-.5)*4,.13+rng()*.49,'#7df8ff'];
  }));
  return (v,reduced)=>{
    root.visible=!!v.whale;if(!root.visible)return;
    const {x,z,angle,start}=v.whale;
    root.position.set(x+Math.sin(angle)*37,0,z-Math.cos(angle)*37);root.rotation.y=-angle;
    const t=reduced?.5:Math.min(1,(v.age-start)/11.5),u=Math.sin(t*Math.PI);
    body.position.set((t-.5)*46,-5+13.4*u,0);body.rotation.z=.82*Math.cos(t*Math.PI);body.rotation.x=-.13;
    body.visible=t<1;trail.visible=t<.91;
    body.rotation.y=.16*Math.sin(t*tau);
    spray.visible=t<.43||t>.58&&t<1;spray.position.x=t<.5?-15:18;
    spray.position.y=-1.25*(t<.5?ease((t-.26)*6):1-ease((t-.58)*6));
    spray.scale.y=.04+Math.sin(t*2*Math.PI)**4*1.6;
    stars.visible=t>.2;thread.material.opacity=.87*ease((t-.21)*2.4);
    stars.scale.setScalar(.12+.88*ease((t-.19)*2.94));
  };
}
