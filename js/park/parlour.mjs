import * as T from 'three';
import {group,mesh,workshop,paint,basic,random,tau,print} from './art.mjs';
import {oak,ebony,walnut,brass,paper,pine,fern,bindery} from './joinery.mjs';
import {chair,tea,lamp} from './evening.mjs';
import {photos} from './plan.mjs';

// Rolled arms, turned feet, a quilt back, nailheads and a woollen throw.
function wingback(scene){
  const seat=group(scene,chair.x,0,chair.z,-chair.angle),b=workshop(seat);
  const velvet='#0c6063',trim='#34a294';
  for(const side of [-1,1]){
    for(const z of [-.415,.415]){
      b.add('post',walnut,.49*side,.145,z,.081,.29,.081);
      b.add('post',brass,.49*side,.046,z,.086,.06,.086);
    }
    b.add('box',pine,.61*side,.64,0,.195,.61,1.04);
    b.add('post',velvet,.61*side,.94,0,.163,1.18,.163,0,Math.PI/2);
    b.add('post',brass,.61*side,.94,-.593,.118,.014,.118,0,Math.PI/2);
    b.add('post',pine,.61*side,.94,-.605,.102,.018,.102,0,Math.PI/2);
    b.add('leaf',velvet,.57*side,1.33,.41,.19,.59,.33,0,.24);
  }
  b.add('box',walnut,0,.27,0,1.35,.18,1.06);
  b.add('box',velvet,0,.465,0,1.13,.25,1.13);
  b.add('box',trim,0,.485,0,1.14,.018,1.14);
  b.add('box',velvet,0,1.11,.505,1.12,1.38,.22,0,.15);
  b.add('post',pine,0,1.77,.61,.127,1.22,.127,0,0,Math.PI/2);
  for(let j=0;j<5;j++)for(let i=-2;i<=2;i++){
    const x=.2*i+(j%2)*.073,y=.87+.193*j;
    b.add('orb',brass,x,y,.386+(y-1.11)*.15,.023,.023,.023);
  }
  for(let i=-8;i<=8;i++){
    const color=[0,4,5].includes(Math.abs(i))?paper:i%3?'#b34021':'#df7532';
    b.add('box',color,-.61,1.116,i*.027,.38,.037,.027);
    b.add('box',color,-.792,.804,i*.027,.037,.63,.027);
    b.rod(paper,.006,[-.79,.49,i*.027],[-.78,.39+.021*Math.cos(i),i*.027]);
  }
  b.finish();
}
function porcelain(scene,x,y,z,r,seed){
  const root=group(scene,x,y,z),b=workshop(root);
  root.rotation.y=Math.PI-.48;root.scale.setScalar(r);b.add('circle',pine,0,.02,0,.22,.035,.22);
  for(const [h,w,c] of [[.039,.216,brass],[.09,.115,brass],[.16,.133,paper],[.231,.142,pine],[.274,.145,brass],[.285,.135,'#351319']])
    b.add('circle',c,0,h,0,w,h===.16?.201:h===.231?.063:.012,w);
  mesh(root,new T.TorusGeometry(.078,.016,6,24),new T.MeshLambertMaterial({color:brass}),.141,.168,0);
  b.finish();return vapour(root,0,.295,0,seed);
}
export function vapour(scene,x,y,z,seed){
  const curl=paint(64,192,(c,w,h)=>{
    const haze=c.createLinearGradient(0,0,w,0);
    for(const [a,k] of [[0,0],[.32,.21],[.5,.82],[.68,.21],[1,0]])haze.addColorStop(a,`rgba(255,234,206,${k})`);
    c.fillStyle=haze;c.fillRect(0,0,w,h);c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(0,0,0,h);fade.addColorStop(0,'#fff0');fade.addColorStop(.71,'#ffff');fade.addColorStop(1,'#fff0');c.fillStyle=fade;c.fillRect(0,0,w,h);
  });
  const ribbons=[0,1].map(i=>{
    const wisp=mesh(scene,new T.PlaneGeometry(1,1,1,36),basic(curl,{side:T.DoubleSide,opacity:.32,depthWrite:false,transparent:true}),x,y,z);
    wisp.frustumCulled=false;return wisp.geometry.attributes.position;
  });
  return t=>ribbons.forEach((pos,i)=>{
    for(let j=0;j<=36;j++){
      const u=1-j/36,a=seed+i*3.2+u*7-t*1.38,w=.053+u*.116;
      const cx=(.016+u*.052)*Math.sin(a)+.062*u*u,cy=u*(.62+.036*Math.sin(t+i)),cz=.036*Math.cos(a);
      pos.setXYZ(j*2,cx-w,cy,cz);pos.setXYZ(j*2+1,cx+w,cy,cz);
    }
    pos.needsUpdate=true;
  });
}
function readingLight(scene){
  const b=workshop(scene),{x,z}=lamp;
  // A scalloped stained-glass lamp, with a star chained to its pull.
  b.add('circle',ebony,x,.06,z,.23,.12,.23);
  b.add('post',brass,x,.92,z,.025,1.84,.025);
  for(const y of [.23,1.21,1.55,2.02])b.add('orb',brass,x,y,z,.067,.1,.067);
  for(let i=0;i<24;i++){
    const a=tau*i/24,s=Math.sin(a),c=Math.cos(a);
    const p=(r,h)=>[x+r*s,h,z+r*c];
    b.rod(walnut,.009,p(.121,1.965),p(.342,1.653));
    b.add('box',i%3===0?'!#ff873a':'!#ffcd77',...p(.226,1.81),.077,.38,.012,a,-.61);
    b.add('leaf',i%3===0?'#03675e':'!#f28b39',...p(.331,1.651),.056,.069,.024,a);
    b.rod(brass,.012,p(.337,1.66),[x+.337*Math.sin(a+tau/24),1.66,z+.337*Math.cos(a+tau/24)]);
  }
  b.add('post',brass,x,1.966,z,.14,.04,.14);
  b.bulb(x,1.627,z,.084,1.76,'#ffad57');
  b.rod(brass,.005,[x+.15,1.75,z],[x+.15,1.37,z]);b.bulb(x+.15,1.36,z,.021,.22);b.finish();
}
function sideTable(scene){
  const root=group(scene,tea.x,0,tea.z),b=workshop(root);
  for(const [y,r,h,c] of [[.06,.39,.11,ebony],[.127,.31,.04,brass],[.47,.073,.72,oak],[.735,.16,.115,brass],
    [.798,.64,.086,walnut],[.84,.659,.021,brass],[.869,.65,.046,oak],[.894,.578,.008,pine],[.9,.544,.003,brass],[.903,.534,.004,'#104c45']])b.add('circle',c,0,y,0,r,h,r);
  const note=group(root,-.303,.915,.291,-.3),fold=workshop(note);
  fold.add('box',paper,0,0,0,.362,.014,.222);
  for(const i of [-1,1])fold.rod('#ad673c',.003,[i*.174,.009,-.102],[0,.009,.023]);
  fold.add('post','#c13524',0,.016,.022,.041,.012,.041);fold.add('orb',brass,0,.023,.022,.016,.005,.016);
  fold.finish();b.finish();
  const steam=porcelain(root,.142,.911,.299,.84,61);
  return (t,room)=>{steam(t);note.visible=room.envelope;};
}
// The west cabinet is a little contact sheet from the real photo gallery.
function turntable(scene){
  const root=group(scene,-5.75,0,3.18,Math.PI/2),b=workshop(root);
  b.add('box',walnut,0,.534,.43,2.49,1.055,.876);
  b.add('box',oak,0,1.104,.45,2.61,.112,.973);
  for(const s of [-1,1]){
    b.add('box',ebony,s*.617,.558,.871,1.136,.862,.06);
    for(let i=-8;i<=8;i++)b.add('box',i%2?oak:'#c38a51',s*.617+i*.061,.558,.911,.034,.782,.04);
    b.add('post',brass,s*.168,.756,.949,.051,.11,.051,0,Math.PI/2);
  }
  b.add('box',ebony,.16,1.23,.46,1.16,.16,.812);
  const lp=group(root,.04,1.32,.458),disc=workshop(lp);
  for(const [y,w,col] of [[0,.358,brass],[.013,.346,'#131729'],[.015,.29,'#25233d'],[.018,.282,'#111628'],[.021,.13,'#cc4520'],[.028,.024,brass]])disc.add('circle',col,0,y,0,w,.016,w);
  disc.add('box',paper,.063,.036,0,.063,.008,.047);disc.finish();
  b.add('post',brass,.59,1.369,.213,.061,.184,.061);b.rod(brass,.014,[.59,1.444,.213],[.275,1.383,.62]);
  b.add('box',pine,.267,1.369,.623,.061,.047,.095,-.5);
  fern(b,-.898,1.155,.42,.61);bindery(b,random(201),.977,1.16,.42,3);
  for(const [i,x,y,w] of [[0,-.846,2.4,.99],[1,.596,2.74,1.52],[3,.59,1.745,1.46]]){
    const photo=photos[i],h=w*photo.height/photo.width;
    b.add('box',ebony,x,y,.135,w+.175,h+.175,.16);
    b.add('box',brass,x,y,.225,w+.108,h+.108,.044);
    b.add('box',paper,x,y,.254,w+.088,h+.088,.021);
    mesh(root,new T.PlaneGeometry(w,h),basic(print(photo.thumbnail,640)),x,y,.269);
  }
  for(let i=0;i<18;i++){
    const x=(i-8.5)*.161;
    b.bulb(x,3.55+.14*x*x,.343,.024,.395);
    if(i)b.rod(ebony,.009,[x,3.55+.14*x*x,.343],[x-.161,3.55+.14*(x-.161)**2,.343]);
  }
  b.finish();return dt=>{lp.rotation.y-=dt*3.49;};
}
// A little drying line above the chair: originals keep their aspect ratios.
function photoCord(scene){
  const root=group(scene,5.77,0,3.45,-Math.PI/2),b=workshop(root);
  const sag=x=>3.24+.17*x*x;
  for(let i=-10;i<=10;i++){
    const x=i*.161;
    if(i>-10)b.rod(brass,.008,[x-.161,sag(x-.161),.33],[x,sag(x),.33]);
    if(i%2===0)b.bulb(x,sag(x),.33,.022,.34);
  }
  for(const [i,index] of [5,6,10,9].entries()){
    const x=(i-1.5)*.735,y=sag(x),a=[.115,-.094,.08,-.126][i];
    const photo=photos[index],w=.547,h=w*photo.height/photo.width;
    const clip=group(root,x,y,.35);clip.rotation.z=a;
    mesh(clip,new T.BoxGeometry(w+.069,h+.18,.022),new T.MeshLambertMaterial({color:paper}),0,-h/2-.074);
    mesh(clip,new T.PlaneGeometry(w,h),basic(print(photo.thumbnail,360)),0,-h/2-.029,.014);
    b.add('box',oak,x,y,.39,.046,.168,.061,0,0,a);b.add('orb',brass,x,y,.432,.026,.027,.026);
  }
  b.finish();
}
function starMobile(scene){
  const root=group(scene,-2.84,4.98,-.59),b=workshop(root);
  b.add('post',brass,0,2,0,.012,4,.012);
  b.bulb(0,0,0,.24,2.8,'#ffb15a');
  const ring=new T.MeshLambertMaterial({color:brass});
  for(let i=0;i<4;i++){
    const r=.58+i*.386,a=i*2.39,x=r*Math.cos(a),z=r*Math.sin(a);
    mesh(root,new T.TorusGeometry(r,.009,5,84),ring,0,0,0,Math.PI/2);
    b.rod(brass,.008,[0,0,0],[x,0,z]);b.add('leaf',['#816582','#22929b','#d05125','#f0ad49'][i],x,0,z,.098+i*.029,.098+i*.029,.098+i*.029);
    if(i===3)mesh(root,new T.TorusGeometry(.306,.022,5,36),ring,x,0,z,1.04);
  }
  b.finish();return t=>{root.rotation.y=t*.107;};
}
export function parlour(scene){
  wingback(scene);readingLight(scene);photoCord(scene);
  // Heart-shaped pothos vines trail down the side beams, clear of the dial.
  const rng=random(391),ivy=workshop(scene);
  for(const side of [-1,1])for(let j=0;j<6;j++){
    let p=[side*(5.35-.134*j),6.25-rng()*.45,-4.77+.25*j];
    const count=8+Math.floor(rng()*14);
    for(let i=0;i<count;i++){
      const q=[p[0]+(rng()-.56)*.139*side,p[1]-.117,p[2]+.093*Math.sin(i*.713)];
      ivy.rod('#516146',.009,p,q);p=q;
      const f=i%2?1:-1,k=.057+.054*rng(),x=q[0]+f*k;
      ivy.add('leaf',['#58843e','#2d6552','#0a5751','#83a34b'][i%4],x,q[1]-.085,q[2],k,k*1.68,k*.43,rng()-.5,.17,.64*f);
      if(i%7===3)ivy.bulb(x,q[1]-.18,q[2]+.032,.02,.33);
    }
  }
  ivy.finish();
  const table=sideTable(scene),vinyl=turntable(scene),orbit=starMobile(scene);
  const shade=basic(paint(96,96,c=>{
    const g=c.createRadialGradient(48,48,14,48,48,48);g.addColorStop(0,'#200c16d9');g.addColorStop(1,'#200c1600');c.fillStyle=g;c.fillRect(0,0,96,96);
  }),{transparent:true,depthWrite:false});
  for(const [x,z,w,d] of [[chair.x,chair.z,2.63,2.25],[tea.x,tea.z,2.25,1.59],[-5.14,3.18,2.42,4.48]])mesh(scene,new T.PlaneGeometry(w,d),shade,x,.023,z,-Math.PI/2);
  return (t,dt,room,playing)=>{table(t,room);orbit(t);if(playing)vinyl(dt);};
}
