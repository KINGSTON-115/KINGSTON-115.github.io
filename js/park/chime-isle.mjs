import * as T from 'three';
import {group,mesh,basic,paint,random,lights,workshop,tau} from './art.mjs';
import {mooredSail} from './ice-optics.mjs';
import {polarSky,fjord,ray,silkMap} from './aurora-passage.mjs';
import {lakeMirror} from './mirror.mjs';
import {bells,islandRadius,limit,paths,pitchWidth,posts} from './wind-song.mjs';

const {sin,cos,PI}=Math,flat=PI/2;
const gold='!#ffc572',rim='!#ffeab0',bronze='#c37a49',ink='#172347',deep='!#1a2044',turquoise='!#66f3f5';
function star(c,x,y,r,fill){
  c.beginPath();for(let j=0;j<8;j++){
    const a=j*PI/4,d=j%2?.21*r:r;c.lineTo(x+sin(a)*d,y+cos(a)*d);
  }
  c.closePath();c.fillStyle=fill;c.fill();
}
function strand(b,color,r,segments,at){
  let from=at(0);
  for(let i=1;i<=segments;i++){
    const to=at(i/segments);b.rod(color,r,from,to);from=to;
  }
}
function pool(scene,stage){
  const time={value:0},pulse={value:0};
  const water=mesh(stage,new T.PlaneGeometry(296,296),new T.ShaderMaterial({
    uniforms:{time,pulse,reflection:{value:null},reflecting:{value:false}},
    vertexShader:`varying vec3 p,screen;void main(){p=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);screen=gl_Position.xyw;}`,
    fragmentShader:`varying vec3 p,screen;uniform float time,pulse;uniform sampler2D reflection;uniform bool reflecting;
    void main(){vec2 q=p.xz;float r=length(q),d=distance(cameraPosition,p);
      float s=sin(q.x*2.31+q.y*4.7+time)+sin(q.x*1.5-q.y*8.6+time*.84)*.53;
      float edge=cos(r*10.+.34*s-time*1.4);float w=sin(21.*q.y+4.*q.x+s*2.+time)+.5*edge;
      float fleck=smoothstep(1.1,1.48,w)*(.4+.38*s);
      vec3 c=mix(vec3(.013,.119,.18),vec3(.035,.055,.18),smoothstep(1.,14.,d));
      if(reflecting){vec2 uv=.5+.5*screen.xy/screen.z*vec2(1.,-1.);
        uv+=vec2(.0021*w,.008*s+.006*w)*smoothstep(.0,.18,1.-uv.y);
        vec3 light=texture2D(reflection,clamp(uv,.001,.999)).rgb;
        c=mix(c,light*vec3(.74,.87,1.),.71-.048*s);}
      float wake=exp(-.75*abs(r-6.))+.7*exp(-.91*abs(length(q-vec2(0.,-12.5))-3.));
      c+=vec3(.04,.81,.95)*((.15+.44*fleck+.14*edge)*wake+.39*fleck+.13*pulse*max(edge,0.));
      c+=vec3(1.,.53,.21)*exp(-2.*abs(abs(q.x)-1.57))*(.12+.17*s+.6*fleck);
      c=mix(c,vec3(.22,.33,.61),smoothstep(27.,91.,d));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }),0,-.44,0,-flat);
  const mirror=lakeMirror(scene,water),view={moving:true};
  function update(renderer,cam,t,lit){
    time.value=t;pulse.value=lit;
    view.moving=!view.pos?.equals(cam.position)||view.zoom!==cam.zoom||view.pulse!==lit;
    view.pos??=new T.Vector3();view.pos.copy(cam.position);view.zoom=cam.zoom;view.pulse=lit;
    mirror(renderer,cam,t,true,view);
  }
  update.dispose=mirror.dispose;return update;
}
function jetty(stage,b,rng){
  const plate=paint(1024,1024,(c,w,h)=>{
    c.fillStyle='#193053';c.fillRect(0,0,w,h);c.translate(w/2,h/2);
    for(let i=0;i<120;i++){
      c.rotate(tau/120);c.strokeStyle=i%5?'#325379':'#d2a068';c.lineWidth=i%5?1:2;
      c.beginPath();c.moveTo(136,0);c.lineTo(490,0);c.stroke();
      c.fillStyle='#ffe199';c.fillRect(456,0,i%5?9:22,2);
      if(i%5===0){
        for(const side of [-1,1]){
          c.beginPath();c.moveTo(0,0);c.lineTo(169,side*22);c.lineTo(i%15?323:433,0);c.closePath();
          c.fillStyle=side>0?'#54799a':'#2b4a73';c.fill();c.stroke();
        }
        star(c,388,0,10,'#ffe9ac');
      }
    }
    for(const r of [114,121,222,322,337,427,450,478,484,501]){
      c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=r%2?'#ffda84':'#71cee0';c.lineWidth=r===478?5:1.7;c.stroke();
    }
  });
  const tile=basic(plate);
  for(const [z,r] of [[0,islandRadius],[-12.5,2.96]]){
    b.add('circle',ink,0,-.42,z,r,.82,r);
    for(const [y,col] of [[-.079,gold],[-.18,bronze],[-.34,turquoise]])b.add('circle',col,0,y,z,r+.026,.048,r+.026);
    mesh(stage,new T.CircleGeometry(r,96),tile,0,.006,z,-flat);
  }
  function lantern(x,z,h){
    b.add('post',ink,x,h*.5-.29,z,.084,h+.62,.084);
    for(const y of [.04,h-.1,h+.04,h+.45])b.add('post',bronze,x,y,z,.13,.067,.13);
    b.add('post','!#ffe2a2',x,h+.244,z,.107,.398,.107);b.add('cone',ink,x,h+.559,z,.21,.18,.21);
    b.bulb(x,h+.66,z,.042,.55);b.bulb(x,h+.227,z,.075,2.46,'#ff9334');
    for(const d of [-1,1])b.add('post',bronze,x+d*.089,h+.243,z+.071,.012,.41,.012);
  }
  for(const [sign,begin,end,w] of paths){
    const n=(end-begin)*3;
    for(let i=0;i<n;i++){
      const z=sign*(begin+(i+.5)/3);
      b.add('box',['#89504d','#693f4a','#824d4d','#774054'][i%4],0,-.128,z,w*2,.229,.319);
      for(let j=0;j<5;j++)b.add('box','#af6c55',rng()*w-w*.5,-.012,z+.25*rng()-.125,rng()*w,.002,.009);
      for(const s of [-1,1])b.add('post',gold,s*(w-.224),-.007,z,.027,.016,.027);
    }
    for(const d of [-1,1]){
      for(const [x,y,h,col] of [[w,-.12,.32,ink],[w-.05,.041,.046,gold],[w-.36,-.004,.017,bronze]])
        b.add('box',col,d*x,y,sign*(begin+end)/2,.072,h,end-begin);
      let last;
      for(let j=0;j<=(sign===1?4:1);j++){
        const z=sign*(6.22+j*2.54);lantern(w*d,z,.61);
        if(last)strand(b,gold,.014,12,u=>[w*d,.51-.183*sin(PI*u),last+(z-last)*u]);
        last=z;
      }
    }
  }
  for(const side of [-1,1])for(const a of [.57,1,1.46,1.98,2.51])lantern(side*5.67*sin(a),5.67*cos(a),.57);
  for(const side of [-1,1])lantern(2.79*side,-12.62,.5);
  for(let j=0;j<760;j++){
    const a=tau*rng(),r=Math.sqrt(rng())*5.6,x=r*sin(a),z=r*cos(a);
    if(Math.abs(x)<1.37||rng()>.12+.9*(r/5.6)**8)continue;
    b.add('orb',j%2?'!#ffc6ce':'!#e28fb1',x,.016,z,.038,.007,.076,r*17);
  }
}
// Stained glass stitched into eight concave petals. The starburst on the
// underside echoes the radial inlay in the floor directly below it.
function pavilion(stage,b){
  const glass=paint(512,512,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    for(const [y,k] of [[0,'#307a96'],[.22,'#163361'],[.69,'#257082'],[.91,'#65e1d5'],[1,'#f2b474']])grad.addColorStop(y,k);
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<15;i++){
      c.beginPath();c.moveTo(256,0);c.lineTo(i*w/14,h);c.strokeStyle='#ffefbb55';c.lineWidth=1.5;c.stroke();
    }
    for(const s of [-1,1]){
      c.save();c.translate(256,0);c.scale(s,1);
      for(const j of [0,19,58,94]){
        c.beginPath();c.moveTo(0,59+j);c.bezierCurveTo(1,299,184,434-j,256,452-j);c.strokeStyle='#ffdb93';c.lineWidth=j===19?5:2;c.stroke();
      }
      for(let i=0;i<8;i++)star(c,i*34,467-133*cos(i*.21),i%2?7:17,'#ffecab');
      c.restore();
    }
    star(c,256,263,51,'#fbeab4');c.fillStyle='#ffd491';c.fillRect(0,488,w,8);
  });
  const point=(u,v)=>{
    const a=(u+.5)*tau/8,crest=.5+.5*cos(tau*u),r=.08+v*(4.35+.68*crest*v**3);
    const y=3.81+2.55*(1-v)**2.5+.65*crest*v**4;
    return [r*sin(a),y,r*cos(a)];
  };
  const geo=new T.PlaneGeometry(1,1,192,24),pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++){
    const u=8*uv.getX(i),v=1-uv.getY(i);pos.setXYZ(i,...point(u,v));uv.setX(i,u);
  }
  glass.wrapS=T.RepeatWrapping;
  mesh(stage,geo,basic(glass,{side:T.DoubleSide}));
  for(let j=0;j<8;j++){
    strand(b,rim,.033,18,u=>point(j,u));strand(b,gold,.024,18,u=>point(j+.5,u));
    strand(b,bronze,.083,24,u=>point(j+u,1));strand(b,gold,.042,24,u=>point(j+u,.963));
    for(let k=0;k<8;k++){
      const [x,y,z]=point(j+k/8,1),d=k?.23+.46*(1+cos(k*PI/4)):.99;
      b.rod(gold,.009,[x,y,z],[x,y-d,z]);b.add('orb',k%2?rim:turquoise,x,y-d,z,.058,.18,.058);
      if(k%2===0)b.bulb(x,y-d,z,.042,1.37,k?'#ffaa39':'#64faff');
    }
  }
  for(const [x,z] of posts){
    b.add('post',ink,x,1.97,z,.139,3.94,.139);
    for(const y of [.06,.34,.46,2.76,3.24,3.44,3.67])b.add('post',y===.34?bronze:gold,x,y,z,.221,.073,.221);
    b.add('post',turquoise,x,1.55,z+.133,.017,2.04,.017);
    for(const d of [-1,1])strand(b,bronze,.06,16,u=>[x*(1-.36*u*u),2.63+1.17*(2*u-u*u),z+d*u*u]);
  }
  for(const [r,y,k] of [[1.18,3.42,gold],[1.33,3.56,bronze],[2.03,3.64,gold],[2.11,3.72,rim]])
    strand(b,k,.033,60,u=>[r*sin(u*tau),y,r*cos(u*tau)]);
  b.add('cone',gold,0,6.34,0,.46,1.03,.46);b.add('post',rim,0,7.21,0,.027,1.73,.027);
  strand(b,gold,.049,52,u=>[.65*cos(tau*u),7.26+.65*sin(tau*u),0]);
  for(const d of [-1,1])b.add('orb',rim,0,7.26,0,.084,.71,.081,0,0,d*PI/4);
  b.bulb(0,7.26,0,.186,4.5,'#ffcb60');b.bulb(0,8.15,0,.061,1.3);
}
// Build a trailing raceme on paper, then hang individual curtains at different
// depths along the branches. No sprite ever turns to face the visitor.
function flowers(stage,b){
  const rng=random(93338),map=paint(512,768,(c,w)=>{
    for(let i=0;i<23;i++){
      const x=58+i*18,u=(x-256)/198,top=32+122*u*u+29*cos(i*.47)+66*rng()**2;
      const y=top+76+123*rng(),len=(.41+.59*rng())*(1-Math.abs(u)*.58)*424;
      c.strokeStyle='#f3a8bc92';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+len);c.stroke();
      for(let j=0;j<94;j++){
        const u=j/93,px=x+(rng()-.5)*65*(1-u)+9*sin(u*6+x),py=y+len*u;
        c.beginPath();c.ellipse(px,py,3+rng()*5,(4+13*rng())*(1-.37*u),.82*cos(j),0,tau);
        c.fillStyle=['#762967','#b34387','#e273b3','#ffc1d1','#ffddda'][Math.min(4,Math.floor(3.5*u+rng()*1.8))];c.fill();
      }
      for(let j=0;j<202;j++){
        const u=rng(),px=x+(rng()-.5)*83,py=top+u*(y-top+8)+13*sin(j*29);
        c.fillStyle=['#ffd5d2','#ffabbd','#ef79a7','#c45090','#922e77'][Math.min(4,Math.floor(3.3*u+rng()*1.67))];
        c.beginPath();c.ellipse(px,py,3+rng()*6,5+12*rng(),j,0,tau);c.fill();
      }
    }
  });
  const cards=[],m=new T.Object3D();
  function branch(a,d,r){
    const bow=rng()-.5;
    const arc=u=>a.map((v,i)=>v+u*(d[i]-v)+sin(PI*u)*(i===0?bow:i===1?-.21:.074));
    strand(b,'#4c2745',r,5,arc);
    for(let i=1;i<=5;i++)b.add('leaf','#4c2745',...arc(i/5),r*1.08,r*1.08,r*1.08);
    strand(b,'#a85465',r*.25,5,u=>arc(u).map((v,i)=>v+(i===1?.84*r:0)));
  }
  for(const [x,z,k] of [[-8,-1,1.22],[8.6,2,.94],[6.55,-7.5,.72],[-5.5,10.4,.69],[5.7,11.8,.77],[-12,-18,.77],[9,-21,.62],[-10,22,1.18]]){
    const side=Math.sign(x),at=(dx,y,dz)=>[x+side*k*dx,k*y,z+k*dz];
    for(let i=0;i<22;i++){
      const a=tau*rng(),r=rng()*2.71,v=at(r*cos(a),-.59,r*sin(a));
      b.add('leaf',i%2?'#42486c':ink,...v,.64*k,(1.32-.24*r)*k,1.11*k,a);
      b.add('leaf','#93bedf',v[0],v[1]+.41*k,v[2],.68*k,(.94-.19*r)*k,1.14*k,a);
    }
    const elbow=at(.49,1.54,.06),root=at(0,-.17,0),fork=at(-.21,2.62,.14);
    branch(root,elbow,.38*k);branch(elbow,fork,.31*k);
    for(let j=0;j<16;j++){
      const a=2.4*j,r=(1.1+rng()*2.18),h=6-r*.81+rng()*1.72;
      const knuckle=at(r*cos(a)*.69,h-.94,r*sin(a)*.72),tip=at(r*cos(a),h,r*sin(a));
      branch(j%4?fork:elbow,knuckle,.108*k);branch(knuckle,tip,.063*k);
      for(let i=0;i<2;i++){
        const w=(2.14+rng()*1.32)*k;
        m.position.set(tip[0],tip[1]-.59*k,tip[2]);m.rotation.set(.17*cos(j),a+i*1.57,.21*sin(i+j));m.scale.set(w,w*1.31,1);m.updateMatrix();cards.push(m.matrix.clone());
      }
      if(j%3===0){
        const [x,y,z]=tip,h=y-k*(1+rng()*2.6);
        b.rod(gold,.007,[x,y,z],[x,h,z]);b.add('orb',rim,x,h,z,.085,.26,.085);b.bulb(x,h,z,.053,1.11);
      }
    }
  }
  const tree=new T.InstancedMesh(new T.PlaneGeometry(1,1),basic(map,{side:T.DoubleSide,alphaTest:.44}),cards.length);
  cards.forEach((m,i)=>tree.setMatrixAt(i,m));stage.add(tree);
  for(let i=0;i<350;i++){
    const x=(rng()-.5)*41,z=(rng()-.5)*47,r=.08+.22*rng();
    if(Math.hypot(x,z)<6.6||Math.abs(x)<2.4||Math.abs(x)>5&&rng()>.43)continue;
    b.add('post','#175862',x,-.446,z,r*1.23,.05,r);
    for(let j=0;j<7;j++){
      const a=j*tau/7;
      b.add('orb',i%3?'!#83d9e9':'!#ffbfdf',x+r*.52*sin(a),-.39+r*.22,z+r*.52*cos(a),r*.41,r*.27,r*.65,a,-.57);
    }
    b.bulb(x,-.41+r*.59,z,.023,r*5.2,'#ffd582');
  }
}
function flotilla(stage,b,rng){
  for(let i=0;i<345;i++){
    const a=rng()*tau,r=20+32*rng(),x=r*cos(a),z=r*sin(a),f=i<108;
    if(!f&&Math.abs(x)<9&&Math.abs(z)<27)continue;
    const h=f?-.22:.85+16*rng()**2,s=f?.232:.105+.16*rng();
    b.add('box',deep,x,h-.9*s,z,s*1.63,s*.28,s*1.63,a);
    b.add('box',i%4?'!#ffae5e':turquoise,x,h,z,s,1.62*s,s,a);
    b.add('box',rim,x,h-.31*s,z,s*1.04,.71*s,s*1.04,a);
    b.bulb(x,h,z,s*.29,12*s,i%4?'#ff7627':'#78fcff');
    if(f)for(let j=0;j<9;j++)b.add('box',i%4?gold:turquoise,x,-.434,z+.152*j,.25*rng()+.082,.009,.051*rng(),a*.05);
  }
  const cloth=basic(silkMap(),{side:T.DoubleSide}),rays=[0,1,2].map(i=>ray(stage,cloth,!i));
  return (t,pulse)=>{
    for(const [i,{g,flap}] of rays.entries()){
      const a=t*.166+i*1.7;
      g.position.set((i?9:2)*cos(a)+3*sin(a*.51),6.03+1.18*sin(a*2)-1.22*i,-27+2.73*sin(a+i)-3*i);
      g.rotation.set(-.87+.18*sin(a),.2*sin(a),-.18+.26*cos(a),'YXZ');g.scale.setScalar(i?2.36:7.04);
      flap(t*1.39+i*1.7+pulse*.21);
    }
  };
}
// The enamel scrolls, window stars and gilt numeral are drawn onto the actual
// turned brass and glass, not a flat keyboard laid over the canvas.
function bellJar(i,color){
  const chart=paint(1024,512,(c,w,h)=>{
    const tint=c.createLinearGradient(0,0,0,h);
    for(const [v,k] of [[0,'#fff1bc'],[.12,color],[.39,'#386196'],[.65,'#1f3963'],[.9,color],[1,'#f1fdfc']])tint.addColorStop(v,k);
    c.fillStyle=tint;c.fillRect(0,0,w,h);
    for(let j=0;j<16;j++){
      const x=j*64;
      c.strokeStyle='#fff1bfba';c.lineWidth=2;c.beginPath();c.moveTo(x,24);c.bezierCurveTo(x+91,159,x-80,358,x,496);c.stroke();
      c.fillStyle='#faffff1a';c.fillRect(x+12,12,9,471);star(c,x,152,16,'#ffe8b2');star(c,x,407,22,'#fff7c7');
    }
    for(const y of [57,61,105,114,434,441,479]){c.fillStyle='#ffdf92';c.fillRect(0,y,w,3);}
    for(const x of [0,512,1024]){
      c.fillStyle='#152d52';c.beginPath();c.ellipse(x,268,66,64,0,0,tau);c.fill();c.strokeStyle='#ffdf96';c.lineWidth=3;c.stroke();
      c.fillStyle='#fff6cd';c.font='italic bold 82px Georgia,serif';c.textAlign='center';c.fillText(i+1,x,295);
      for(const y of [194,342])star(c,x,y,19,'#ffe59c');
    }
  });
  const profile=[[.327,-.33],[.328,-.304],[.264,-.263],[.234,-.141],[.226,.11],[.211,.213],[.174,.288],[.108,.331],[.07,.342]];
  const shape=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48);
  // Equal distances on the enamel, rather than equal bands per lathe segment.
  const {position,uv}=shape.attributes;
  for(let j=0;j<uv.count;j++)uv.setY(j,(position.getY(j)+.33)/.672);
  return [shape,basic(chart,{side:T.DoubleSide})];
}
function carillon(stage,b){
  for(const side of [-1,1]){
    const x=side*2.21;
    b.add('post',ink,x,1.53,0,.114,3.06,.114);
    for(const y of [.12,.36,1.21,2.68,2.94])b.add('post',gold,x,y,0,.16,.055,.16);
    b.add('orb',turquoise,x,3.13,0,.125,.26,.125);b.bulb(x,3.17,0,.066,1.76);
  }
  for(const [h,k,r] of [[2.81,bronze,.053],[2.91,gold,.023],[3.05,rim,.012]])
    strand(b,k,r,44,u=>[(u-.5)*4.52,h+.34*sin(u*PI),0]);
  const pieces=bells.map(({color},i)=>{
    const x=(i-2)*pitchWidth,y=1.83+.146*Math.abs(i-2),g=group(stage,x,y,0),m=workshop(g);
    b.rod(gold,.009,[x,y+.34,0],[x,2.91+.34*cos(x*.694),0]);b.add('orb',rim,x,y+.553,0,.051,.101,.051);
    const jar=mesh(g,...bellJar(i,color));
    jar.rotation.y=-Math.atan2(x,2.56);
    for(const [r,h,k] of [[.334,-.32,gold],[.254,-.24,bronze],[.154,.298,gold],[.076,.386,rim]])m.add('post',k,0,h,0,r,.03,r);
    m.rod(rim,.008,[0,-.344,0],[0,-.897,0]);m.add('orb','!'+color,0,-.444,0,.071,.119,.071);
    for(const s of [-1,1])m.add('orb',gold,0,-.818,0,.016,.178,.021,0,0,s*PI/4);
    for(let j=0;j<8;j++){
      const a=j*PI/4,at=(u,r,h)=>[sin(a+u*PI/4)*r,h,cos(a+u*PI/4)*r];
      strand(m,rim,.0045,7,u=>at(u,.23,.148+.066*sin(PI*u)));
      strand(m,gold,.005,7,u=>at(u,.244,-.22+.052*sin(PI*u)));
      m.add('orb','!'+color,...at(0,.235,.115),.013,.032,.013);
    }
    m.add('orb','!'+color,0,-.82,0,.072,.191,.06);m.bulb(0,-.82,.03,.032,.62,color);m.finish();
    const halo=lights(g,[[0,0,.38,2.1,color],[0,-.816,0,1.85,color]]);
    const ring=mesh(g,new T.RingGeometry(.31,.321,56),new T.MeshBasicMaterial({color,side:T.DoubleSide,depthWrite:false,transparent:true}),0,-.25,0,-flat);
    return {g,halo,ring};
  });
  return (w,t,reduced)=>{
    let pulse=0;
    for(const [i,{g,halo,ring}] of pieces.entries()){
      const age=w.age-(w.last[i]??-20),power=Math.max(0,1-age/1.53);
      g.rotation.z=reduced?0:.019*sin(t*1.6+i)+power*.148*sin(age*13);
      halo.visible=power>.02;halo.scale.setScalar(1+power*.13);
      ring.visible=!reduced&&power>0;ring.scale.setScalar(1+2.22*(1-power));ring.material.opacity=power*.9;
      pulse=Math.max(pulse,power);
    }
    return reduced?0:pulse;
  };
}
// The five pitches also have five places on the lake. A replay launches
// one comet for each note; its wake is reflected with the bird and mountains.
function lakeScore(stage){
  const length=38,points=[],colors=[];
  for(let i=0;i<limit;i++)for(let j=0;j<length;j++){
    points.push([0,0,0,(j===0?2.73:.69)*(1-j/length),'#ffddaf']);
  }
  const stream=lights(stage,points),pos=stream.geometry.attributes.position,tint=stream.geometry.attributes.ink;
  for(const b of bells)colors.push(new T.Color(b.color).convertLinearToSRGB());
  stream.frustumCulled=false;
  return (w,reduced)=>{
    stream.visible=w.glints.length>0&&w.age-w.glints.at(-1)<3.45;if(!stream.visible)return;
    for(let i=0;i<limit;i++){
      const age=w.age-(w.glints[i]??-10),k=w.performance?.[i]?.[0]??0;
      for(let j=0;j<length;j++){
        const n=i*length+j,u=((reduced?1.55:age)-.019*j)/2.66;
        if(age>3.45||u<0||u>1){pos.setXYZ(n,0,-7,-18);continue;}
        const v=sin(PI*u),x=(k-2)*2.76+.83*cos(i*5)*v;
        pos.setXYZ(n,x+sin(6*u+i)*.41,v*(3.83+.69*k)-.36,-20-12*u-.52*sin(i*4));
        const c=colors[k];tint.setXYZ(n,c.r,c.g,c.b);
      }
    }
    pos.needsUpdate=tint.needsUpdate=true;
  };
}
export function chimeIsle(scene,stage){
  stage.add(new T.HemisphereLight('#ffe5ee','#c588ae',1.62));
  const moon=new T.DirectionalLight('#b1ebff',1.59);moon.position.set(-3,6,-7);stage.add(moon);
  const light=new T.PointLight('#ffba71',37,13);light.position.set(0,3,3.62);stage.add(light);
  const sky=polarSky(stage),valley=fjord(stage),water=pool(scene,stage),b=workshop(stage),rng=random(3294);
  jetty(stage,b,rng);pavilion(stage,b);flowers(stage,b);
  const comets=lakeScore(stage),boat=mooredSail(stage),sails=flotilla(stage,b,rng),ring=carillon(stage,b);b.finish();
  const dust=lights(stage,Array.from({length:1460},()=>[rng()*32-16,rng()*11-.4,rng()*48-24,.028+.16*rng()**4,rng()<.45?'#ffdeac':'#bfeeff']),30);
  function draw(ship,time,reduced,renderer,cam){
    const t=reduced?0:time,lit=ring(ship.wind,t,reduced);
    dust.position.y=.48*sin(t*.44);dust.position.x=1.2*cos(t*.25);
    comets(ship.wind,reduced);boat(t);sky(cam,t,lit,76);valley(cam,t);sails(t,lit);water(renderer,cam,t,lit);
  }
  draw.dispose=water.dispose;return draw;
}
