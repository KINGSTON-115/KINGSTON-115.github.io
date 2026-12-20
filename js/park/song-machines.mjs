import * as T from 'three';
import {group,workshop,paint,basic,mesh,tau,random,lights} from './art.mjs';
import {houseSong,frequencies} from './paper-song.mjs';

const rose='#74332a',gold='#da954d',lit='!#ffce78',dark='#281e2a',ivory='#ffe0ab',teal='#175464';
const box=(b,c,x,y,z,w,h,d)=>b.add('box',c,x,y,z,w,h,d);
const solid=(c)=>new T.MeshBasicMaterial({color:c});
const lathe=(g,path,c,x,y,z,n=36)=>mesh(g,new T.LatheGeometry(path.map(([r,h])=>new T.Vector2(r,h)),n),
  new T.MeshLambertMaterial({color:c,side:T.DoubleSide}),x,y,z);
function torus(g,x,y,z,r,d,color){
  return mesh(g,new T.TorusGeometry(r,d,7,56),solid(color),x,y,z,Math.PI/2);
}
const notes='CDEFGAB',colours=['#ff8068','#f7a961','#ffda73','#96e3b5','#76e2ff','#98b7ff','#efa7fc'];
function display(c,strip,k,head,cut){
  c.fillStyle='#10252b';c.fillRect(0,0,1024,296);
  c.strokeStyle='#cc9354';c.lineWidth=4;c.strokeRect(4,4,1016,288);
  c.textBaseline='middle';c.textAlign='left';c.fillStyle='#ffd797';c.font='bold 29px monospace';
  c.fillText('8051   /   TIMER 0',36,40);c.font='24px monospace';
  c.fillStyle=cut?'#ff9278':'#ffdc99';c.fillText(cut?'● REC   '+strip.length+' / 24':'09   ·   PIANOLA',718,40);
  c.fillStyle='#153e41';c.fillRect(33,76,251,190);c.strokeStyle='#317264';c.lineWidth=1.5;
  for(let i=0;i<10;i++){c.beginPath();c.moveTo(35+27*i,76);c.lineTo(35+27*i,266);c.stroke();}
  for(let i=0;i<=7;i++){c.beginPath();c.moveTo(33,76+27*i);c.lineTo(284,76+27*i);c.stroke();}
  c.strokeStyle=k==null?'#95ffdb':colours[k];c.lineWidth=5;c.beginPath();
  for(let x=0;x<=245;x++){
    const y=142+(k==null?0:Math.sign(Math.sin(x*frequencies[k]*.00029)))*35;
    c.lineTo(36+x,y);
  }
  c.stroke();c.fillStyle='#f6f5ce';c.fillRect(58,199,197,44);c.fillStyle='#142e39';c.font='bold 23px monospace';
  c.fillText(k==null?'T0   /   Hz':`${notes[k]}4  ${frequencies[k].toFixed(1)} Hz`,68,222);
  c.save();c.translate(314,76);paper(c,strip,head);c.restore();
}
// Reuse the very same pattern on the instrument and on the café table.
function paper(c,strip,head){
  c.fillStyle='#f0d8a2';c.fillRect(0,0,675,190);
  for(let i=0;i<24;i++){
    const x=13+i*28;
    c.fillStyle='#95784e';c.fillRect(x-3,5,6,6);c.fillRect(x-3,178,6,6);
    if(i===head){c.fillStyle='#ec704b';c.fillRect(x-11,1,22,187);}
    if(strip[i]){c.fillStyle='#473326';c.beginPath();c.arc(x,158-strip[i][0]*21,8,0,tau);c.fill();}
  }
  c.strokeStyle='#84552a60';c.lineWidth=1;
  for(let j=0;j<7;j++){c.beginPath();c.moveTo(0,158-j*21);c.lineTo(675,158-j*21);c.stroke();}
}
export function instrument(parent){
  const g=group(parent,0,0,-1.87),b=workshop(g),keys=[],lamps=[];
  // A seven-key teaching instrument, with the timer and the paper roll
  // visible at the same time. Each white key is a real, pickable mesh.
  for(const x of [-1.22,1.22]){
    box(b,dark,x,.573,.13,.215,.989,.95);box(b,gold,x,.24,.13,.236,.063,.967);
    box(b,rose,x,1.05,.209,.163,.197,1.002);
    for(let n=-2;n<=2;n++)box(b,gold,x,1.156,.24+n*.148,.118,.014,.034);
  }
  box(b,rose,0,1.07,-.416,2.82,1.995,.537);
  for(const [h,y,z,w,d,c] of [[.12,.22,-.28,2.94,.84,dark],[.157,.914,.248,2.83,.97,rose],[.067,.984,.753,2.87,.041,gold],
    [.022,.93,.764,2.82,.025,lit],[.12,2.09,-.362,2.99,.83,dark],[.035,2.164,-.369,3.01,.84,gold],[.017,2.046,.044,2.95,.021,lit],
    [.92,1.565,-.136,2.685,.182,teal],[.818,1.591,-.032,2.181,.041,gold],[.019,1.14,.083,2.33,.086,lit]])box(b,c,0,y,z,w,h,d);
  const lcd=paint(1024,296,()=>{}),face=mesh(g,new T.PlaneGeometry(2.106,.723),basic(lcd),0,1.598,.002);
  face.rotation.x=-.024;
  for(const x of [-1.208,1.208]){
    box(b,dark,x,1.571,-.036,.178,.617,.061);
    for(let j=-9;j<=9;j++)box(b,gold,x,1.571+j*.03,.006,.154,.012,.03);
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*.315;
    const pivot=group(g,x,1.018,.08),material=new T.MeshLambertMaterial({color:'#ffedd1'});
    const key=mesh(pivot,new T.BoxGeometry(.302,.103,.643),material,0,0,.331);keys.push(key);
    const label=paint(128,128,c=>{
      c.fillStyle='#61372b';c.textAlign='center';c.font='bold 58px Georgia';c.fillText(notes[i],64,56);
      c.fillStyle='#906948';c.font='bold 40px monospace';c.fillText(i+1,64,112);
    });
    mesh(pivot,new T.PlaneGeometry(.197,.195),basic(label,{transparent:true,depthWrite:false}),0,.053,.581,-Math.PI/2);
    const bar=mesh(g,new T.BoxGeometry(.22,.04,.027),solid(colours[i]),x,1.143,.141);lamps.push(bar);
    if(![2,6].includes(i))box(b,dark,x+.158,1.104,.259,.134,.112,.359);
  }
  for(const s of [-1,1]){
    b.add('post',gold,s*1.084,2.28,-.32,.055,.29,.055);
    b.add('orb',lit,s*1.084,2.51,-.32,.117,.176,.117);b.bulb(s*1.084,2.515,-.32,.049,1.14,'#ffb650');
  }
  // Velvet bench and brass pedals.
  for(const i of [-1,0,1])box(b,gold,i*.174,.18,.24,.106,.057,.422);
  for(const side of [-1,1])box(b,dark,side*.562,.391,1.52,.089,.59,.451);
  box(b,gold,0,.594,1.52,1.48,.083,.494);box(b,'#884130',0,.686,1.52,1.51,.153,.518);
  b.finish();let old='';const ray=new T.Raycaster();
  return {pick(cam,uv){
    ray.setFromCamera(uv,cam);const hit=ray.intersectObjects(keys,false)[0];
    return hit?keys.indexOf(hit.object):undefined;
  },draw(state,t,reduced){
    const s=state.seated?.phase==='musicRoom'?state.seated:null;
    const strip=s?.recording??state.strip??houseSong,head=s?.play?s.play.index-1:s?.recording?strip.length-1:-1;
    const code=[s?.last,head,!!s?.recording,strip.length,state.strip===strip].join(':');
    if(code!==old){display(lcd.image.getContext('2d'),strip,s?.last,head,!!s?.recording);lcd.needsUpdate=true;old=code;}
    for(let i=0;i<7;i++){
      const glow=s?Math.max(0,1-(s.t-s.strikes[i])/.38):0;
      keys[i].parent.rotation.x=reduced?0:.102*glow;
      keys[i].material.emissive.set(colours[i]).multiplyScalar(glow*.92);
      lamps[i].material.color.set(colours[i]).multiplyScalar(.54+glow*2.9);
    }
  }};
}

function gramophone(parent){
  const g=group(parent,-.639,.85,-1.553,.382),b=workshop(g);g.scale.setScalar(.894);
  for(const [y,w,h,c] of [[.053,.799,.07,dark],[.106,.82,.039,gold],[.19,.76,.149,rose],[.267,.824,.042,gold],[.298,.823,.029,dark]])box(b,c,0,y,0,w,h,w*.88);
  for(const x of [-.32,.32])box(b,lit,x,.193,.339,.025,.118,.021);
  const disc=group(g,0,.321,.004),v=workshop(disc);
  v.add('circle','#101321',0,0,0,.306,.033,.306);v.add('circle',teal,0,.019,0,.099,.016,.099);
  v.add('post',lit,0,.03,0,.027,.056,.027);v.add('orb',lit,0,.028,.064,.017,.005,.017);
  for(const r of [.122,.192,.236,.278,.299])torus(disc,0,.018,0,r,.0022,'#866049');
  v.finish();
  b.rod(gold,.017,[.312,.336,.248],[.204,.386,.035]);b.rod(lit,.023,[.204,.386,.035],[.157,.355,-.046]);
  const pipe=new T.CatmullRomCurve3([[-.22,.22,-.26],[-.36,.624,-.31],[-.168,.785,-.347],[.008,.71,-.24]].map(a=>new T.Vector3(...a)));
  mesh(g,new T.TubeGeometry(pipe,28,.046,10),new T.MeshLambertMaterial({color:gold}));
  const horn=group(g,.008,.71,-.24,-.22);horn.rotation.x=.915;
  const throat=lathe(horn,[[.038,0],[.047,.095],[.074,.16],[.123,.225],[.233,.319],[.341,.376],[.357,.409]],'#ec9a41',0,0,0,48);
  const geo=throat.geometry,pos=geo.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){
    const k=i%7,w=Math.floor(i/7),r=1+(w%4===2?.135:0)*(k/6)**3;
    pos.setX(i,pos.getX(i)*r);pos.setZ(i,pos.getZ(i)*r);
    colors.push(...new T.Color(['#321420','#56241b','#8d3726','#db6930','#ff9657','#ffc395','#ffdcaa'][k]).toArray());
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));throat.material.vertexColors=true;
  const flare=workshop(horn);
  for(let j=0;j<48;j++){
    const pt=(i,k)=>[pos.getX(i*7+k),pos.getY(i*7+k),pos.getZ(i*7+k)];
    flare.rod(lit,.007,pt(j,6),pt(j+1,6));
    if(j%4===0)for(let k=2;k<6;k++)flare.rod(gold,.004,pt(j,k),pt(j,k+1));
  }
  flare.finish();b.finish();
  const ray=new T.Raycaster();
  return {disc,pick(camera,uv){
    ray.setFromCamera(uv,camera);
    return ray.intersectObject(g,true).length?'disc':undefined;
  }};
}
function latte(g){
  const cup=group(g,.198,.858,-1.071,-.17);
  lathe(cup,[[0,0],[.166,.014],[.26,.052],[.226,.059],[.192,.042],[0,.02]],ivory,0,0,0);
  lathe(cup,[[.076,.026],[.085,.067],[.138,.136],[.151,.224],[.141,.227],[.125,.158]],'#fff1ca',0,0,0);
  torus(cup,0,.226,0,.147,.005,gold);torus(cup,0,.049,0,.245,.005,gold);
  mesh(cup,new T.TorusGeometry(.067,.018,10,30),solid('#f3cb8e'),.159,.156,0);
  const foam=paint(256,256,c=>{
    c.fillStyle='#ac4c21';c.fillRect(0,0,256,256);c.fillStyle='#fff2c7';c.strokeStyle='#eda963';c.lineWidth=11;
    c.beginPath();c.arc(128,128,121,0,tau);c.stroke();c.translate(128,125);
    for(let i=0;i<5;i++){
      c.fillStyle=i%2?'#cc773f':'#fff5cd';c.fill(new Path2D('M0 83C-181 -38 -48 -116 0 -49C48 -116 181 -38 0 83Z'));
      c.translate(0,-13);c.scale(.82,.78);
    }
  });
  mesh(cup,new T.CircleGeometry(.14,48),basic(foam),0,.216,0,-Math.PI/2);
  // Two thin curls of steam. One translucent surface rather than a
  // separate draw call for every wisp in front of the glass.
  const silk=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{clock:{value:0}},vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float clock;
      void main(){float y=st.y, t=clock*1.92;
        float x=st.x-.46-.17*y*y-.085*sin(9.*y-t);
        float w=.033+.12*y;
        float a=exp(-pow(abs(x+.068)/w,2.))+.65*exp(-pow(abs(x-.092-.061*sin(12.*y+t))/w,2.));
        gl_FragColor=vec4(1.,.94,.84,a*(.25+.09*cos(10.*y-t))*smoothstep(0.,.14,y)*(1.-y));
      }`});
  mesh(cup,new T.PlaneGeometry(.409,.559),silk,0,.5,0);
  return t=>{silk.uniforms.clock.value=t;};
}
function tableRoll(g){
  // Contact shadows and a soft pool of amber from the pendant.
  const wash=paint(512,512,c=>{
    const spot=(x,y,r,color)=>{
      const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'#16061900');
      c.fillStyle=a;c.fillRect(0,0,512,512);
    };
    spot(311,345,184,'#ffbb5f8c');spot(116,244,112,'#170512f0');spot(299,349,74,'#190918ed');spot(405,295,51,'#140615bd');
  });
  mesh(g,new T.CircleGeometry(1.143,64),basic(wash,{transparent:true,depthWrite:false}),0,.859,-1.5,-Math.PI/2);
  const strip=paint(718,236,()=>{}),card=group(g,-.338,.872,-.918,.118);
  mesh(card,new T.PlaneGeometry(.589,.218),basic(strip),0,0,0,-Math.PI/2);
  let previous,position;
  return (roll,head)=>{
    if(previous===roll&&head===position)return;
    previous=roll;position=head;
    const c=strip.image.getContext('2d');
    c.fillStyle='#bc7050';c.fillRect(0,0,718,236);c.fillStyle='#ffdf99';c.fillRect(7,7,704,222);
    c.save();c.translate(21,23);paper(c,roll,head);c.restore();strip.needsUpdate=true;
  };
}
function pane(g,mobile){
  const randomize=random(1881),width=5.68;
  const glass=paint(1024,640,(c,w,h)=>{
    for(let i=0;i<1900;i++){
      const x=randomize()*w,y=randomize()*h,r=.53+randomize()**4*3.1;
      if(i%23===0){const l=c.createLinearGradient(x,y-93,x,y);l.addColorStop(0,'#75aade00');l.addColorStop(1,'#dfecff85');c.strokeStyle=l;c.lineWidth=r*.82;
        c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-4,y-38,x+6,y-37,x-1,y-93);c.stroke();}
      c.fillStyle='#0e294975';c.beginPath();c.ellipse(x,y,r,r*1.28,0,0,tau);c.fill();c.fillStyle='#ddf7ffb8';c.beginPath();c.arc(x,y+.69*r,.51*r,0,tau);c.fill();
    }
  });
  const surface=mesh(g,new T.PlaneGeometry(width,3.36),basic(glass,{transparent:true,depthWrite:false}),0,2.397,-2.635);
  surface.renderOrder=3;
  const n=mobile?440:910,geom=new T.BufferGeometry(),data=new T.BufferAttribute(new Float32Array(n*6),3);
  geom.setAttribute('position',data);const weather=new T.LineSegments(geom,new T.LineBasicMaterial({color:0xcbe8ff,transparent:true,depthWrite:false}));
  weather.frustumCulled=false;g.add(weather);
  const drops=Array.from({length:n},()=>[randomize()*14-7,randomize()*12,-3-randomize()*6,.74+randomize()*.67]);
  return (s,t)=>{
    const snow=s.weather==='snow',wet=s.rain;
    surface.visible=wet>.02;surface.material.opacity=.91*wet;weather.visible=snow||wet>.025;
    if(!weather.visible)return;
    weather.material.opacity=(snow?.92:.42)*s.opacity;
    for(let j=0;j<n;j++){
      const [x,y,z,k]=drops[j],v=9-(y+t*k*(snow?1.11:9))%12,u=x+(snow?.32*Math.sin(t+z+y):.09*v);
      data.setXYZ(2*j,u,v,z);data.setXYZ(2*j+1,u+(snow?.035:.023),v+(snow?.038:.334),z);
    }
    data.needsUpdate=true;
  };
}
export function coffeeTable(parent,mobile){
  const g=group(parent,.37,0,.07,-Math.PI/2),b=workshop(g);
  const player=gramophone(g),steam=latte(g),weather=pane(g,mobile),receipt=tableRoll(g);
  for(const [y,r,h,c] of [[.155,.447,.106,dark],[.44,.107,.694,gold],[.738,.999,.061,dark],[.78,1.18,.098,rose],[.836,1.185,.018,gold],[.85,1.164,.014,'#69372b']])b.add('circle',c,0,y,-1.5,r,h,r);
  for(const r of [.954,1.01,1.123])torus(g,0,.86,-1.5,r,.005,gold);
  // Two almond biscuits sit by the saucer.
  for(let i=0;i<2;i++){
    b.add('post','#df9249',.62+i*.154,.895,-1.253-i*.105,.116,.059,.116);
    for(let j=0;j<7;j++)b.add('orb',dark,.62+i*.154+.077*Math.sin(j*.899),.926,-1.253-i*.105+.077*Math.cos(j*.899),.016,.009,.016);
  }
  // Seven little glass drops along the window answer the seven piano keys.
  let previous=[-2.47,3.03,-2.39];
  const drops=colours.map((colour,i)=>{
    const x=(i-3)*.6,y=2.382+.039*(i-3)**2,z=-2.39;
    b.rod(gold,.009,previous,[x,y,z]);previous=[x,y,z];
    b.rod(gold,.008,[x,y,z],[x,y-.141,z]);
    b.add('post',gold,x,y-.163,z,.038,.068,.038);
    b.add('orb','!'+colour,x,y-.23,z,.049,.069,.049);
    return [x,y-.23,z,.41,colour];
  });
  b.rod(gold,.009,previous,[2.47,3.03,-2.39]);
  const glow=lights(g,drops).geometry.attributes.diameter;
  for(let j=-3;j<=3;j++){
    const x=j*.823;box(b,rose,x,2.29,-2.698,.064,3.552,.099);box(b,gold,x,2.31,-2.634,.014,3.491,.036);
  }
  for(const y of [.766,3.226,3.319,3.91])box(b,gold,0,y,-2.652,5.95,.039,.092);
  box(b,rose,0,.765,-2.67,5.94,.072,.392);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.823;
    b.add('box',i%2?lit:'#af4c36',x,3.589,-2.628,.365,.365,.015,0,0,.785);
    for(const s of [-1,1])for(const k of [-1,1])b.rod(gold,.016,[x+s*.401,3.594,-2.595],[x,3.594+k*.316,-2.595]);
  }
  for(const s of [-1,1]){
    for(let j=0;j<9;j++){
      const x=s*(2.826-j*.119),z=-2.452+.117*Math.sin(j*2.8);
      b.rod(j%2?'#75283a':'#ac493f',.128,[x,4.114,z],[s*(2.52-j*.047),1.74,z]);
      b.rod(j%2?'#75283a':'#ac493f',.122,[s*(2.52-j*.047),1.74,z],[s*(2.764-j*.083),.518,z]);
    }
    box(b,gold,s*2.385,1.738,-2.31,.737,.087,.131);
    box(b,rose,.487*s,.416,.18,.12,.593,.73);
  }
  box(b,'#915345',0,.548,.127,.979,.162,.762);box(b,rose,0,.801,.525,1.08,.944,.179);
  b.finish();
  return {pick:player.pick,draw(state,t,reduced){
    const seat=state.seated?.phase==='rainCafe'?state.seated:null;
    receipt(state.strip??houseSong,seat?.play?seat.play.index-1:-1);
    player.disc.rotation.y=seat?.play?.start!=null&&!reduced?-(seat.t-seat.play.start)*3.49:0;
    for(let i=0;i<7;i++)glow.setX(i,.44+(seat&&!reduced?1.52*Math.max(0,1-(seat.t-seat.strikes[i])/.61):0));
    glow.needsUpdate=true;
    steam(reduced?0:t);weather(state.sky,reduced?0:t);
  }};
}
