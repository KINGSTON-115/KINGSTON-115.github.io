import * as T from 'three';
import {paint,group,basic,mesh,random,tau,lights} from './art.mjs';
import {beacons,fullSail,starAt} from './star-sail.mjs';
import {inGlass,prints} from './uranus.mjs';

// All plates use the same glass coordinates. A photograph renders the same
// optics as the live view, without an HTML overlay or a second GL context.
function stroke(c,ink,width){c.strokeStyle=ink;c.lineWidth=width;c.stroke();}
function ring(c,x,y,r,ink,width=1,a=0,b=tau){
  c.beginPath();c.arc(x,y,r,a,b);stroke(c,ink,width);
}
function gleam(c,x,y,r,ink,alpha=1){
  const d=c.createRadialGradient(x,y,0,x,y,r);
  d.addColorStop(0,ink);d.addColorStop(.34,ink+'74');d.addColorStop(1,ink+'00');
  c.save();c.globalAlpha*=alpha;c.fillStyle=d;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function spark(c,x,y,r,color){
  c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.79,y);
  c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.79,y);
  c.quadraticCurveTo(x,y,x,y-r);c.fillStyle=color;c.fill();
}
function line(c,ink,width,...coords){
  c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);stroke(c,ink,width);
}
function orbit(c,x,y,w,h,r,ink,width,a=0,b=tau){
  c.beginPath();c.ellipse(x,y,w,h,r,a,b);stroke(c,ink,width);
}
export function planet(c,rng,x,y,r,tilt,halo){
  c.save();c.translate(x,y);c.rotate(tilt);
  gleam(c,0,0,2.35*r,halo,.54);gleam(c,-r*.69,-r*.56,r*.65,'#fff0c7',.75);
  const belt=(a,b)=>{
    for(let i=0;i<48;i++){
      const w=r*(1.35+.014*i);
      if(i>19&&i<27)continue;
      orbit(c,0,0,w,.164*w,0,i%10===0?'#ffedc4be':i%7===1?'#85fbffb0':'#dbf6ff49',i%7?1:2,a,b);
    }
    orbit(c,0,0,r*2.31,r*.38,0,'#fad9a4a6',1.4,a,b);
  };
  if(r>100)belt(Math.PI,tau);
  c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
  const d=c.createRadialGradient(-r*.72,-r*.73,0,-r*.57,-r*.59,r*1.89);
  for(const [v,k] of [[0,'#fff9e0'],[.18,'#95f3ec'],[.41,'#457fb5'],[.57,'#293b7b'],[.72,'#151748'],[.92,'#121531'],[1,'#846299']])d.addColorStop(v,k);
  c.fillStyle=d;c.fillRect(-r,-r,r*2,r*2);
  for(let j=0;j<210;j++){
    const v=r*(rng()*2-1);
    orbit(c,0,v-r*.73,r*1.72,r*.78,0,j%3?'#b4f8ff0b':'#05113620',rng()**3*6+.7,0,Math.PI);
  }
  c.restore();ring(c,0,0,r,'#acffff84',2);ring(c,0,0,r,'#fffbdf',3,3.47,4.82);
  if(r>100)belt(0,Math.PI);c.restore();
}
// Limit large sky plates on phones without reducing the printable sail.
export function skyPlate(w,h,draw){
  const k=matchMedia('(pointer:coarse)').matches ? .6875 : 1;
  return paint(w*k,h*k,c=>{c.scale(k,k);draw(c,w,h);});
}
function firmament(){
  return skyPlate(3072,2048,(c,w,h)=>{
    const rng=random(193177),d=c.createLinearGradient(400,210,w-315,h);
    d.addColorStop(0,'#051733');d.addColorStop(.38,'#101743');d.addColorStop(.61,'#162553');d.addColorStop(1,'#09182a');
    c.fillStyle=d;c.fillRect(0,0,w,h);c.translate(w/2,h/2);
    const plume=x=>145-.45*x+104*Math.sin(.0052*x+.28)+19*Math.cos(.012*x);
    c.globalCompositeOperation='screen';
    for(const [x,y,r,k,a] of [[-130,-90,900,'#41266e',.73],[370,-390,740,'#117497',.5],[-550,211,655,'#943463',.59],[120,500,680,'#2654a1',.64]])gleam(c,x,y,r,k,a);
    // Build a river of dry-brush strokes around a common curl, from cobalt
    // cloud banks down to the smallest flecks of copper and stardust.
    const blues=['#212f86','#1f7494','#704496','#125986','#244d9c'];
    for(let n=0;n<1350;n++){
      const x=(rng()-.5)*w,y=plume(x)+(rng()+rng()-1)*510,r=10+132*rng()**2;
      gleam(c,x,y,r,blues[n%5],.026+.081*rng());
    }
    for(let n=0;n<1260;n++){
      const x=(rng()-.5)*w,len=34+rng()**2*348,j=rng()*2-1,y=j*234+45*Math.sin(x*.009+j*6),z=rng()*6;
      c.beginPath();
      for(let v=0;v<len;v+=5)c.lineTo(x+v,plume(x+v)+y+v*j*.25+13*Math.sin(z+v*.016));
      c.globalAlpha=.028+.14*rng();stroke(c,n%4===0?'#f5bd9b':j<0?'#849af2':'#3bdfe4',.61+5*rng()**4);
    }
    c.globalAlpha=1;
    for(let i=0;i<39000;i++){
      const x=(rng()-.5)*w,y=i%3?plume(x)+(rng()+rng()-1)*381:(rng()-.5)*h,r=.37+2.6*rng()**7;
      c.fillStyle=['#b2deff9e','#fcf8dfb5','#ffe3b17a','#99f6ff9a'][i%4];
      c.fillRect(x,y,r,r);if(i%89===0){gleam(c,x,y,13+r*6,'#72baff',.6);spark(c,x,y,3+r*3,'#fffbcb');}
    }
    c.globalCompositeOperation='source-over';
    orbit(c,-450,-401,771,406,-.38,'#e5be895e',1.5);
    orbit(c,-450,-401,794,417,-.38,'#ffd9a645',1);
    planet(c,rng,-341,-268,114,-.39,'#679afb');planet(c,rng,-532,-166,26,.21,'#ffbd85');
    planet(c,rng,507,303,57,.42,'#9beaf6');planet(c,rng,433,361,11,.13,'#ffe8ac');
    for(const [x,y,r] of [[432,-293,30],[-164,-443,19],[485,435,17],[-531,84,21],[94,344,13]]){
      gleam(c,x,y,r*3,'#80cfff',.74);spark(c,x,y,r,'#fff6cb');
    }
    for(let i=0;i<24;i++){
      const x=210+rng()*710,y=-659+rng()*519,k=54+143*rng(),d=c.createLinearGradient(x,y,x+k,y-k*.71);
      d.addColorStop(0,'#dcfffede');d.addColorStop(1,'#7dfaff00');line(c,d,1.52,x,y,x+k,y-k*.71);gleam(c,x,y,13,'#68faff',.72);
    }
  });
}
function brass(){
  return skyPlate(2816,1408,(c,w,h)=>{
    c.translate(w/2,h/2);
    const radius=535,gold='#ffe2a8',edge='#a57543';
    const rim=c.createRadialGradient(0,0,242,0,0,1040);
    for(const [d,k] of [[0,'#07193000'],[.29,'#07153e21'],[.362,'#020c2391'],[.379,'#080e20f4'],[.62,'#0e1f32fa'],[1,'#030919']])rim.addColorStop(d,k);
    c.fillStyle=rim;c.fillRect(-w/2,-h/2,w,h);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(1030,0);
      for(const r of [260,294,309,350,423])ring(c,0,0,r,'#a8dfff1e',1.2);
      for(let i=0;i<72;i++){
        c.rotate(tau/72);line(c,'#77d5e52c',1.5,310,0,i%6?320:340,0);
        if(i%12===0)line(c,'#f0ae622e',2,350,0,426,0);
      }
      for(const r of [140,211,217])ring(c,0,0,r,'#dfac7355',1.6);
      for(let i=0;i<8;i++){
        c.rotate(tau/8);orbit(c,71,0,87,48,0,'#ffdca348',1.5);
        spark(c,181,0,i%2?8:15,'#f7c88b8a');
      }
      gleam(c,0,0,115,'#2d97ab',.37);spark(c,0,0,53,gold);c.restore();
    }
    for(const [r,l,k] of [[-6,1.3,'#c1efffb5'],[1,3.8,gold],[9,6,edge],[14,1.6,gold],[44,1,'#f5cb8d'],[49,3,edge],[59,1.6,edge],[102,2,'#ddb77745'],[112,1,'#a9f1ec67']])ring(c,0,0,radius+r,k,l);
    for(let i=0;i<240;i++){
      c.rotate(tau/240);line(c,i%5?'#ffeaab80':gold,i%5?1.4:2.4,553,0,i%5?561:573,0);
      if(i%30===0){line(c,gold,2.5,583,0,667,0);ring(c,620,0,23,gold,2);spark(c,620,0,17,gold);}
      else if(i%5===0)spark(c,620,0,i%15===0?9:4,'#f5d5a392');
    }
    for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
      ring(c,0,0,41,'#fff6daae',1.36,a-.41,a+.41);
      c.rotate(tau/4);line(c,'#fbefc9aa',1.6,31,0,62,0);
    }
  });
}
function jewel(color){
  return paint(256,256,c=>{
    c.translate(128,128);gleam(c,0,0,125,color,.7);gleam(c,0,0,67,'#fffac3',.8);
    ring(c,0,0,47,color,2.27);ring(c,0,0,53,'#fef2d179',1.4);
    for(let i=0;i<8;i++){c.rotate(tau/8);spark(c,48,0,6,'#ffffed');}
    spark(c,0,0,89,color);spark(c,0,0,63,'#fffff6');
  });
}
// Three leaves of a translucent folded boat. Reuse these actual plates over
// the frames on the desk; nothing is captured from the player's framebuffer.
function leaf(index){
  return paint(1200,900,c=>{
    c.translate(600,450);c.scale(750,-750);c.lineJoin='round';c.lineCap='round';
    const gold='#fff2ac',white='#ffffed',ink=beacons[index].color;
    function seam(width,...points){
      c.shadowColor='#ff9d38';c.shadowBlur=10;line(c,gold,width,...points);
      c.shadowBlur=0;line(c,white,width*.43,...points);
    }
    function fold(a,b,d,tint,alpha){
      const k=c.createLinearGradient(...a,...b);
      k.addColorStop(0,'#fffbd3');k.addColorStop(.38,tint);k.addColorStop(1,'#325593');
      c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.closePath();
      c.fillStyle=k;c.globalAlpha=alpha;c.fill();c.globalAlpha=1;
      seam(.005,...a,...b,...d,...a);
      for(let i=1;i<9;i++){
        const f=i/9;
        line(c,'#ffe5ad5e',.0017,...a,b[0]*(1-f)+d[0]*f,b[1]*(1-f)+d[1]*f);
      }
    }
    const [mast,left,right]=beacons.map(b=>[b.x,b.y]);
    if(index===0){
      seam(.007,...mast,.025,-.227);
      fold(mast,[.045,-.074],[.397,-.101],ink,.79);
      fold(mast,[.397,-.101],[.23,.208],'#6bdde7',.48);
      fold(mast,[-.178,.457],[-.096,.351],'#ffc362',.92);
      orbit(c,0,.074,.465,.419,.15,'#f4d68766',.0021,0,Math.PI);
      for(let i=0;i<9;i++)spark(c,.457*Math.cos(i*.38),.065+.425*Math.sin(i*.38),i%2?.007:.014,gold);
    }else if(index===1){
      fold(left,[-.296,-.342],[.001,-.198],ink,.86);
      fold([-.034,.289],[-.035,-.074],[-.393,-.102],'#ff9986',.73);
      fold([-.034,.289],[-.393,-.102],[-.205,.17],ink,.43);
      seam(.003,...left,-.033,.291);
      for(let i=0;i<3;i++){
        c.beginPath();c.moveTo(-.15-i*.053,-.319-i*.041);c.bezierCurveTo(-.49,-.425-i*.07,-.71,-.234,-.76,-.31+i*.058);
        stroke(c,i===1?white:ink,.0033);
      }
    }else{
      fold(right,[.284,-.341],[.001,-.198],ink,.83);
      fold([.001,-.198],[.284,-.341],[-.296,-.342],'#77e5ff',.73);
      seam(.0034,...right,.031,.364);
      const rng=random(612);
      for(let i=0;i<110;i++){
        const y=rng(),x=(rng()-.5)*(.91-y*.67);
        line(c,i%4?'#ffebae8f':'#b5fffbe6',.0013+rng()*.0029,x,-.37-.144*y,x+.075*rng(),-.37-.144*y);
      }
      for(const [x,y,s] of [[-.34,-.396,.028],[.48,-.308,.017],[.121,-.486,.023]])spark(c,x,y,s,white);
    }
  });
}
function plate(g,texture,w,h,order){
  const mat=basic(texture,{transparent:true,depthWrite:false,fog:false,side:T.DoubleSide});
  const m=mesh(g,new T.PlaneGeometry(w,h),mat);m.renderOrder=order;return m;
}
// Each knot lifts off its photograph, trails a small wake, then unfurls
// just its own part of the boat. The three frame heights are not identical.
function thread(g,i){
  const b=beacons[i],frame=prints[i],fromX=frame.x/1.406,fromY=(1.114+frame.h-2.426)/1.406;
  const motes=lights(g,Array.from({length:42},(_,j)=>[0,0,0,.092*(1-j/42),j%2?b.color:'#ffeeb5']));
  const pos=motes.geometry.attributes.position;motes.frustumCulled=false;
  const inset=(u,j)=>{
    const f=T.MathUtils.smoothstep(u,0,1),s=Math.sin(f*Math.PI);
    const x=fromX+(b.x-fromX)*f+s*(i===0 ? .148*Math.sin(f*tau) : i===1?-.17:.17);
    const y=fromY+(b.y-fromY)*f+.062*s;
    pos.setXYZ(j,x,y,.16*(1-f)+.03*s);
  };
  return (u,pin)=>{
    motes.visible=pin.visible&&u>0&&u<1.51;
    if(u>=1.51){pin.position.set(b.x,b.y,.001);return;}
    for(let j=0;j<pos.count;j++)inset(u-j*.012,j);
    pin.position.fromBufferAttribute(pos,0);pos.needsUpdate=true;
  };
}
function buildSail(g,plates,desk){
  const marks=beacons.map((b,i)=>{
    const sail=plate(g,plates[i].leaf,1.6,1.2,4+i);
    const pin=plate(g,plates[i].jewel,.388,.388,9);pin.position.set(b.x,b.y,.001);
    return {sail,pin,trail:desk?thread(g,i):null};
  });
  const dust=lights(g,Array.from({length:114},(_,i)=>{
    const a=i*.173;return [.708*Math.cos(a),-.39+.061*Math.sin(3*a)+.023*Math.cos(a*8),.083*Math.sin(a),.021+i%7*.006,'#ffdd7a'];
  }));
  return (s,p,time,reduced)=>{
    const t=reduced?0:time,hit=desk?-1:starAt(p);
    const since=desk?s.returned:s.chime?.time,age=reduced||since==null?10:time-since;
    for(const [i,{sail,pin,trail}] of marks.entries()){
      const fly=(age-.34-i*.172)/.87;
      const lit=!!(s.lamps&(1<<i));
      const v=desk?T.MathUtils.smoothstep(fly,.82,1.65):s.chime?.i===i?T.MathUtils.smoothstep(age,0,.94):1;
      const k=reduced?1:1+.071*Math.cos(2.24*t+i*1.72);
      pin.visible=!desk||lit;trail?.(fly,pin);
      pin.scale.setScalar(k*(lit ? .696+(1-v)*.79 : hit===i?1.35:1));
      sail.visible=lit;sail.material.opacity=v;
      // Each sheet opens from its own star, not from the middle of the plate.
      sail.scale.setScalar(v);sail.position.set(beacons[i].x*(1-v),beacons[i].y*(1-v),0);
    }
    dust.visible=s.lamps===fullSail&&age>(desk?1.79:.6);dust.position.y=.021*Math.sin(t*1.83);
    if(desk){g.rotation.z=Math.sin(t*.78)*.025;g.position.y=2.426+.036*Math.sin(t*1.16);}
  };
}
// The last fold is still there if the visitor looks back from the jetty.
export function mooredSail(parent){
  const boat=group(parent,0,1.06,19.43,Math.PI-.17);boat.scale.setScalar(4.06);
  beacons.forEach((b,i)=>{
    plate(boat,leaf(i),1.6,1.2,4+i);
    plate(boat,jewel(b.color),.306,.306,9).position.set(b.x,b.y,.002);
  });
  return t=>{boat.position.y=1.06+.048*Math.sin(t*1.63);boat.rotation.z=.031*Math.cos(t*1.15);};
}
function optics(parent,plates){
  const lens=group(parent,0,0,-10);lens.scale.setScalar(10);
  const field=group(lens),hull=group(field),animate=buildSail(hull,plates,false);
  const space=mesh(lens,new T.PlaneGeometry(4.8,3.2),basic(firmament(),{fog:false}));
  // The body of the instrument stays fixed while the further stars move more slowly.
  const rim=plate(lens,brass(),8,8,12),{position,uv}=rim.geometry.attributes;
  // Use edge clamping beyond the engraving on ultrawide displays. Rotate the
  // instrument, not the sky, when the player turns the phone upright.
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/5.04,.5+position.getY(i)/2.52);
  const rng=random(163225),fire=lights(field,Array.from({length:562},()=>[(rng()-.5)*4,(rng()-.5)*3,.012,.004+rng()**4*.047,rng()<.5?'#9fefff':'#fff4bb']));
  fire.renderOrder=2;
  return (s,p,time,reduced,aspect)=>{
    lens.visible=inGlass(s);if(!lens.visible)return;
    rim.rotation.z=aspect<1?Math.PI/2:0;
    field.position.set(-p.angle,-p.pitch,0);space.position.set(-.65*p.angle,-.65*p.pitch,-.008);
    fire.position.x=reduced?0:.043*Math.cos(time*.28);
    animate(s,p,time,reduced);
  };
}
// The final constellation uses the very same sheets as the desk and lens.
// Three different shooting-star paths trace them into the sky in reverse.
function unfurl(parent,plates){
  const chart=group(parent,0,39.6,-157);
  const marks=beacons.map((b,i)=>{
    const sail=plate(chart,plates[i].leaf,1.6,1.2,4+i),pin=plate(chart,plates[i].jewel,.42,.42,9);
    const tail=lights(chart,Array.from({length:59},(_,j)=>[0,0,0,1.9*(1-j/59),j%2?b.color:'#fff4b1']));
    tail.frustumCulled=false;return {sail,pin,tail};
  });
  return (phase,t,aspect)=>{
    chart.visible=phase>0;if(!chart.visible)return;
    chart.scale.setScalar(20.2*Math.min(1,aspect*2.27));
    chart.position.y=39.6+.28*Math.sin(t*.98);
    for(const [i,{sail,pin,tail}] of marks.entries()){
      const b=beacons[i],age=phase*2.9-i*.247,k=T.MathUtils.smoothstep(age,1.1,2.4);
      const p=tail.geometry.attributes.position;tail.visible=age<1.92&&age>0;
      for(let j=0;j<p.count;j++){
        const u=T.MathUtils.smoothstep(age-.012*j,0,1.26),bend=Math.sin(u*Math.PI);
        p.setXYZ(j,b.x*u+(i===0?.23*Math.sin(u*tau):i===1?-.41:.41)*bend,-.62+(b.y+.62)*u+.26*bend,.004);
      }
      pin.position.fromBufferAttribute(p,0);p.needsUpdate=true;
      pin.scale.setScalar(T.MathUtils.smoothstep(age,0,.27)*(1.19-.47*k));
      sail.scale.setScalar(k);sail.position.set(b.x*(1-k),b.y*(1-k),0);sail.material.opacity=k;
    }
  };
}
export function nightInstrument(parent,room){
  let glass,desk,plates,target,stars;
  const display=group(room,0,2.426,-2.07);display.scale.setScalar(1.406);
  const light=new T.PointLight('#91faff',0,3.5);light.position.set(0,2.24,-1.68);room.add(light);
  return (s,p,time,reduced,aspect)=>{
    const using=inGlass(s);room.visible=!using;
    if(using||s.lamps||s.fold)plates??=beacons.map((b,i)=>({leaf:leaf(i),jewel:jewel(b.color)}));
    if(s.fold)stars??=unfurl(parent,plates);
    stars?.(s.fold??0,reduced?0:time,aspect);
    if(using)glass??=optics(parent,plates);
    glass?.(s,p,time,reduced,aspect);
    if(using)return;
    display.visible=!!s.lamps;
    if(!target&&s.lamps===fullSail){
      target=mesh(room.getObjectByName('diya-photos'),new T.PlaneGeometry(1.68,1.03),
        new T.MeshBasicMaterial({visible:false}),0,2.47,-2.07);
    }
    // Raycasts include invisible materials. Remove the boarding target on replay.
    if(target)target.userData.photo=s.lamps===fullSail?'sail':undefined;
    light.intensity=s.lamps===fullSail?2.5:0;
    if(display.visible){desk??=buildSail(display,plates,true);desk(s,p,time,reduced);}
  };
}
