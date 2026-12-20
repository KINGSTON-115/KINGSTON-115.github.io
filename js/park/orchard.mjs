import * as T from 'three';
import {basic,paint,random,tau,group,workshop} from './art.mjs';
import {spokes} from './plan.mjs';

// A wash of small five-petal blossoms over a darker layer of leaves. One
// cutout is shared by every crown, including the islands across the water.
function bloom(){
  return paint(256,256,c=>{
    const rng=random(1837);
    const dab=(x,y,r,w,a)=>{c.beginPath();c.ellipse(x,y,r,w,a,0,tau);c.fill();};
    for(let pass=0;pass<2;pass++)for(let i=0;i<306;i++){
      const a=rng()*tau,r=Math.sqrt(rng())*(99+9*Math.sin(a*7)+7*Math.sin(a*12));
      const x=128+Math.cos(a)*r,y=127+Math.sin(a)*r,s=3.1+rng()*5;
      if(!pass){c.fillStyle=i%2?'#c2a5ad':'#dbbabc';dab(x,y,14,9,a);continue;}
      const v=160+Math.floor(90*rng());c.fillStyle=`rgb(${v+9},${v},${v})`;
      for(let j=0;j<5;j++){
        const u=a+tau*j/5;dab(x+Math.sin(u)*s,y+Math.cos(u)*s,.74*s,s,-u);
      }
      c.fillStyle='#ffecbb';dab(x,y,.41*s,.41*s,0);
    }
  });
}
export function orchard(scene,clusters){
  const rng=random(9125),dummy=new T.Object3D(),tint=new T.Color();
  // Orient the wash toward the eye, including in the lake mirror. The
  // groups have real depth but show no paper-thin edges when seen side-on.
  const cloth=basic(bloom(),{alphaTest:.48});
  cloth.onBeforeCompile=program=>{
    program.vertexShader=program.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition=modelViewMatrix*instanceMatrix[3];
      mvPosition.xy+=mat2(instanceMatrix)*transformed.xy;
      gl_Position=projectionMatrix*mvPosition;`);
  };
  const flowers=new T.InstancedMesh(new T.PlaneGeometry(1,1),cloth,clusters.length*2);
  const tones=clusters.map(([x,y,z,r,autumn,rotation],i)=>{
    for(let j=0;j<2;j++){
      dummy.position.set(x+j*r*.42*Math.cos(rotation),y+j*.48*r,z+j*r*.42*Math.sin(rotation));
      dummy.rotation.set(0,0,.74*Math.cos(rotation+j));
      dummy.scale.set(r*(j?1.55:2.54),r*(j?1.27:2.04),1);dummy.updateMatrix();flowers.setMatrixAt(i*2+j,dummy.matrix);
    }
    const bright=(y>4.46?1:.76)+.28*rng();
    const colors=autumn?['#ffb744','#ff8451','#ff905d','#ffce78']:['#ff8faa','#ffafba','#ffdfc2','#ffacc0'];
    return new T.Color(colors[i%4]).multiplyScalar(bright);
  });
  scene.add(flowers);
  const winter=new T.Color('#f5ffff'),fall=[new T.Color('#ffbc40'),new T.Color('#ff7837')];
  let last;
  return s=>{
    const key=s.weather+Math.round(10*s.opacity)+':'+Math.round(s.day*12);
    if(last===key)return;last=key;
    for(const [i,color] of tones.entries()){
      tint.copy(color);
      if(s.weather==='snow'||s.weather==='amber')tint.lerp(s.weather==='snow'?winter:fall[i%2],.84*s.opacity);
      tint.multiplyScalar(.76+s.day*.26);
      flowers.setColorAt(i*2,tint);flowers.setColorAt(i*2+1,tint.multiplyScalar(1.24));
    }
    flowers.instanceColor.needsUpdate=true;
  };
}

// The metalwork and the garden silhouette stay in the main batches. Only
// submit individual petals and stems for the bridges close to the eye.
export function ironwork(scene,b){
  const rails=[];
  const rng=random(130453),gold='#eba653',green='#297669';
  for(const angle of spokes){
    const co=Math.cos(angle),si=Math.sin(angle);
    const bed=group(scene),detail=workshop(bed);
    rails.push({bed,x:16*si,z:-16*co});
    const at=(r,w,y)=>[r*si+w*co,y,-r*co+w*si];
    for(const side of [-1,1]){
      for(let j=0;j<7;j++){
        const center=10.56+(j+.5)*10.86/7;
        const knot=(k,y)=>at(center+k,side*2.68,y);
        for(const s of [-1,1])for(const h of [-1,1]){
          b.rod(gold,.013,knot(s*.46,.652),knot(0,.652+h*.204));
        }
        b.add('orb','!#ffe7ae',...knot(0,.652),.046,.094,.046,angle);
        if(j===2||j===5)continue;
        const w=side*2.82;
        b.add('box','#114048',...at(center,w,.77),.34,.29,1.38,-angle);
        b.add('box',gold,...at(center,w,.89),.36,.054,1.41,-angle);
        for(let i=0;i<18;i++){
          const r=center+(rng()-.5)*1.37,k=w+(rng()-.5)*.28,y=.92+rng()*.21;
          b.add('orb',i%2?green:'#174c4c',...at(r,k,y),.132,.12,.17,rng()*tau);
          detail.add('leaf',i%3?green:'#78ad83',...at(r,k,y+.094),.054,.155,.045,angle,.94-rng()*1.88,rng()-.5);
          if(i%3===0){
            const color=['#ff878b','#ffb582','#ffdae4','#fff0be'][i%4];
            for(let j=0;j<5;j++){
              const a=j*tau/5;detail.add('orb',color,...at(r+.054*Math.sin(a),k+.038*Math.cos(a),y+.19+.039*Math.cos(a)),.055,.052,.044,a);
            }
            b.add('orb',color,...at(r,k,y+.19),.06,.06,.06);
            detail.add('orb','!#ffdb63',...at(r,k-side*.059,y+.19),.032,.032,.032);
          }
        }
      }
      for(let j=0;j<96;j++){
        const r=10.97+rng()*9.97,w=side*(2.21-rng()**2*1.92);
        detail.add('leaf',j%3?'#f6a6a8':'#ffe7a6',...at(r,w,.027),.023,.005,.054,rng()*tau);
      }
    }
    detail.finish();
  }
  return p=>{
    for(const {bed,x,z} of rails)bed.visible=(p.x-x)**2+(p.z-z)**2+p.y**2<18*18;
  };
}
