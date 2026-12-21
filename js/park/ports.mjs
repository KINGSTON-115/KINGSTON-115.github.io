import * as T from 'three';
import {group,mesh,basic,lights,paint,tau,random,workshop,sign} from './art.mjs';
import {excursion} from './excursions.mjs';
import {destination,iceWalls,crystalPath} from './king-route.mjs';
import {hoop,oval} from './king.mjs';

const dark='#24243c',gold='#edaa45',cream='#ffeec0',glint='!#ffdc86';
// Local sets use a painted wash for the distant horizon. The nearest rim,
// streets, arcades and walls are geometry, with room to walk behind them.
function horizon(g,b,rng,port){
  const {id,sky}=port,night=['crater','laurel','drift'].includes(id);
  const backdrop=paint(2048,768,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,475);
    grad.addColorStop(0,sky[0]);grad.addColorStop(.47,sky[0]);grad.addColorStop(.74,sky[1]);grad.addColorStop(.846,sky[2]);grad.addColorStop(1,sky[2]);
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    c.globalCompositeOperation='screen';
    for(let i=0;i<240;i++){
      const x=rng()*w,y=310+Math.sin(x*tau*3/w)*37+rng()*64,r=7+61*rng();
      const wash=c.createRadialGradient(x,y,0,x,y,r);wash.addColorStop(0,night?'#9177e33d':'#fff6d243');wash.addColorStop(1,'#ffe8df00');
      c.fillStyle=wash;c.fillRect(x-r,y-r,2*r,2*r);
    }
    if(night)for(let i=0;i<2600;i++){
      const x=rng()*w,y=rng()*370;c.fillStyle=i%8?'#d6e8ffba':'#fff7dd';c.fillRect(x,y,1,1);
      if(i%36===0){c.fillRect(x-2,y,5,.6);c.fillRect(x,y-2,.6,5);}
    }
  });
  mesh(g,new T.SphereGeometry(159,56,30),basic(backdrop,{side:T.BackSide,fog:false}));
  if(!night){
    mesh(g,new T.CircleGeometry(9.8,56),new T.MeshBasicMaterial({color:'#fff6ca',fog:false}),-21,23,-95);
    lights(g,[[-21,23,-94,97,'#ffbd6c']]);
  }
  const colors=night?['#39446b','#3c5881','#475075']:['#a84d48','#a7544c','#da8262'];
  for(let i=0;i<120;i++){
    const a=i*tau/120,r=50+rng()*26,h=4+rng()**1.8*20,x=r*Math.sin(a),z=r*Math.cos(a);
    b.add('cone',colors[i%3],x,0,z,8,h*1.71,12,a,.06,rng()*.42-.21);
    if(id==='drift')b.add('cone','#a9e5ff',x,h*.41,z,4.78,h*.94,7,a);
  }
}
function floor(g,rng,color,id){
  const map=paint(768,768,(c,w,h)=>{
    c.fillStyle=color;c.fillRect(0,0,w,h);
    const street=id==='boulevard';
    for(let i=0;i<2900;i++){
      const x=w*rng(),y=h*rng(),size=rng()**5*11+1;
      c.fillStyle=i%2?'#ffeac025':'#24173119';c.fillRect(x,y,size*1.9,size*.51);
    }
    if(street)for(let i=0;i<8;i++){
      c.fillStyle='#271e3944';c.fillRect(i*96,0,2,h);c.fillRect(0,i*96,w,2);
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(12,12);
  mesh(g,new T.PlaneGeometry(120,120),new T.MeshLambertMaterial({map}),0,-.019,0,-Math.PI/2);
}
function shade(g,x,z,w,d){
  const smear=paint(96,96,c=>{
    const a=c.createRadialGradient(48,48,0,48,48,48);a.addColorStop(0,'#221536c9');a.addColorStop(1,'#280d3000');c.fillStyle=a;c.fillRect(0,0,96,96);
  });
  mesh(g,new T.PlaneGeometry(w,d),basic(smear,{transparent:true,depthWrite:false}),x,.012,z,-Math.PI/2);
}
// A pierced, damascened crescent hangs over the impact site.
function crater(g,b,rng){
  const crescent=paint(768,768,c=>{
    c.translate(384,384);c.rotate(.39);
    const glow=c.createRadialGradient(0,0,140,0,0,374);glow.addColorStop(0,'#ffcc58');glow.addColorStop(1,'#fffac2');
    c.fillStyle=glow;c.beginPath();c.arc(0,0,366,0,tau);c.fill();
    c.globalCompositeOperation='source-atop';
    for(let i=0;i<32;i++){
      const a=i*tau/32,r=207+112*Math.sin(i*2.725),x=Math.cos(a)*r,y=Math.sin(a)*r;
      c.lineWidth=7;c.strokeStyle='#ba702f7d';c.beginPath();
      for(let j=0;j<84;j++)c.lineTo(x+Math.sin(j*.153)*j*.934,y+Math.cos(j*.153)*j*.934);c.stroke();
    }
    c.globalCompositeOperation='destination-out';c.beginPath();c.arc(-136,-35,343,0,tau);c.fill();
  });
  mesh(g,new T.PlaneGeometry(29,29),basic(crescent,{fog:false,transparent:true}),-11,21,-48);
  lights(g,[[-1,24,-47,52,'#ffbd47'],[-4,16,-46,34,'#ff8a49']]);
  for(let i=0;i<118;i++){
    const a=i*tau/118,x=Math.sin(a),z=Math.cos(a),h=1.7+rng()*3+2.2*(z+1),r=19+rng()*2;
    b.add('leaf',i%2?'#34415a':'#233451',r*x,0,r*z,1.9,h,2.91,a,.19);
    b.add('orb','#486073',r*x,h*.779,r*z,1.9,.71,2.96,a);
    const d=28+9*rng(),y=3+rng()**2*11;
    b.add('box',i%3?'#152846':'#253251',d*x,y/2,d*z,1.66,y,2.73,a);
    for(let j=0;j<y-1;j++)if(rng()>.36)b.add('box',j%3?glint:'!#9aefff',(d-1.39)*x,j+.55,(d-1.39)*z,.88,.186,.038,a);
    const k=5+rng()*10;b.add('leaf','#33405a',k*x,0,k*z,.29,.13,.39,a);
  }
  // The solitary sign on one side of the crater balances the launch mast.
  {
    const x=-7,z=-6;shade(g,x,z,7,5);b.add('box','#312a39',x,1.36,z,3.68,2.72,2.8);
    b.add('box','#92383d',x,2.49,z+1.62,4.1,.27,1.29,0,.21);
    for(let i=-2;i<=2;i++){
      b.add('box','!#f9a14f',x+i*.62,1.235,z+1.41,.54,1.57,.052);
      b.add('box',dark,x+i*.62,1.43,z+1.45,.536,.034,.046);
    }
    for(const j of [-1,1]){b.add('leaf','!#ff532f',x+1.78*j,2.02,z+2,.252,.445,.252);b.bulb(x+1.78*j,1.83,z+2,.08,2.1);}
    const plaque=sign(g,x,3.04,z+1.4,2,.714,(c,w,h)=>{
      c.fillStyle='#631931';c.fillRect(0,0,w,h);c.fillStyle='#ffebc4';c.font='bold 202px serif';c.textAlign='center';c.fillText('麵　館',w/2,207);
    });plaque.rotation.x=-.08;
  }
  shade(g,8,-9,8,6);
  for(const s of [-1,1]){
    b.rod(dark,.107,[8+s,0,-9],[8+s*.25,8,-9]);
    for(let j=0;j<8;j++)b.rod(j%2?gold:dark,.056,[8+s*(1-.09*j),j,-9],[8-s*(.91-.09*j),j+1,-9]);
  }
  b.rod(gold,.064,[8,7,-9],[8,10,-9]);b.bulb(8,10,-9,.122,3.51,'#ff4636');
  b.rod(dark,.128,[6.04,6.3,-9],[9.96,6.3,-9]);
  for(let j=0;j<5;j++)b.bulb(6.48+j*.76,6.3,-8.87,.224,2.95);
  const kites=group(g),flight=workshop(kites);
  for(let j=0;j<12;j++){
    const x=rng()*27-13,y=4+rng()*11,z=-3-rng()*19;
    flight.add('box',j%3?'!#f9533c':glint,x,y,z,.91,.91,.033,0,.45,.785);
    for(let i=0;i<6;i++)flight.rod(cream,.015,[x+.27*Math.sin(i),y-.57-i*.44,z],[x+.27*Math.sin(i+1),y-1.01-i*.44,z]);
  }
  flight.finish();
  return (t,u)=>{kites.visible=u>=0;kites.position.set(1.8*Math.sin(t*.41),-17*Math.exp(-u*.94)+.48*Math.sin(t*.92),0);};
}
function laurel(g,b,rng){
  for(let i=0;i<110;i++){
    const a=tau*i/110,r=26+14*rng(),h=5+rng()*10;
    b.add('leaf','#55698a',r*Math.sin(a),0,r*Math.cos(a),3,h,4,a,.24);
  }
  for(let i=0;i<85;i++){
    const x=rng()*44-22,z=rng()*43-21,r=.08+1.17*rng()**3;
    b.add('orb','#627392',x,0,z,r,r*.47,r*.84,i);b.add('post','#425074',x,0,z,r*1.21,.013,r*1.21);
  }
  const z=-5.5;shade(g,0,z,16,12);
  function fork(start,yaw,pitch,length,width,level){
    const [x,y,z]=start,end=[x+Math.sin(yaw)*Math.cos(pitch)*length,y+Math.sin(pitch)*length,z+Math.cos(yaw)*Math.cos(pitch)*length];
    b.rod(level>2?'#214759':'#334960',width,start,end);
    b.add('leaf','#304961',...end,width*1.17,width*1.12,width*1.15);
    if(level>0){
      for(const s of [-1,1])fork(end,yaw+s*(.32+rng()),pitch*.54+rng()*.95-.4,length*.706,width*.616,level-1);
    }else{
      b.add('leaf',rng()>.5?'#42888c':'#567c98',...end,.65,.34,.74,yaw);
      if(rng()<.61)b.bulb(end[0],end[1]-.38,end[2],.041,1.117,'#70efff');
    }
  }
  for(let i=0;i<9;i++){
    const a=tau*i/9,x=Math.sin(a),v=Math.cos(a);
    b.rod('#2b6574',.49,[x*3.1,0,z+v*3.1],[x*.62,2.91,z+v*.62]);
    b.rod('#276075',.752,[x*1.67,0,z+v*1.67],[.61,5.5,z]);
    fork([.4,4.6+rng()*1.7,z],a,.47+rng()*.74,2.56,.492,4);
  }
  for(let j=0;j<6;j++)hoop(g,'#7db1bd',0,.039,z,2.64+j*.76,.028,Math.PI/2);
  const spring=group(g,0,0,z),jets=workshop(spring);
  for(let j=0;j<40;j++){
    const a=tau*j/40,r=2.47+rng()*.45,h=1.2+rng()**3*4;
    jets.add('cone','!#5ae9ff',r*Math.sin(a),h*.5,r*Math.cos(a),.129,h,.146,a,-.19);
    jets.bulb(r*Math.sin(a),h,r*Math.cos(a),.055,2,'#41dfff');
  }
  jets.finish();const glow=new T.PointLight('#4bf4ff',56,13);glow.position.set(0,3.4,z+2.3);g.add(glow);
  lights(g,[[15,17,-36,43,'#79deff']]);mesh(g,new T.CircleGeometry(4.49,64),new T.MeshBasicMaterial({color:'#bdf6ff',fog:false}),15,17,-36);
  return (t,u)=>{spring.scale.y=u<0?.021:Math.min(1,.08+u)*(.93+.19*Math.sin(3*t));glow.intensity=u<0?18:89;};
}
function boulevard(g,b,rng){
  const bulbs=group(g),neon=workshop(bulbs),words=['火 星','零 重 力','旅 店','星 際','修 理','星 港','食 堂','航 線'];
  for(const side of [-1,1]){
    const shade=paint(64,16,(c,w,h)=>{
      const grad=c.createLinearGradient(0,0,w,0);grad.addColorStop(0,'#30153200');grad.addColorStop(1,'#1c103080');c.fillStyle=grad;c.fillRect(0,0,w,h);
    });
    mesh(g,new T.PlaneGeometry(3.95,56),basic(shade,{transparent:true,depthWrite:false}),side*4,.032,0,-Math.PI/2).rotation.z=side<0?Math.PI:0;
  }
  const screens=words.map((word,i)=>basic(paint(384,512,(c,w,h)=>{
    c.fillStyle=['#e7493b','#066674','#482267','#d37b1f'][i%4];c.fillRect(0,0,w,h);
    c.strokeStyle='#ffe592';c.lineWidth=9;c.strokeRect(14,14,w-28,h-28);
    c.fillStyle='#fff1ce';c.textAlign='center';c.font='bold 91px serif';c.fillText(word,w/2,432);
    c.translate(w/2,196);c.rotate(i+.32);c.beginPath();c.arc(0,0,80,0,tau);c.fill();c.beginPath();c.ellipse(0,0,136,23,0,0,tau);c.stroke();
  })));
  for(const s of [-1,1]){
    b.add('box','#d7b683',s*5.91,.077,0,1.31,.2,59);
    for(let i=0;i<17;i++){
      const x=8.81*s,z=28-i*3.86,h=6+13*rng(),tint=['#bb5d43','#477486','#e8af5a','#7c4250'][i%4];
      b.add('box',tint,x,h/2,z,5.73,h,3.82);
      b.add('post',dark,x,h+.4,z,1.92,.77,1.92);b.rod(gold,.08,[x,h+.66,z],[x,h+3,z]);
      b.add('box',dark,5.941*s,1.42,z,.078,2.92,3.62);
      for(let j=-2;j<=2;j++)b.add('box','!#ffc67a',5.885*s,1.25,z+j*.64,.043,2.01,.554);
      for(let j=0;j<10;j++)b.add('box',j%2?cream:'#ad3031',5.419*s,2.87,z-1.71+j*.38,1.37,.15,.38,0,0,.211*s);
      for(let j=4;j<h-.7;j+=1.64){
        b.add('box',dark,5.925*s,j,z,.167,1.06,3.3);b.add('box',gold,5.79*s,j-.5,z,.344,.127,3.58);
        for(let k=-1;k<2;k++)neon.add('box',k?'!#96f9fd':glint,5.806*s,j,z+k,.11,.76,.894);
      }
      const y=4.5+rng()*1.73;
      b.rod(dark,.08,[6*s,y+.89,z],[4.39*s,y+.89,z]);
      if(i%2===0){
        b.add('post',dark,5.76*s,1.4,z+1.77,.141,2.8,.141);
        b.add('post',gold,5.76*s,.331,z+1.77,.247,.662,.247);
        b.add('box','#552438',5.836*s,.711,z,.102,.062,3.51);
      }
      const board=mesh(g,new T.PlaneGeometry(1.69,2.25),screens[(i+(s>0?3:1))%8],s*4.758,y,z+.15);board.rotation.y=-s*.442;
      neon.bulb(4.13*s,y-.95,z+.33,.106,2.31,'#f28e4b');
    }
    b.add('box',gold,3.91*s,.008,0,.115,.022,58);
  }
  for(let j=-3;j<4;j++){
    const z=j*8.5;for(let k=-8;k<=8;k++){
      const y=6.1+1.36*(k/8)**2,x=k*.701;
      b.rod(dark,.028,[x,y,z],[x+.701,6.1+1.36*((k+1)/8)**2,z]);
      b.add('cone',k%2?'#ffbd42':'#d03547',x,y-.286,z,.27,.553,.068,0,Math.PI);
      neon.bulb(x,y,z,.075,1.04);
    }
  }
  for(let j=0;j<10;j++){
    const h=3+j*1.7;b.add('circle',j%2?'#a33d35':gold,0,h,-31,6-j*.511,1.67,6-j*.511);
    b.add('circle',dark,0,h+.74,-31,6.61-j*.511,.327,6.61-j*.511);
  }
  b.add('cone',gold,0,21.57,-31,1.34,5.4,1.34);
  neon.finish();const cars=group(g),cab=workshop(cars);
  for(let i=0;i<6;i++){
    const x=(-1)**i*2.31,z=-48+i*12,y=i%2?10.6:8.6;
    cab.add('leaf',i%2?gold:'#fe6657',x,y,z,1.462,.524,2.19);cab.add('leaf',dark,x,y+.36,z,1.08,.512,1.25);
    cab.bulb(x,y,z+2.03,.19,3.2,'#40d5ff');
  }
  cab.finish();
  return (t,u)=>{bulbs.visible=u>=0;cars.position.z=(t*4)%12;cars.position.y=.37*Math.cos(t);};
}
function mesa(g,b,rng){
  const colors=['#692637','#92303b','#b74631','#d66239','#db8e4e'];
  for(const s of [-1,1])for(let i=0;i<55;i++){
    const z=i*1.58-43,x=2*Math.sin(z*.22)+s*(11.7+rng()*4),h=2+10*rng()**2+3*Math.sin(i*.38);
    for(let j=0;j<5;j++)b.add('leaf',colors[j],x,h*(j+.1)/5,z,4.14-j*.17,h*.29,3+rng(),i);
    for(let j=0;j<5;j++)b.add('orb',colors[j],x-s*(4+2*rng()),0,z+.5*j,.49,.53*rng(),.422,i);
    if(i%5===0){
      b.add('post','#97423d',x+s*7,7,z,4,15,3,i);b.add('leaf','#bc5944',x+s*7,15,z,5,3,4,i);
    }
  }
  for(let i=0;i<28;i++){
    const a=Math.PI*i/27;b.add('leaf',colors[2+i%3],Math.cos(a)*9,Math.sin(a)*9.3,-13,1.69,1.53,2.09,a);
  }
  shade(g,0,-13,21,5);
  for(let i=0;i<50;i++){
    const z=rng()*45-22.5,x=2*Math.sin(z*.22)+(i%2?1:-1)*(5+rng()*2.3);
    b.add('leaf','#81413c',x,.03,z,.31,.28,.41,i);b.add('cone','#efb459',x+.35,.21,z,.153,.46,.134,i,.45);
  }
  const squad=group(g),f=workshop(squad);
  for(let i=-2;i<=2;i++){
    const x=i*1.9,y=5.6-Math.abs(i)*.36,z=-Math.abs(i)*2.3;
    f.add('leaf',cream,x,y,z,.476,.338,1.49);f.add('leaf',dark,x,y+.241,z,.269,.18,.46);
    for(const k of [-1,1])f.add('box',gold,x+.655*k,y,z-.34,1.317,.077,.418,-k*.39);
    f.rod('!#ffcc88',.06,[x,y,z-1],[x,y,z-6]);f.bulb(x,y,z-1,.17,2.14);
  }
  f.finish();
  return (t,u)=>{squad.visible=u>=0;squad.position.set(Math.sin(t*.84),.51*Math.cos(t),-30+u%8*10);};
}
function bigTop(g,b,rng){
  // Stage, raked seating and a striped roof tied to one high brass oculus.
  for(let i=0;i<56;i++){
    const a=tau*i/56,x=Math.sin(a),z=Math.cos(a);
    b.add('box',i%2?'#a42e36':'#642137',15*x,4.9,15*z,1.76,10,.6,a);
    if(z>-.62)for(let j=0;j<4;j++){
      const r=11.67+.73*j;b.add('box',dark,x*r,j*.291,z*r,1.71,.82,.83,a);
      b.add('box','#a53d36',x*r,j*.291+.488,z*r,1.68,.17,.71,a);
    }
    b.rod(gold,.047,[15*x,9,15*z],[2*x,15,2*z]);
    b.bulb(11*x,6.86+Math.sin(a*8),11*z,.076,1.34);
    b.add('box',i%2?cream:'#b51f2e',5.4*x,.08,5.4*z,.644,.14,.342,a);
  }
  for(const col of ['#d84634','#f9ca7c']){
    const geo=new T.CylinderGeometry(2,15.23,6,56,1,true),v=geo.index.array,offset=col==='#d84634'?0:6;
    geo.setIndex(Array.from(v).filter((_,i)=>i%12>=offset&&i%12<offset+6));
    mesh(g,geo,new T.MeshLambertMaterial({color:col,side:T.DoubleSide}),0,12,0);
  }
  for(const [r,y] of [[2,15],[11,7],[5.18,.1]])hoop(g,gold,0,y,0,r,.125,Math.PI/2);
  for(const s of [-1,1]){
    b.add('post',gold,6.51*s,4.6,-6.87,.34,9.2,.34);
    b.add('cone',gold,6.51*s,9.62,-6.87,.63,1.22,.63);
    b.add('box',gold,6.51*s,1.09,-6.87,1.12,2.18,1.12);
    const spot=new T.PointLight('#ffb051',35,13);spot.position.set(s*4.5,3.2,-4.53);g.add(spot);
  }
  const curtains=[-1,1].map(s=>{
    const cloth=group(g,6.53*s,0,-6.83),fold=workshop(cloth);
    for(let j=0;j<19;j++){
      const x=-s*j*.358;fold.add('post',j%2?'#841934':'#c22136',x,4.21,0,.31,8.41,.26);
      fold.add('post',gold,x,.36,0,.314,.098,.264);
      b.add('leaf','#aa1630',6.48*s+x,8+.444*Math.cos(j*.65),-6.54,1.16,.939,.661);
      b.bulb(6.48*s+x,7.34+.444*Math.cos(j*.65),-5.94,.073,.81);
    }
    fold.finish();return cloth;
  });
  const show=group(g,0,3.76,-8.32),spin=workshop(show);
  for(let i=0;i<5;i++){
    const a=i*tau/5;spin.rod(glint,.076,[3*Math.sin(a),3*Math.cos(a),0],[3*Math.sin(a+tau*.4),3*Math.cos(a+tau*.4),0]);
    spin.bulb(3*Math.sin(a),3*Math.cos(a),0,.179,3.41);
  }
  spin.finish();hoop(show,gold,0,0,0,3.1,.086);
  const confetti=group(g),fall=workshop(confetti);
  for(let i=0;i<360;i++)fall.add('box',[glint,'!#fe5e67','!#8af5ff'][i%3],rng()*16-8,14*rng(),rng()*12-6,.066,.141,.036,i,i*.62);
  fall.finish();
  return (t,u)=>{
    for(const curtain of curtains)curtain.scale.x=1-.83*T.MathUtils.smoothstep(u,0,2.4);
    show.rotation.z=t*.29;confetti.visible=u>1.6;confetti.position.y=5-(u*1.75)%19;confetti.rotation.y=.19*t;
  };
}
function drift(g,b,rng){
  for(const [x,z,w,d] of iceWalls){
    shade(g,x,z,w+3,d+3);
    const vertical=d>w,n=Math.ceil(Math.max(w,d)/1.67),len=Math.max(w,d)/n;
    for(let i=0;i<n;i++)for(let j=0;j<6;j++){
      const offset=(i-(n-1)/2)*len,top=j===5;
      b.add('box',top?'#ecfcff':['#77b2de','#4d8cca','#589cd2','#6dc2e2'][Math.floor(4*rng())],
        x+(vertical?0:offset),.288+j*.597,z+(vertical?offset:0),len-.024,.581,top?1.183:1.11,vertical?Math.PI/2:0);
    }
    for(let i=0;i<13;i++){
      const offset=(rng()-.5)*Math.max(w,d);b.add('cone','#b8eaff',x+(vertical?.57:offset),2.91,z+(vertical?offset:.57),.09,.48+rng()*.61,.09,0,Math.PI);
    }
  }
  for(let i=0;i<68;i++){
    const a=i*tau/68,x=26*Math.sin(a),z=26*Math.cos(a);
    b.add('leaf','#6699c5',x,0,z,4,3+rng()*10,3,a);b.add('cone','#e6fcff',x,6,z,2.95,8,3,a);
  }
  for(const x of [-13,-7,0,7,13]){
    const z=-19.11+.26*Math.abs(x),stories=x===0?4:Math.abs(x)===7?2:1;
    for(let j=0;j<stories;j++){
      const y=j*3.22,r=3-j*.48;
      b.add('circle','#5390c9',x,y+1.59,z,r,3.29,r);
      for(const [h,scale] of [[.22,1.04],[2.86,1.12],[3.1,1.09]])b.add('circle','#effcff',x,y+h,z,r*scale,.22,r*scale);
      for(let i=0;i<14;i++){
        const a=tau*i/14;b.add('box',glint,x+r*Math.sin(a),y+1.74,z+r*Math.cos(a),.36,1.09,.12,a);
      }
    }
    const r=3.68-stories*.48;oval(g,'#cffaff',x,stories*3.22,z,r,r,r);
    b.add('cone',gold,x,stories*3.22+r,z,.268,2.84,.268);
  }
  const snow=lights(g,Array.from({length:1950},()=>[rng()*53-26,rng()*32,rng()*53-26,.05+rng()*.29,'#eaffff']));
  const guide=group(g),trail=workshop(guide),path=crystalPath;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,d]=path[i];
    for(let j=0;j<6;j++)trail.bulb(x+(a-x)*j/6,.32,z+(d-z)*j/6,.092,.97,'#ffbf39');
  }
  trail.finish();
  return (t,u)=>{snow.position.y=-t*1.16%16;guide.visible=u>=0;guide.position.y=.13*Math.sin(t*3);};
}
function ring(g,b,rng){
  const fire=group(g),f=workshop(fire);
  for(let i=0;i<80;i++){
    const a=tau*i/80,x=Math.sin(a),z=Math.cos(a);
    b.add('box','#813733',23*x,6.7,23*z,1.98,13.38,1.95,a);
    for(let j=0;j<8;j++){
      const r=17+j*.691;
      b.add('box',j%2?'#522539':'#391e2b',r*x,1.1+j*.68,r*z,1.91,1.57,1.13,a);
      b.add('box',j%4?'#ad6552':gold,r*x,1.83+j*.68,r*z,1.87,.12,1.2,a);
      for(let k=-1;k<2;k++)b.add('orb',[dark,'#6a3d4a','#c87337'][Math.floor(rng()*3)],x*r+z*.49*k,2.1+j*.68,z*r-x*.49*k,.221,.32,.238);
    }
    if(i%4===0){
      b.add('post',gold,x*21,10,z*21,.5,7,.5);
      b.add('cone','#722132',x*21,14.83,z*21,1.2,3.19,1.2);
      b.add('box','#c11c2a',x*16,4.36,z*16,1.69,5.24,.2,a);
      b.add('box',gold,x*15.8,4.07,z*15.8,1,1,.24,a,0,Math.PI/4);
    }
    if(i%8===4){
      b.add('post',dark,x*15.5,1.57,z*15.5,.386,3.14,.386);
      b.add('cone',gold,x*15.5,3.11,z*15.5,1,1.1,1,a,Math.PI);
      for(let j=0;j<8;j++)f.add('cone',j%2?glint:'!#ff582c',x*15.5+rng()-.5,1,z*15.5+rng()-.5,.432,1.5+2.63*rng(),.446,0,rng()*.44);
      f.bulb(x*15.5,1.41,z*15.5,.293,8.1,'#ff7d37');
    }
  }
  for(const [y,r] of [[.043,5],[.043,5.52],[.043,15.81],[8.15,21.47],[12.44,21.73],[13.4,22.32]])hoop(g,gold,0,y,0,r,y>1?.411:.064,Math.PI/2);
  for(const s of [-1,1]){
    b.add('box','#782233',s*2.24,5,-15.1,4.43,10,1.4);
    for(const x of [.22,4.57,5.31])b.add('box',gold,s*x,5,-14.29,.378,10,.443);
    for(let j=0;j<9;j++)for(let i=0;i<3;i++)b.add('orb',gold,s*(1+i*1.28),j+1,-14.26,.14,.148,.168);
    const p=1.3*s;b.rod(cream,.413,[p,10.54,-13.28],[3.55*s,11.41,-13.28]);b.add('cone',cream,3.82*s,12.09,-13.28,.505,2.1,.505,0,0,-s*.32);
  }
  b.add('box','#4d1e26',0,10.11,-15.28,12.54,1.18,3.9);
  b.add('box',gold,0,10.12,-13.21,2.73,2.73,.382,0,0,Math.PI/4);
  f.finish();fire.position.y=3.48;
  return (t,u)=>{fire.visible=u>=0;fire.scale.y=(.95+.126*Math.sin(t*8))*Math.min(1,Math.max(.1,u*1.7));};
}
const scenes={crater,laurel,boulevard,mesa,bigTop,drift,ring};
const grounds={crater:'#49576e',laurel:'#8694af',boulevard:'#bb997d',mesa:'#df9450',bigTop:'#ad5337',drift:'#caecff',ring:'#d19450'};
export function landscapeAt(scene,g,ship){
  const port=destination(ship),id=port.id,rng=random(409+id.length*19),b=workshop(g);
  const night=['crater','laurel','drift'].includes(id),warm=['ring','bigTop','mesa'].includes(id);
  scene.fog=new T.FogExp2(port.sky[2],id==='bigTop'?.009:night?.014:.019);
  g.add(new T.HemisphereLight(warm?'#ffe1ad':'#ceddff',warm?'#df665c':'#9088bf',night?1.28:1.68));
  const sun=new T.DirectionalLight(night?'#bfe5ff':'#ffe0b4',night?1.36:2.29);sun.position.set(-8,10,-3);g.add(sun);
  horizon(g,b,rng,port);floor(g,rng,grounds[id],id);
  const animate=scenes[id](g,b,rng),e=excursion(ship);
  const compass=e&&trailhead(g,b,e);
  b.finish();
  return (s,time,reduced)=>{
    const t=reduced?0:time;
    if(compass){compass.position.y=1.39+.11*Math.sin(t*1.87);compass.rotation.y=.53*Math.sin(t*.92);}
    animate(t,s.effect==null?-1:reduced?3.4:time-s.effect);
  };
}
// A suspended diamond is also the language of the three indoor trails.
function trailhead(g,b,{gate:[x,z],ink}){
  const mark=group(g,x,1.39,z),m=workshop(mark);
  for(const sign of [-1,1]){
    m.rod('!'+ink,.024,[0,.59,0],[sign*.39,0,0]);
    m.rod('!#fff6c3',.024,[0,-.59,0],[sign*.39,0,0]);
    b.add('circle','!'+ink,x+sign*.93,.038,z,.047,.05,.047);
  }
  m.bulb(0,0,0,.094,2.2,ink);m.add('orb','!#fff1ae',0,-.72,0,.047,.087,.047);m.finish();
  for(let i=0;i<32;i++){
    const a=tau*i/32,r=i%4?.78:.86;
    b.add('box',i%4?'!'+ink:glint,x+r*Math.sin(a),.056,z+r*Math.cos(a),.104,.028,i%4?.06:.28,a);
  }
  return mark;
}
