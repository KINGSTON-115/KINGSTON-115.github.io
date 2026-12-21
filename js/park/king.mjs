import * as T from 'three';
import {group,mesh,workshop,tau,paint,basic,lights} from './art.mjs';
import {mooring} from './king-route.mjs';

const gold='#f5ad28',ink='#292039',rim='#713824',silver='#c6cada',honey='#ffda6c';
export function oval(g,color,x,y,z,w,h,d){
  const mat=new T.MeshPhongMaterial({color,shininess:39,specular:0x5d382b});
  const m=mesh(g,new T.SphereGeometry(1,40,24),mat,x,y,z);m.scale.set(w,h,d);return m;
}
export function hoop(g,color,x,y,z,r,t,rx=0){
  return mesh(g,new T.TorusGeometry(r,t,8,64),new T.MeshPhongMaterial({color}),x,y,z,rx);
}
// Draw the cells in the plane of the port, then bend the painted glass over
// the nose. Mapping a sphere directly pinches the cells near both poles.
function rubyGlass(){
  return basic(paint(384,512,(c,w,h)=>{
    const pink=c.createLinearGradient(0,0,75,h);
    for(const [stop,color] of [[0,'#ffafc0'],[.34,'#ef4779'],[.77,'#ae1851'],[1,'#4b1838']])pink.addColorStop(stop,color);
    c.fillStyle=pink;c.fillRect(0,0,w,h);c.lineWidth=3;c.strokeStyle='#671238bf';
    const r=41,dy=Math.sqrt(3)*r;
    for(let i=0;i<8;i++)for(let j=-1;j<9;j++){
      c.beginPath();for(let k=0;k<6;k++)c.lineTo(i*r*1.5+r*Math.cos(k*tau/6),dy*(j+.5*(i%2))+r*Math.sin(k*tau/6));
      c.closePath();c.stroke();c.fillStyle=`rgba(255,190,197,${.08*(1+Math.cos(i*7+j*8))})`;c.fill();
    }
    c.fillStyle='#ffd6e67a';c.beginPath();c.ellipse(152,89,96,61,-.33,0,tau);c.fill();
    c.fillStyle='#fff4dfcc';c.beginPath();c.ellipse(113,81,48,17,-.4,0,tau);c.fill();
    c.fillStyle='#ffc8cf60';c.beginPath();c.ellipse(273,388,102,18,-.79,0,tau);c.fill();
  }));
}
function nose(g,b){
  const glass=rubyGlass();
  for(const s of [-1,1]){
    const port=group(g,.936*s,.315,1.245,.61*s);port.rotation.order='YXZ';port.rotation.x=-.14;port.rotation.z=-s*.19;
    for(const [color,w,h,d,z] of [[rim,.641,.895,.24,0],[silver,.61,.86,.25,.025],[ink,.575,.828,.238,.062]])oval(port,color,0,0,z,w,h,d);
    const lens=new T.SphereGeometry(1,40,20,0,Math.PI),pos=lens.attributes.position;
    for(let i=0;i<pos.count;i++)lens.attributes.uv.setXY(i,.5+.5*pos.getX(i),.5+.5*pos.getY(i));
    mesh(port,lens,glass,0,0,.121).scale.set(.548,.797,.222);
    if(s===1){
      const seam=y=>[0,y,.268+1.465*Math.sqrt(1-(y/1.566)**2)];
      for(let j=-6;j<6;j++)b.rod(rim,.009,seam(j*.084),seam((j+1)*.084));
    }
    b.add('orb',honey,.052*s,.311,1.718,.027,.027,.027);
  }
  oval(g,gold,0,.91,1.341,.444,.609,.316);
  const pane=group(g,0,1.231,1.478);pane.rotation.x=-.46;
  oval(pane,rim,0,0,0,.349,.509,.159);oval(pane,'#db325f',0,0,.037,.315,.477,.161);
  oval(pane,'#ff9ca3',-.091,.073,.187,.138,.265,.032);
  const jewel=new T.Shape();jewel.moveTo(-.18,0);jewel.lineTo(.18,0);jewel.lineTo(0,-.19);jewel.closePath();
  mesh(g,new T.ExtrudeGeometry(jewel,{depth:.02,bevelSize:.012,bevelThickness:.012}),new T.MeshBasicMaterial({color:'#56faff'}),0,.731,1.674,-.31);
  // Thick hatch coaming, recessed grey panel, circular lock and the lintel.
  const door=group(g,0,-.925,1.446);door.rotation.x=.52;
  for(const [w,h,z,color] of [[.415,.493,.002,rim],[.38,.45,.04,gold],[.328,.405,.079,ink],[.296,.377,.102,'#545066']]){
    const path=new T.Shape();path.moveTo(-w,-h+.1);path.quadraticCurveTo(-w,-h,0,-h);path.quadraticCurveTo(w,-h,w,-h+.1);
    path.lineTo(w,h-.1);path.quadraticCurveTo(w,h,0,h);path.quadraticCurveTo(-w,h,-w,h-.1);path.closePath();
    mesh(door,new T.ExtrudeGeometry(path,{depth:.041,bevelSize:.015,bevelThickness:.02,bevelSegments:2}),new T.MeshPhongMaterial({color}),0,0,z);
  }
  const a=workshop(door);a.add('box',rim,0,.51,0,.455,.087,.134);
  for(const [r,z,color] of [[.159,.168,ink],[.121,.201,silver],[.082,.231,'!#eaff80']])a.add('post',color,0,0,z,r,.056,r,0,Math.PI/2);
  a.finish();lights(door,[[0,0,.273,.77,'#fff57d']]);
}
function crown(g,b){
  oval(g,'#cc3131',0,1.495,.014,.74,.432,.735);
  hoop(g,rim,0,1.622,0,.702,.034,Math.PI/2);
  // Scalloped metal, wider at the tips. The centre point faces the pier.
  const shape=new T.BufferGeometry(),pos=[],idx=[];
  for(let i=0;i<=80;i++){
    const a=i*tau/80,s=Math.sin(a),c=Math.cos(a),peak=(1- Math.abs(Math.sin(a*2)))**2;
    const r=.509+peak*.124;
    pos.push(.377*s,1.767,.377*c,r*s,2.184+peak*(.447+.149*c),r*c);
    const k=i*2;if(i<80)idx.push(k,k+2,k+1,k+2,k+3,k+1);
    if(i%20===0&&i<80)oval(g,honey,r*s,2.631+.149*c,r*c,.097,.097,.097);
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(pos,3));shape.setIndex(idx);shape.computeVertexNormals();
  mesh(g,shape,new T.MeshPhongMaterial({color:'#ffb918',side:T.DoubleSide}));
  hoop(g,honey,0,1.801,0,.401,.047,Math.PI/2);
  b.rod(rim,.021,[0,1.54,.553],[0,1.955,.782]);oval(g,'#eb4445',0,1.955,.782,.098,.1,.098);
}
function engines(g,b){
  for(const s of [-1,1]){
    const x=s*2.198;
    oval(g,ink,x,-.049,-.194,.923,.312,.923);
    oval(g,'#ee4476',x,.043,-.194,.967,.316,.967);
    oval(g,silver,x,.267,-.194,.925,.298,.914);
    oval(g,gold,x,.384,-.194,.807,.264,.812);
    hoop(g,rim,x,.229,-.194,.922,.033,Math.PI/2);
    for(let i=0;i<14;i++){
      const a=tau*i/14,pt=(r)=>[x+r*Math.sin(a),.018,-.194+r*Math.cos(a)];
      b.rod(ink,.119,pt(.92),pt(.984));b.rod('!#ff8ea7',.08,pt(.99),pt(1));
    }
    b.add('box',gold,s*1.843,.236,.692,.403,.309,.186);
    for(let i=-1;i<=1;i++)b.add('box',ink,s*1.843+i*.083,.237,.794,.051,.209,.018);
    b.rod(ink,.399,[x,-.21,-.194],[x,-.414,-.194]);
    b.rod('!#58ecff',.281,[x,-.415,-.194],[x,-.432,-.194]);
    const a=[1.53*s,1.44,.196];b.rod(ink,.057,[1.16*s,.957,.178],a);
    oval(g,ink,...a,.206,.207,.221);oval(g,silver,a[0],a[1],.298,.204,.192,.155);
    b.bulb(a[0],a[1],.452,.093,.67);
    b.rod(ink,.083,[s*.914,-1.196,-.482],[s*1.228,-1.923,-.456]);
    b.rod(gold,.133,[s*.979,-1.29,-.48],[s*1.077,-1.588,-.469]);
    oval(g,rim,s*1.23,-1.935,-.456,.203,.092,.285);
  }
  for(const [r,z,color] of [[.935,-2.064,gold],[.819,-2.172,silver],[.621,-2.25,ink],[.463,-2.27,'!#f8893f'],[.357,-2.3,'!#ffe886']])
    b.add('circle',color,0,0,z,r,.146,r,0,Math.PI/2);
  for(let i=0;i<24;i++){
    const a=tau*i/24;b.add('box',rim,.735*Math.sin(a),.735*Math.cos(a),-2.249,.023,.182,.028,0,0,-a);
  }
}
export function king(scene){
  const ship=group(scene),b=workshop(ship);
  oval(ship,ink,0,0,-.32,1.748,1.694,1.985);
  oval(ship,gold,0,0,.265,1.651,1.566,1.465);
  for(const [z,r,color,t] of [[.52,1.598,gold,.06],[.451,1.598,rim,.031],[-.667,1.677,gold,.085],[-1.624,1.279,gold,.101]]){
    hoop(ship,color,0,0,z,r,t).scale.y=.968;
    for(let j=0;j<36;j++){
      const a=j*tau/36;b.add('orb',honey,r*Math.sin(a),.968*r*Math.cos(a),z+t,.029,.029,.027);
    }
  }
  nose(ship,b);crown(ship,b);engines(ship,b);b.finish();
  const marks=workshop(scene);
  for(let i=0;i<10;i++){
    const u=i/10,x=2.86+3.46*u,z=-2.48-9.03*u;
    marks.add('post',ink,x,.022,z,.29,.119,.29);marks.add('post',gold,x,.085,z,.275,.023,.275);
    marks.add('post','!#ffefab',x,.099,z,.208,.017,.208);marks.bulb(x,.143,z,.041,.83);
  }
  marks.finish();ship.scale.setScalar(1.65);
  return t=>{
    ship.position.set(mooring.x,3.91+.147*Math.sin(t*.88),mooring.z);
    ship.rotation.set(.025*Math.sin(t*.6),-.526+.14*Math.sin(t*.33),.032*Math.sin(t*.63));
  };
}
