import * as T from 'three';
import {group,mesh,paint,basic,tau,random,lights,workshop} from './art.mjs';
import {planet,skyPlate} from './ice-optics.mjs';
import {beacons} from './star-sail.mjs';
import {nightLength} from './uranus.mjs';

const {sin,cos,PI}=Math,step=T.MathUtils.smoothstep;
const glow='!#ffe296',brass='!#ca8759',edge='!#ffce77',navy='!#152444',blue='!#354777',ice='!#a1ccff';
function wash(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function stroke(c,ink,width){c.strokeStyle=ink;c.lineWidth=width;c.stroke();}
function sparkle(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();
  for(let j=0;j<8;j++){
    const a=j*PI/4,s=j%2?.24:1;c.lineTo(x+sin(a)*r*s*.78,y+cos(a)*r*s);
  }
  c.closePath();c.fill();
}
// The painted dust is fixed to the celestial sphere. The moving folds below
// it use longitude, so the lights remain continuous when looking astern.
export function polarSky(stage){
  const sky=group(stage),rng=random(3793),time={value:0},pulse={value:0},night={value:0};
  const paper=skyPlate(3072,1536,(c,w,h)=>{
    const d=c.createLinearGradient(0,165,0,916);
    for(const [a,k] of [[0,'#060d2c'],[.35,'#0b1542'],[.55,'#192665'],[.68,'#4d53a0'],[.757,'#ce80ae'],[.807,'#ffb59f'],[.91,'#687eb8'],[1,'#3a497a']])d.addColorStop(a,k);
    c.fillStyle=d;c.fillRect(0,0,w,h);
    c.globalCompositeOperation='screen';
    for(let i=0;i<2900;i++){
      const x=rng()*w,y=492+157*cos(tau*x/w*3+1.4)+43*sin(tau*x/w*7)+(rng()+rng()-1)*173;
      wash(c,x,y,8+82*rng()**3,i%3?'#4c58ad14':'#de7c991a');
    }
    for(let i=0;i<23000;i++){
      const x=rng()*w,y=rng()*748,r=.18+1.7*rng()**6;
      c.fillStyle=i%3?'#e1f2ffad':'#ffc8aaba';c.fillRect(x,y,r,r);
      if(i%71===0){wash(c,x,y,7+5*r,'#70bbffbc');sparkle(c,x,y,3*r+1.9,'#ffedbc');}
    }
    for(let i=0;i<65;i++){
      const x=rng()*w,y=381+rng()*306,k=26+rng()*126,ray=c.createLinearGradient(x,y,x+k,y-k*.64);
      ray.addColorStop(0,'#fffdeccd');ray.addColorStop(1,'#8adcff00');
      c.fillStyle=ray;c.beginPath();c.moveTo(x,y);c.lineTo(x+k,y-k*.64);c.lineTo(x,y+1.1);c.fill();
      wash(c,x,y,6,'#aefcffaf');
    }
  });
  paper.wrapS=T.RepeatWrapping;
  const dome=mesh(sky,new T.SphereGeometry(205,64,48),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{paper:{value:paper},time,pulse,night},
    vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float time,pulse,night;uniform sampler2D paper;varying vec3 dir;
    vec3 silk(float a,float h,float i,vec3 base,vec3 tip){
      float q=a+.045*sin(4.*a+time*.13+i)+.019*cos(9.*a+time*.11);
      float edge=.28+.10*i+.125*sin(5.*q+i+time*.081)+.038*cos(11.*q+1.9*i);
      float v=h-edge;
      float stripes=.59+.14*sin(216.*q+sin(76.*a))+.11*cos(385.*q+1.36*i)+.06*sin(857.*q);
      float curtain=(.56+.44*cos(7.*q+i+time*.073))*stripes;
      float y=v/(.24+.086*sin(13.*q-i)+.15*i);
      vec3 col=mix(base,tip,smoothstep(.03,.76,y));
      col*=smoothstep(-.06,.012,v)*(1.-smoothstep(.04,1.,y));
      col+=base*(.55*exp(-abs(v)*24.)+.57*exp(-abs(v)*137.));
      return col*curtain;
    }
    void main(){vec3 d=normalize(dir);float h=asin(d.y),a=atan(d.x,-d.z);
      vec3 col=texture2D(paper,.5+vec2(a/6.2831853,h/3.141593)).rgb;
      col=mix(col,col*vec3(.22,.37,.72),night*.86);
      if(h>.035){
        vec3 light=silk(a,h,0.,vec3(.08,.88,.61),vec3(.03,.25,.64));
        light+=silk(a,h,1.,vec3(.18,.55,.97),vec3(.69,.18,.75));
        light+=silk(a,h,2.,vec3(.69,.23,.56),vec3(.29,.09,.32));
        col+=light*(.48+.17*night+.34*pulse)*(1.-smoothstep(.76,1.36,h));
      }
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }));dome.renderOrder=-100;
  const disc=paint(1536,1024,c=>{
    planet(c,rng,768,512,271,-.38,'#51adf7');planet(c,rng,266,643,48,.2,'#fdb5ac');
  });
  const sat=mesh(sky,new T.PlaneGeometry(99,66),basic(disc,{transparent:true,depthWrite:false,fog:false}),-32,31,-103);
  sat.lookAt(0,0,0);sat.renderOrder=-6;
  return (cam,t,strike,a)=>{
    const n=step(a,34,71);
    sky.position.copy(cam.position);time.value=t;pulse.value=strike;night.value=n;
    sat.position.set(-32-13*n,31+8*n,-103);sat.scale.setScalar(1+.42*n);sat.lookAt(cam.position);
  };
}

// Layered, torn ridges. Each peak has a dark face, a pale face and a
// branching snow line, with the far ridges melting into the apricot horizon.
export function fjord(stage){
  const rng=random(71590),g=group(stage),verts=[],rgb=[];
  const haze=new T.Color('#868dc3');
  const tri=(a,b,c,k)=>{
    const ink=new T.Color(k);
    for(const v of [a,b,c]){verts.push(...v);rgb.push(...ink.clone().lerp(haze,1-step(v[1],-24,19)).toArray());}
  };
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  for(let j=0;j<3;j++){
    const n=68-14*j,r=138-j*24;
    const [a,b,c,d]=[['#967eb0','#c6a4c1','#ffd5c0','#f4c3c2'],['#66689b','#9394c7','#ffdfd3','#aaaedf'],['#353b72','#50578e','#accdfd','#8395d4']][j];
    for(let i=0;i<n;i++){
      const v=tau*i/n,at=(x,y,z)=>[r*sin(v)+x*cos(v)-z*sin(v),y,r*cos(v)-x*sin(v)-z*cos(v)];
      const y=(.49+.31*Math.abs(sin(v)))*(10+28*rng()**2)-j*3,w=18+21*rng();
      const top=at(rng()*12-6,y,0),l=at(-w,-24,0),m=at(0,-24,21),h=at(w,-24,0);
      // Tessellate both sides of the snow line instead of drawing coplanar caps.
      for(const [start,end,stone,snow] of [[l,m,b,c],[m,h,a,d]]){
        let left=start,seam=mix(top,start,.24);
        for(let k=1;k<=10;k++){
          const right=mix(start,end,k/10),cut=mix(top,right,k===10?.24:.14+rng()**2*.39);
          tri(top,seam,cut,snow);tri(seam,left,cut,stone);tri(cut,left,right,stone);
          seam=cut;left=right;
        }
      }
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  mesh(g,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));
  const time={value:0};
  const lake=mesh(stage,new T.PlaneGeometry(397,430),new T.ShaderMaterial({uniforms:{time},
    vertexShader:`varying vec3 pos;void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 pos;uniform float time;
    void main(){vec2 p=pos.xz;vec2 d=p-cameraPosition.xz;float r=length(d);
      float ripple=sin(p.y*5.+sin(p.x*1.41+time*.71)+time)+.49*sin(16.*p.y+p.x+time);
      float lane=p.x+.37*ripple+2.5*sin(p.y*.071);
      float sheen=.5+.5*cos(p.y*15.+.6*sin(p.x*3.+time)+.3*ripple);
      vec3 c=mix(vec3(.046,.101,.255),vec3(.31,.50,.73),smoothstep(0.,65.,r));
      c+=vec3(.055,.19,.2)*(.6+.5*ripple)*exp(-abs(lane)*.13);
      c+=vec3(.06,.29,.34)*sheen*exp(-abs(lane+2.)*.22);
      c+=vec3(.91,.49,.18)*sheen*exp(-abs(abs(lane)-8.)*.52);
      c=mix(c,vec3(.42,.54,.75),smoothstep(44.,107.,r));gl_FragColor=vec4(c,1.);
    }`
  }),0,-10,-61,-PI/2);
  return (cam,t)=>{g.position.set(cam.position.x*.87,cam.position.y*.39,cam.position.z*.82);time.value=t;lake.position.z=cam.position.z;};
}

// Blue enamel, warm slit windows, a fringe of brass and snow on every roof.
function lanternCity(stage){
  const rng=random(2856),b=workshop(stage,99);
  // One meridian profile shared by all the leading observatories.
  const enamel=new T.LatheGeometry([[1.04,0],[1.03,.137],[.97,.36],[.86,.65],[.68,.91],[.43,1.12],[.22,1.19],[.16,1.34]].map(p=>new T.Vector2(...p)),30);
  const domes=new T.InstancedMesh(enamel,new T.MeshLambertMaterial({flatShading:true}),18);
  stage.add(domes);let count=0;
  function tower(x,y,z,r,hero){
    const wall=rng()<.5?'#273457':'#3c4763',roof=rng()<.5?'!#4675a7':'!#684e7e';
    const band=(col,h,w,d)=>b.add('post',col,x,y+h,z,w,d,w);
    band(wall,(-11-y)/2,r,y+11);
    const levels=hero?4:2;
    for(let k=0;k<levels;k++){
      const h=-k*2.04;
      band('#84564a',h,r+.23,.18);band('#c1d6fb',h+.135,r+.31,.124);
      if(hero){band(navy,h-.156,r+.115,.144);band(edge,h-.215,r+.128,.049);}
      for(let j=0;j<10;j++){
        const a=(j+.5)*tau/10,pt=(height,d)=>[x+d*sin(a),y+height,z+d*cos(a)];
        const lit=rng()<.57||hero&&k===0;
        const color=lit?(k%3?'!#ffb26c':'!#ffdf98'):'!#172446';
        b.add('box',color,...pt(h-1,r*.968),r*.231,1.03,.079,a);
        if(hero){
          b.add('post',color,...pt(h-.526,r*.969),r*.115,.094,r*.115,a,PI/2);
          b.add('box',brass,...pt(h-1,r*.996),.048,1.25,.068,a);
          b.add('box',blue,...pt(h-1.57,r*.976),r*.363,.094,.19,a);
          b.add('box',navy,...pt(h-1,r*.96),r*.29,1.248,.034,a);
          b.add('box',brass,...pt(h-.76,r*1.004),r*.236,.042,.058,a);
          if(lit&&k===0)b.bulb(...pt(h-.81,r*1.035),.027,1.69,'#ef7444');
        }
      }
    }
    if(hero){
      domes.setMatrixAt(count,new T.Matrix4().makeScale(r,r,r).setPosition(x,y+.134,z));
      domes.setColorAt(count++,new T.Color(roof=== '!#4675a7'?'#4885ac':'#815272'));
      band('#b7dafa',r*1.16,.412*r,.134);
    }else{
      b.add('leaf',roof.slice(1),x,y+.04,z,r*1.044,r*1.31,r*1.044);
      b.add('leaf','#b4dcff',x,y+r*.354,z,r*.935,r*.85,r*.935);
    }
    band(blue,r*1.32,.219*r,.64);band(edge,r*1.52,.228*r,.104);
    b.add('cone','#9c5142',x,y+r*2.004,z,r*.241,r*.94,r*.241);
    b.bulb(x,y+2.5*r,z,.108,2.51);
    if(hero){
      band(edge,-.24,r+.12,.091);
      for(let j=0;j<10;j++){
        const a=tau*j/10,at=(u,h)=>[x+sin(a)*u*r,y+h*r,z+cos(a)*u*r];
        const path=[[1.045,.04],[.995,.414],[.87,.716],[.693,.976],[.427,1.184]];
        for(let k=1;k<path.length;k++)b.rod(brass,.033,at(...path[k-1]),at(...path[k]));
        b.add('orb',edge,...at(.977,.46),.083,.194,.091,a,-.3);
        b.add('box',glow,...at(.21,1.32),.092,.31,.076,a);
        b.bulb(...at(1.08,.05),.043,.85);
      }
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<9;i++)tower(side*(10+rng()*4),2+i*.48+rng()*6,-14-i*8.9,1.85+rng()*1.48,true);
    for(let i=0;i<56;i++)tower(side*(19+rng()*52),rng()*19-4,27-rng()*139,1.91+rng()*2.64,false);
  }
  // A succession of arched aqueducts with two chains of pearl lights.
  for(const [z,y,w] of [[-31,-1.8,12],[-52,2.5,14],[-73,4.4,17]]){
    for(const side of [-1,1])for(let i=0;i<26;i++){
      const f=i/26,x=w*(2*f-1),yy=y-6.4+6.4*Math.sin(PI*f),zz=z+side*1.36;
      b.add('box',blue,x,yy-1.22,zz,w/11,2.2,.7,0,0,Math.atan(cos(f*PI)*9.7/w));
      b.add('box','#a47455',x,(yy+y+1)/2,zz,.16,y-yy+1.37,.2);
      b.bulb(x,y+1.5,zz,.067,1.27,'#ff9d4a');
    }
    for(const side of [-1,1])b.add('box',edge,0,y+1.09,z+side*1.52,w*2,.13,.15);
    b.add('box',navy,0,y+.62,z,w*2,1.07,3);b.add('box',ice,0,y+1.24,z,w*2,.23,3.23);
  }
  b.finish();
}
function instrument(stage){
  const g=group(stage,3.9,17.4,-69),wheel=group(g),b=workshop(wheel),tower=workshop(g);
  for(const side of [-1,1]){
    for(const [y,r,h,color] of [[-13,1.6,28,navy],[-5,2.12,.52,ice],[-6,1.91,.41,brass],[0,2.19,.5,edge],[1,1.08,1.64,glow],[2,1.67,.41,ice]]){
      tower.add('post',color,side*10,y,0,r,h,r);
    }
    for(const h of [-12,-10,-8,-6,-4,-2,-.79]){
      tower.add('post',brass,10*side,h,0,1.69,.19,1.69);
      for(let i=0;i<10;i++){
        const a=(i+.5)*tau/10;
        tower.add('box',h===-12?edge:glow,side*10+1.55*sin(a),h-.75,1.55*cos(a),.22,.89,.068,a);
      }
    }
    tower.add('cone','#3d618d',10*side,5,0,1.63,6,1.63);tower.bulb(10*side,8,0,.19,5);
    for(let i=0;i<4;i++)tower.rod(brass,.108,[side*9.6,-6-i*.68,0],[side*(5.7-.6*i),-5,0]);
    tower.bulb(10*side,1,1,.61,6,'#ffae4e');
  }
  tower.finish();
  for(const [r,w,col] of [[6.73,.064,glow],[6.94,.154,brass],[7.66,.14,navy],[7.81,.126,edge],[8.47,.035,glow],[9.09,.028,brass]]){
    mesh(wheel,new T.TorusGeometry(r,w,6,152),new T.MeshBasicMaterial({color:col.slice(1)}));
  }
  for(let i=0;i<144;i++){
    const a=i*tau/144,at=r=>[r*sin(a),r*cos(a),.031];
    b.add('box',i%3?edge:glow,...at(7.34),i%3?.053:.118,i%3?.37:.71,.111,0,0,-a);
    if(i%12===0){
      b.add('orb',brass,...at(8.49),.47,1.12,.31,0,0,-a);
      b.add('orb',glow,...at(8.49),.34,.81,.41,0,0,-a);b.bulb(...at(8.49),.22,4.48);
    }else if(i%3===0)b.bulb(...at(8.47),.082,1.13);
  }
  b.finish();
  const arcs=[];
  for(let k=0;k<3;k++){
    const ring=mesh(g,new T.TorusGeometry(9.44+k*.55,.026,5,148),new T.MeshBasicMaterial({color:beacons[k].color}));
    const sat=group(ring,9.44+k*.55),q=workshop(sat);q.bulb(0,0,0,.21,5,beacons[k].color);q.finish();arcs.push(ring);
  }
  return t=>{
    wheel.rotation.z=.034*t;arcs.forEach((r,i)=>r.rotation.set(.73*sin(.109*t+i),.68*cos(t*.117+i),i*2+t*.29));
  };
}

// Three folds of the paper boat. Keep the deck in world space so a turn of
// the head shows the boat in profile rather than dragging it around like a HUD.
function prow(stage){
  const deck=group(stage),b=workshop(deck);
  const tip=[0,-1.063,-3.1],base=[0,-1.42,-.61];
  // A navigational rose inlaid in the fold, most visible looking down.
  const chart=paint(768,768,(c,w,h)=>{
    const rng=random(1044);c.translate(w/2,h/2);
    for(let j=0;j<660;j++){
      const x=342*(rng()*2-1),y=(rng()*2-1)*342;
      sparkle(c,x,y,1+rng()**5*4,'#9cdaff8f');
    }
    for(const r of [93,105,172,192,198,266,274]){
      c.beginPath();c.arc(0,0,r,0,tau);stroke(c,r===198?'#ffdf96':'#87cde4ad',2.2);
    }
    for(let i=0;i<120;i++){
      c.rotate(tau/120);c.fillStyle='#e8bb6c';c.fillRect(172,-1.1,i%5?7:18,2.2);
      if(i%15===0){sparkle(c,271,0,i%30?17:30,'#ffcf75');sparkle(c,0,0,151,'#ffcc7437');}
    }
    for(const [i,v] of beacons.entries()){
      wash(c,v.x*201,-v.y*201,44,v.color+'b8');sparkle(c,v.x*201,-v.y*201,21,v.color);
      const next=beacons[(i+1)%3];c.beginPath();c.moveTo(v.x*201,-v.y*201);c.lineTo(next.x*201,-next.y*201);stroke(c,'#ffe29c',2.2);
    }
  });
  const slope=Math.atan2(tip[1]-base[1],base[2]-tip[2]);
  mesh(deck,new T.PlaneGeometry(1.62,1.62),basic(chart,{transparent:true,depthWrite:false}),0,-1.267,-1.64,-PI/2+slope);
  for(const s of [-1,1]){
    const rail=[s*1.43,-.83,-.43],crease=[s*.84,-1.3,-1.95],aft=[s*1.29,-.64,1.74];
    for(const [a,c,d,k] of [[base,tip,crease,'#203759'],[rail,tip,crease,'#e49365'],[base,rail,crease,'#337693'],[rail,base,aft,'#1c405e']]){
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([...a,...c,...d],3));
      mesh(deck,geo,new T.MeshBasicMaterial({color:k,side:T.DoubleSide}));
    }
    for(const [a,c] of [[rail,tip],[crease,rail],[base,tip],[rail,aft]])b.rod(edge,.014,a,c);
    for(let j=1;j<10;j++){
      const a=j/10; b.rod(brass,.006,tip,rail.map((v,i)=>v+(crease[i]-v)*a));
    }
    for(let i=0;i<7;i++){
      const q=i/7;
      b.bulb(rail[0]*(1-q),-.822-.234*q,-.43-2.67*q,.013,.23);
    }
  }
  b.rod(brass,.026,tip,[0,-.63,-3.1]);
  b.add('orb','!#87e7f8',0,-.911,-3.1,.105,.138,.094);
  b.bulb(0,-.911,-3.01,.034,.46,'#88edff');b.finish();
  const crown=group(deck,0,-.64,-3.1);
  mesh(crown,new T.TorusGeometry(.184,.012,6,56),new T.MeshBasicMaterial({color:'#ffdc87'}));
  const q=workshop(crown);
  for(let i=0;i<4;i++)q.add('orb',i%2?edge:glow,0,0,0,.045,i%2?.118:.254,.038,0,0,i*PI/4);
  q.bulb(0,0,.04,.026,.27,'#77fffa');q.finish();
  const haloes=[];deck.traverse(m=>{if(m.isPoints){const sizes=m.geometry.attributes.diameter;haloes.push([sizes,sizes.array.slice()]);}});
  return (cam,t,a,strike)=>{
    deck.position.copy(cam.position);deck.rotation.y=-heading(a);deck.rotation.z=.017*sin(t*1.64);
    const k=.18+.82*step(a,2.7,7);deck.scale.setScalar(k);
    for(const [sizes,base] of haloes){
      for(let i=0;i<sizes.count;i++)sizes.setX(i,k*base[i]);
      sizes.needsUpdate=true;
    }
    crown.rotation.z=t*.31+strike*PI;crown.scale.setScalar(1+strike*.46);
  };
}

// A sea of torn pastel cloud banks, each bank made of small translucent washes.
function mist(stage){
  const rng=random(310824),chart=paint(768,256,(c,w,h)=>{
    for(let i=0;i<500;i++){
      const x=(rng()+rng()-1)*316,dy=1-Math.abs(x)/345,y=144-rng()*64*dy,r=(16+rng()*66)*dy;
      wash(c,w/2+x,y,r,i%4?'#cdc0eb31':'#82bcff3b');
    }
    for(let i=0;i<370;i++){
      const x=(rng()+rng()-1)*279,y=128+rng()*57;
      wash(c,w/2+x,y,17+rng()*47,'#6279bd29');
    }
    for(let i=0;i<260;i++){
      const x=(rng()+rng()-1)*251;
      c.fillStyle='#fff2db33';c.fillRect(w/2+x,106+48*Math.abs(x)/300+rng()*32,rng()*43,.41+rng());
    }
  });
  const material=new T.MeshBasicMaterial({map:chart,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.88}),geo=new T.PlaneGeometry(1,1);
  const banks=new T.InstancedMesh(geo,material,106),cards=[];stage.add(banks);
  for(let i=0;i<banks.count;i++){
    const z=-56-rng()*154,x=rng()*174-87,w=21+39*rng(),y=-6+step(-z,66,130)*19+rng()*9;
    const m=new T.Object3D();m.position.set(x,y,z);m.scale.set(w,w*.277,1);
    m.rotation.set(-.37,rng()*1.6-.8,0,'YXZ');m.updateMatrix();cards.push(m);
  }
  cards.sort((a,b)=>a.position.z-b.position.z).forEach((m,i)=>banks.setMatrixAt(i,m.matrix));
}

// Draw a map of the three stars onto a translucent, fan-veined wing. UVs
// deform with the cloth, so the painted veins are always sewn to the rim.
export function silkMap(){
  return paint(1024,512,(c,w,h)=>{
    const rng=random(706),blue=c.createLinearGradient(0,0,0,h);
    for(const [a,k] of [[0,'#ffd57e'],[.03,'#fffcdc'],[.071,'#6bffff'],[.27,'#248bb9'],[.56,'#18336f'],[.91,'#7757ab'],[.985,'#ffb894'],[1,'#fffac4']])blue.addColorStop(a,k);
    c.fillStyle=blue;c.fillRect(0,0,w,h);
    for(const s of [-1,1]){
      c.save();c.translate(w/2,0);c.scale(s,1);
      for(let j=0;j<29;j++){
        const v=j/28,x=22+472*v;
        c.beginPath();c.moveTo(7+v*354,16);c.bezierCurveTo(x*.79,106,x+31,342,x,h);
        stroke(c,j%4?'#9cfeff9b':'#ffedbcd6',j%4?1:2.7);
      }
      for(let j=0;j<470;j++){
        const x=498*rng(),y=rng()*h,r=.49+rng()**4*2.74;
        c.fillStyle='#d4f4ffbd';c.fillRect(x,y,r,r);
      }
      for(let j=0;j<11;j++){
        const x=40+j*41,y=134+77*sin(j*.825)+10*j;
        if(j){c.beginPath();c.moveTo(x-41,124+77*sin((j-1)*.825)+10*j);c.lineTo(x,y);stroke(c,'#ffdf8b',2.68);}
        wash(c,x,y,31,'#ffdb89df');sparkle(c,x,y,11+j%3*7,'#fffbd0');
      }
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(24,h);c.quadraticCurveTo(80+j*61,146+j*13,488,56+31*j);stroke(c,j?'#abffff85':'#ffe69e',j?2:5);
      }
      c.restore();
    }
    wash(c,w/2,h*.41,172,'#3ffbffc9');sparkle(c,w/2,h*.43,66,'#fff1a2');
  });
}
export function ray(parent,ink,detail){
  const g=group(parent),nx=detail?64:24,ny=detail?13:6;
  const geo=new T.PlaneGeometry(1,1,nx,ny),wing=mesh(g,geo,ink),pos=geo.attributes.position;
  wing.frustumCulled=false;
  const b=workshop(g);
  for(const side of [-1,1]){
    b.add('leaf','!#8afcfb',side*.088,.017,.17,.027,.024,.161,side*.21,.2);
    b.bulb(side*.095,.031,.146,.015,.15,'#75fcff');
  }
  b.finish();
  // A continuous gold cord between glints also reads at phone resolution.
  const thread=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:80},()=>new T.Vector3())),
    new T.LineBasicMaterial({color:'#ffdb93',transparent:true,opacity:.84,depthWrite:false}));
  g.add(thread);thread.frustumCulled=false;
  const stream=lights(g,Array.from({length:80},(_,i)=>[0,0,0,(detail?.67:.21)*(1-i/90),i%3?'#80e7ff':'#ffdeb1']));
  stream.frustumCulled=false;const points=stream.geometry.attributes.position;
  const cord=thread.geometry.attributes.position,ribs=[];
  for(let j=0;j<=nx;j++){
    const a=2*j/nx-1,u=Math.abs(a),nose=.27-.28*u+.039*sin(PI*u*2),stern=-.47+.453*u**.72;
    ribs.push([a,u,nose,stern]);
  }
  const flap=t=>{
    for(let j=0;j<=nx;j++){
      const [a,u,nose,stern]=ribs[j],lift=.27*u**1.68*sin(t-2.58*u)+.119*u*u;
      for(let i=0;i<=ny;i++){
        const f=i/ny,z=nose+(stern-nose)*f;
        pos.setXYZ(i*(nx+1)+j,a*(.93+.07*cos(t-u)),lift+.084*sin(f*PI)*(1-u)+.056*f*sin(t-u*5),z-.17*u**3);
      }
    }
    pos.needsUpdate=true;
    for(let j=0;j<80;j++){
      const v=j/80,x=.238*v*sin(v*6-t),y=.056*sin(t)-.16*v*cos(t-v*6),z=-.47-v*.98;
      cord.setXYZ(j,x,y,z);points.setXYZ(j,x+.014*v*sin(j+t),y,z);
    }
    points.needsUpdate=cord.needsUpdate=true;
  };
  return {g,flap};
}
function shoal(stage){
  const cloth=basic(silkMap(),{side:T.DoubleSide}),school=[0,1,2,3,4].map(i=>ray(stage,cloth,i===0));
  const replies=beacons.map(()=>ray(stage,cloth,false));
  return (a,t,cam,echo,fold)=>{
    const k=step(a,29,47),late=step(a,53,76),lift=step(a,41,66);
    for(const [i,m] of school.entries()){
      const side=i%2?1:-1;
      m.g.visible=k>0;if(!m.g.visible)continue;
      const x=32*(1-k)+3.1+3*late+2.3*sin(.29*t),y=24+lift*13+1.16*sin(.56*t);
      m.g.position.set(x+(i?side*(10+2.4*i)+sin(t*.45+i)*3:0),y+(i?i%3*3.2-4:0),-105-.54*(a-29)-21*late-(i?7+2*i:0));
      const drift=step(fold,0,.57);
      m.g.position.x+=drift*(i?side*10:12.4);
      m.g.position.y+=drift*(i?-1.9:3.8);
      const portrait=1-step(cam.aspect,.48,1);
      if(!i)m.g.position.x+=(cam.position.x-m.g.position.x)*.91*portrait*(1-drift);
      m.g.scale.setScalar(k*(i?3.1+.36*i:(11.9-5.71*drift)*(1-.23*portrait)));
      m.g.rotation.set(-.79-.18*late-.14*cos(t*.61+i),-.19+.27*cos(t*.22+i),.15*sin(t*.4+i)-.24,'YXZ');
      m.flap(t*1.71+i*1.72);
    }
    for(const [i,m] of replies.entries()){
      const v=(echo-.16*i)/5.6;m.g.visible=v>=0&&v<=1;if(!m.g.visible)continue;
      const s=i-1,r=sin(v*PI);
      m.g.position.copy(cam.position);m.g.position.x+=s*(.12+7.6*v)+1.24*r*sin(t+i);
      m.g.position.y+=-.71+3.19*r+v*2.6-1.1*s*s*r;m.g.position.z-=3.15+14*v;
      m.g.scale.setScalar((.18+1.36*v)*r);m.g.rotation.set(-.83,-.26*s,cos(v*tau)*.39*s);m.flap(t*4+i);
    }
  };
}

// The first two metres pass through the clear centre of the actual window.
// A cubic rail avoids hard turns; the viewer's look direction stays independent.
const stops=[[0,0,2.31,-4.78],[3,0,2.69,-7.6],[12,-1,6.8,-21.4],[21,-3,11.5,-38],
  [30,1,14,-54],[38,4,17.4,-69],[53,0,25,-94],[64,-4.6,31.45,-113],[nightLength,0,34,-128]];
export function sailPosition(t){
  let n=1;while(n<stops.length-1&&t>stops[n][0])n++;
  const a=stops[n-1],b=stops[n],l=stops[n-2]??a,r=stops[n+1]??b,d=b[0]-a[0],f=(t-a[0])/d;
  return [1,2,3].map(i=>{
    const u=d*(b[i]-l[i])/(b[0]-l[0]),v=n===stops.length-1?0:d*(r[i]-a[i])/(r[0]-a[0]);
    return a[i]+(b[i]-a[i])*f*f*(3-2*f)+f*(1-f)*(u*(1-f)-v*f);
  });
}
const heading=a=>.165*step(a,13,29)*(1-step(a,34,45));
export function auroraPassage(stage){
  const sky=polarSky(stage),valley=fjord(stage),clock=instrument(stage),boat=prow(stage),rays=shoal(stage);
  lanternCity(stage);mist(stage);
  const rng=random(1557),dust=lights(stage,Array.from({length:3540},()=>[rng()*68-34,rng()*58-6,-rng()*181,.026+rng()**4*.189,rng()<.2?'#ffdda5':'#bdf7ff']),45);
  return (s,p,time,reduced,cam)=>{
    const a=s.arc,t=reduced?0:time,[x,y,z]=sailPosition(a);
    const echo=s.signal==null?100:reduced?2.1:time-s.signal,strike=echo<2?sin(PI*echo*.5):0;
    cam.position.set(x,y+.059*sin(t*1.43),z);cam.rotation.set(p.pitch+.049+.165*step(a,16,30)-.167*step(a,31,49),-p.angle-heading(a),0,'YXZ');
    sky(cam,t,strike,a);valley(cam,t);clock(t);boat(cam,t,a,strike);
    rays(a,t,cam,reduced&&s.unfurled?100:echo,s.fold??0);
    dust.position.y=-1.4*sin(t*.39);dust.position.x=sin(t*.35);
  };
}
