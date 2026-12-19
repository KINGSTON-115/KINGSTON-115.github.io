import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {group,mesh,workshop,paint,random,basic,tau} from './art.mjs';
import {oak,ebony,walnut,brass,pine} from './joinery.mjs';
import {bed,foldAt} from './evening.mjs';

// A miniature night landscape woven into the quilt. The paper plane crosses
// the same mountains twice: on its way out and in the reflection below it.
function embroidery(){
  return paint(1536,1024,(c,w,h)=>{
    const rng=random(115),gold='#ffcf78',silk='#fff1c4';
    const sky=c.createLinearGradient(0,0,0,h);
    for(const [v,col] of [[0,'#182947'],[.34,'#264877'],[.62,'#36919c'],[.83,'#113c56'],[1,'#251938']])sky.addColorStop(v,col);
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    function star(x,y,r,ink){
      c.beginPath();for(let i=0;i<8;i++){
        const a=tau*i/8,d=i%2?r*.27:r;c.lineTo(x+.72*d*Math.cos(a),y+d*Math.sin(a));
      }
      c.closePath();c.fillStyle=ink;c.fill();
    }
    for(let i=0;i<734;i++)star(rng()*w,rng()*742,1+10*rng()**5,i%3?gold:silk);
    const trail=new Path2D('M 0 465 C 270 280 476 652 650 470 C 775 336 639 335 701 418 Q 767 512 873 356');
    c.setLineDash([8,6]);c.lineWidth=3;c.strokeStyle=gold;c.stroke(trail);c.setLineDash([]);
    c.fillStyle=silk;c.fill(new Path2D('M 982 280 L 896 388 L 879 347 L 820 343 Z'));
    c.fillStyle='#e69944';c.fill(new Path2D('M 982 280 L 879 347 L 866 383 Z'));
    for(let j=0;j<4;j++){
      c.beginPath();for(let x=0;x<=w;x+=4){
        const y=531+j*71+42*Math.sin(.014*x+4*j)+53*Math.cos(.009*x+j)+14*Math.sin(.039*x+j)+rng()*5;
        c.lineTo(x,y);
      }
      c.strokeStyle=j%2?'#64bdb3':gold;c.lineWidth=5;c.stroke();
      c.lineTo(w,h);c.lineTo(0,h);c.fillStyle=['#45748b','#244974','#165266','#112e4a'][j];c.fill();
    }
    for(let i=0;i<500;i++){
      c.fillStyle=i%4?'#52879a':'#ffc678';c.fillRect(w*rng(),785+105*rng(),3+rng()*34,2);
    }
    // A double running stitch, contrasting silk selvage and a turned-back hem.
    c.fillStyle='#b75536';c.fillRect(0,0,w,81);c.fillRect(0,879,w,55);
    c.fillStyle='#f8d398';c.fillRect(0,931,w,93);
    for(const y of [9,16,70,85,872,885,926,940,1000]){c.fillStyle=y>930?'#b2663e':gold;c.fillRect(0,y,w,4);}
    for(let x=0;x<w;x+=48){star(x,45,21,silk);star(x,906,15,silk);star(x+24,969,10,'#a55a3a');}
    for(const x of [28,36,w-36,w-28]){c.fillStyle=gold;c.fillRect(x,0,4,h);}
    for(const d of [-1,1]){
      c.beginPath();for(let x=-h;x<w+h;x+=173){c.moveTo(x,0);c.lineTo(x+h*d,h);}
      c.strokeStyle='#0e142431';c.lineWidth=4;c.stroke();c.setLineDash([5,5]);c.strokeStyle='#ffe4a265';c.lineWidth=1.8;c.stroke();c.setLineDash([]);
    }
    for(let i=0;i<59000;i++){c.fillStyle=i%2?'#ffe3b91c':'#090b181e';c.fillRect(rng()*w,rng()*h,3,1.5);}
  });
}

// The foot stays tucked in. Two baked shapes and a lift between them keep
// the bedside folds round without simulating cloth on every mobile frame.
function duvet(root){
  function shape(pull,lift){
    const g=new T.PlaneGeometry(1,1,80,56),{position,uv}=g.attributes;
    for(let i=0;i<position.count;i++){
      const u=2*uv.getX(i)-1,v=1-uv.getY(i),a=Math.abs(u);
      const side=T.MathUtils.smoothstep(a,.68,1),end=T.MathUtils.smoothstep(1-v,.78,1);
      const body=Math.exp(-u*u*5),lip=Math.exp(-((v-.919)**2)*540);
      const folds=.014*Math.sin(26*u+5*v)+.017*Math.sin(16*u-4*v)+.009*Math.cos(v*33+u*11);
      const x=u*(1.29-.029*side)-Math.sign(u)*Math.max(0,a-.68)*.88+side*.024*Math.sin(39*v);
      // The hanging end stays outside the rail while the rest travels up.
      const along=Math.max(0,v-.108)/.892;
      const z=-1.30+.014*end+along*(1.03+.86*pull)+v*v*(.041*Math.sin(8*u)+.03*body);
      const y=.791+folds+.046*lip-(.178+.188*pull)*v**26-.43*side-.4*end+.28*side*end+
          body*(.053+v*(.05+.175*pull)+lift*v*.142);
      position.setXYZ(i,x,y,z);
    }
    g.computeVertexNormals();return g;
  }
  const cloth=shape(0,0),up=shape(.5,1),tucked=shape(1,0);
  for(const key of ['position','normal'])cloth.morphAttributes[key]=[up.attributes[key],tucked.attributes[key]];
  const map=embroidery();
  const cover=mesh(root,cloth,new T.MeshLambertMaterial({map,side:T.DoubleSide,emissiveMap:map,emissive:'#686868'}));
  return (f,breath)=>{
    cover.morphTargetInfluences[0]=2*f*(1-f);
    cover.morphTargetInfluences[1]=f*f;
    cover.position.y=breath;
  };
}

function pillow(root,x,tilt){
  const g=new T.SphereGeometry(1,36,22),p=g.attributes.position;
  const puff=v=>Math.sign(v)*Math.abs(v)**.52;
  for(let i=0;i<p.count;i++){
    const u=puff(p.getX(i)),v=puff(p.getZ(i)),k=p.getY(i);
    p.setXYZ(i,u*.417,.123*k*(1-.08*Math.sin(17*u+v*4)),v*.283);
  }
  g.computeVertexNormals();
  const pad=mesh(root,g,new T.MeshLambertMaterial({color:'#ffe6b9'}),x,.817,.825,-.21);pad.rotation.y=tilt;
  const seam=[];for(let i=0;i<84;i++)seam.push(new T.Vector3(.419*puff(Math.cos(i*tau/84)),0,.286*puff(Math.sin(i*tau/84))));
  mesh(pad,new T.TubeGeometry(new T.CatmullRomCurve3(seam,true),84,.009,5,true),new T.MeshLambertMaterial({color:'#c66a37'}));
}

export function windowBed(scene){
  const root=group(scene,bed.x,0,bed.z),b=workshop(root);
  const {halfWidth:w,halfLength:d}=bed;
  const shadow=paint(128,128,c=>{
    const shade=c.createRadialGradient(64,64,24,64,64,64);shade.addColorStop(0,'#100618ec');shade.addColorStop(1,'#10061800');
    c.fillStyle=shade;c.fillRect(0,0,128,128);
  });
  mesh(root,new T.PlaneGeometry(3.32,3.97),basic(shadow,{transparent:true,depthWrite:false}),0,.016,0,-Math.PI/2);
  for(const s of [-1,1]){
    for(const end of [-1,1]){
      const x=s*(w-.057),z=end*(d-.052);
      b.add('post',walnut,x,.28,z,.082,.55,.082);b.add('post',brass,x,.085,z,.089,.051,.089);
    }
    b.add('post',oak,s*.887,.984,d,.064,1.44,.064);
    b.add('post',brass,s*.887,1.629,d,.077,.067,.077);b.add('leaf',brass,s*.887,1.745,d,.085,.113,.085);
  }
  for(const [ink,y,h] of [[walnut,.322,.244],[brass,.233,.021],[oak,.471,.085]])b.add('box',ink,0,y,0,2*w,h,2*d);
  mesh(root,new RoundedBoxGeometry(1.79,.219,2.36,3,.084),new T.MeshLambertMaterial({color:'#ffd19b'}),0,.594,0);
  // A scalloped walnut back with a brass sunrise inlay and a pair of brass finials.
  for(let i=-26;i<=26;i++){
    const u=i/26,x=u*.85,top=1.49+.375*Math.cos(1.57*u);
    b.add('box',walnut,x,(top+.46)/2,d,.035,top-.46,.123);
    b.add('box',pine,x,(top+.67)/2,d-.07,.034,top-.84,.024);
    b.add('box',brass,x,top-.075,d-.074,.036,.034,.035);
  }
  for(let i=-9;i<=9;i++){
    const a=i*.148,s=Math.sin(a),c=Math.cos(a),r=.638+.078*(i%2);
    b.rod(brass,.008,[s*.25,1+c*.25,d-.095],[s*r,1+c*r,d-.095]);
  }
  for(const [r,col,z] of [[.235,brass,.098],[.212,'!#ffb74c',.11]])b.add('circle',col,0,1,d-z,r,.016,r,0,Math.PI/2);
  b.add('box',oak,0,.967,1.114,1.73,.067,.16);
  pillow(root,-.419,.043);pillow(root,.419,-.062);
  const quilt=duvet(root);
  b.finish();
  return (room,time,reduced)=>{
    const q=room.seat?.quilt,f=foldAt(q,time,reduced);
    const breath=q&&!reduced?.008*f*Math.sin((time-room.seat.since)*1.24):0;
    quilt(f,breath);
    return f;
  };
}
