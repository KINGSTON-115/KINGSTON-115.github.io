import * as T from 'three';
import { group,workshop,mesh,paint,basic,sign,tau,random } from './art.mjs';
import { platforms } from './line.mjs';

const iron='#152633',jade='#105055',wood='#633226',gold='!#e6a654',trim='#b97c3c',ivory='!#ffde92';
const sides=[-1,1];
function lantern(b,x,y,z){
  b.add('post',iron,x,y+.38,z,.046,.34,.046);
  b.add('post',ivory,x,y,z,.135,.46,.135);
  for(const k of sides)b.add('post',trim,x,y+k*.24,z,.18,.07,.18);
  b.add('cone',gold,x,y+.35,z,.23,.22,.23);
  b.bulb(x,y,z,.065,1.76,'#ffac44');
}
function clock(scene,x,y,z){
  const tex=paint(512,512,c=>{
    c.translate(256,256);c.fillStyle='#162c35';c.strokeStyle='#ffcf72';
    for(const r of [248,231,184]){c.lineWidth=r===248?13:3;c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.stroke();}
    for(let i=0;i<60;i++){
      c.rotate(tau/60);c.fillStyle=i%5?'#ffe6a7':'#db8548';c.fillRect(-3,193,6,i%5?12:30);
    }
    c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(-100,-74);c.lineTo(0,0);c.lineTo(85,-131);c.stroke();
    c.fillStyle='#ffefa7';c.beginPath();c.arc(0,0,16,0,tau);c.fill();
  });
  mesh(scene,new T.CircleGeometry(.86,48),basic(tex,{side:T.DoubleSide}),x,y,z);
}
// The last span of the night tunnel and the first span of the jade tunnel
// carry the same gold-leaf panorama, registered to the track at the splice.
function tunnelPrint(scene,portal,dir){
  const texture=paint(3072,384,(c,w,h)=>{
    const rng=random(419),wash=c.createLinearGradient(0,0,0,h);
    ['#081020','#182e49','#226672','#152933'].forEach((v,i)=>wash.addColorStop(i/3,v));
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    for(let i=0;i<1250;i++){
      c.fillStyle=i%5?'#f0d7a090':'#fff3c6';
      c.beginPath();c.arc(w*rng(),h*rng(),.4+1.5*rng(),0,tau);c.fill();
    }
    for(let band=0;band<13;band++){
      c.strokeStyle=band%4?'#eabe7055':'#fce39dc4';c.lineWidth=band%4?1:2;
      c.beginPath();for(let x=0;x<=w;x+=2){const a=tau*x/w;c.lineTo(x,86+band*5+41*Math.sin(a*6+band*.086)+23*Math.cos(a*14+band*.14));}c.stroke();
    }
    for(let j=0;j<10;j++){
      const x=(j+.5)*w/10,y=84+Math.sin(j*2)*35,r=16+(j%3)*8;
      for(let i=0;i<6;i++){
        c.beginPath();c.arc(x,y,r+i*4,0,tau);
        if(!i){c.fillStyle='#ffeab1';c.fill();}else{c.strokeStyle='#ffc97396';c.lineWidth=1.4;c.stroke();}
      }
    }
    const palette=['#386c78','#285461','#183447','#111f32'];
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w;x+=2){
        const a=x/w*tau;
        c.lineTo(x,196+44*j+36*Math.sin(9*a+j)+16*Math.cos(22*a-j)+11*Math.sin(48*a+2*j)+rng()*5);
      }
      c.lineTo(w,h);c.fillStyle=palette[j];c.fill();c.strokeStyle='#ebbe79';c.lineWidth=2;c.stroke();
    }
  });
  const ink=basic(texture,{side:T.DoubleSide,fog:false});
  // Wrap the print up the vault, just behind the lamps and the ribs.
  for(const side of sides){
    const geo=new T.PlaneGeometry(35,1,1,22),pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const arc=(pos.getY(i)+.5)*4.72-1.93;
      const theta=Math.max(0,arc/3.115);
      pos.setXYZ(i,pos.getX(i),3+Math.min(0,arc)+Math.sin(theta)*3.115,side*3.115*Math.cos(theta));
    }
    mesh(scene,geo,ink,portal+dir*17.5,0,0);
  }
}
function station(scene,b,id){
  const night=id==='night',x=platforms[id].x,level=1;
  const deck=group(scene,x,level,-4.3),s=workshop(deck);
  for(let i=-9;i<=9;i++){
    s.add('box',i%2?'#865439':'#734433',i,-.14,0,.99,.28,4.9);
    s.add('box',iron,i,-.34,0,1,.18,5);
  }
  s.add('box',gold,0,.01,1.71,19,.03,.12);
  for(const i of [-9,-5,5,9]){
    s.add('post',iron,i,-2.64,0,.29,5.2,.29);
    s.add('post',jade,i,1.98,0,.13,4,.13);
    for(const h of [.08,.28,2.87,3.07,3.44])s.add('post',gold,i,h,0,.185,.065,.185);
    for(const k of sides){
      s.rod(trim,.065,[i,2.9,0],[i,4.13,2*k]);
      s.rod(trim,.055,[i,2.87,0],[i+k*1.1,4.17,0]);
    }
    lantern(s,i,3.56,-1.99);
  }
  for(const side of sides){
    s.add('box',jade,0,4.43,side*1.39,20.2,.2,2.92,0,side*.23);
    s.add('box',gold,0,4.1,side*2.78,20.3,.09,.125);
    for(let i=-20;i<=20;i++)s.add('box',iron,i*.49,4.56,side*1.39,.055,.08,2.91,0,side*.23);
  }
  for(let j=-16;j<=16;j++)s.bulb(j*.61,3.99,-2.78,.048,.7);
  s.add('box',iron,0,3.19,-2.47,7.84,1.33,.2);
  const face=group(deck,0,3.19,-2.58,Math.PI);
  sign(face,0,0,0,7.76,1.27,(c,w,h)=>{
    c.fillStyle='#122831';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#ffd788';
    c.lineWidth=3;c.strokeRect(5,5,w-10,h-10);c.textAlign='center';
    c.font='bold 54px SimSun,serif';c.fillText(night?'星　夜　车　站':'千　山　渡　口',w/2,66);
    c.font='21px Georgia,serif';c.fillText(night?'✦    L U M E N    E X P R E S S     ·     0 1    ✦':'✦    J A D E    R I V E R     ·     0 2    ✦',w/2,103);
  });
  s.add('post',iron,0,4.91,-2.82,.91,.18,.91,0,Math.PI/2);clock(deck,0,4.91,-2.93);
  for(const k of sides){
    s.add('post',gold,k*3.54,3.95,-2.56,.04,.42,.04);
    for(let i=0;i<3;i++)s.add('box',wood,k*7,.52,i*.22-.82,2.43,.09,.21);
    for(let i=0;i<3;i++)s.add('box',wood,k*7,.82+i*.17,-.25,2.43,.135,.08);
    for(const a of sides)s.add('box',iron,k*7+a, .26,-.6,.1,.51,.52);
  }
  if(!night){
    for(const side of sides){
      for(const z of [-2.37,2.37])for(const x of [2.51,5.7,9]){
        s.add('post',iron,side*x,.46,z,.064,.92,.064);
        s.bulb(side*x,.98,z,.073,1.2);
      }
      for(const y of [.34,.83]){
        s.rod(trim,.058,[side*9,y,-2.37],[side*9,y,2.37]);
        s.rod(trim,.058,[side*9,y,-2.37],[side*2.51,y,-2.37]);
      }
    }
    for(let i=0;i<22;i++)s.add('box',i%2?'#966748':'#b58255',0,-.29*(i+1),-2.65-i*.32,5,.33,.34);
    for(const k of sides)s.rod(trim,.08,[k*2.45,.8,-2.5],[k*2.45,-5.26,-9.47]);
  }
  s.finish();
  // The observation car rolls through a covered stretch in both worlds.
  const dir=night?1:-1,portal=dir*34,rng=random(5283);
  tunnelPrint(scene,portal,dir);
  const start=night?-35:portal-33,finish=night?portal+33:44;
  for(let i=start;i<finish;i++){
    b.add('box',wood,i,-.08,0,.35,.2,3.36);
    if(i%6===0){
      for(const k of sides){
        b.add('post',iron,i,-5,1.64*k,.26,10,.26);
        b.rod(trim,.078,[i,-3,1.64*k],[i+6,-.56,1.64*k]);
        b.rod(trim,.078,[i,-.56,1.64*k],[i+6,-3,1.64*k]);
      }
    }
  }
  const length=finish-start,mid=(finish+start)/2;
  b.add('box',iron,mid,-.41,0,length,.52,4.4);
  for(const side of sides){
    b.add('box',trim,mid,.05,side*1.07,length,.14,.13);
    b.add('box',gold,mid,-.31,side*2.22,length,.064,.072);
    for(let i=0;i<24;i++){
      const size=4+rng()*6;
      b.add('leaf',night?i%2?'#12273d':'#213a4a':i%2?'#175858':'#2b7567',portal+dir*(6+rng()*21),1+size*.48,side*(5+size+rng()*4),6,size*1.67,size);
    }
    b.add('box',iron,portal+dir*16,1,side*3.49,33,5,.62);
  }
  for(let j=0;j<16;j++){
    const a=(j+.5)*Math.PI/16;
    b.add('box',iron,portal+dir*16,3+3.53*Math.sin(a),3.53*Math.cos(a),33,.86,.64,0,-a);
    for(let k=0;k<7;k++){
      b.add('box',k?'#6b5242':gold,portal+dir*k*5,3+3.28*Math.sin(a),3.28*Math.cos(a),.32,.72,.3,0,-a);
    }
  }
  for(let k=0;k<7;k++)for(const side of sides){
    const x=portal+dir*k*5;
    b.add('box',k?trim:gold,x,1.5,3.13*side,.34,3,.33);
    lantern(b,x,3,side*2.94);
  }
  b.add('box','#101422',portal+dir*31,3,0,1,9,8);
  b.add('leaf',night?'#1c3146':'#296960',portal+dir*10,11.5,0,10.3,4.67,14);
}
export function locomotive(b){
  // A pilot, brass-banded boiler, steam dome, driving wheels and connecting rods.
  const nose=15;
  b.add('box',iron,10,1.05,0,10.14,.45,3.08);
  b.add('box',jade,7.23,2.36,0,3.12,2.45,3);
  b.add('box',iron,7.23,3.68,0,3.73,.25,3.64);
  b.add('post',jade,11.77,2.09,0,.99,6.14,.99,0,0,Math.PI/2);
  for(let j=0;j<=5;j++)b.add('post',trim,9.12+1.11*j,2.09,0,1.018,.11,1.018,0,0,Math.PI/2);
  b.add('post',iron,nose-.12,2.1,0,1.02,.24,1.02,0,0,Math.PI/2);
  b.add('post',ivory,nose+.08,2.14,0,.48,.19,.48,0,0,Math.PI/2);b.bulb(nose+.2,2.13,0,.14,4);
  for(let i=-5;i<=5;i++)b.rod('#992e2a',.085,[15,.94,.28*i],[15.95,.24,.33*i]);
  for(const k of sides){
    for(const dx of [-.61,.61])b.add('box',ivory,7.2+dx,2.79,k*1.516,1,.94,.04);
    b.add('box',gold,11.97,1.41,k*1.37,6.25,.075,.16);
    for(const x of [7,9.44,11.08,12.72,14.2]){
      b.add('post',iron,x,.79,k*1.29,.72,.22,.72,0,Math.PI/2);
      b.add('post','#c1432d',x,.79,k*1.43,.54,.12,.54,0,Math.PI/2);
      b.add('post',gold,x,.79,k*1.52,.2,.07,.2,0,Math.PI/2);
    }
    b.add('box',trim,11.76,.58,k*1.57,5.12,.129,.08);
  }
  for(const [x,y,r,h,col] of [[10.15,3.18,.54,.7,trim],[13.54,3.64,.37,1.61,iron],[13.54,4.4,.53,.2,gold],[13.54,4.64,.6,.31,iron]])b.add('post',col,x,y,0,r,h,r);
}
export function carriage(b,x){
  b.add('box',wood,x,1.034,0,10.21,.25,3.83);
  b.add('box',iron,x,4.57,0,10.92,.18,4.05);
  for(const k of sides){
    const z=k*1.9;
    b.add('box',jade,x,1.59,z,10.36,1.12,.15);
    b.add('box',jade,x,4.425,z,10.36,.32,.15);
    for(const h of [1.21,1.89,2.14,4.25,4.43])b.add('box',h===2.14?wood:gold,x,h,z,10.42,.068,.24);
    b.add('box',trim,x,2.09,z*.94,10.4,.063,.19);
    for(const dx of [-5,-2.47,2.47,5]){
      b.add('box',wood,x+dx,3.1,z,.17,2.28,.23);
      b.add('box',gold,x+dx,3.1,z-k*.13,.027,2.3,.018);
    }
    for(const dx of [-3.89,-2.74,2.74,3.89])b.add('post',iron,x+dx,.66,k*1.27,.56,.38,.56,0,Math.PI/2);
    b.add('box',wood,x+k*5.06,2.61,0,.15,3.45,3.8);
    for(const side of sides){
      b.add('box','#942f28',x+side*2.2,1.99,k*1.02,.31,1.45,1.46);
      b.add('box','#b4472e',x+side*1.81,1.54,k*1.02,.91,.34,1.45);
      b.add('box',trim,x+side*2.2,2.72,k*1.02,.35,.075,1.51);
      lantern(b,x+side*1.6,3.91,k*1.41);
    }
    for(let j=0;j<11;j++){
      const dx=k*(2.3-j*.083),h=.17+.72*(1-j/11)**2;
      b.add('box',j%2?'#993227':'#c35030',x+dx,4.26-h*.5,z*.91,.091,h,.114);
      b.add('box',gold,x+dx,4.26-h,z*.91,.092,.046,.126);
    }
    b.add('box',jade,x+4.94*k,2.8,0,.14,2.92,1.4);
    b.add('box',ivory,x+4.85*k,3.44,0,.08,.95,1.1);
  }
  for(let j=-6;j<=6;j++)b.add('box',j%2?wood:'#884831',x,4.41,j*.298,10.1,.08,.285);
}
export function railway(scene,id){
  const {x,y,z}=platforms[id],g=group(scene,0,y,z),b=workshop(g);
  station(g,b,id);b.finish();
  const car=group(g,x,0,0),body=workshop(car);
  locomotive(body);carriage(body,0);carriage(body,-10.84);body.finish();
  const puff=new T.IcosahedronGeometry(1,1);
  const steam=Array.from({length:11},()=>mesh(car,puff,new T.MeshBasicMaterial({color:0xfff4d9,opacity:.23,transparent:true,depthWrite:false})));
  return (p,time)=>{
    car.position.x=p.trip?.leg==='train'?p.x:x;
    steam.forEach((m,j)=>{
      const q=(time*.33+j/steam.length)%1;
      m.position.set(13.54-q*q*8,4.62+q*5,.31*Math.sin(q*6+j));
      m.scale.setScalar(.29+q*1.07);m.material.opacity=.36*(1-q);
    });
  };
}
