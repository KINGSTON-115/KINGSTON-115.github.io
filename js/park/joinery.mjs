import * as T from 'three';
import {clockHands,doorway} from './evening.mjs';
import {mesh,paint,basic,random,tau,workshop,group,lights} from './art.mjs';

export const oak='#904127',ebony='#351e27',walnut='#562529',brass='#e89a4b',paper='#ffdd91',pine='#143739';
const jackets=[oak,'#ad3a25','#006766',pine,'#cb792e','#9c3545','#244266','#dac294','#23303a'];
export function wood(w,h,seed=15){
  const rand=random(seed);
  return paint(w,h,(c,w,h)=>{
    for(let y=0;y<h;y+=64){
      c.fillStyle=`hsl(${15+rand()*8} 51% ${26+rand()*13}%)`;c.fillRect(0,y,w,64);
      for(let j=0;j<140;j++){
        const x=rand()*w,f=y+rand()*64;
        c.strokeStyle=j%3?'#340d0d28':'#ffc75824';c.beginPath();c.moveTo(x-96,f);
        c.bezierCurveTo(x,f+5*rand(),x+106,f-7*rand(),x+248,f);c.stroke();
      }
      c.fillStyle='#220f19';c.fillRect(0,y,w,2);c.fillRect(rand()*w,y,2,64);
      c.fillStyle='#ffcd8562';c.fillRect(0,y+2,w,1);
    }
    const fade=c.createRadialGradient(w*.49,h*.41,35,w/2,h/2,w*.63);
    fade.addColorStop(0,'#ffa94726');fade.addColorStop(1,'#150d20ca');c.fillStyle=fade;c.fillRect(0,0,w,h);
  });
}
export function rug(){
  return paint(1024,1024,(c,w,h)=>{
    c.translate(w/2,h/2);c.lineWidth=3;
    function band(r,fill,count=0){
      c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=fill;c.fill();c.strokeStyle='#f2bb6d';c.stroke();
      for(let i=0;i<count;i++){
        c.rotate(tau/count);c.beginPath();c.moveTo(-6,r-19);c.lineTo(0,r-32);c.lineTo(6,r-19);c.lineTo(0,r-6);c.closePath();c.stroke();
      }
    }
    band(506,'#441628',106);band(467,'#143441');band(460,'#a13727');
    for(let i=0;i<32;i++){
      c.rotate(tau/32);c.fillStyle=i%2?'#d68140':'#183445';
      c.beginPath();c.moveTo(-35,341);c.lineTo(0,452);c.lineTo(35,341);c.closePath();c.fill();c.stroke();
    }
    band(365,'#6a2529',64);band(327,'#12313d');band(310,'#832528');
    for(let i=0;i<16;i++){
      c.rotate(tau/16);c.fillStyle=i%2?'#e39d53':'#124952';
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(128,184,0,i%2?235:294);c.quadraticCurveTo(-128,184,0,0);c.fill();c.stroke();
    }
    band(112,'#872723',21);band(72,'#163841');band(43,'#cd7f39');
    const rng=random(29);for(let i=0;i<64000;i++){c.fillStyle=i%2?'#ffcf7e25':'#14062041';c.fillRect(rng()*w-512,rng()*h-512,2,3);}
    for(let y=-512;y<512;y+=3){c.fillStyle='#130b192a';c.fillRect(-512,y,w,1);}
  });
}
export function bindery(b,rng,x,y,z,n){
  for(let i=0;i<n;i++){
    const size=.264+rng()*.228,d=.27+.08*rng(),ink=jackets[Math.floor(rng()*jackets.length)];
    const u=x+(i-(n-1)*.5)*.116;
    b.add('box',ink,u,y+size/2,z,.108,size,d);
    for(const a of [.16,.83])b.add('box',brass,u,y+size*a,z+d/2,.093,.013,.012);
  }
}
export function fern(b,x,y,z,k){
  b.add('post',oak,x,y+.24*k,z,.356*k,.48*k,.356*k);
  b.add('post',brass,x,y+.43*k,z,.384*k,.07*k,.384*k);
  for(let i=0;i<28;i++){
    const a=i*2.4,r=k*(.34+i%5*.072),h=k*(.66+i%7*.116),s=Math.sin(a),c=Math.cos(a);
    b.rod('#286445',.013,[x,y+.38*k,z],[x+r*s,y+h,z+r*c]);
    b.add('leaf',['#227153','#225043','#78913c','#379176'][i%4],x+r*s,y+h,z+r*c,.119*k,.065*k,.43*k,a,-.42);
  }
}
function arc(parent,r,y,z,thick,color,length=Math.PI){
  mesh(parent,new T.TorusGeometry(r,thick,6,88,length),new T.MeshLambertMaterial({color}),0,y,z);
}
function portico(scene,b){
  // Fanlight, with the minute hand suspended inside a small brass orrery.
  const y=3.96,z=-5.56,r=4.52;
  for(const s of [-1,1]){
    const spandrel=new T.Shape();spandrel.moveTo(0,9);
    spandrel.lineTo(6.13,9);spandrel.lineTo(6.13,0);spandrel.lineTo(r,0);
    spandrel.absarc(0,y,r,0,Math.PI/2);
    const m=mesh(scene,new T.ShapeGeometry(spandrel,48),new T.MeshLambertMaterial({color:pine,side:T.DoubleSide}),0,0,z);m.scale.x=s;
    b.add('box',ebony,r*s,y/2,z,.29,y,.3);
    b.add('box',brass,(r-.12)*s,y/2,z+.15,.05,y,.06);
    for(const a of [1.65,3.17]){
      b.add('box',ebony,s*a,y/2,z,.102,y,.18);b.add('box',brass,s*a,y/2,z+.107,.023,y,.046);
    }
    for(const [a,h] of [[0,.66],[1.64,.052],[y,.15]])b.add('box',ebony,2.23*s,a,z,4.53,h,.22);
  }
  b.add('box',oak,0,.4,z,10.66,.18,.91);
  b.add('box',brass,0,y+.066,z+.12,9.24,.04,.03);
  arc(scene,r,y,z,.167,ebony);arc(scene,r-.14,y,z+.06,.045,brass);arc(scene,r+.21,y,z+.06,.037,brass);
  for(let i=1;i<72;i++){
    const a=i*Math.PI/72,s=Math.cos(a),c=Math.sin(a),d=i%6?4.175:.87;
    b.rod(i%6?brass:ebony,i%6?.016:.041,[d*s,y+d*c,z],[r*s,y+r*c,z]);
    if(i%6===0)b.bulb(4.19*s,y+4.19*c,z+.044,.057,.74);
  }
  arc(scene,.92,y,z+.18,.055,ebony,tau);arc(scene,.86,y,z+.2,.03,brass,tau);
  for(let i=0;i<12;i++){
    const a=i*tau/12;b.add('box','!#ffde86',.75*Math.sin(a),y+.75*Math.cos(a),z+.21,.041,.124,.045,0,0,-a);
  }
  b.bulb(0,y,z+.29,.093,1.23);
  return [.47,.66,.749].map((length,i)=>{
    const pivot=group(scene,0,y,z+.24+.023*i);
    mesh(pivot,new T.BoxGeometry([.064,.044,.017][i],length,.022),new T.MeshBasicMaterial({color:i===2?0xff8841:0xffd277}),0,length/2);
    return pivot;
  });
}
export function observatory(scene){
  const b=workshop(scene),rng=random(187),hand=portico(scene,b);
  mesh(scene,new T.PlaneGeometry(12.2,11.4),basic(wood(1536,1536)),0,0,0,-Math.PI/2);
  mesh(scene,new T.PlaneGeometry(6.33,6.33),basic(rug(),{transparent:true}),0,.008,1.41,-Math.PI/2);
  const shade=paint(128,128,c=>{const a=c.createRadialGradient(64,64,12,64,64,64);a.addColorStop(0,'#180916ed');a.addColorStop(1,'#150b1100');c.fillStyle=a;c.fillRect(0,0,128,128);});
  const shadow=(x,y,z,w,d)=>mesh(scene,new T.PlaneGeometry(w,d),basic(shade,{transparent:true,depthWrite:false}),x,y,z,-Math.PI/2);
  for(const x of [-2.34,0,2.34])shadow(x,.014,-2.66,4.5,4.44);
  for(const s of [-1,1]){
    for(const z of [-4.18,4.14]){
      if(s*z<0)continue; // Record cabinet and bedroom door.
      fern(b,s*4.93,.03,z,1.48);shadow(s*4.93,.014,z,2.76,2.42);
    }
    // Split the east wall, its wainscot and even the brass rail at the door.
    function panel(col,x,y,w,h,d){
      if(s<0||y-h/2>=doorway.height){b.add('box',col,s*x,y,0,w,h,d);return;}
      const a=doorway.z-doorway.width/2,bound=doorway.z+doorway.width/2;
      for(const [lo,hi] of [[-d/2,a],[bound,d/2]])b.add('box',col,x,y,(lo+hi)/2,w,h,hi-lo);
      const top=y+h/2;
      if(top>doorway.height)b.add('box',col,x,(top+doorway.height)/2,doorway.z,w,top-doorway.height,doorway.width);
    }
    panel(pine,6.1,4.4,.22,8.86,11.43);
    panel(walnut,5.92,1.12,.16,2.24,11.2);
    for(const a of [.17,2.19,3.9,4.19,7.51,8.33]){
      panel(oak,5.82,a,.35,.14,11.34);panel(brass,5.645,a-.069,.04,.038,11.34);
      b.add('box',oak,0,a,5.5,12,.14,.31);
    }
    for(const z of [-5.28,-2.93,1.76,5.13]){
      b.add('box',ebony,5.61*s,4.24,z,.48,8.51,.39);
      b.add('box',brass,5.34*s,4.24,z,.04,8.42,.057);
      for(const y of [.38,3.87,4.21,7.13])b.add('box',oak,5.62*s,y,z,.72,.21,.67);
      if(s===-1&&z>0)continue; b.rod(walnut,.19,[s*5.53,6.15,z],[s*2.37,8.73,z]);
      b.add('box',walnut,s*2.88,8.57,z,5.78,.49,.47);
    }
    // Book ladders wrap both sides of the south door.
    for(let i=0;i<11;i++){
      const y=.39+i*.596;
      b.add('box',oak,3.63*s,y,5.24,4.04,.1,.55);
      for(let j=0;j<31;j++){
        const x=(1.83+j*.117)*s,h=rng()*.19+.27;
        b.add('box',jackets[Math.floor(rng()*jackets.length)],x,y+h*.5+.05,5.24,.111,h,.38);
        b.add('box',brass,x,y+.13,5.04,.093,.019,.03);
      }
    }
    for(const x of [1.65,3.67,5.61])b.add('box',walnut,s*x,3.48,5.23,.14,6.75,.67);
    b.add('box',oak,.66*s,1.74,5.31,1.28,3.5,.15);
    b.add('box',pine,.66*s,2.33,5.2,1.01,1.68,.12);
    b.add('box','!#ffbd6b',.66*s,2.33,5.12,.88,1.52,.06);
    for(const y of [2.1,2.62])b.add('box',walnut,.66*s,y,5.07,.93,.051,.04);
    b.add('box',walnut,.66*s,2.33,5.07,.053,1.58,.05);
    b.bulb(.22*s,1.16,5.03,.074,.79);
    // Four lamps hanging at uneven heights, with pierced copper shades.
    for(const [x,y,z] of [[3.53,4.91+s*.38,-3.84],[4.47,3.55-s*.26,-3.55],[4.15,4.86+s*.44,2.7],[2.43,5.06,3.89]]){
      if(s<0&&z>0)continue;
      b.add('post',ebony,s*x,(y+9)/2,z,.027,9-y,.027);
      b.add('post',brass,s*x,y+.55,z,.128,.28,.128);
      b.add('cone',oak,s*x,y+.27,z,.51,.61,.51);
      b.add('post','!#f29335',s*x,y-.02,z,.514,.053,.514);
      b.bulb(s*x,y-.12,z,.184,4.84,'#ff9030');
    }
    let prev;
    for(let i=0;i<=36;i++){
      const u=i/36,p=[s*(.71+4.68*u),7.83-4.07*u-1.22*Math.sin(Math.PI*u),-5.1+2.24*u];
      if(i%2===0)b.bulb(...p,.038,.71);if(i)b.rod(ebony,.015,prev,p);prev=p;
    }
  }
  b.add('box',pine,0,4.44,5.74,12.2,9,.22);
  b.finish();
  const dust=lights(scene,Array.from({length:490},()=>[rng()*11-5.5,rng()*7.6,rng()*10-5,.014+rng()*.09,'#ffb956']));
  return t=>{
    const d=clockHands(new Date());hand.forEach((m,i)=>m.rotation.z=-tau*d[i]);
    dust.position.y=Math.sin(t*.28)*.22;dust.rotation.y=.095*Math.cos(t*.18);};
}
