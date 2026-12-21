import * as T from 'three';
import {mesh,group,basic,print,paint,workshop,lights,random,tau} from './art.mjs';
import {bells} from './wind-song.mjs';
import {nightInstrument} from './ice-optics.mjs';
import {oval,hoop} from './king.mjs';
import {auroraPassage} from './aurora-passage.mjs';
import {prints,threshold,windowIndex,aloft} from './uranus.mjs';

const flat=tau/4,wood='#632f26',walnut='#381e29',ink='#14233e',blue='#204469',brass='#c38243',gold='#efb45c',
  honey='!#ffe392',milk='!#fff2cf',snow='#d5edff',plum='#8b3140';
const volumes=['#285273','#8c3940','#cc7b42','#276260','#3e3255','#863749','#b0a57a','#40405c'];
function point(g,col,x,y,z,power,range){
  const m=new T.PointLight(col,power,range);m.position.set(x,y,z);g.add(m);return m;
}
function star(g,x,y,z,r,ink,points=5){
  const path=new T.Shape();
  for(let i=0;i<points*2;i++){
    const a=tau*i/(points*2),s=i%2?r*.415:r;
    if(i===0)path.moveTo(0,s);else path.lineTo(Math.sin(a)*s,Math.cos(a)*s);
  }
  path.closePath();return mesh(g,new T.ShapeGeometry(path),new T.MeshBasicMaterial({color:ink,side:T.DoubleSide}),x,y,z);
}
function wash(c,x,y,r,tint){
  const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,tint);grad.addColorStop(1,tint.slice(0,7)+'00');
  c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);
}
function sky(g,b,rng){
  // Several translucent folds of aurora above a copper-coloured horizon.
  const map=paint(3072,1536,(c,w,h)=>{
    const dusk=c.createLinearGradient(0,145,0,890);
    for(const [d,k] of [[0,'#070d29'],[.31,'#10164b'],[.57,'#193d84'],[.738,'#558dd1'],[.81,'#ffb19e'],[.94,'#595397']])dusk.addColorStop(d,k);
    c.fillStyle=dusk;c.fillRect(0,0,w,h);
    for(let i=0;i<960;i++){
      const x=rng()*w,y=640+50*Math.sin(x*.012)+rng()*94;
      wash(c,x,y,20+rng()**3*151,i%2?'#ffc0db1a':'#54388f17');
    }
    c.globalCompositeOperation='screen';
    for(let i=0;i<3;i++)for(let x=0;x<w;x++){
      const a=tau*x/w,y=486+69*i+87*Math.sin(5*a+i*.79)+20*Math.sin(11*a+2.71*i);
      const d=56+123*(1+Math.cos(8*a+i))*.5+rng()*31,ray=c.createLinearGradient(x,y-d,x,y+11);
      ray.addColorStop(0,'#53c8b800');ray.addColorStop(.89,['#79a4fb54','#41f9ce98','#d29af868'][i]);ray.addColorStop(1,'#41f9ce00');
      c.fillStyle=ray;c.fillRect(x,y-d,1,d+11);
    }
    for(let i=0;i<7300;i++){
      const x=w*rng(),y=rng()*693,r=.32+1.66*rng()**5;c.fillStyle=i%4?'#fffddcbc':'#9bffffd6';c.fillRect(x,y,r,r);
      if(i%41===0){wash(c,x,y,11,'#a5eaffbb');c.fillRect(x-4,y,8,.63);c.fillRect(x,y-4,.64,8);}
    }
  });
  mesh(g,new T.SphereGeometry(145,72,48),basic(map,{side:T.BackSide,fog:false}));
  const moon=group(g,5.9,17.3,-55);moon.rotation.z=.37;
  const ice=paint(512,512,(c,w,h)=>{
    const d=c.createLinearGradient(146,12,384,500);d.addColorStop(0,'#ffffdf');d.addColorStop(.39,'#9ff5fd');d.addColorStop(.7,'#4172b2');d.addColorStop(1,'#31225f');
    c.fillStyle=d;c.fillRect(0,0,w,h);
    for(let i=0;i<116;i++){c.fillStyle=i%3?'#ffffff15':'#557fc515';c.fillRect(0,rng()*h,w,.4+rng()**3*8);}
    c.globalCompositeOperation='destination-in';c.fillStyle='#fff';c.beginPath();c.arc(256,256,251,0,tau);c.fill();
  });
  mesh(moon,new T.PlaneGeometry(13,13),basic(ice,{transparent:true,alphaTest:.1,fog:false}));
  for(const r of [7.8,8.6,8.85,9.4,10.8])mesh(moon,new T.RingGeometry(r,r+(r===8.6?.57:.102),120),new T.MeshBasicMaterial({color:'#ffefcd',side:T.DoubleSide,transparent:true,opacity:r===8.6?.64:.86,fog:false}),0,0,0,1.26);
  lights(g,[[5.9,17.3,-54,39,'#99e7ff'],[-26,7,-49,32,'#ffbc98']]);
  for(let i=0;i<112;i++){
    const a=tau*i/112,d=38+35*rng(),x=d*Math.sin(a),z=d*Math.cos(a),h=3+11*rng()**2;
    b.add('cone','#42548e',x,-4,z,11,h*2,9,a,0,.17);
    b.add('cone','#b6e6ff',x,h*.71-4,z,4.11,h*.73,3.4,a,0,.17);
  }
  // Layered drums, parapets and small copper domes below the private study.
  for(let i=0;i<43;i++){
    const a=tau*i/43,r=19+16*rng(),x=Math.sin(a)*r,z=Math.cos(a)*r,h=-6+10*rng(),w=1.4+1.44*rng();
    if(Math.abs(x)<4&&z>0)continue;
    b.add('circle',blue,x,h-8,z,w,16,w);
    b.add('leaf','#749cce',x,h,z,w,w*.94,w);b.add('leaf',snow,x,h+.31,z,w*.95,w*.85,w*.95);
    b.add('post',brass,x,h+w,z,.064,2.34,.064);b.bulb(x,h+w+1.21,z,.106,1.94);
    for(const y of [0,2.15,4.54]){
      b.add('post',brass,x,h-y,z,w+.23,.26,w+.23);b.add('post',snow,x,h-y+.14,z,w+.27,.18,w+.27);
      for(let j=0;j<14;j++){
        const v=tau*j/14;b.add('box',rng()<.55?honey:ink,x+w*Math.sin(v),h-y-1,z+w*Math.cos(v),.238,.86,.086,v);
      }
    }
  }
  b.add('circle','#718bb1',0,-13,0,100,2,100);
  const flakes=[];
  for(let i=0;i<2140;i++){
    const a=rng()*tau,r=8.11+rng()*23;
    flakes.push([Math.sin(a)*r,rng()*31-8,Math.cos(a)*r,.035+rng()**3*.182,'#daffff']);
  }
  const snowdrift=lights(g,flakes),shower=group(g),trails=[];
  for(let i=0;i<24;i++){
    const x=rng()*68-34,y=3+rng()*17,z=-25-rng()*14;
    for(let j=0;j<20;j++)trails.push([x+j*.135,y+j*.086,z,(1-j/20)*.39,i%2?'#ffe4a8':'#a4faff']);
  }
  const stars=lights(shower,trails),pos=stars.geometry.attributes.position;stars.frustumCulled=false;
  return (t,age,still)=>{
    snowdrift.rotation.y=.022*t;
    const attr=snowdrift.geometry.attributes.position;
    for(let i=0;i<flakes.length;i++)attr.setY(i,20-((28-flakes[i][1]+t*(.59+.083*(i%8)))%28));
    attr.needsUpdate=true;
    shower.visible=age>=0&&age<=12;if(!shower.visible)return;
    for(let i=0;i<trails.length;i++){
      const [x,y,z]=trails[i],u=still?0:age-((Math.floor(i/20)*37)%23)*.37;
      pos.setXYZ(i,x-10*u,u<0?-40:y-6.37*u,z);
    }
    pos.needsUpdate=true;
  };
}
function causeway(g,b){
  b.add('post',blue,0,-6.18,0,6.84,12.1,6.84);
  for(const y of [-.58,-1.51,-4.95,-9.91])b.add('circle',brass,0,y,0,7.16,.21,7.16);
  b.add('box',ink,0,-.52,14.92,4.96,.88,17.43);
  for(let i=0;i<36;i++){
    const z=6.41+i*.487;
    b.add('box',i%2?'#7197b3':'#89a8c6',0,-.067,z,4.87,.121,.477);
    for(const s of [-1,1]){
      b.add('box',snow,s*2.13,-.044,z,.662,.166,.488);
      b.add('post',brass,s*2.26,.48,z,.04,.96,.04);
      if(i%6===0){
        const x=2.255*s;
        b.add('post',blue,x,.536,z,.162,1.1,.162);
        b.add('post',gold,x,1.088,z,.229,.122,.229);
        b.add('leaf',honey,x,1.386,z,.166,.304,.166);
        b.add('cone',ink,x,1.731,z,.263,.27,.263);b.bulb(x,1.436,z+.13,.071,2.31,'#ffa24e');
      }
    }
  }
  for(const s of [-1,1]){
    for(const y of [.31,.887])b.add('box',gold,2.263*s,y,14.92,.109,.081,17.43);
    b.add('box',snow,2.263*s,.981,14.92,.16,.134,17.43);
    b.add('box',brass,s*1.62,.009,14.92,.054,.024,17.43);
  }
  b.add('box',blue,0,.47,23.1,4.96,.94,.24);b.add('box',snow,0,.969,23.1,4.96,.17,.283);
  const gate=[];
  for(const side of [-1,1]){
    const half=group(g,0,0,6.468),m=workshop(half);gate.push(half);
    m.add('box','#253854',side*.84,1.965,0,1.68,3.93,.143);
    for(const d of [-1,1])for(const x of [.064,1.52])m.add('box',gold,side*x,1.965,d*.089,.066,3.93,.078);
    for(let j=0;j<10;j++)m.add('orb',brass,side*1.36,.306+j*.37,.11,.078,.078,.078);
    for(const d of [-1,1])for(const y of [.18,.32,3.48,3.61])m.add('box',brass,.84*side,y,d*.1,1.664,.05,.08);
    for(let j=0;j<40;j++){
      const a=tau*j/80;
      for(const r of [.75,1.137])m.rod(r<1?honey:brass,.035,[r*side*Math.sin(a),1.89+r*Math.cos(a),.118],[r*side*Math.sin(a+tau/80),1.89+r*Math.cos(a+tau/80),.118]);
      m.rod(gold,.034,[side*Math.sin(a),1.89+Math.cos(a),-.123],[side*Math.sin(a+tau/80),1.89+Math.cos(a+tau/80),-.123]);
      if(j%5===2)m.bulb(.951*side*Math.sin(a),1.89+.951*Math.cos(a),.147,.044,.44);
    }
    m.finish();
    b.add('box',wood,side*1.736,2.03,6.61,.259,4.06,.32);
    b.add('box',brass,side*1.644,2.03,6.785,.106,4.06,.093);
  }
  const emblems=[6.656,6.28].map(z=>star(g,0,1.89,z,.608,'#ffdb81',8));
  b.add('box',blue,0,4.22,6.433,4.16,.48,1.26);b.add('box',snow,0,4.49,6.433,4.2,.164,1.39);
  b.add('box',gold,0,4.08,7.092,4.19,.12,.061);
  const over=point(g,'#ffab54',0,3.86,7.8,15,7);
  return (z,t)=>{
    const f=T.MathUtils.smoothstep(z,4.48,5.74)*(1-T.MathUtils.smoothstep(z,7.67,11.42));
    gate[0].position.x=-1.82*f;gate[1].position.x=1.82*f;
    for(const emblem of emblems){emblem.scale.setScalar(1-f);emblem.rotation.z=t*.065;}
    over.intensity=15+9*f;
  };
}
// One set of instanced details around the twelve faces of the reading room.
// Local positive z faces into the library; the outer trim faces the bridge.
function drum(g,b,rng){
  const r=threshold,w=2*r*Math.tan(tau/24);
  for(let i=0;i<12;i++){
    const a=i*tau/12,s=Math.sin(a),c=Math.cos(a),yaw=Math.PI+a;
    const pos=(x,y,z)=>[(r-z)*s-x*c,y,(r-z)*c+x*s];
    const box=(ink,x,y,z,width,height,depth)=>b.add('box',ink,...pos(x,y,z),width,height,depth,yaw);
    const opening=i===0,window=[2,5,6,7,10].includes(i),shelf=[1,4,8,11].includes(i);
    const width=opening?w:window?(i===6?2.86:2.12):0;
    for(let j=0;j<14;j++){
      const y=.203+j*.405;
      const cut=opening&&j<10||window&&j>1&&j<12;
      if(cut&&opening)continue;
      const left=cut?width/2:0;
      for(const k of [-1,1]){
        const edge=w/2-left;
        const n=cut?1:2,part=j%2===0?.35:.68;
        for(let m=0;m<n;m++){
          const start=n===1||m===0?0:part,end=n===1||m===1?1:part;
          const tone=['#344967','#385876','#3f607d','#2e4c68'][Math.floor(rng()*4)];
          box(tone,k*(left+edge*(start+end)/2),y,0,edge*(end-start)+.004,.397,.241);
        }
      }
      if(!cut)box(ink,0,y,-.033,w,.409,.122);
    }
    for(const k of [-1,1]){
      const x=k*(w/2-.087);
      for(const d of [-.158,.171]){
        box(brass,x,2.85,d,.141,5.69,.14);box(gold,x,2.81,d+.042,.058,5.39,.117);
        for(const y of [.36,5.04,5.32])box(gold,x,y,d,.281,.133,.253);
      }
    }
    if(!opening)for(const y of [.14,.32])box(walnut,0,y,.148,w,.166,.23);
    if(window){
      for(const k of [-1,1]){
        box(wood,k*width/2,2.83,.023,.169,4.06,.48);
        box(gold,k*(width/2-.09),2.83,.224,.05,4.09,.071);
        box(brass,k*width*.294,2.83,.062,.053,4.033,.104);
      }
      for(const y of [.79,1.23,3.84,4.36,4.85])box(brass,0,y,.058,width,.079,.128);
      for(const y of [.75,4.886])box(wood,0,y,.089,width+.41,.191,.536);
      for(const k of [-1,1]){
        const x=width*.538*k;
        for(let j=0;j<5;j++){
          const shade=j%2?'#983f4a':'#71263b';
          b.add('post',shade,...pos(x-k*j*.062,3.75,.313+j*.034),.139,2.64,.154,yaw,0,-.13*k);
          b.add('post',shade,...pos(x-k*j*.062,1.63,.313+j*.034),.134,1.68,.146,yaw,0,.196*k);
        }
        box(gold,x+.051*k,2.46,.585,.554,.105,.12);
      }
      for(let j=-6;j<=6;j++)b.add('leaf',plum,...pos(j*width/13,4.92,.36),.194,.297-.122*Math.abs(j/6),.182,yaw);
      const frost=mesh(g,new T.PlaneGeometry(width,3.93),new T.MeshBasicMaterial({color:'#68bdff',transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide}),...pos(0,2.83,-.1));frost.rotation.y=yaw;
      // Glass facing the bridge catches the honey-coloured light indoors.
      const pane=mesh(g,new T.PlaneGeometry(width,3.93),new T.MeshBasicMaterial({color:'#ffcb70',transparent:true,opacity:.36,depthWrite:false}),...pos(0,2.83,-.128));pane.rotation.y=a;
    }
    if(shelf){
      box(walnut,0,2.55,.201,2.94,4.68,.248);
      for(const x of [-1.417,0,1.417])box(wood,x,2.46,.411,.114,4.7,.49);
      for(let j=0;j<7;j++){
        const y=.44+j*.614;
        box(wood,0,y,.446,2.93,.091,.542);box(brass,0,y,.717,2.91,.035,.032);
        for(const s of [-1,1]){
          let x=.063;
          while(x<1.287){
            const width=.073+.114*rng(),h=.274+.252*rng();if(x+width>1.36)break;
            const xx=s*(x+width/2),y0=y+.05;
            box(volumes[Math.floor(rng()*volumes.length)],xx,y0+h/2,.489,width-.009,h,.299);
            if(rng()<.64)box(gold,xx,y0+h-.085,.641,width*.73,.018,.008);
            x+=width;
          }
        }
      }
      box(wood,0,4.806,.436,3.048,.22,.61);box(gold,0,4.724,.751,2.94,.043,.036);
      for(const x of [-.73,.73]){
        box(wood,x,4.537,.498,1.286,.361,.33);
        box(gold,x,4.537,.684,.218,.059,.044);
      }
    }
    if(i%2===0){
      b.add('post',brass,...pos(1.39,4.63,.535),.029,1.36,.029);
      b.add('leaf',honey,...pos(1.39,3.92,.535),.164,.316,.164);
      b.bulb(...pos(1.39,3.92,.62),.064,2.18,'#ffae61');
    }
    // Small round portholes in the dark band below the ribbed dome.
    box(ink,0,6.5,0,w+.18,1.85,.264);
    for(const side of [-1,1]){
      const d=side*.158;
      for(const [radius,y,z,color] of [[.652,6.43,d,brass],[.558,6.43,d*1.24,ink],[.497,6.43,d*1.49,i%2?milk:'!#9fe6ff']])
        b.add('circle',color,...pos(0,y,z),radius,.064,radius,yaw,flat);
      for(const y of [5.46,5.59,7.21,7.39])box(y===5.46||y===7.39?brass:gold,0,y,d,w+.18,.109,.263);
      for(const x of [-1.31,-1.04,1.04,1.31])box(brass,x,6.46,d,.042,1.07,.115);
    }
    for(const y of [5.75,7.5])box(snow,0,y,-.289,w+.28,.162,.47);
    if([1,11].includes(i)){
      for(let j=-2;j<=2;j++){
        const h=3.27-.13*Math.abs(j);
        box(ink,j*.436,2.81,-.182,.428,h+.21,.215);box('!#ffc17b',j*.436,2.81,-.312,.351,h,.083);
      }
      for(const y of [1.93,3.62,4.21])box(brass,0,y,-.36,2.34,.071,.116);
      box(snow,0,1.034,-.32,2.83,.16,.68);
      b.bulb(...pos(0,2.9,-.43),.051,4.26,'#ffc15a');
    }
  }
  const glass=paint(1536,512,(c,w,h)=>{
    const d=c.createLinearGradient(0,0,0,h);d.addColorStop(0,'#4f9fbb');d.addColorStop(.54,'#193c6a');d.addColorStop(1,'#132044');c.fillStyle=d;c.fillRect(0,0,w,h);
    for(let i=0;i<1450;i++){const s=rng()**3*2.3+.56;c.fillStyle=i%2?'#fceebc':'#a6f0ff';c.fillRect(w*rng(),h*rng(),s,s);}
  });
  mesh(g,new T.SphereGeometry(6.74,60,18,0,tau,0,flat),basic(glass,{side:T.DoubleSide}),0,7.39).scale.y=.637;
  for(let i=0;i<24;i++){
    const a=tau*i/24,at=j=>[6.739*Math.cos(j*tau/48)*Math.sin(a),7.39+4.292*Math.sin(j*tau/48),6.739*Math.cos(j*tau/48)*Math.cos(a)];
    for(let j=0;j<12;j++)b.rod(i%2?brass:gold,i%2?.057:.112,at(j),at(j+1));
  }
  for(const [r,y] of [[6.29,8.9],[4.88,10.36],[2.15,11.461]])hoop(g,gold,0,y,0,r,.123,flat);
  b.add('circle',brass,0,11.78,0,1.01,.58,1.01);b.add('cone',gold,0,12.82,0,.581,1.69,.581);
  b.bulb(0,13.62,0,.137,3.71);
}
function parquet(g,b,rng){
  const map=paint(1536,1536,(c,w,h)=>{
    c.fillStyle='#211627';c.fillRect(0,0,w,h);
    for(let i=0;i<38;i++)for(let j=-1;j<7;j++){
      const x=i*41,y=(j+i%3*.333)*248;
      c.fillStyle=`hsl(${16+rng()*9},38%,${24+rng()*11}%)`;c.fillRect(x+1,y+1,39,246);
      for(let k=0;k<19;k++){c.fillStyle=k%2?'#230d201c':'#ddb69b10';c.fillRect(x+2+rng()*37,y+1,1+rng()*2,245);}
    }
    const d=c.createRadialGradient(768,768,108,768,768,770);d.addColorStop(0,'#35233600');d.addColorStop(.74,'#31162938');d.addColorStop(1,'#150d22fa');c.fillStyle=d;c.fillRect(0,0,w,h);
    for(const [x,y] of [[300,536],[1245,524],[768,298],[774,1318]])wash(c,x,y,338,'#ffaf5b65');
  });
  mesh(g,new T.CircleGeometry(6.54,12,tau/24),new T.MeshLambertMaterial({map}),0,-.013,0,-flat);
  const rug=paint(1024,1024,(c,w,h)=>{
    c.fillStyle='#822d43';c.fillRect(0,0,w,h);c.translate(512,512);
    for(const [r,k] of [[502,7],[483,3],[414,8],[402,4],[310,2],[117,5]]){
      c.strokeStyle='#d8a45e';c.lineWidth=k;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    }
    for(let i=0;i<80;i++){
      c.rotate(tau/80);c.fillStyle=i%2?'#f0be7a':'#d47657';c.beginPath();c.moveTo(0,420);c.lineTo(12,450);c.lineTo(0,475);c.lineTo(-12,450);c.fill();
      if(i%5===0){c.fillStyle=i%10?'#ebaf61':'#173c54';c.beginPath();c.moveTo(0,i%10?281:382);c.lineTo(56,124);c.lineTo(0,42);c.lineTo(-56,124);c.fill();}
    }
    for(let i=0;i<29000;i++){c.fillStyle=i%2?'#ffe8a82b':'#160c251a';c.fillRect(rng()*w-512,rng()*h-512,2,3);}
  });
  mesh(g,new T.CircleGeometry(2.88,96),new T.MeshLambertMaterial({map:rug}),0,.004,.79,-flat);
  for(let i=0;i<120;i++)b.add('box',brass,2.89*Math.sin(i*tau/120),.008,.79+2.89*Math.cos(i*tau/120),.044,.016,.158,tau*i/120);
  const shadow=basic(paint(128,128,c=>wash(c,64,64,64,'#140d21eb')),{transparent:true,depthWrite:false});
  for(const [x,z,w,h] of [[0,-2.1,7,3.94],[-1,-3.58,1.75,1.44],[-4.28,0,3.19,4.93],[3.6,-2.7,2.67,2.31],[4.63,0,2.75,4.06]])
    mesh(g,new T.PlaneGeometry(w,h),shadow,x,.024,z,-flat);
}
function stack(b,x,y,z,n,rng){
  for(let j=0;j<n;j++){
    const a=rng()*.53-.24,w=.352+rng()*.176;
    b.add('box',volumes[Math.floor(rng()*volumes.length)],x,y+.048,z,w,.094,.293,a);
    b.add('box','#f3d29a',x,y+.048,z+.007,w-.031,.062,.295,a);y+=.096;
  }
}
function keepsakes(g,b,rng){
  // Three cuts of the owner's original print. Reuse the portrait texture in
  // the larger wall frame; a visit to another planet never loads these files.
  const images=new Map(prints.map(({id})=>[id,basic(print(`assets/uranus-${id}.webp`,1120))]));
  const photos=group(g);photos.name='diya-photos';
  function frame(id,x,y,z,w,h,angle=0){
    const s=Math.sin(angle),c=Math.cos(angle),rim=w>1?.167:.054;
    const box=(col,u,v,d,W,H,D)=>b.add('box',col,x+u*c+d*s,y+v,z-u*s+d*c,W,H,D,angle);
    box(walnut,0,0,-.062,w+rim*2.46,h+rim*2.46,.086);
    box('#ffe2ad',0,0,-.015,w+rim*1.64,h+rim*1.64,.016);
    for(const k of [-1,1]){
      box(brass,0,k*(h/2+rim*.91),.004,w+rim*2.46,rim*.71,.052);
      box(brass,k*(w/2+rim*.91),0,.004,rim*.71,h+rim*2.46,.052);
      box(honey,0,k*(h/2+rim*.61),.032,w+rim*1.33,rim*.121,.008);
      box(honey,k*(w/2+rim*.61),0,.032,rim*.121,h+rim*1.31,.008);
      for(const j of [-1,1])box(gold,k*(w/2+rim*.91),j*(h/2+rim*.91),.042,rim*.62,rim*.62,.033);
    }
    const face=mesh(photos,new T.PlaneGeometry(w,h),images.get(id),x,y,z);
    face.rotation.y=angle;face.userData.photo=prints.findIndex(p=>p.id===id);
  }
  frame('diya',-5.911,2.96,0,1.56,1.95,flat);
  for(const [i,{id,x,w,h}] of prints.entries()){
    frame(id,x,1.038+h/2,-1.948,w,h);
    b.add('box',wood,x,.978,-2.004,w+.157,.054,.29);
    b.add('box',gold,x,.983,-1.851,w+.13,.015,.029);
    b.add('post',brass,x,.967,-1.79,.044,.03,.044);
    b.add('post',i?brass:honey,x,.991,-1.79,.023,.016,.023);
  }
  // Roll-top desk, a pair of small drawer cabinets and a handwritten sky chart.
  for(const side of [-1,1]){
    const x=1.367*side;
    b.add('box',walnut,x,.476,-2.133,.973,.759,1.045);
    for(let j=0;j<3;j++){
      const y=.244+j*.236;
      b.add('box',wood,x,y,-1.59,.858,.202,.062);b.add('box',brass,x,y,-1.547,.262,.073,.032);
      b.add('box',gold,x,y+.006,-1.52,.192,.023,.049);
    }
    for(const k of [-1,1])b.add('box',wood,x+k*.42,.107,-2.114,.126,.17,1.02);
  }
  b.add('box',wood,0,.876,-2.145,3.971,.14,1.36);b.add('box',gold,0,.873,-2.144,3.99,.027,1.374);
  b.add('box','#275253',0,.949,-1.724,2.76,.008,.46);
  const note=paint(512,256,(c,w,h)=>{
    c.fillStyle='#f9d99f';c.fillRect(0,0,w,h);c.strokeStyle='#976757';c.strokeRect(15,14,482,227);
    c.fillStyle='#794432';c.font='italic 43px Georgia';c.fillText('Diya',46,83);
    for(let i=0;i<5;i++)for(let x=46;x<273;x+=9)c.fillRect(x,114+i*21+rng()*3,4+rng()*6,1+rng()*3);
    c.translate(376,119);c.beginPath();c.arc(0,0,48,0,tau);c.ellipse(0,0,89,14,-.5,0,tau);c.lineWidth=3;c.stroke();
  });
  mesh(g,new T.PlaneGeometry(.556,.278),basic(note),.44,.956,-1.652,-flat).rotation.z=-.158;
  b.rod(brass,.012,[-.125,.97,-1.684],[.151,.97,-1.55]);
  stack(b,-1.665,.95,-2.19,5,rng);stack(b,-1.55,.953,-1.726,2,rng);
  stack(b,1.633,.953,-2.418,3,rng);
  // A soft pool of light on the photos and the chain below a green shade.
  b.add('circle',brass,1.662,.998,-1.826,.187,.092,.187);
  b.add('post',gold,1.662,1.281,-1.826,.033,.58,.033);
  b.add('post',brass,1.826,1.341,-1.826,.008,.251,.008);b.bulb(1.826,1.207,-1.826,.022,.293);
  oval(g,'#198b80',1.662,1.643,-1.826,.274,.176,.21);
  b.add('circle',honey,1.662,1.557,-1.826,.247,.058,.203);
  b.bulb(1.662,1.461,-1.826,.078,1.52,'#ffad68');point(g,'#ffb26a',1.593,1.45,-1.54,2.48,3.62);
  // A high-backed red chair, turned slightly away from the empty desk.
  oval(g,'#742e44',-1.06,.636,-3.57,.587,.167,.474);
  oval(g,brass,-1.09,1.149,-3.96,.62,.811,.136);oval(g,'#662943',-1.09,1.149,-3.89,.563,.768,.155);
  for(const k of [-1,1]){
    b.add('box',wood,-1.052+.511*k,.881,-3.651,.092,.092,.593);
    for(const i of [-1,1])b.add('post',brass,-1.052+.474*k,.41,-3.632+.229*i,.048,.82,.048);
  }
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)b.add('orb',gold,-1.09+i*.293,1.08+j*.251,-3.737,.031,.031,.031);
}
function furniture(g,b,rng){
  // Bed under the framed photo; there is a blanket folded across the foot.
  b.add('box',walnut,-4.59,.277,0,1.584,.42,3.1);
  b.add('box','#eedfc6',-4.566,.571,0,1.526,.278,3.04);
  b.add('box','#427197',-4.569,.697,.291,1.62,.208,2.421);
  b.add('box','#326086',-3.777,.531,.322,.108,.474,2.43);
  for(const z of [-.84,1.448])b.add('box',gold,-3.717,.53,z,.021,.475,.051);
  for(const x of [-4.91,-4.204])oval(g,'#ffe6c7',x,.812,-1.165,.397,.199,.277);
  b.add('box',plum,-4.472,.824,.966,1.572,.144,.522);
  for(let i=0;i<7;i++)b.add('box',brass,-5.121+i*.22,.905,.966,.018,.018,.501);
  b.add('box',walnut,-4.6,.659,-1.52,1.737,1.224,.139);
  stack(b,-3.18,.019,-2.394,5,rng);stack(b,-3.687,.024,-2.54,9,rng);
  // Bench and a pair of travel trunks beneath the rear window.
  b.add('box',wood,0,.268,-5.82,3.15,.55,.687);
  b.add('box',plum,0,.621,-5.82,3.1,.176,.692);
  for(const side of [-1,1]){
    b.add('box','#ffc16f',side*1.18,.92,-5.92,.497,.513,.208,0,-.146,side*.25);
    b.add('box',brass,side*.983,.312,-5.455,.1,.467,.035);
    stack(b,side*2.65,.01,-4.39,4,rng);
  }
  oval(g,'#337583',4.716,.494,0,.753,.299,1.47);
  oval(g,'#205366',5.131,.972,0,.442,.751,1.57);
  for(const z of [-1.078,1.078]){
    oval(g,wood,4.648,.556,z,.687,.544,.28);
    b.add('box',z>0?plum:'#ffc775',4.736,1,z*.57,.298,.628,.6,0,.23,-.2);
  }
  // A long brass telescope with an indigo barrel.
  // Point through the high window, not at the adjacent bookshelf.
  const x=3.65,z=-2.69,axis=new T.Vector3(-.17,.455,-.874).normalize();
  // A transparent touch target follows the barrel rather than its thin tripod.
  const tube=mesh(g.getObjectByName('diya-photos'),new T.CapsuleGeometry(.27,1.94,4,10),
    new T.MeshBasicMaterial({visible:false}),x,1.61,z);
  tube.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);
  tube.userData.photo='scope';
  for(let i=0;i<3;i++){
    const a=i*tau/3;b.rod(wood,.057,[x,.01+1.319,z],[x+.742*Math.sin(a),.019,z+.742*Math.cos(a)]);
  }
  const at=d=>[x+d*axis.x,1.61+d*axis.y,z+d*axis.z];
  b.add('leaf',gold,x,1.381,z,.218,.235,.218);b.rod(blue,.167,at(-.77),at(.943));
  for(const d of [-.77,-.18,.74,.967])b.rod(gold,.196,at(d-.048),at(d+.048));
  b.rod(brass,.084,at(-1.16),at(-.77));b.rod(ink,.107,at(-1.182),at(-1.098));
  b.rod('!#96ecff',.152,at(1.011),at(1.025));
  b.rod('!#59bbcf',.077,at(-1.19),at(-1.184));b.bulb(...at(-1.192),.016,.53,'#83f9ff');
}
function orrery(g,b,rng){
  b.add('post',brass,0,7.69,0,.061,7.9,.061);
  const wheel=group(g,0,4.294,0),m=workshop(wheel);
  for(const [i,r] of [1.08,1.66,2.45].entries()){
    hoop(wheel,gold,0,0,0,r,.029,flat);
    for(let j=0;j<5;j++){
      const a=j*tau/5+i*.822,x=r*Math.sin(a),z=r*Math.cos(a),y=-.212-rng()*.51;
      m.rod(brass,.013,[x,0,z],[x,y,z]);
      if((i+j)%3===1)star(wheel,x,y,z,.157,'#ffda72',5);
      else m.add('leaf',(j+i)%2?'!#88ede6':honey,x,y,z,.124,.125,.124);
      m.bulb(x,y,z,.042,1.16,'#ffbe65');
    }
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6;m.rod(brass,.021,[0,1.491,0],[2.45*Math.sin(a),0,2.45*Math.cos(a)]);
    m.rod(brass,.016,[0,0,0],[2.45*Math.sin(a),0,2.45*Math.cos(a)]);
  }
  m.add('leaf',milk,0,0,0,.386,.386,.386);m.bulb(0,0,0,.29,4.91,'#ffa83b');m.finish();
  const dust=lights(g,Array.from({length:269},()=>[(rng()-.5)*9,.13+6*rng(),(rng()-.5)*9,.014+.084*rng(),rng()>.45?'#ffdd8d':'#a2ecff']));
  return (t,lit)=>{wheel.rotation.y=.062*t;wheel.position.y=4.23+.058*Math.sin(t*.56);dust.rotation.y=-.022*t;dust.position.y=.15*Math.cos(t*.74)+lit*.42;};
}
// A saved melody is a strand of glass above the window. Height and colour
// encode pitch; on playback even repeated pitches light separate drops.
function keepsake(g,notes){
  const b=workshop(g),wire=u=>[1.29*(u-.5),2.72-.26*Math.sin(u*Math.PI),-6.078];
  for(let j=-4;j<52;j++)b.rod('!#f9b464',.0036,wire(j/48),wire((j+1)/48));
  const drops=notes.map(([i],j)=>{
    const u=(j+.5)/notes.length,[x,y,z]=wire(u),end=y-.29+.038*i,col=bells[i].color;
    b.rod(honey,.0027,[x,y,z],[x,end,z]);
    b.add('orb',gold,x,y,z,.013,.024,.013);
    b.add('orb','!'+col,x,end,z,.024,.049,.021);
    b.add('orb',milk,x,end,z+.014,.008,.03,.01);
    b.bulb(x,end-.056,z,.005,.072,col);
    const spark=group(g,x,end,z+.022);
    star(spark,0,0,0,.046,'#fffadb',4);lights(spark,[[0,0,0,.63,col]]);
    return spark;
  });
  b.finish();
  return (w,reduced)=>{
    drops.forEach((spark,j)=>{
      const energy=Math.max(0,1-(w.age-(w.glints[j]??-5))/.96);
      spark.visible=energy>0;spark.scale.setScalar(reduced?1:.39+1.31*energy);
    });
  };
}
export function diyaHouse(scene,stage){
  const g=group(stage),instrument=nightInstrument(stage,g);
  const rng=random(304198),b=workshop(g);
  const homeFog=new T.FogExp2('#7c9ccf',.0176),air=new T.FogExp2('#777db1',.013);
  scene.fog=homeFog;
  let voyage,pendants;
  g.add(new T.HemisphereLight('#d5e5ff','#ab819b',1.47));
  const key=new T.DirectionalLight('#b6dcff',1.41);key.position.set(-4,9,6);g.add(key);
  const warm=point(g,'#ffb165',0,3.64,0,39,10);
  point(g,'#ffa856',-4.13,2.39,.77,12,5.4);point(g,'#83d4ff',0,3.36,-5,23,8);
  const outside=group(g),city=workshop(outside),night=sky(outside,city,rng),gate=causeway(g,b);
  city.finish();
  drum(g,b,rng);parquet(g,b,rng);keepsakes(g,b,rng);furniture(g,b,rng);
  const mobile=orrery(g,b,rng);b.finish();
  return (ship,time,reduced,renderer,cam,p)=>{
    const flying=aloft(ship);
    outside.visible=!flying;scene.fog=flying?air:homeFog;
    if(voyage)voyage.visible=flying;
    instrument(ship,p,time,reduced,cam.aspect);if(!g.visible)return;
    if(flying){
      if(!voyage){voyage=group(stage);voyage.draw=auroraPassage(voyage);}
      gate(-5,0);mobile(0,0);
      voyage.draw(ship,p,time,reduced,cam);return;
    }
    if(ship.wind?.book.notes){
      pendants??=keepsake(g,ship.wind.book.notes);pendants(ship.wind,reduced);
    }
    const t=reduced?0:time,age=ship.effect==null?-1:reduced?3:time-ship.effect;
    const lit=age<0?0:T.MathUtils.smoothstep(age,0,1.4)*(1-T.MathUtils.smoothstep(age,6,11));
    night(t,age,reduced);gate(p.z,t);mobile(t,lit);
    warm.intensity=(39+.54*Math.sin(t*1.73))*(ship.memory===windowIndex?.46:1)*(1-.44*lit);
  };
}
