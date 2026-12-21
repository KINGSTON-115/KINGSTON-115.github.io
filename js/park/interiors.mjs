import * as T from 'three';
import {group,mesh,basic,lights,paint,tau,random,workshop,sign,vec} from './art.mjs';
import {lakeMirror} from './mirror.mjs';
import {hoop} from './king.mjs';
import {excursion} from './excursions.mjs';

const flat=Math.PI/2,ink='#16223d',gold='#eba54f',pearl='!#ffe4a4',ice='!#88ffff';
const ease=x=>T.MathUtils.smoothstep(x,0,1);
function ring(g,color,x,y,z,r,t,rx=flat){
  const m=mesh(g,new T.TorusGeometry(r,t,6,96),new T.MeshBasicMaterial({color}),x,y,z,rx);return m;
}
function point(g,color,x,y,z,power,reach){
  const m=new T.PointLight(color,power,reach);m.position.set(x,y,z);g.add(m);return m;
}
function strand(g,color,pts,r){
  const curve=new T.CatmullRomCurve3(pts.map(p=>vec(...p)));
  return mesh(g,new T.TubeGeometry(curve,24,r,5),new T.MeshLambertMaterial({color}));
}
// All three floors catch the actual room. A rough patchwork of rainy slate,
// the ripples of a spring and machine-cut terrazzo scatter the light differently.
function floor(scene,g,id){
  const clock={value:0};
  const m=mesh(g,new T.PlaneGeometry(110,110),new T.ShaderMaterial({
    uniforms:{clock,reflection:{value:null},reflecting:{value:false}},defines:{[id]:1},
    vertexShader:`varying vec4 clip;varying vec3 world;
      void main(){world=(modelMatrix*vec4(position,1.)).xyz;
        clip=projectionMatrix*viewMatrix*vec4(world,1.);gl_Position=clip;}`,
    fragmentShader:`varying vec4 clip;varying vec3 world;uniform float clock;uniform sampler2D reflection;uniform bool reflecting;
      float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      float grain(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);}
      void main(){
        vec2 p=world.xz,uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
        float r=length(p),grazing=1.-normalize(cameraPosition-world).y;
        float n=grain(p*vec2(4.,14.)),w=grain(p*3.),gloss;
        vec3 base;
        #ifdef laurel
          float phase=r*10.-2.5*clock;
          float ripples=sin(phase+w*.88)+sin(phase*.63+n*.8);
          uv+=vec2(.006*(n-.5),.008*ripples+.012*(grain(p*vec2(1.,8.)-clock*.42)-.5));
          base=vec3(.012,.064,.19)+vec3(.007,.31,.43)*exp(-r*.16)*(.8+.2*ripples);
          gloss=.49;
        #else
          #ifdef crater
            vec2 tile=p*vec2(.92,1.83);tile.x+=.5*mod(floor(tile.y),2.);
            float wet=smoothstep(.26,.65,grain(p*1.4)+.14*n);
            uv.y+=.036*(n-.5)+.014*(w-.5);gloss=.11+.28*wet;
            base=vec3(.105,.18,.29)*(.67+.41*hash(floor(tile))+.18*n);
          #else
            vec2 tile=p*.53;gloss=.21;
            base=vec3(.13,.23,.28)*(.9+.12*hash(floor(tile)))+vec3(.22,.098,.04)*smoothstep(8.,13.,r);
            uv.y+=.008*(n-.5);
          #endif
          vec2 edge=abs(fract(tile)-.5);base*=1.-.43*smoothstep(.482,.5,max(edge.x,edge.y));
        #endif
        vec3 mirror=reflecting?pow(max(vec3(0.),texture2D(reflection,clamp(uv,.002,.998)).rgb),vec3(.52)):base;
        gl_FragColor=vec4(mix(base,mirror,gloss+.26*grazing*grazing),1.);
      }`
  }),0,-.018,0,-flat);
  const reflect=lakeMirror(scene,m);
  const update=(renderer,cam,t)=>{clock.value=t;reflect(renderer,cam,t,true,{moving:true});};
  update.dispose=reflect.dispose;return update;
}
function night(g,b,rng){
  const sky=paint(2048,1024,(c,w,h)=>{
    const wash=c.createLinearGradient(0,0,0,h*.52);
    for(const [s,col] of [[0,'#090f30'],[.55,'#122458'],[.78,'#2463a0'],[.91,'#83b3c9'],[1,'#eca08d']])wash.addColorStop(s,col);
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    for(let i=0;i<3000;i++){
      const x=rng()*w,y=rng()*450,r=rng()**4*1+.3;c.fillStyle=i%5?'#bdefffad':'#fff8dc';c.fillRect(x,y,r,r);
    }
    for(let i=0;i<74;i++){
      const x=rng()*w,y=352+130*rng();c.fillStyle='#b4ddf516';
      for(let j=0;j<9;j++){c.beginPath();c.ellipse(x+rng()*130,y+8*rng(),11+36*rng(),rng()*11+1,-.07,0,tau);c.fill();}
    }
  });
  mesh(g,new T.SphereGeometry(88,56,32),basic(sky,{side:T.BackSide,fog:false}));
  const moon=paint(512,512,c=>{
    const grad=c.createLinearGradient(0,0,70,512);grad.addColorStop(0,'#fffde3');grad.addColorStop(1,'#ffb85a');c.fillStyle=grad;
    c.beginPath();c.arc(256,256,237,0,tau);c.fill();c.globalCompositeOperation='source-atop';c.fillStyle='#e8935240';
    for(let i=0;i<60;i++){c.beginPath();c.arc(rng()*512,rng()*512,rng()**3*44,0,tau);c.fill();}
    c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.beginPath();c.arc(356,193,205,0,tau);c.fill();
  });
  mesh(g,new T.PlaneGeometry(10,10),basic(moon,{transparent:true,fog:false,depthWrite:false}),-3,18,-45);
  lights(g,[[-3,18,-45,26,'#ed9441']]);
  for(let i=0;i<90;i++){
    const z=i%2?-24-rng()*21:26+14*rng(),x=rng()*56-28,h=2+rng()**3*9;
    b.add('box','#2a395d',x,h/2,z,2,h,2);
    for(let k=1;k<h;k++)if(rng()<.67)b.add('box',k%2?pearl:ice,x,k,z-Math.sign(z)*1.04,.88,.18,.052);
  }
}
function bicycle(g,b,x,z){
  for(const d of [-.53,.53]){
    for(const [r,color,w] of [[.329,ink,.038],[.302,'#c9bc98',.013]])hoop(g,color,x,.37,z+d,r,w).rotation.y=flat;
    for(let i=0;i<11;i++)b.rod('#84a8b2',.006,[x,.37,z+d],[x,.37+.3*Math.sin(tau*i/11),z+d+.3*Math.cos(tau*i/11)]);
  }
  const frame=[[.37,-.53],[.81,-.2],[.36,.04],[.37,-.53],[.81,-.2],[.81,.32],[.36,.04],[.81,.32],[.37,.53]];
  const at=([h,d])=>[x,h,d+z];
  for(let i=1;i<frame.length;i++)b.rod('#dd5e32',.024,at(frame[i-1]),at(frame[i]));
  b.rod(ink,.024,[x,.81,-.2+z],[x,.95,-.24+z]);b.add('box',ink,x,.95,z-.24,.173,.078,.235);
  b.rod('#bbcdc4',.021,[x,.81,z+.32],[x,1.11,z+.26]);b.rod('#bbcdc4',.023,[x-.195,1.11,z+.26],[x+.195,1.11,z+.26]);
}
function paperKite(g,b){
  const kite=group(g),spars=workshop(kite);
  const silk=paint(512,640,(c,w,h)=>{
    c.translate(w/2,228);c.fillStyle='#fff9df';c.strokeStyle='#ffae4a';c.lineWidth=13;
    c.beginPath();c.moveTo(0,-214);c.lineTo(240,0);c.lineTo(0,393);c.lineTo(-240,0);c.closePath();c.fill();c.stroke();
    c.fillStyle='#99bcdf66';c.beginPath();c.moveTo(0,0);c.lineTo(0,385);c.lineTo(233,0);c.fill();
    c.strokeStyle='#ae673c';c.lineWidth=4;c.beginPath();c.moveTo(-239,0);c.quadraticCurveTo(0,-34,239,0);c.moveTo(0,-214);c.lineTo(0,391);c.stroke();
    c.fillStyle='#ef6142';c.beginPath();c.moveTo(0,-98);c.lineTo(26,-19);c.lineTo(107,0);c.lineTo(23,19);c.lineTo(0,134);c.lineTo(-23,19);c.lineTo(-107,0);c.lineTo(-26,-19);c.fill();
  });
  mesh(kite,new T.PlaneGeometry(2.34,2.92),basic(silk,{transparent:true,side:T.DoubleSide}),0,-.42);
  for(const s of [-1,1])for(let j=0;j<12;j++){
    const p=i=>[s*(1.06-i*.026)+Math.sin(i*.61)*.22,-i*.212,-i*.134];
    spars.rod(j%4?pearl:'!#fa5f36',.032,p(j),p(j+1));
  }
  spars.finish();
  b.rod(gold,.096,[-.37,.95,-7.8],[.37,.95,-7.8]);
  for(const x of [-.29,.29])b.add('circle','#a55238',x,.95,-7.8,.227,.052,.227,0,0,flat);
  const line=mesh(g,new T.CylinderGeometry(.012,.012,1,6),new T.MeshBasicMaterial({color:'#ffd996'}));
  const start=vec(0,1.04,-7.8),up=vec(0,1,0),dir=vec();
  return (t,u)=>{
    const f=ease(u/3.95);kite.position.set(.53+f*(1.31+.78*Math.sin(t*.65)),1.72+f*(5.22+.34*Math.sin(t*1.42)),-11.37-f*4.87);
    kite.rotation.set(-.26,.24,.28+.13*Math.cos(t*1.24));
    dir.subVectors(kite.position,start);line.position.copy(start).addScaledVector(dir,.5);
    line.scale.y=dir.length();line.quaternion.setFromUnitVectors(up,dir.normalize());
  };
}
function alley(g,b,rng){
  night(g,b,rng);
  const brick=paint(512,512,(c,w,h)=>{
    c.fillStyle='#1c2b49';c.fillRect(0,0,w,h);
    for(let row=0;row<16;row++)for(let col=-1;col<7;col++){
      const x=(col+(row%2)*.5)*86,y=row*32;c.fillStyle=`hsl(214,31%,${28+rng()*12}%)`;c.fillRect(x,y,83,29);
      c.fillStyle='#a3cef74a';c.fillRect(x+1,y,81,1);
    }
    for(let i=0;i<10000;i++){c.fillStyle=i%2?'#d7e6ff26':'#0e274624';c.fillRect(rng()*w,rng()*h,3,1);}
  });
  brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.set(9,2);
  const wall=new T.MeshLambertMaterial({map:brick,side:T.DoubleSide});
  const lamps=[];
  for(const s of [-1,1]){
    const row=group(g),lit=workshop(row);lamps.push(row);
    mesh(g,new T.PlaneGeometry(32,7.6),wall,s*3.39,3.73,0).rotation.y=flat;
    for(let i=0;i<7;i++){
      const z=i*4.5-13.5;
      b.add('box','#223252',s*6.1,3.8,z,5.32,7.6,4.49);
      b.add('box',ink,s*3.28,.24,z,.29,.48,4.55);
      for(const h of [3.06,7.4]){
        b.add('box','#492c36',s*3.03,h,z,.85,.17,4.51);
        b.add('box','#344966',s*2.91,h+.226,z,1.41,.17,4.55,0,0,s*.31);
        for(let j=0;j<18;j++){
          const v=z-2.14+j*.25;
          b.rod(j%3?'#445d78':'#344966',.098,[s*2.24,h+.071,v],[s*3.44,h+.48,v]);
        }
      }
      b.add('post','#65353c',s*3.112,1.64,z+2.14,.142,3.24,.142);
      for(const y of [1.56,5.19]){
        const warm=rng()<.64,door=y<3&&i%2===1;
        b.add('box',ink,s*3.3,door?1.22:y,z,.2,door?2.45:1.64,2.62);
        for(let j=-3;j<=3;j++){
          const zz=z+j*.352;
          b.add('box',door?'#6e3836':warm?'!#ffac58':'!#527ab0',s*3.17,y,zz,.085,1.43,.298);
          if(door)b.add('box',pearl,s*3.122,1.95,zz,.052,.55,.295);
          if(j%3===0)b.add('box','#34233a',s*3.09,y,zz,.077,1.54,.047);
        }
        for(const dy of [-.73,.32,.57,.726])b.add('box','#301e30',s*3.097,y+dy,z,.09,.063,2.54);
        b.add('box','#5b494a',s*3.09,y-.82,z,.48,.13,2.86);
        if(warm&&!door)lights(g,[[s*3.01,y,z,4.6,'#ff874a']]);
      }
      const v=z-1.64,x=2.52*s;
      b.add('post',ink,x,2.77,v,.038,.57,.038);
      b.add('leaf','#cf3636',x,2.36,v,.279,.411,.279);
      lit.add('leaf','!#ff7129',x,2.36,v,.29,.424,.29);
      for(let j=-2;j<=2;j++){
        const r=.305-.015*j*j;
        b.add('post','#a43b32',x,2.36+j*.132,v,r,.013,r);
      }
      lit.bulb(x*.913,2.36,v,.061,2.75,'#ff7931');
      for(const y of [1.97,2.72])b.add('post',gold,x,y,v,.148,.092,.148);
      b.add('post','#d93e24',x,1.81,v,.026,.31,.026);
      for(let j=0;j<7;j++){
        const k=z+1.48+.51*rng();b.add('leaf','#236355',s*(2.96+rng()*.11),.65+rng()*.56,k,.091,.297,.113,j,.81);
      }
      b.add('post','#9d5442',s*2.97,.315,z+1.74,.271,.48,.271);
    }
    lit.finish();
  }
  bicycle(g,b,2.944,6);bicycle(g,b,-2.93,-3.9);
  for(const z of [-10,-3.1,5.7,13]){
    const side=z>0?1:-1;
    b.add('post','#363245',2.86*side,4.43,z,.097,8.86,.097);
    b.add('box',ink,2.86*side,7.8,z,1.47,.083,.078);
    for(let j=0;j<3;j++)strand(g,ink,[[2.86*side,7.79,z],[0,6.82-j*.63,z-1.8+j],[-3.35*side,7.47-j*.47,z-3+j*1.2]],.018);
  }
  for(const z of [-13,14.3])for(const s of [-1,1]){
    b.add('post','#633345',s*2,1.74,z,.182,3.47,.182);
    for(let i=0;i<6;i++)b.add('box','#392938',s*1.5,i*.22+.08,z,3,.106,.092);
    b.add('box',gold,0,3.53,z,5.48,.105,.251);
    b.add('box',ink,s*1.56,3.79,z,3.15,.34,1.18);
    b.rod(gold,.042,[s*.14,3.65,z+.61],[s*2.91,3.65,z+.61]);
    for(let j=0;j<=17;j++){
      const x=s*(j+.5)*.18,h=3.99+.43*(j/17)**4;
      b.rod('#27436b',.111,[x,h,z+.718],[x,h+.22,z]);
      b.rod('#27436b',.111,[x,h,z-.718],[x,h+.22,z]);
      if(j%3===0)b.add('orb',gold,x,h,z+.764,.041,.041,.041);
    }
    b.bulb(s*1.74,2.94,z+.33,.19,3.22);
  }
  // Shop banners face up the lane rather than sitting flush with the brick.
  for(const [side,z,word,col] of [[-1,2.1,'風箏','#973036'],[1,-5.86,'茶房','#185464']]){
    b.rod(ink,.036,[3.1*side,4.72,z],[1.78*side,4.72,z]);
    const banner=mesh(g,new T.PlaneGeometry(.742,1.51),basic(paint(384,782,(c,w,h)=>{
      c.fillStyle=col;c.fillRect(0,0,w,h);c.strokeStyle='#e8b265';c.lineWidth=11;c.strokeRect(16,16,w-32,h-32);
      c.fillStyle='#ffefc1';c.font='bold 259px serif';c.textAlign='center';c.fillText(word[0],w/2,319);c.fillText(word[1],w/2,648);
    })),2.32*side,3.941,z);banner.rotation.y=-.35*side;
    b.add('box',col,2.32*side,3.941,z-.02,.74,1.51,.012,-.35*side);
    for(let j=0;j<5;j++)b.add('post',gold,2.32*side+j*.126-.252,3.07,z,.024,.228,.024);
  }
  const fly=paperKite(g,b),motes=lights(g,Array.from({length:240},()=>[rng()*5.8-2.9,rng()**2*6,-14+28*rng(),.066+rng()*.15,'#ffdd7a']));
  const pools=[point(g,'#ff8044',-2,2.41,4,5,9),point(g,'#ff9b40',2,2.46,-1.74,6,9)];
  return (step,t,u)=>{
    lamps.forEach((row,i)=>{row.visible=step>i;pools[i].intensity=row.visible?24:4;});
    motes.position.set(.26*Math.sin(t*.43),.35*Math.sin(t*.82),0);fly(t,step===3?u:0);
  };
}
// A thin veil of light with an edge that dies away before the silhouette.
// The vertical threads travel up a fountain or down from the projector.
function veil(g,r1,r2,h,y,color,dir=1){
  const clock={value:0},tint={value:new T.Color(color).convertLinearToSRGB()};
  const glow=mesh(g,new T.CylinderGeometry(r1,r2,h,64,1,true),new T.ShaderMaterial({
    uniforms:{clock,tint,dir:{value:dir}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:`varying vec2 f;void main(){f=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 f;uniform float clock,dir;uniform vec3 tint;
      void main(){float a=f.x*6.28318,b=f.y*4.-dir*clock*2.;
        float w=.5+.5*cos(a*23.+.72*sin(3.*a+b));
        float strands=pow(w,9.)*(.48+.42*cos(b+7.*a));
        gl_FragColor=vec4(tint,(.05+strands*.29)*(.06+sin(3.14159*f.y)));}`
  }),0,y,0);
  return (t,f)=>{glow.visible=f>.001;clock.value=t;glow.scale.setScalar(Math.max(f,.001));};
}
function astrolabe(g){
  const dial=group(g,0,6.41,-11.5),b=workshop(dial);
  for(const r of [3.04,3.23,4.16,4.25,4.84])ring(dial,'#55dbff',0,0,0,r,r===4.25?.06:.025,0);
  for(let j=0;j<80;j++){
    const a=tau*j/80,x=Math.sin(a),y=Math.cos(a),long=j%5===0;
    b.add('box',long?pearl:ice,4.55*x,4.55*y,0,.058,long?.47:.164,.052,0,0,-a);
    if(j%2)continue;
    const p=(i,r)=>[Math.sin(a+i)*r,Math.cos(a+i)*r,0];
    b.rod(ice,.022,p(-.048,3.53),p(.011,3.91));b.rod(ice,.022,p(.011,3.91),p(.053,3.53));
    if(j%6)b.rod(ice,.021,p(-.036,3.67),p(.034,3.67));
  }
  for(let i=0;i<4;i++){
    const a=tau*i/4,x=Math.sin(a),y=Math.cos(a);
    ring(dial,'#64e9ff',1.94*x,1.94*y,0,.91,.058,0);ring(dial,'#67b3fc',1.94*x,1.94*y,0,.68,.039,0);
    b.bulb(x*1.94,y*1.94,.12,.107,2.35,'#4bfaff');
    b.rod(ice,.029,[x*.89,y*.89,0],[x*2.24-y*1.99,y*2.24+x*1.99,0]);
    b.rod(ice,.029,[x*.89,y*.89,0],[x*2.24+y*1.99,y*2.24-x*1.99,0]);
  }
  ring(dial,'#b0ffff',0,0,0,.87,.052,0);b.bulb(0,0,.1,.211,7,'#80dfff');b.finish();
  return dial;
}
function cavern(g,b,rng,e){
  mesh(g,new T.SphereGeometry(48,40,24),new T.MeshBasicMaterial({color:'#090f34',side:T.BackSide}));
  for(let i=0;i<100;i++){
    const a=tau*i/100,x=Math.sin(a),z=Math.cos(a),d=16+rng()*5,h=7+rng()*11;
    b.add('leaf',i%2?'#1d3256':'#262d54',d*x,h*.5,d*z,2.46,h*.73,2.29,a,.13);
    b.add('cone','#183d5f',14*x,rng()*2,14*z,1.42,rng()**3*8+1.4,1.42,a,.24);
    b.add('leaf','#16254a',d*x*.46,16,d*z*.46,5.3,2+rng()*2,6,a);
    const pin=12.8+rng()*1.7;
    for(let k=0;k<4;k++){
      const r=pin+rng(),h=.46+2.42*rng()**3;
      b.add('cone',k===0?'!#57c7d9':'#379ac3',r*x,h*.44,r*z,.192,h,.212,a,(rng()-.5)*.84);
    }
  }
  // Roots converge on an opening in the roof. A second, finer system hangs
  // down over the player; the centre line stays open for the moon dial.
  for(let i=0;i<26;i++){
    const a=tau*i/26,polar=(q,h,r,dr=0)=>[r*Math.sin(a+q)+dr,h,r*Math.cos(a+q)];
    const m=rng()*1.54,twist=.16+.39*rng();
    const pts=[polar(-.05,-.47,15),polar(-.24,3,13.76),polar(.09,8,13.3),polar(twist,10+m,9.44),polar(twist+.16,13.9,5.9),polar(.56,17,2)];
    const width=.38+rng()*.51;
    if(Math.cos(a)<0&&Math.abs(Math.sin(a))<.78)for(const v of pts)v[2]-=2.5;
    strand(g,i%2?'#244459':'#182841',pts,width);
    if(i%3){
      const fork=polar(.14,5.77,13.39),d=i%2?1:-1;
      strand(g,'#233956',[pts[1],fork,polar(.24*d,7.36,12.92),polar(d*.57,8.68,12),polar(.34*d,13,10.22)],.26);
    }
    strand(g,'#356875',pts.map(([x,y,z],k)=>[x*.961,y-.36+.23*Math.cos(k),z*.961]),.175);
    for(let k=0;k<5;k++){
      const r=7+rng()*4,v=twist+rng()*.41;
      const top=polar(v,12.61,r),end=polar(v,4.6+7*rng(),r);
      if(end[2]<0&&Math.abs(end[0])<5)continue;
      b.rod('#2b6c75',.026,top,end);
      b.add('leaf',k%2?'!#73e6cf':'!#fcc691',...end,.083,.208,.085);
      b.bulb(...end,.078,1.58,k%2?'#82edff':'#ffb496');
    }
  }
  const dial=astrolabe(g);
  for(const [i,r] of [2.23,2.5,3.28,3.42,7.6,7.68,11.84].entries())ring(g,i%2?'#40a6c1':'#84feff',0,.024,0,r,i===1?.044:.015);
  for(let i=0;i<64;i++){
    const a=tau*i/64,x=Math.sin(a),z=Math.cos(a);
    b.add('box',i%4?ice:pearl,x*2.91,.015,z*2.91,.053,.024,i%4?.335:.553,a);
    b.add('leaf',i%2?'#1f5d72':'#305577',x*1.99,.096,z*1.99,.211,.202,.22,a);
  }
  for(const [r,y,h,c] of [[2,.18,.42,'#225673'],[1.97,.41,.065,ice],[1.6,.49,.18,'#25607b'],[1.38,.58,.06,ice],[1.32,.61,.07,'#377d8f']])b.add('circle',c,0,y,0,r,h,r);
  const streams=e.points.map(([x,z])=>{
    const pipe=group(g),m=workshop(pipe);
    for(const r of [.94,1.14])ring(g,'#66f6fc',x,.036,z,r,.016);
    for(let k=0;k<40;k++){
      const f=k/40,xx=x*(1-f),zz=z*(1-f);
      m.add('orb','!#96ffff',xx,.077+Math.sin(f*Math.PI)*.664,zz,.045,.045,.045);
      if(k%6===0)m.bulb(xx,.077+Math.sin(f*Math.PI)*.664,zz,.041,.89,'#69eeff');
    }
    m.finish();return pipe;
  });
  const fountain=group(g,0,.59,0),jets=workshop(fountain);
  for(let i=0;i<90;i++){
    const a=tau*i/90,x=Math.sin(a),z=Math.cos(a),r=.21+.98*rng(),h=.76+3*rng()**3;
    jets.add('cone',i%3?ice:'!#5d9df7',x*r,h/2,z*r,.062,h,.092,a,.22);
  }
  jets.finish();const core=veil(fountain,.56,.83,12.54,6.14,'#65ffff'),mist=veil(fountain,2.5,1.2,12.8,6.34,'#468eff');
  const drops=lights(fountain,Array.from({length:490},()=>{const a=tau*rng(),r=.2+rng()**2*2.86;return [Math.sin(a)*r,rng()**2*7.4,Math.cos(a)*r,.085+rng()*.24,'#97ffff'];}));
  const pool=point(g,'#39faff',0,2.28,0,33,16),pollen=lights(g,Array.from({length:800},()=>[rng()*24-12,rng()**2*13,rng()*24-12,.084+rng()*.144,rng()>.29?'#74ceff':'#ffbe8f']));
  return (step,t,u)=>{
    streams.forEach((m,i)=>{m.visible=step>i;});
    const f=step===3?ease(u/2.18):0;
    fountain.scale.y=.15+.081*step+f*.73+.03*Math.sin(2.65*t);
    drops.rotation.y=t*.47;drops.position.y=.28*Math.sin(t*2.3);core(t,.58+.42*f);mist(t,.39+.61*f);
    pool.intensity=25+step*15+f*120;pollen.rotation.y=.026*t;dial.rotation.z=t*.029+step*.136+f*1.16;
  };
}
function timetable(g,rng){
  const board=paint(2048,384,(c,w,h)=>{
    const wash=c.createLinearGradient(0,0,0,h);wash.addColorStop(0,'#0a3656');wash.addColorStop(.6,'#137484');wash.addColorStop(1,'#084468');
    c.fillStyle=wash;c.fillRect(0,0,w,h);c.fillStyle='#a1fff2';c.fillRect(0,6,w,7);c.fillRect(0,h-14,w,6);
    for(let i=0;i<4;i++){
      const x=i*512;c.fillStyle='#83f4f5';c.font='bold 43px monospace';c.fillText(['01   EARTH','02   LUNA','03   MARS','04   TRANSIT'][i],x+24,67);
      c.fillRect(x+22,82,470,2);c.font='25px monospace';
      for(let j=0;j<6;j++){
        const y=123+40*j;c.fillStyle=j!==i?'#a2e1ea':'#ffe98a';
        c.fillText(`K-0${12*i+j+11}    0${i+4}:${j}0    ${i===j?'BOARD':'  →  '}    ${i+1}0${j+1}`,x+26,y);
        for(let k=0;k<10;k++)if(rng()>.33)c.fillRect(x+433+6*k,y-16,3,15);
      }
    }
    for(let i=0;i<h;i+=4){c.fillStyle='#0e305a24';c.fillRect(0,i,w,1);}
  });
  board.wrapS=T.RepeatWrapping;board.repeat.x=2;
  const drum=group(g,0,8.56);
  for(const back of [false,true]){
    const surface=new T.CylinderGeometry(6.12,6.12,3.28,96,1,true);
    if(back){const uv=surface.attributes.uv;for(let j=0;j<uv.count;j++)uv.setX(j,1-uv.getX(j));}
    mesh(drum,surface,basic(board,{side:back?T.BackSide:T.FrontSide}));
  }
  return drum;
}
function terminal(g,b,rng,e){
  const panels=['航　务','换　乘','行　李','发　售','问　讯','寄　存','检　票','出　发'];
  const colors=['#de5943','#18aaa3','#9e5891','#e29837'];
  for(let i=0;i<24;i++){
    const a=tau*i/24,x=Math.sin(a),z=Math.cos(a),col=colors[i%4];
    const block=(color,r,y,w,h,d)=>b.add('box',color,r*x,y,r*z,w,h,d,a);
    block('#1d3547',16.57,6.24,4.48,13,1.26);block('#263148',15.92,2.28,4.18,4.65,.35);
    block('#295567',15.72,5.62,4.18,1.95,.33);
    for(let j=0;j<3;j++)block(j===1?'!#446678':'#3c5e73',15.88,8+j*1.54,3.91,1.19,.31);
    for(let j=-2;j<=2;j++){
      const q=a+j*.046;
      for(let k=0;k<3;k++){
        const y=7.93+k*1.52;
        b.add('box',ink,15.63*Math.sin(q),y,15.63*Math.cos(q),.54,1.16,.08,q);
        if((i*23+k*41+j*29)%7>2)b.add('box',(k+i)%3?'!#4a8193':'!#d29762',15.54*Math.sin(q),y+.17,15.54*Math.cos(q),.39,.46,.09,q);
      }
    }
    block('#c9975b',15.69,3.29,4.3,.16,.71);block(gold,15.44,4.79,4.29,.194,.32);
    if(i%3===0){
      const panel=group(g,x*15.39,0,z*15.39,Math.PI+a);
      sign(panel,0,4.01,0,3.94,1.19,(c,w,h)=>{
        c.fillStyle=col;c.fillRect(0,0,w,h);c.strokeStyle='#ffdc92';c.lineWidth=6;c.strokeRect(9,9,w-18,h-18);
        c.fillStyle='#fff3ca';c.font='bold 121px serif';c.textAlign='center';c.fillText(panels[i/3],w*.5,151);
      });
      block('#833944',15.26,.63,3.85,1.24,1.24);block(gold,15.24,1.27,3.93,.14,1.33);
      block('!#ffc073',15.58,2.35,3.54,1.71,.12);block('#603c48',15.42,2.19,.09,2.16,.19);
    }else if(i%3===1){
      for(let k=-1;k<=1;k++){
        const slot=(tint,r,y,w,h,d,off=0)=>b.add('box',tint,x*r+z*(k*1.09+off),y,z*r-x*(k*1.09+off),w,h,d,a);
        slot(k?col:'#b5d1c4',15.06,1.24,1.02,2.48,1.09);slot(ink,14.49,1.64,.89,1.16,.09);
        for(let y=0;y<3;y++)for(let j=-2;j<=2;j++)slot((j+y)%2?ice:pearl,14.41,1.28+.35*y,.097,.23,.08,j*.163);
        slot(ink,14.48,.41,.67,.24,.06);slot(pearl,14.46,.82,.17,.11,.08);
      }
    }else{
      block('#367484',15.13,2.1,3.6,4.2,.81);block(ink,14.68,1.81,2.96,3.59,.06);
      for(const s of [-1,1]){
        const q=a+.046*s;
        for(const h of [1.04,1.24,1.44])b.add('box',gold,14.56*Math.sin(q),h,14.56*Math.cos(q),.84,.058,.06,q);
        b.add('box','!#397186',14.56*Math.sin(q),2.39,14.56*Math.cos(q),.52,.79,.05,q);
      }
      block(ice,14.61,3.54,2.91,.074,.09);block(gold,14.61,1.81,.068,3.59,.09);
    }
    const t=a+tau/48,u=Math.sin(t),v=Math.cos(t);
    b.rod('#44556b',.291,[15.5*u,0,15.5*v],[15.5*u,11.7,15.5*v]);
    b.rod('#37606f',.34,[15.5*u,11.75,15.5*v],[6*u,17.07,6*v]);
    b.rod(ice,.047,[15.19*u,11.53,15.19*v],[5.97*u,16.71,5.97*v]);
    b.bulb(14.88*u,5.18,14.88*v,.105,2.4,'#4efaff');
    if(i%3===0)b.rod('#496c79',.077,[6*x,9,6*z],[6*x,17.31,6*z]);
    b.add('box',i%3?'!#2a8295':pearl,8.61*x,.012,8.61*z,1.87,.016,.084,a);
  }
  b.add('circle',ink,0,18,0,25,1,25);b.add('circle','!#88faff',0,17.46,0,6.11,.14,6.11);
  for(const [r,y,h,color] of [[2.98,.21,.44,'#314263'],[2.88,.464,.066,ice],[2.61,.56,.172,gold],[2.23,.72,.28,'#396879'],[2.13,.91,.12,ink],
    [6.25,6.72,.38,ink],[6.31,6.61,.058,ice],[6.37,10.36,.32,'#28314d'],[6.41,10.5,.072,pearl]]){
    if(y<1)b.add('circle',color,0,y,0,r,h,r);
    else mesh(g,new T.CylinderGeometry(r,r,h,96,1,true),new T.MeshBasicMaterial({color:color.replace('!',''),side:T.DoubleSide}),0,y,0);
  }
  for(const r of [1.44,1.86,2.02,3.51,3.64,8.14,9.02,12.41,12.6])ring(g,r<3?'#aaffff':r<9?'#4997aa':'#eb965b',0,r<3?.99:.012,0,r,.024);
  const board=timetable(g,rng),projector=veil(g,3.66,1.64,6.4,3.89,'#59d7ff',-1);
  const orrery=group(g,0,3.39,0),tilt=group(orrery);tilt.rotation.z=.32;
  const atlas=paint(1024,512,(c,w,h)=>{
    c.fillStyle='#b33838';c.fillRect(0,0,w,h);
    for(let k=0;k<430;k++){
      const x=rng()*w,y=rng()*h;c.fillStyle=k%2?'#f3a1415e':'#7421414a';c.beginPath();c.ellipse(x,y,4+rng()**3*110,1+24*rng(),-.24,0,tau);c.fill();
    }
    c.fillStyle='#ffdd9c';c.fillRect(0,0,w,29);c.fillRect(0,h-32,w,32);
    c.fillStyle='#ffeba777';for(let i=0;i<25;i++){c.fillRect(w*i/24,0,2,h);c.fillRect(0,h*i/12,w,1.5);}
  });
  const mars=mesh(tilt,new T.SphereGeometry(1.62,56,32),new T.MeshPhongMaterial({map:atlas,emissive:'#862828',shininess:8}));
  ring(tilt,'#ffdf9a',0,0,0,1.99,.019);ring(tilt,'#ff9859',0,0,0,2.16,.044);
  const planets=e.points.map((_,i)=>{
    const orbit=group(orrery),r=[3.74,2.84,4.66][i];orbit.rotation.z=[-.36,.39,.044][i];
    ring(orbit,['#55e2ff','#ebe4ff','#ffd05b'][i],0,0,0,r,.016);
    const pivot=group(orbit),m=workshop(pivot);
    m.add('leaf',['!#4cbbff','!#fff8ce','!#fff0a6'][i],r,0,0,.39-i*.11,.39-i*.11,.39-i*.11);
    if(!i)for(let j=0;j<28;j++){
      const a=rng()*tau,y=rng()*.55-.275,d=Math.sqrt(.135-y*y);
      m.add('orb','!#98ffd7',r+Math.sin(a)*d,y,d*Math.cos(a),.066,.054,.068);
    }
    m.bulb(r,.084,.07,.045,2.23,i===0?'#5adadf':'#ffb15c');
    if(i===2)for(let j=0;j<107;j++)m.add('orb',j%4?pearl:ice,r*Math.cos(j*.058),0,r*Math.sin(j*.058),.048,.048,.048);
    m.finish();return {orbit,pivot};
  });
  const flecks=lights(orrery,Array.from({length:330},()=>{const a=tau*rng(),r=2+rng()*3;return [r*Math.sin(a),rng()*5-2.5,r*Math.cos(a),.058+.152*rng(),'#8fefff'];}));
  point(g,'#ffdb97',3.42,5.65,3,58,13);point(g,'#42ddff',-3.7,4.71,-2.36,76,14);
  return (step,t,u)=>{
    board.rotation.y=-t*.035;mars.rotation.y=t*.15;flecks.rotation.y=-t*.19;
    const f=step===3?ease(u/2.31):0;orrery.position.y=3.32+.12*Math.sin(t*.87)+f*.51;
    orrery.rotation.y=f*tau;projector(t,.72+.088*step);
    planets.forEach(({orbit,pivot},i)=>{
      orbit.visible=step>i;orbit.scale.setScalar(step===i+1?.06+.94*ease(u/1.12):1);
      pivot.rotation.y=t*(.32+i*.11)+2.59*i+.423;
    });
  };
}
// The same three points drive the collision circles, the compass and the
// hardware in each room. The current one has a floating, hollow diamond.
function signals(g,b,e){
  const moon=e.id==='laurel',street=e.id==='crater',pilot=group(g),m=workshop(pilot);
  for(const sign of [-1,1]){
    m.rod('!'+e.ink,.021,[0,.39,0],[sign*.26,0,0]);m.rod(pearl,.021,[0,-.39,0],[sign*.26,0,0]);
  }
  m.bulb(0,0,0,.068,1.71,e.ink);m.finish();
  const lit=e.points.map(([x,z],i)=>{
    const pin=group(g,x,0,z),lamp=workshop(pin);
    if(street){
      b.add('box','#4a2731',x,.426,z,.37,.85,.37);
      for(const y of [.125,.68,.887])b.add('box',gold,x,y,z,.476,.066,.476);
      if(i!==2){
        b.add('box','#d28047',x,1.19,z,.34,.64,.34);
        for(const dx of [-.19,.19])for(const dz of [-.19,.19])b.add('box',ink,x+dx,1.19,z+dz,.047,.67,.047);
        b.add('box',ink,x,1.53,z,.49,.067,.49);b.add('cone','#572336',x,1.71,z,.34,.35,.34,Math.PI/4);
        lamp.add('box',pearl,0,1.19,0,.365,.63,.365);
      }
    }else if(moon){
      b.add('post','#285875',x,.24,z,.58,.51,.58);
      for(let k=0;k<7;k++){
        const a=tau*k/7;b.add('leaf','#55bedd',x+.39*Math.sin(a),.61,z+.39*Math.cos(a),.18,.5,.18,a,.48);
      }
      b.add('orb','#7afaff',x,.99,z,.21,.47,.21);lamp.add('orb',ice,0,1.03,0,.236,.512,.236);
    }else{
      b.add('post',ink,x,.42,z,.374,.85,.374);b.add('circle',gold,x,.12,z,.63,.24,.63);
      b.add('box','#365674',x,1.01,z,1.01,.48,.671,0,.31);
      b.add('box',ice,x,1.13,z+.235,.823,.252,.318,0,.31);
      b.add('post',ink,x,1.289,z,.179,.15,.179);b.add('leaf','#f23d34',x,1.38,z,.139,.108,.139);
      lamp.add('post',pearl,0,1.42,0,.152,.135,.152);
    }
    lamp.bulb(0,1.29,.15,.114,3.52,e.ink);lamp.finish();return pin;
  });
  return (step,t)=>{
    pilot.visible=step<3;
    if(pilot.visible){const [x,z]=e.points[step];pilot.position.set(x,2.42+.13*Math.sin(t*2),z);pilot.rotation.y=.52*Math.sin(t);}
    lit.forEach((m,i)=>{m.visible=step>i;});
  };
}
export function interior(scene,g,s){
  const e=excursion(s),id=e.id,rng=random(1482+id.length),b=workshop(g);
  scene.fog=new T.FogExp2({crater:'#436196',laurel:'#0a1340',boulevard:'#18354a'}[id],id==='crater'?.029:.018);
  g.add(new T.HemisphereLight('#cfebff','#686696',id==='crater'?1.56:1.87));
  const key=new T.DirectionalLight('#b9e1ff',1.77);key.position.set(4,9,-5);g.add(key);
  const reflect=floor(scene,g,id),animate=({crater:alley,laurel:cavern,boulevard:terminal})[id](g,b,rng,e),guide=signals(g,b,e);
  b.finish();
  const update=(ship,time,reduced,renderer,cam)=>{
    const t=reduced?0:time,u=reduced||ship.pulse==null?6:time-ship.pulse;
    guide(ship.step,t);animate(ship.step,t,u);reflect(renderer,cam,t);
  };
  update.dispose=reflect.dispose;return update;
}
