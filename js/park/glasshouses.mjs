import * as T from 'three';
import {group,workshop,paint,basic,mesh,tau,random,print} from './art.mjs';
import {houses,musicRoom} from './paper-song.mjs';
import {instrument,coffeeTable} from './song-machines.mjs';
import {photos} from './plan.mjs';

const gold='#d0934e',night='#12343c',wood='#582f2c',light='!#ffd48a',cream='!#ffebaf',walnut='#311c26';
const box=(b,c,x,y,z,w,h,d)=>b.add('box',c,x,y,z,w,h,d);
function round(parent,ink,x,y,z,r){
  return mesh(parent,new T.CircleGeometry(r,64),basic(ink),x,y,z);
}
function plaque(parent,x,y,z,w,h,title,sub){
  const ink=paint(1024,Math.round(1024*h/w),(c,W,H)=>{
    c.fillStyle='#10252f';c.fillRect(0,0,W,H);
    for(const pad of [5,14]){c.lineWidth=pad===5?7:2;c.strokeStyle='#edb864';c.strokeRect(pad,pad,W-pad*2,H-pad*2);}
    c.fillStyle='#ffdf94';c.textAlign='center';c.textBaseline='middle';
    c.font=`600 ${H*.47}px STSong,SimSun,Georgia,serif`;c.fillText(title,W/2,H*.385,W*.88);
    c.font=`${H*.144}px Georgia`;c.fillText(sub,W/2,H*.78,W*.89);
    for(const x of [47,977]){c.save();c.translate(x,H*.5);c.rotate(.785);c.fillRect(-10,-10,20,20);c.restore();}
  });
  mesh(parent,new T.PlaneGeometry(w,h),basic(ink),x,y,z);
}
function rose(piano){
  return paint(512,512,c=>{
    c.translate(256,256);c.fillStyle='#1f2739';c.fillRect(-256,-256,512,512);
    c.strokeStyle='#f5c067';c.lineWidth=3;
    for(let j=0;j<28;j++){
      c.rotate(tau/28);c.fillStyle=(piano?['#299da1','#ffbc6e','#76d5b7','#f38c58']:['#eba268','#f67a4e','#8a3942','#ffe5a1'])[j%4];
      c.beginPath();c.moveTo(0,-93);c.bezierCurveTo(-30,-151,-24,-186,0,-226);c.bezierCurveTo(26,-186,30,-151,0,-93);c.fill();c.stroke();
      c.fillStyle='#ffe4a6';c.fillRect(-4,-239,8,8);
    }
    for(const r of [105,119,200,225,246,253]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke();}
    c.lineWidth=9;c.fillStyle='#ffe7ad';c.lineCap='round';
    if(piano){
      c.beginPath();c.moveTo(-36,41);c.lineTo(-36,-46);c.lineTo(48,-68);c.lineTo(48,20);c.moveTo(-36,-28);c.lineTo(48,-50);c.stroke();
      for(const [x,y] of [[-52,46],[31,24]]){c.beginPath();c.ellipse(x,y,25,17,-.5,0,tau);c.fill();}
    }else{
      c.beginPath();c.moveTo(-62,-14);c.lineTo(48,-14);c.bezierCurveTo(47,79,-61,79,-62,-14);c.fill();
      c.beginPath();c.arc(49,8,22,-1.56,1.8);c.stroke();c.fillRect(-69,57,136,6);
      for(const x of [-25,1,27]){c.beginPath();c.moveTo(x,-30);c.bezierCurveTo(x-17,-45,x+14,-57,x,-75);c.stroke();}
    }
  });
}
function lamp(b,x,y,z,top=4.13){
  b.rod(gold,.014,[x,y,z],[x,top,z]);
  b.add('orb',cream,x,y,z,.15,.21,.15);b.bulb(x,y,z,.065,2.1,'#ffb557');
  for(const i of [-1,1])b.add('post',gold,x,y+i*.18,z,.117,.058,.117);
  b.add('cone',night,x,y+.22,z,.33,.23,.33);b.add('post',gold,x,y+.12,z,.34,.022,.34);
  b.add('orb',gold,x,y-.26,z,.04,.088,.04);
}
function bush(b,x,y,z,r,seed){
  const rng=random(seed);
  b.add('post',wood,x,y+.18,z,r*.65,.41,r*.65);b.add('post',gold,x,y+.32,z,r*.695,.049,r*.695);
  for(let j=0;j<21;j++){
    const a=j*2.4,u=r*.74*Math.sin(a),v=r*.74*Math.cos(a),h=.53+rng()*.49;
    b.add('leaf',['#438468','#28715e','#7ca672'][j%3],x+u,y+h-.14,z+v,r*.29,h*.45,r*.19,a,.46+rng()*.76);
    if(j%2===0)b.add('orb',j%3?'#ffb375':'#ff6574',x+u,y+h+.08,z+v,.105,.08,.092,a);
  }
}
// The long gallery is seen edge-on from the new path. Continue its ink
// landscape onto the first two exterior panels as a moonlit folding screen.
function screen(scene,b){
  const print=paint(1536,640,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    for(const [k,color] of [[0,'#0d263c'],[.5,'#376371'],[.74,'#daa472'],[1,'#144154']])sky.addColorStop(k,color);
    c.fillStyle=sky;c.fillRect(0,0,w,h);c.fillStyle='#ffdf96';
    c.beginPath();c.arc(478,243,116,0,tau);c.fill();
    const r=random(34);
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w;x+=4){
        const y=292+71*j+94*Math.sin(x*.005+2*j-1)+44*Math.cos(x*.015+j*3)-r()*16;
        c.lineTo(x,y);
      }
      c.lineTo(w,h);c.closePath();c.fillStyle=['#788887','#467076','#1c4756','#0b2f3b'][j];c.fill();
      c.lineWidth=1.2;c.strokeStyle='#dbb275';c.stroke();
    }
    c.strokeStyle='#162439';c.lineWidth=4;
    for(const [x,y] of [[471,206],[416,232],[520,217],[553,174]]){
      c.beginPath();c.moveTo(x-21,y-9);c.quadraticCurveTo(x-11,y-11,x,y);c.quadraticCurveTo(x+12,y-18,x+28,y-11);c.stroke();
    }
    c.fillStyle='#ffda80';
    for(let j=0;j<130;j++)c.fillRect(r()*w,r()*125,2+r()*2,2);
    for(let j=0;j<12000;j++){c.fillStyle=j%2?'#fff0bb12':'#28153714';c.fillRect(r()*w,r()*h,r()*21,1.25);}
  });
  mesh(scene,new T.PlaneGeometry(9.12,3.82),basic(print),6.616,2.634,-36.83).rotation.y=Math.PI/2;
  for(const y of [.37,.66,4.61,4.83])box(b,gold,6.65,y,-36.86,.096,.054,9.47);
  for(let i=0;i<=8;i++){
    const z=-32.25-i*1.149;
    box(b,wood,6.65,2.546,z,.097,4.36,.112);box(b,gold,6.719,2.546,z,.035,4.36,.027);
    if(!(i%4))lamp(b,6.84,3.26,z,4.86);
  }
}
function buildDeck(scene,h,b,g,piano){
  const length=h.r-26.61,mid=length/2;
  box(b,night,0,-.43,mid,3.45,.85,length);
  for(let j=0;j<40;j++){
    const z=(j+.5)*length/40;
    box(b,j%2?'#90573d':'#704238',0,.009,z,3.42,.06,length/40-.012);
    if(z>4.4&&j%3===1){
      if(piano){
        for(let i=0;i<7;i++)box(b,i%2?gold:light,(i-3)*.091,.044,z,.082,.008,.171);
      }else b.add('box',light,0,.044,z,.134,.01,.134,.785);
    }
  }
  for(const side of [-1,1]){
    const x=side*1.59;
    function rail(from,to){
      for(const [y,d,c] of [[.085,.116,night],[.44,.035,gold],[.82,.093,night],[.89,.038,light]])
        box(b,c,x,y,(from+to)/2,d,d,to-from);
      const n=Math.ceil((to-from)/1.38);
      for(let i=0;i<=n;i++){
        const z=from+(to-from)*i/n;
        box(b,night,x,.57,z,.133,1.09,.133);box(b,gold,x,1.06,z,.18,.09,.18);b.bulb(x,1.16,z,.089,.95);
        if(i===n&&to===length)lamp(b,x,1.83,z,1.09);
      }
    }
    if(piano&&side<0){
      rail(4.42,9.56);rail(11.46,length);
      for(let j=0;j<10;j++)box(b,wood,-2.4,.001,9.65+.191*j,1.89,.09,.181);
      const sign=group(g,x,1.86,9.56,-1.03);
      plaque(sign,0,0,.056,1.49,.494,'♪   纸 带 琴 房','0 9     /     P I A N O');
      b.rod(gold,.038,[x,.14,9.56],[x,1.92,9.56]);
    }else if(!piano&&side<0){
      const at=z=>h.r+(z-x*h.sin)/h.cos;
      rail(4.42,at(-31.08));rail(at(-27.51),length);
    }else rail(4.42,length);
    for(const k of [-3,3.04,4.19]){
      b.add('post',night,side*2.72,-.65,k,.24,1.66,.24);
      b.add('post',gold,side*2.72,-.25,k,.27,.062,.27);
    }
  }
  box(b,night,0,-.32,.64,6.3,.68,7.7);box(b,gold,0,-.07,.64,6.34,.076,7.74);
  for(let j=0;j<24;j++)box(b,j%3?'#8c4f32':'#774338',0,.037,-3.01+.317*j,6.26,.043,.307);
  for(const side of [-1,1])bush(b,side*2.34,.058,3.72,.48,134+side);
  if(!piano){
    // This short deck is in world space, from the gallery door to the jetty.
    const c=workshop(scene);screen(scene,c);
    box(c,night,5.27,-.33,-29.3,5.53,.66,3.8);
    for(let j=0;j<19;j++)box(c,j%2?'#865139':'#70432e',5.33,.011,-31.1+j*.2,5.58,.04,.192);
    for(const z of [-31.08,-27.51]){
      const x=(-z*h.sin-1.59)/h.cos;
      for(const y of [.36,.85])box(c,y>.5?light:gold,(x+2.65)/2,y,z,x-2.65,.053,.055);
      for(let i=0;i<=3;i++){
        const u=2.65+(x-2.65)*i/3;box(c,night,u,.55,z,.12,1.07,.12);c.bulb(u,1.13,z,.075,.84);
      }
    }
    const sign=group(scene,2.71,1.96,-31.37,-.63);
    plaque(sign,0,0,0,1.31,.466,'雨声咖啡馆  →','R A I N   C A F É');
    c.rod(gold,.04,[2.77,.08,-31.45],[2.77,1.97,-31.45]);c.finish();
    box(b,gold,0,.058,4.47,2.94,.022,.09);
  }
}
function shell(scene,h,g,b,piano){
  const paintwork=piano?'#19505a':'#683646',trim=piano?'#42a992':'#bf5940',tile=piano?'#134247':'#37304a';
  buildDeck(scene,h,b,g,piano);
  box(b,paintwork,0,2.12,-3.04,6.16,4.34,.18);
  box(b,paintwork,-3.05,2.12,0,.18,4.34,6.1);
  box(b,paintwork,3.05,piano?2.12:.369,0,.18,piano?4.34:.743,6.1);
  for(const side of [-1,1]){
    const x=side*2.035;
    box(b,paintwork,x,.4,3,1.935,.8,.17);box(b,paintwork,x,3.52,3,1.935,1.34,.17);
    for(const i of [1.12,2.98]){
      box(b,walnut,side*i,1.94,3.05,.21,3.81,.25);
      for(const y of [.16,.71,2.93,3.1])box(b,gold,side*i,y,3.06,.273,.07,.305);
    }
    for(let j=-2;j<=2;j++)box(b,gold,x+j*.313,1.86,3.026,.035,2.15,.063);
    for(const y of [.8,2.39,2.84])box(b,gold,x,y,3.04,1.85,.049,.093);
    const glass=mesh(g,new T.PlaneGeometry(1.79,2.18),new T.MeshBasicMaterial({color:'#ffb335',transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false}),x,1.87,3.012);
    glass.renderOrder=1;
    for(const y of [.32,.563])box(b,trim,x,y,3.105,1.5,.09,.038);
    box(b,wood,x,.81,3.224,1.91,.11,.41);
    lamp(b,side*1.255,2.37,3.37,3.36);
    for(const z of [-3,3])box(b,wood,side*2.98,2.09,z,.18,4.25,.19);
    for(const y of [.163,.67,3.89,4.11])box(b,gold,side*2.96,y,0,.16,.056,6.08);
  }
  box(b,tile,0,3.6,3.015,6.23,.97,.243);
  box(b,wood,0,3.355,3.4,6.54,.15,1.04);
  for(let j=-10;j<=10;j++){
    const col=j%2?trim:piano?'#ecd698':'#ffdd9e';
    b.add('box',col,j*.313,3.324,3.55,.315,.062,1.27,0,.25);
    b.add('orb',col,j*.313,3.138,4.14,.159,.105,.062);
  }
  plaque(g,0,3.934,3.61,3.85,.681,piano?'09   ·   纸 带 琴 房':'雨 声 咖 啡 馆',piano?'8 0 5 1     /     P I A N O    H O U S E':'R A I N    C A F É      /      G A L L E R Y');
  box(b,walnut,0,4.24,0,6.74,.16,6.72);
  box(b,gold,0,4.325,0,6.79,.052,6.74);
  for(const side of [-1,1]){
    const theta=side*.458;
    b.add('box',tile,side*1.69,5.168,0,3.81,.19,6.84,0,0,-theta);
    for(let i=-9;i<=9;i++)b.add('box',i%3?paintwork:gold,side*1.69,5.258,i*.361,3.78,.053,.056,0,0,-theta);
    for(const z of [-3.37,3.37]){
      b.rod(light,.05,[0,6.09,z],[3.47*side,4.384,z]);
      b.add('orb',gold,side*3.45,4.39,z,.118,.18,.118);
    }
    for(const z of [-3.12,3.12]){
      for(let i=0;i<12;i++){
        const x=(i+.5)*.267,height=1.71-x*.49;box(b,paintwork,side*x,4.277+height/2,z,.272,height,.15);
      }
      for(let j=1;j<=4;j++)box(b,gold,side*(.69+j*.27),4.85,z+.095,.036,1.095-j*.185,.053);
    }
  }
  box(b,gold,0,6.08,0,.15,.14,7.23);round(g,rose(piano),0,4.987,3.288,.683);
  for(const z of [-3.21,3.21]){
    b.add('post',gold,0,6.35,z,.05,.92,.05);b.bulb(0,6.838,z,.107,1.25);
    b.add('box',cream,0,6.455,z,.265,.265,.071,0,0,.785);
  }
  b.finish();
}

function rug(piano){
  return paint(768,768,(c,w)=>{
    const rng=random(191);c.translate(w/2,w/2);
    const ground=c.createRadialGradient(0,0,50,0,0,w*.58);
    ground.addColorStop(0,piano?'#236165':'#a64f36');ground.addColorStop(1,piano?'#13202c':'#41192a');
    c.fillStyle=ground;c.fillRect(-384,-384,768,768);
    c.strokeStyle='#dfa663';c.lineWidth=2;
    for(const x of [368,361,327,315])c.strokeRect(-x,-x,x*2,x*2);
    for(let i=0;i<4;i++){
      c.rotate(tau/4);
      for(let j=-9;j<=9;j++){
        c.save();c.translate(j*35.49,344);c.rotate(.785);c.strokeRect(-8,-8,16,16);c.restore();
      }
      c.beginPath();c.moveTo(-285,169);c.quadraticCurveTo(-255,250,-169,285);c.lineTo(-285,285);c.closePath();c.stroke();
    }
    for(let i=0;i<32;i++){
      c.rotate(tau/32);c.beginPath();c.moveTo(0,40);c.bezierCurveTo(-43,170,21,191,0,i%2?198:270);c.bezierCurveTo(-16,195,42,167,0,40);c.stroke();
    }
    for(let j=0;j<4400;j++){c.fillStyle=j%2?'#fff7e61c':'#2408211c';c.fillRect(rng()*768-384,rng()*768-384,4,1.5);}
  });
}
function details(g,piano){
  const b=workshop(g),rng=random(piano?71:15);
  mesh(g,new T.PlaneGeometry(4.22,4.75),basic(rug(piano)),0,.074,.04,-Math.PI/2);
  for(let j=-3;j<=3;j++)box(b,wood,j*.89,4.124,0,.13,.21,6.18);
  for(const z of [-2.6,-.08,2.6])box(b,gold,0,4.012,z,6.14,.032,.151);
  for(const x of [-1.82,1.82])for(const z of [-1.77,1.45])lamp(b,x,3.37,z);
  for(const y of [.25,.82,3.78])box(b,gold,0,y,-2.914,6,.063,.09);
  for(let i=-7;i<=7;i++)box(b,wood,i*.404,.53,-2.914,.061,.75,.087);
  for(const side of [-1,1]){
    const x=side*2.36;
    if(!piano&&side===1)continue;
    box(b,walnut,x,1.79,-2.835,1.13,3.53,.23);
    for(let k=0;k<6;k++){
      const y=.387+.61*k;
      box(b,wood,x,y,-2.658,1.15,.083,.46);box(b,gold,x,y,-2.414,1.17,.027,.019);
      if(k===5)continue;
      for(let j=-4;j<=4;j++){
        const h=.23+rng()*.288,u=x+j*.119,c=['#c45a43','#377687','#e8be77','#5b3043','#548267'][Math.floor(rng()*5)];
        box(b,c,u,y+.04+h/2,-2.604,.103,h,.246);box(b,gold,u,y+.12,-2.477,.104,.025,.014);
      }
    }
  }
  for(const s of [-1,1]){
    if(s>0&&!piano)continue;
    for(const j of [-1,1]){
      const z=j*.976,photo=photos[piano?(s>0?5:1)+(j>0?1:0):(j>0?12:0)];
      const frame=group(g,s*2.898,2.41,z,-s*Math.PI/2),k=workshop(frame);
      const w=1.39,h=Math.min(1.62,w*photo.height/photo.width),width=h*photo.width/photo.height;
      box(k,wood,0,0,0,width+.191,h+.191,.084);box(k,gold,0,0,.037,width+.135,h+.135,.036);box(k,'!#f6e1c6',0,0,.058,width+.093,h+.093,.012);
      mesh(frame,new T.PlaneGeometry(width,h),basic(print(photo.thumbnail,512)),0,0,.074);k.finish();
    }
  }
  if(piano){
    round(g,rose(true),0,2.78,-2.89,1.09);
    for(const x of [-1.62,1.62])bush(b,x,.1,-1.88,.323,591+x);
    for(const x of [-2.69,2.69]){
      box(b,walnut,x,.54,.27,.474,1.08,3.92);box(b,wood,x,1.13,.27,.604,.109,4.18);
      for(const z of [-.32,1.94])bush(b,x,1.17,z,.256,981+z);
    }
  }else{
    plaque(g,0,2.69,-2.91,2.4,1.15,'慢   一   拍','E S P R E S S O     /     0 9');
    box(b,wood,-.31,1.04,-2.519,3.83,2.03,.526);box(b,walnut,-.31,1.98,-2.46,3.91,.106,.728);
    box(b,walnut,-2.326,.53,.19,1.22,1.01,4.14);box(b,wood,-2.326,1.1,.19,1.38,.16,4.29);
    for(let i=-6;i<=6;i++)box(b,gold,-1.694,.52,.19+i*.313,.03,.885,.035);
    box(b,night,-2.41,1.54,-.74,.674,.765,.971);box(b,gold,-2.201,1.88,-.74,.699,.122,1.04);
    for(const z of [-1.01,-.48]){b.add('post',gold,-1.925,1.695,z,.076,.242,.076);b.bulb(-1.89,1.874,z,.043,.48);}
    for(let i=0;i<6;i++){
      const z=.22+i*.272;b.add('post',i%2?'#ffe4b2':'#47a4a1',-1.94,1.312,z,.107,.228,.107);b.add('post',walnut,-1.94,1.433,z,.086,.01,.086);
    }
    for(const x of [-.91,.76,1.64])bush(b,x,2.03,-2.53,.26,117+x);
  }
  b.finish();
}
export function pavilions(scene,mobile){
  let keys,record;
  const rooms=houses.map(h=>{
    const g=group(scene,h.x,0,h.z,-h.angle),piano=h===musicRoom;
    shell(scene,h,g,workshop(g),piano);
    let interior,tick;
    return (state,cam,time,reduced)=>{
      const distance=Math.hypot(h.x-cam.x,h.z-cam.z,cam.y);
      g.visible=distance<67;
      if(distance<19&&!interior){
        interior=group(g);details(interior,piano);
        if(piano){keys=instrument(interior);tick=keys.draw;}
        else{record=coffeeTable(interior,mobile);tick=record.draw;}
      }
      if(interior&&(interior.visible=distance<21))tick(state,time,reduced);
    };
  });
  return {draw:(state,cam,t,reduced)=>rooms.forEach(fn=>fn(state,cam,t,reduced)),
    pick:(camera,uv,cafe)=>cafe?record?.pick(camera,uv):keys?.pick(camera,uv)};
}
