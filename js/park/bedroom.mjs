import * as T from 'three';
import {group,mesh,workshop,paint,random,basic,tau,print} from './art.mjs';
import {oak,ebony,walnut,brass,pine,paper,wood,rug,fern,bindery} from './joinery.mjs';
import {doorway,doorAt,clockHands} from './evening.mjs';
import {windowBed} from './window-bed.mjs';
import {firebox} from './garret.mjs';
import {photos} from './plan.mjs';

// The crescent and the handle live on both faces of a single pocket door.
function moonDoor(scene){
  const {x,z,width:w,height:h}=doorway,frame=group(scene,x,0,z,-Math.PI/2),b=workshop(frame);
  for(const s of [-1,1]){
    b.add('box',walnut,s*(w/2+.07),h/2,0,.14,h,.69);
    b.add('box',brass,s*(w/2+.015),h/2,0,.026,h,.73);
  }
  b.add('box',oak,0,h+.11,0,w+.47,.22,.7);b.add('box',brass,0,h+.06,0,w+.49,.019,.73);
  b.add('box',oak,0,.012,0,w,.024,.87);b.finish();
  const leaf=group(frame),door=workshop(leaf);
  door.add('box',walnut,0,h/2,0,w,h,.079);
  const glazing=basic(paint(512,512,(c,w,h)=>{
    const rand=random(407),g=c.createRadialGradient(245,256,60,256,256,264);
    g.addColorStop(0,'#24616a');g.addColorStop(1,'#102039');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<104;i++){
      const x=rand()*w,y=rand()*h,r=i%9?rand()*3:10;c.fillStyle='#ffdf91';
      c.fillRect(x-r,y-1,2*r,2);c.fillRect(x-1,y-r*1.3,2,2.6*r);
    }
    c.fillStyle='#ffe294';c.shadowBlur=45;c.shadowColor='#ffaf45';c.beginPath();
    c.arc(250,254,141,-1.65,1.65,true);c.bezierCurveTo(187,342,138,209,239,113);c.fill();
    c.save();c.translate(314,247);c.beginPath();
    for(let i=0;i<8;i++){const a=i*tau/8,r=i%2?12:50;c.lineTo(r*Math.cos(a),1.37*r*Math.sin(a));}c.fill();c.restore();
  }));
  for(const side of [-1,1]){
    const front=group(leaf,0,0,0,side<0?Math.PI:0);
    mesh(front,new T.PlaneGeometry(w-.18,h-.19),basic(wood(384,768,163)),0,h/2,.041);
    mesh(front,new T.CircleGeometry(.438,72),glazing,0,1.62,.054);
    for(const r of [.44,.477])mesh(front,new T.TorusGeometry(r,.013,6,72),new T.MeshLambertMaterial({color:brass}),0,1.62,.056);
    for(const x of [-.73,.73])door.add('box',oak,x,h/2,.052*side,.084,h,.034);
    for(const y of [.113,.861,2.36])door.add('box',brass,0,y,.056*side,w-.13,.023,.025);
    for(let i=-6;i<=6;i++)door.add('box',pine,.098*i,.48,.049*side,.078,.565,.014);
    door.add('post',brass,-.612,1.066,.077*side,.027,.323,.027);
  }
  door.finish();return f=>{leaf.position.x=f*doorway.travel;};
}

// Velvet curtains are gathered at the cords, not flat cut-outs on the glass.
function drape(root,s){
  const g=new T.PlaneGeometry(1,1,44,36),{position,uv}=g.attributes;
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),v=uv.getY(i),a=9*Math.PI*u+.45*Math.sin(6*v),gather=(v-.33)**2;
    const x=s*(2.26-(.305+1.35*gather+.22*Math.exp(-v*13))*u);
    position.setXYZ(i,x,.19+3.31*v+.086*Math.sin(15*u)*(1-v)**8,.25+.068*Math.cos(a)+.15*u);
  }
  g.computeVertexNormals();
  mesh(root,g,new T.MeshLambertMaterial({color:'#983635',side:T.DoubleSide}));
}
function bayWindow(scene){
  const root=group(scene,8.8,0,-5.56),b=workshop(root),rng=random(815);
  for(const s of [-1,1]){
    b.add('box',pine,s*2.368,1.87,0,.535,3.74,.18);
    b.add('box',oak,s*2.076,1.83,.016,.142,3.66,.22);
    b.add('box',oak,s*.784,2,0,.078,2.92,.135);
    b.add('box',brass,s*.784,2,.074,.023,2.88,.017);
    drape(root,s);
    b.add('box',brass,s*2.12,1.29,.402,.446,.047,.12);
    b.rod(brass,.014,[s*1.98,1.28,.45],[s*1.882,.914,.457]);
    b.add('cone','#c7812e',s*1.881,.838,.457,.054,.204,.054);
  }
  b.add('box',walnut,0,.327,0,5.26,.65,.16);b.add('box',walnut,0,3.62,0,5.26,.35,.226);
  b.add('box',oak,0,2.72,0,4.24,.082,.134);b.add('box',brass,0,2.72,.076,4.24,.018,.02);
  b.add('box',oak,0,.684,.19,4.15,.119,.64);b.add('box',brass,0,.638,.514,4.15,.023,.033);
  b.rod(brass,.034,[-2.42,3.48,.312],[2.42,3.48,.312]);
  for(let j=0;j<3;j++){
    const x=(j-1)*1.41;
    b.add('box',pine,x,.34,.112,1.357,.47,.121);
    b.add('box',oak,x,.34,.179,1.286,.386,.037);
    b.add('orb',brass,x,.386,.244,.053,.053,.053);
  }
  fern(b,1.59,.738,.271,.403);bindery(b,rng,1.098,.747,.31,4);
  let prev;
  for(let i=-24;i<=24;i++){
    const x=i*.086,y=2.93+.121*x*x+.086*Math.sin(2.8*x),p=[x,y,.487];
    if(prev)b.rod(ebony,.009,prev,p);prev=p;
    if(i%2===0)b.bulb(x,y-.05,.488,.032,.49);
    if(i%10===0){
      const h=.27+.18*Math.cos(i);b.rod(brass,.006,p,[x,y-h,.49]);
      b.add('orb','!#ffc875',x,y-h,.49,.048,.103,.048);b.add('orb','!#ffe5a1',x,y-h,.49,.091,.033,.036);
    }
  }
  b.finish();
}
function furnishings(scene){
  const b=workshop(scene),r=random(2011);
  mesh(scene,new T.PlaneGeometry(5.25,5.55),basic(wood(1024,1024,117)),8.81,0,-2.84,-Math.PI/2);
  mesh(scene,new T.PlaneGeometry(3.91,3.91),basic(rug(),{transparent:true}),8.839,.009,-2.989,-Math.PI/2);
  b.add('box',pine,8.79,1.88,-.071,5.34,3.85,.17);
  b.add('box',pine,11.44,1.88,-2.82,.17,3.85,5.7);
  b.add('box',walnut,8.83,3.78,-2.82,5.47,.14,5.66);
  for(const z of [-.34,-1.58,-2.82,-4.06,-5.3])b.add('box',oak,8.83,3.61,z,5.22,.206,.185);
  for(const y of [.134,1.067,3.35]){
    b.add('box',oak,8.82,y,-.214,5.21,.106,.137);
    for(const x of [6.244,11.284]){
      // Keep the lintel, but never run a dado across the opening.
      const short=x<7&&y<3;
      b.add('box',oak,x,y,short?-1.69:-2.85,.113,.106,short?3.04:5.42);
    }
  }
  for(let i=0;i<23;i++)b.add('box',walnut,6.36+i*.221,.604,-.171,.201,.831,.058);
  // Low bookcase with two of the owner's prints and a trailing plant.
  const shelf=group(scene,11.356,0,-2.09,-Math.PI/2),books=workshop(shelf);
  for(const y of [.19,.826,1.427])books.add('box',oak,0,y,.282,2.65,.081,.518);
  for(const s of [-1,0,1])books.add('box',walnut,s*1.28,.795,.266,.087,1.34,.47);
  for(const s of [-1,1]){
    for(const y of [.24,.87])bindery(books,r,s*.635,y,.28,9);
    const image=photos[s<0?4:7],h=1.047*image.height/image.width;
    books.add('box',brass,s*.67,2.445,.11,1.22,h+.165,.127);
    books.add('box',paper,s*.67,2.445,.185,1.174,h+.121,.035);
    mesh(shelf,new T.PlaneGeometry(1.047,h),basic(print(image.thumbnail,640)),s*.67,2.445,.212);
  }
  fern(books,.015,1.469,.29,.454);books.finish();
  // Turned bedside lamp, pleated shade and a stack of pocket books.
  const x=7.82,z=-.734;
  b.add('box',walnut,x,.403,z,.861,.804,.764);b.add('box',oak,x,.82,z,.958,.087,.831);
  for(const y of [.27,.605]){b.add('box',oak,x,y,z-.388,.76,.278,.045);b.add('orb',brass,x,y,z-.428,.045,.045,.045);}
  b.add('post',brass,x,1.194,z,.035,.636,.035);b.add('circle',brass,x,.91,z,.158,.082,.158);
  const shade=mesh(scene,new T.CylinderGeometry(.181,.317,.357,34,1,true),new T.MeshBasicMaterial({color:0xffc378,side:T.DoubleSide}),x,1.557,z);
  for(let i=0;i<19;i++){
    const a=i*tau/19,s=Math.sin(a),c=Math.cos(a);b.rod(oak,.007,[x+s*.321,1.38,z+c*.321],[x+s*.184,1.736,z+c*.184]);
  }
  const glow=group(scene),bulb=workshop(glow);
  bulb.bulb(x,1.372,z,.101,2.19,'#ff9933');bulb.finish();
  for(let j=0;j<3;j++)b.add('box',j===1?paper:pine,x+.245,.9+j*.067,z-.149,.286,.062,.351,.19*j);
  // A line of stars over the headboard.
  let prev;
  for(let i=-19;i<=19;i++){
    const a=i*.109,p=[9.24+a,2.493+a*a*.143,-.378];
    if(prev)b.rod(ebony,.011,prev,p);prev=p;
    if(i%2===0)b.bulb(p[0],p[1]-.056,p[2],.043,.59);
  }
  b.finish();
  const light=new T.PointLight(0xffb15c,12,6.8);light.position.set(8.34,2.52,-1.85);scene.add(light);
  return (dim,covered)=>{
    shade.material.color.setHex(dim?0x99502c:0xffc378);glow.visible=!dim;
    light.intensity=dim?1.1:12-covered*8.3;
  };
}
// Opposite the doorway, a pendulum keeps the same local time as the fanlight.
function wallClock(scene){
  const root=group(scene,11.22,2.219,-4.228,-Math.PI/2),b=workshop(root);
  b.add('box',walnut,0,-.442,0,.758,1.774,.157);
  b.add('box',ebony,0,-.774,.086,.56,.96,.032);
  for(const x of [-.298,.298])b.add('post',brass,x,-.817,.114,.015,.798,.015);
  b.add('box',oak,0,-1.3,.057,.855,.087,.262);
  for(const [r,z,col] of [[.588,.067,oak],[.538,.115,brass],[.51,.126,pine],[.449,.14,ebony]])b.add('circle',col,0,0,z,r,.042,r,0,Math.PI/2);
  for(let i=0;i<60;i++){
    const a=tau*i/60;
    b.add('box',i%5?brass:'!#ffd18a',.391*Math.sin(a),.391*Math.cos(a),.165,i%5?.007:.022,i%5?.031:.082,.018,0,0,-a);
  }
  b.bulb(0,0,.221,.033,.376);b.finish();
  const pendulum=group(root,0,-.297,.144),bob=workshop(pendulum);
  bob.add('post',brass,0,-.353,0,.022,.714,.022);
  bob.add('circle',brass,0,-.711,0,.151,.04,.151,0,Math.PI/2);
  bob.add('circle',oak,0,-.711,.027,.114,.02,.114,0,Math.PI/2);bob.finish();
  const hands=[.211,.322,.336].map((l,i)=>{
    const arm=group(root,0,0,.185+i*.011);
    mesh(arm,new T.BoxGeometry([.032,.019,.009][i],l,.01),new T.MeshBasicMaterial({color:i===2?0xe66332:0xffd982}),0,l/2);
    return arm;
  });
  return t=>{
    const at=clockHands(new Date());hands.forEach((hand,i)=>hand.rotation.z=-tau*at[i]);
    pendulum.rotation.z=.149*Math.sin(t*Math.PI);
  };
}
export function bedroom(scene){
  const slide=moonDoor(scene),room=group(scene);let quilt,fire,lamp,clock;
  return (study,p,time,reduced)=>{
    const f=doorAt(study,time,reduced);slide(f);
    room.visible=f>0||p.x>doorway.x-.47;
    if(!room.visible)return 0;
    if(!quilt){
      lamp=furnishings(room);bayWindow(room);clock=wallClock(room);quilt=windowBed(room);
      const hearth=group(room,6.23+.68*5.43,0,-1.72,-Math.PI/2);hearth.scale.setScalar(.68);fire=firebox(hearth);
    }
    const covered=quilt(study,time,reduced);
    const t=reduced?0:time;
    fire(t,study.bedFire);clock(t);lamp(study.dim,covered);
    return covered;
  };
}
