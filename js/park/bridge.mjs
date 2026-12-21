import * as T from 'three';
import {mesh,group,workshop,paint,basic,random,tau,lights,sign,updateSign} from './art.mjs';
import {hoop,oval} from './king.mjs';
import {die} from './boarding-pass.mjs';
import {excursions} from './excursions.mjs';
import {ports,orbit,crossing,destination} from './king-route.mjs';

const brass='#d78a2d',gold='#ffc856',light='#ffdb88',iron='#352239',red='#d84939',cyan='!#7ef9f3';
// Streaks are outside the glass. Keep the wheel, camera and instruments still
// so that the visitor can look around and can stop a crossing at any time.
function firmament(g){
  const rng=random(716),sky=paint(2048,1024,(c,w,h)=>{
    c.fillStyle='#090e27';c.fillRect(0,0,w,h);
    for(let i=0;i<560;i++){
      const x=rng()*w,y=416+Math.sin(x*tau/w*2)*111+(rng()-.5)*117,r=6+rng()**2*152;
      const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,['#b7537333','#3c4da136','#fea37630','#8665c134'][i%4]);grad.addColorStop(1,'#140d3500');
      c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let i=0;i<5000;i++){
      const x=rng()*w,y=rng()*h,s=.2+1.34*rng()**5;
      c.fillStyle=['#fff7dd','#d6edff','#b7d6ff','#ffd4d3'][i%4];c.fillRect(x,y,s,s);
      if(i%35===0){c.fillStyle='#fff0dc98';c.fillRect(x-3,y,7,.45);c.fillRect(x,y-3,.5,7);}
    }
  });
  const skybox=mesh(g,new T.SphereGeometry(145,64,40),basic(sky,{side:T.BackSide}));
  const dots=lights(g,Array.from({length:430},()=>[rng()*130-65,rng()*50-8,rng()*110-70,.6+4*rng()**6,'#fff1d8']));
  const planet=group(g,5,9.13,-49),surface=new T.ShaderMaterial({
    uniforms:{ink:{value:new T.Color()},clock:{value:0},kind:{value:0}},
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;uniform float clock,kind;uniform vec3 ink;
    float hash(vec3 v){v=fract(v*.1031);v+=dot(v,v.yxz+33.33);return fract((v.x+v.y)*v.z);}
    float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec3 d=vec3(0,1,0);
      return mix(mix(mix(hash(i),hash(i+d.yxx),f.x),mix(hash(i+d),hash(i+d.yyx),f.x),f.y),
        mix(mix(hash(i+d.xxy),hash(i+d.yxy),f.x),mix(hash(i+d.xyy),hash(i+1.),f.x),f.y),f.z);}
    void main(){vec3 n=normalize(p),a=n*3.6+kind+vec3(clock*.01,0.,0.);
      float h=noise(a)*.64+noise(a*2.8)*.22+noise(a*8.)*.11+noise(a*21.)*.03;
      vec3 color=mix(ink*.42,ink*1.2,smoothstep(.31,.55,h));
      if(kind<.5)color=mix(vec3(.013,.18,.52),mix(vec3(.23,.63,.35),vec3(.8,.69,.36),h),smoothstep(.49,.52,h));
      float cloud=noise(vec3(1.,2.9,1.)*a*1.7+h*3.)*.73+noise(a*10.)*.27;
      color=mix(color,vec3(.97,.94,1.),smoothstep(.57,.74,cloud)*.81);
      float l=dot(n,normalize(vec3(-.86,.68,.33)));float rim=1.-abs(dot(n,normalize(vec3(-.16,-.2,1.))));
      color=mix(vec3(.045,.023,.11),color,.045+.91*smoothstep(-.22,.57,l));
      gl_FragColor=vec4(color+pow(rim,3.)*mix(ink,vec3(1.),.5)*(.18+max(l,0.)),1.);
      #include <colorspace_fragment>
    }`});
  mesh(planet,new T.SphereGeometry(1,72,48),surface);
  const halo=mesh(planet,new T.RingGeometry(1.19,1.58,96),new T.MeshBasicMaterial({color:'#ffdb9e',transparent:true,opacity:.43,side:T.DoubleSide}),0,0,0,1.1);
  halo.rotation.order='ZXY';halo.rotation.z=.3;
  const streaks=group(g),b=workshop(streaks);
  for(let i=0;i<530;i++){
    const a=rng()*tau,r=8+rng()*39;
    b.add('box',['!#fefdcd','!#73cffa','!#e7c4ff'][i%3],Math.cos(a)*r,1.6+Math.sin(a)*r,4-65*rng(),.036,.038,5+rng()*19);
  }
  b.finish();
  return (s,t,u,speed)=>{
    const index=ports.indexOf(destination(s));
    surface.uniforms.ink.value.set(destination(s).ink);surface.uniforms.clock.value=t;surface.uniforms.kind.value=index<0?7:index;
    halo.visible=index<0||index>=4;halo.rotation.z=index<0?1.37:.3;
    halo.material.color.set(index<0?'#a3f6ff':'#ffdb9e');
    planet.scale.setScalar(7.85-5*Math.sin(Math.PI*u)+29*u**5);
    planet.position.y=9.13+.45*Math.sin(t*.23);skybox.rotation.y=.09+.003*t;dots.rotation.y=-.012*t;
    streaks.visible=speed>.01;streaks.scale.z=speed;streaks.position.z=-58*(1-speed)+u*10;
  };
}
function cabin(g){
  const b=workshop(g);
  g.add(new T.HemisphereLight('#fff0dc','#cc7979',1.51));
  const key=new T.DirectionalLight('#fff1c5',2.2);key.position.set(-5,7,-6);g.add(key);
  const glow=new T.PointLight('#ff9948',16,9);glow.position.set(1.4,3.7,-.32);g.add(glow);
  const panel=new T.PointLight('#81edfe',3,3.3);panel.position.set(-1,1.54,-2.88);g.add(panel);
  b.add('circle',iron,0,-.149,0,5.15,.28,5.15);
  const floor=paint(1024,1024,(c,w,h)=>{
    c.translate(w/2,h/2);
    const glow=c.createRadialGradient(4,-190,0,0,0,512);
    glow.addColorStop(0,'#865641');glow.addColorStop(.55,'#593844');glow.addColorStop(1,'#231930');c.fillStyle=glow;c.fillRect(-512,-512,w,h);
    for(const r of [92,148,154,215,321,326,416,488]){
      c.strokeStyle=r%2?'#281e2d':'#c89058';c.lineWidth=r%2?5:2;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    }
    for(let j=0;j<40;j++){
      c.rotate(tau/40);c.fillStyle='#e5ae62';c.fillRect(-2,286,4,17);c.fillRect(-3,159,6,6);
      c.fillStyle='#311f2a';c.fillRect(-1,327,2,176);
    }
    c.translate(0,-69);const pool=c.createRadialGradient(0,0,8,0,0,147);pool.addColorStop(0,'#0c0817ee');pool.addColorStop(1,'#11071500');c.fillStyle=pool;c.fillRect(-148,-148,296,296);
  });
  mesh(g,new T.CircleGeometry(5.16,72),basic(floor),0,0,0,-Math.PI/2);
  for(let i=0;i<40;i++){
    const a=i*tau/40,x=Math.sin(a),z=Math.cos(a);
    b.add('box',iron,4.986*x,.61,4.986*z,.806,1.32,.34,a);
    b.add('box',i%2?brass:'#bb6e2b',4.798*x,.56,4.798*z,.73,.86,.107,a);
    b.add('box',gold,4.71*x,1.18,4.71*z,.733,.277,.372,a);
    b.add('box',i%3?'!#ffe28c':cyan,4.543*x,1.131,4.543*z,.58,.038,.049,a);
    if(z>-.39){
      b.add('box',iron,5.025*x,2.8,5.025*z,.81,3.2,.2,a);
      b.add('box',i%3?'#784238':'#995132',4.87*x,2.8,4.87*z,.735,3.16,.135,a);
      for(let j=0;j<12;j++)b.add('box',j===11?gold:'#482234',4.776*x,3.2+.05*j,4.776*z,.487,.033,.061,a);
      if(i%4===0)b.add('box','!#ffd77a',4.745*x,2.3,4.745*z,.054,1.33,.035,a);
    }
  }
  // The front is one curved, open field of glass. Frames sit at the edges,
  // outside the captain's sightline. The rear bulkhead leaves a walking aisle.
  for(const [y,r,t,color] of [[1.35,4.79,.125,brass],[1.436,4.77,.041,light],[4.27,4.85,.17,iron],[4.157,4.784,.06,gold],[4.41,4.34,.12,brass],[4.47,3.89,.06,light]])hoop(g,color,0,y,0,r,t,Math.PI/2);
  for(const sign of [-1,1]){
    b.rod(brass,.192,[4.3*sign,1.37,-1.95],[3.32*sign,4.26,-3.21]);
    b.rod(light,.044,[4.18*sign,1.37,-1.87],[3.19*sign,4.26,-3.16]);
  }
  b.add('circle',iron,0,4.56,0,5.18,.29,5.18);
  b.add('circle',brass,0,4.36,0,1.83,.124,1.83);b.add('circle','!#ffdb8a',0,4.26,0,1.52,.12,1.52);
  for(const [r,z,color] of [[1.48,4.77,iron],[1.31,4.72,gold],[1.21,4.63,iron],[1.109,4.57,'#783635'],[.48,4.48,brass],[.422,4.42,'!#387687']])
    b.add('circle',color,0,1.436,z,r,.097,r,0,Math.PI/2);
  for(let i=0;i<22;i++)b.add('post',light,1.383*Math.sin(tau*i/22),1.436+1.383*Math.cos(tau*i/22),4.669,.04,.096,.04,0,Math.PI/2);
  for(const s of [-1,1]){
    b.add('box',iron,s*2.3,.41,3.392,1.94,.78,.924,-s*.63);
    b.add('box','#913036',s*2.3,.868,3.392,1.96,.24,.945,-s*.63);
    b.add('box','#62233a',s*2.559,1.341,3.73,2,.95,.23,-s*.63);
  }
  b.finish();
}
function instruments(g,log,stamps){
  const b=workshop(g),wheel=group(g,0,1.34,-1.685),spokes=workshop(wheel);
  b.add('circle',iron,0,.432,-2.675,.83,.847,.83);
  for(const [h,r,col] of [[.809,1,iron],[.887,.98,light],[.96,.927,brass],[1.019,.83,iron],[1.045,.764,cyan]])
    b.add('circle',col,0,h,-2.675,r,.097,r);
  hoop(wheel,brass,0,0,0,.389,.053);hoop(wheel,light,0,0,.029,.384,.016);
  for(let i=0;i<8;i++){
    const x=Math.sin(i*tau/8),y=Math.cos(i*tau/8);
    spokes.rod(gold,.027,[0,0,0],[x*.55,y*.55,0]);
    spokes.add('leaf',red,x*.565,y*.565,0,.051,.051,.051);
  }
  spokes.add('circle',iron,0,0,0,.118,.153,.118,0,Math.PI/2);spokes.add('post',gold,0,0,.084,.085,.077,.085,0,Math.PI/2);spokes.finish();
  b.rod(iron,.084,[0,1.34,-1.79],[0,1.022,-2.45]);
  // A proper raised pilot's chair, a shell back and a tiny inlaid crown.
  for(const [y,r,h,col] of [[.068,.674,.13,iron],[.17,.56,.092,brass],[.356,.19,.41,iron],[.57,.556,.13,gold]])
    b.add('circle',col,0,y,-.68,r,h,r);
  oval(g,'#802437',0,.694,-.664,.536,.151,.517);
  oval(g,brass,0,1.115,-.267,.576,.56,.145);oval(g,'#812c31',0,1.122,-.35,.543,.51,.147);
  for(const i of [-1,0,1])b.rod(iron,.037,[.131*i,1.025,-.119],[.21*i,1.237+.081*(1-Math.abs(i)),-.132]);
  b.add('box',iron,0,1.002,-.123,.337,.056,.032);
  for(const s of [-1,1]){
    b.add('box',iron,s*.513,.95,-.671,.145,.125,.628);b.add('box',gold,s*.513,1.023,-.668,.148,.023,.532);
    b.rod(iron,.024,[s*.615,1.075,-2.58],[s*.611,1.42,-2.49]);oval(g,red,s*.611,1.421,-2.49,.065,.065,.065);
  }
  // Each remembered port leaves its own coloured lamp on the sill.
  for(const [i,port] of ports.entries()){
    const a=-.387+(i-3)*.054,x=3.89*Math.sin(a),z=-3.89*Math.cos(a),lit=log?.has(port.id);
    b.add('post',iron,x,1.609,z,.081,.092,.081);
    b.add('leaf',lit?'!'+port.ink:'#785056',x,1.688,z,.066,.072,.066);
    if(lit)b.bulb(x,1.705,z+.054,.025,.54,port.ink);
  }
  // Three enamel pins, embossed beside the instruments, in travel order.
  for(const [i,e] of excursions.entries()){
    if(!stamps?.has(e.id))continue;
    const a=.526+.075*(i-1),d=3.82;
    b.add('post',brass,3.89*Math.sin(a),1.606,-3.89*Math.cos(a),.033,.172,.033);
    const pin=mesh(g,new T.CircleGeometry(.127,48),basic(paint(192,192,c=>{
      c.fillStyle='#28213b';c.fillRect(0,0,192,192);c.translate(96,96);
      c.strokeStyle='#ffe59e';c.lineWidth=11;c.beginPath();c.arc(0,0,87,0,tau);c.stroke();
      die(c,i,e.ink,'#28213b');
    })),d*Math.sin(a),1.719,-d*Math.cos(a));pin.rotation.y=-a;
  }
  const needles=[];
  for(let i=-4;i<=4;i++){
    const a=i*.26,x=Math.sin(a),z=-Math.cos(a),panel=group(g,3.96*x,0,3.96*z,-a);
    b.add('box',iron,3.98*x,.478,3.98*z,1.08,.94,1.02,-a);
    b.add('box',brass,3.91*x,.97,3.91*z,1.01,.18,1.24,-a);
    b.add('box',gold,4.196*x,1.236,4.196*z,1.06,.621,.615,-a);
    b.add('box',light,4.19*x,1.555,4.19*z,1.047,.045,.625,-a);
    for(let k=-3;k<=3;k++)for(let j=0;j<3;j++){
      const offset=.124*k,d=3.49+j*.135;
      b.add('box',j===1&&k===i?cyan:j===2&&k%2?'!#ff8053':j===0&&k%2?'!#fff1a7':iron,d*x-offset*z,1.076,d*z+offset*x,.096,.074,.084,-a);
    }
    if(i===-1||i===2){
      for(const k of [-1,1]){
        hoop(panel,iron,k*.239,1.3,.09,.194,.029);
        const face=mesh(panel,new T.CircleGeometry(.189,48),basic(paint(256,256,c=>{
          c.fillStyle='#ffec98';c.fillRect(0,0,256,256);c.translate(128,128);c.rotate(-2.29);
          for(let j=0;j<=30;j++){c.fillStyle=j>24?'#a53034':'#56323a';c.fillRect(-2,-111,4,j%5?12:25);c.rotate(.153);}
        })),k*.239,1.3,.096);
        const pointer=group(face);mesh(pointer,new T.BoxGeometry(.013,.165,.018),new T.MeshBasicMaterial({color:'#8c2530'}),0,.061,.014);needles.push(pointer);
      }
    }else{
      sign(panel,0,1.309,.082,.799,.309,(c,w,h)=>{
        c.fillStyle=i%2?'#452649':'#162b42';c.fillRect(0,0,w,h);c.strokeStyle='#ffdbad44';c.lineWidth=2;
        for(let j=0;j<18;j++){c.beginPath();c.moveTo(j*46,0);c.lineTo(j*46,h);c.stroke();}
        c.lineWidth=6;c.strokeStyle=i%2?'#ff944e':'#82fcf4';c.beginPath();
        for(let j=0;j<w;j++)c.lineTo(j,h*(.5+.27*Math.sin(j*.059+i)*Math.cos(j*.008)));c.stroke();
      });
    }
  }
  b.finish();
  const dial=sign(g,0,1.105,-2.675,1.06,1.06,()=>{});dial.rotation.x=-Math.PI/2;
  let last;
  return (s,t,u,speed)=>{
    const index=ports.indexOf(destination(s));
    wheel.rotation.z=.04*Math.sin(t*.88)-.73*speed-index*tau/ports.length;
    needles.forEach((v,i)=>v.rotation.z=.25*Math.cos(t*2+i)+1-i*.18-speed*2.15);
    if(last===index)return;last=index;
    updateSign(dial,(c,w,h)=>{
      c.fillStyle='#388b94';c.fillRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.strokeStyle='#a0fdff';c.lineWidth=5;
      for(const r of [82,166,257,360]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke();}
      if(index>=0){const [x,z]=orbit(index,257);c.beginPath();c.moveTo(0,0);c.lineTo(x,z);c.stroke();}
      for(const [i,p] of ports.entries()){
        const [x,y]=orbit(i,257);c.fillStyle=p.ink;c.beginPath();c.arc(x,y,i===index?48:21,0,tau);c.fill();c.stroke();
      }
      c.fillStyle='#fceabf';c.textAlign='center';c.font='bold 95px serif';c.fillText(index<0?'✦':index+1,0,36);c.restore();
    });
  };
}
export function bridge(g,log,stamps){
  const outside=firmament(g);cabin(g);const deck=instruments(g,log,stamps);
  return (s,time,reduced)=>{
    const u=(s.elapsed??0)/crossing,speed=Math.sin(Math.PI*u)**2,t=reduced?0:time;
    outside(s,t,u,speed);deck(s,t,u,speed);
  };
}
