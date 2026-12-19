import * as T from 'three';
import {mesh,group,workshop,paint,random,tau,basic,lights} from './art.mjs';
import {oak,walnut,brass,ebony,paper,pine,wood,bindery,fern} from './joinery.mjs';
import {stair,orbitPose} from './spiral.mjs';

export function firebox(scene){
  const g=group(scene,0,0,5.43,Math.PI),b=workshop(g),rand=random(902);
  b.add('box','#211421',0,1.33,.18,3.1,2.66,.39);
  for(let j=0;j<10;j++)for(let i=-3;i<=3;i++){
    const x=i*.385+(j%2?.088:-.088);
    b.add('box',['#5b2925','#6d3028','#582127'][Math.floor(rand()*3)],x,.21+j*.188,.392,.369,.178,.074);
  }
  for(const s of [-1,1]){
    b.add('box',pine,s*1.245,1.18,.39,.54,2.28,.73);
    for(let i=-1;i<2;i++)b.add('post',brass,1.25*s+i*.126,1.13,.762,.032,1.61,.032);
    for(const y of [.34,1.9,2.06])b.add('box',oak,1.236*s,y,.44,.557,.114,.78);
    for(let j=0;j<3;j++){
      const h=.24+.13*j,x=s*(.88+.21*j);
      b.add('post',paper,x,2.58+h*.5,.6,.07,h,.07);b.bulb(x,2.63+h,.6,.042,.69);
    }
  }
  for(const [y,w,h,d,c] of [[.11,3.32,.22,1.14,ebony],[.235,3.28,.04,1.11,brass],[2.145,3,.42,.78,pine],[2.38,3.29,.15,.99,oak],[2.49,3.32,.06,1,brass],[2.55,3.38,.09,1.02,walnut]])b.add('box',c,0,y,d/2,w,h,d);
  for(let i=-7;i<=7;i++)b.add('box',brass,i*.186,2.14,.797,.075,.075,.026,0,0,.785);
  for(const s of [-1,1]){
    b.add('post',walnut,0,.452,.795,.134,1.64,.134,.25*s,0,1.41*s);
    b.add('post',ebony,.785*s,.56,.98,.045,.65,.045);b.bulb(.785*s,.9,.98,.064,.31);
  }
  for(let i=-5;i<=5;i++)b.add('post',ebony,i*.125,.431,.998,.023,.31,.023);
  b.add('box',ebony,0,.55,1,1.61,.064,.055);
  for(const x of [-.98,.98])b.add('post',brass,x,1.08,.82,.024,1.71,.024);
  b.finish();
  const live=group(g),kindle=new T.PointLight(0xff641c,9,5.8);kindle.position.set(0,.88,1.08);live.add(kindle);
  const pool=paint(128,128,c=>{const a=c.createRadialGradient(64,64,1,64,64,64);a.addColorStop(0,'#ff7423cc');a.addColorStop(1,'#e8390000');c.fillStyle=a;c.fillRect(0,0,128,128);});
  const glow=basic(pool,{transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  mesh(live,new T.PlaneGeometry(5.53,4.3),glow,0,.027,1.3,-Math.PI/2);
  mesh(live,new T.PlaneGeometry(2.62,2.95),glow,0,.78,.45);
  const flame=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:{value:0}},
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float clock;
    void main(){float h=st.y,t=clock*4.,x=st.x*2.-1.;float d=0.;
      for(int i=0;i<9;i++){float a=float(i)*8.73;
        float w=x-.168*(float(i)-4.)+h*(.12*sin(5.*h-t+a)+.09*sin(8.*h-t*1.6));
        float u=h/(.5+.15*sin(t+a)+.09*cos(t*1.85+a)+.21*cos(a));
        d=max(d,1.-sqrt(w*w*24.+u*u)+.065*sin(33.*w-14.*h+t));}
      vec3 c=mix(vec3(1.,.21,.025),vec3(1.,.78,.16),smoothstep(.03,.48,d));
      gl_FragColor=vec4(mix(c,vec3(1.,1.,.77),smoothstep(.41,.86,d)),smoothstep(-.04,.07,d)*smoothstep(0.,.13,h));}`});
  mesh(live,new T.PlaneGeometry(1.84,1.52),flame,0,1.055,.775);
  const sparks=lights(live,Array.from({length:63},()=>[rand()*1.5-.75,rand(),.91,.035+rand()*.088,'#ff7319']));
  const pos=sparks.geometry.attributes.position;sparks.frustumCulled=false;
  return (t,fire)=>{
    live.visible=fire;if(!fire)return;
    flame.uniforms.clock.value=t;kindle.intensity=8+1.1*Math.sin(t*6)+1.21*Math.cos(t*12.1);glow.opacity=.43+.03*kindle.intensity;
    for(let i=0;i<pos.count;i++){const v=(i*.3847+t*(.33+i%5*.051))%1;pos.setY(i,.46+v**2*1.37);}
    pos.needsUpdate=true;
  };
}
function stairs(scene){
  const b=workshop(scene),{h,n,arc,x,z,r}=stair;
  b.add('post',ebony,x,h/2+.41,z,.148,h+.88,.148);b.bulb(x,h+1,z,.14,1.44);
  let prev;
  for(let i=0;i<=n;i++){
    const u=i/n,a=stair.start+u*arc,{x,z,height}=orbitPose(u,.73),q=orbitPose(u,r-.042);
    b.add('box',i%2?walnut:oak,x,height-.072,z,1.22,.145,.324,-a);
    b.add('box',brass,x,height-.033,z,1.247,.044,.334,-a);
    if(i<2||i>n-2)continue;
    b.add('post',brass,q.x,height+.47,q.z,.024,.944,.024);
    const p=[q.x,height+.946,q.z];if(prev)b.rod(oak,.056,prev,p);prev=p;
    if(i%3===0)b.bulb(q.x,height+1.015,q.z,.061,.7);
  }
  // A real opening through the floor, rather than a teleport between rooms.
  const outline=new T.Shape();outline.moveTo(-6,-5.64);outline.lineTo(6,-5.64);outline.lineTo(6,5.64);outline.lineTo(-6,5.64);outline.closePath();
  const hole=new T.Path();hole.absarc(x,-z,r+.14,0,tau,true);outline.holes.push(hole);
  const floor=new T.ShapeGeometry(outline,60),uv=floor.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,.5+uv.getX(j)/12,.5+uv.getY(j)/11.3);
  mesh(scene,floor,basic(wood(1024,1024,711),{side:T.DoubleSide}),0,h,0,-Math.PI/2);
  mesh(scene,new T.TorusGeometry(r+.14,.093,8,96),new T.MeshLambertMaterial({color:brass}),x,h,z,Math.PI/2);
  b.finish();
}
function firmament(root,rng){
  const field=paint(3072,1280,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    for(const [k,col] of [[0,'#070e25'],[.36,'#17265b'],[.62,'#205c90'],[.78,'#cb979e'],[.87,'#4a4778'],[1,'#081831']])grad.addColorStop(k,col);
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<14000;i++){
      const x=rng()*w,y=600+180*Math.sin(tau*x/w*3)+220*(rng()+rng()-1),r=3+rng()*36;
      c.fillStyle=['#9fdfff09','#c3bfff09','#fcdbbf07','#1626670c'][i%4];c.beginPath();c.ellipse(x,y,r,r*.38,-.52,0,tau);c.fill();
    }
    for(let i=0;i<9600;i++){
      const x=rng()*w,y=rng()*1000,r=.33+1.74*rng()**5;
      c.fillStyle=i%5?'#deeeffce':'#ffe4ab';c.fillRect(x,y,r,r);if(i%79===0){c.fillRect(x-5,y,11,1);c.fillRect(x,y-5,1,11);}
    }
    for(let j=0;j<5;j++){
      c.fillStyle=['#685476','#444677','#243561','#112549','#07152d'][j];c.beginPath();c.moveTo(0,h);
      for(let i=0;i<=w;i+=4){const y=935+j*47+56*Math.sin(.012*i+j*4)+33*Math.cos(.029*i+2*j)+rng()*11;c.lineTo(i,y);}
      c.lineTo(w,h);c.fill();
    }
    for(let i=0;i<3000;i++)c.fillStyle=i%3?'#ffc498':'#c4dbff',c.fillRect(rng()*w,1132+rng()*134,rng()*4,2);
  });
  mesh(root,new T.CylinderGeometry(42,42,82,128,1,true),basic(field,{side:T.BackSide}),0,19.7,0);
  lights(root,Array.from({length:1050},()=>{const a=tau*rng(),v=rng()*1.52;return [34*Math.sin(a)*Math.cos(v),34*Math.sin(v),34*Math.cos(a)*Math.cos(v),.08+.72*rng()**6,'#fff0bf'];}));
  const moon=group(root,17.1,12,-26,-.55);
  mesh(moon,new T.PlaneGeometry(5.4,5.4),basic(paint(256,256,c=>{
    c.fillStyle='#fff1cb';c.beginPath();c.arc(128,128,115,0,tau);c.fill();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(170,91,109,0,tau);c.fill();
  }),{transparent:true,depthWrite:false}));
  lights(moon,[[0,0,.21,21,'#ffad69']]);
}
function dome(scene){
  const root=group(scene,0,stair.h),b=workshop(root),rng=random(1004);
  firmament(root,rng);
  for(const r of [1.22,1.36,1.41,2.48,2.55,2.61])mesh(root,new T.RingGeometry(r,r+.022,128),new T.MeshBasicMaterial({color:0xebae56}),0,.018,-1.1,-Math.PI/2);
  for(let i=0;i<96;i++){
    const a=i*tau/96,s=Math.sin(a),c=Math.cos(a),r=5.66;
    for(const [h,w,d,col] of [[.46,.92,.24,pine],[.96,.14,.31,oak],[1.05,.035,.34,brass],[2.69,.08,.12,brass],[2.86,.19,.18,walnut]])b.add('box',col,r*s,h,r*c,.39,w,d,a);
    b.add('box',brass,2.27*s,.023,2.27*c-1.1,.027,.014,i%8?.096:.27,a);
    if(i%6===0){
      b.add('post',oak,r*s,1.46,r*c,.088,2.91,.088);b.add('post',brass,r*s,2.61,r*c,.141,.17,.141);
      b.bulb(5.49*s,1.1,5.49*c,.055,.98);
      let prev;
      for(let j=0;j<=20;j++){
        const f=j*.074,k=r*Math.cos(f),p=[k*s,2.89+4.4*Math.sin(f),k*c];
        if(prev)b.rod(j%5?ebony:brass,.059,prev,p);prev=p;
        if(j%5===2)b.bulb(...p,.04,.62);
      }
    }
    if(i%6===3){
      b.add('post',ebony,r*s,1.87,r*c,.028,1.64,.028);
      const y=1.505+.193*(i%4);b.add('post',brass,5.43*s,(y+2.74)/2,5.43*c,.013,2.74-y,.013);
      b.add('cone',oak,5.43*s,y+.169,5.43*c,.21,.29,.21);b.bulb(5.43*s,y,5.43*c,.132,1.94);
    }
  }
  for(const s of [-1,1]){
    const rack=group(root,s*5.12,0,0,-s*Math.PI/2),books=workshop(rack);
    for(const y of [.23,.83]){books.add('box',oak,0,y,0,3.56,.09,.56);bindery(books,rng,0,y+.05,0,28);}
    fern(books,1,1.35,0,.71);books.finish();
  }
  // Equatorial refractor, brass drawtube, rack, sight and counterweight.
  const az=group(root,0,0,-1.1,.69),bb=workshop(az);
  for(let i=0;i<3;i++){
    const a=i*tau/3,foot=[1.15*Math.cos(a),.066,1.15*Math.sin(a)];
    bb.rod(oak,.114,foot,[0,1.83,0]);bb.rod(brass,.045,foot,[0,.78,0]);bb.bulb(...foot,.074,.88);
    bb.rod(brass,.062,[foot[0]*.92,.064,foot[2]*.92],[0,1.62,0]);
  }
  for(const [y,r,h,col] of [[1.66,.33,.22,brass],[1.82,.39,.08,ebony],[1.95,.23,.21,pine]])bb.add('circle',col,0,y,0,r,h,r);
  bb.rod(brass,.046,[0,2.19,0],[-.79,1.41,0]);bb.add('post',ebony,-.77,1.44,0,.18,.29,.18,0,0,-.77);
  bb.rod(brass,.159,[-.44,2.02,0],[.44,2.02,0]);bb.finish();
  const barrel=group(az,0,2.22,0),tube=workshop(barrel);barrel.rotation.x=.48;
  for(const [z,r,len,c] of [[0,.28,2.5,'#135860'],[-1.12,.33,.86,brass],[-1.49,.356,.116,ebony],[-1.56,.32,.041,'!#56acc5'],[1.2,.211,.33,brass],[1.51,.091,.44,ebony],[1.77,.139,.137,brass],[1.85,.098,.031,'!#68bfda']])tube.add('circle',c,0,0,z,r,len,r,0,Math.PI/2);
  for(const z of [-1.33,-.73,-.33,.29,.81,1.12])tube.add('circle',brass,0,0,z,.307,.07,.307,0,Math.PI/2);
  tube.rod(brass,.045,[0,.39,.99],[0,.39,-.13]);for(const z of [0,.76])tube.rod(brass,.026,[0,.29,z],[0,.4,z]);tube.finish();
  b.finish();
  const light=new T.PointLight(0xffbd69,34,9);light.position.set(-1.46,4,1.55);root.add(light);
  const stream=lights(root,Array.from({length:96},(_,i)=>[i*.064,i*.033,0,.59*(1-i/96),'#a4ecff']));
  return (t,visible)=>{root.visible=visible;if(!visible)return;const f=(t*.114+.07)%1;stream.position.set(12-29*f,14-14*f,-24);stream.visible=f<.81;};
}
export function garret(scene){
  const glow=firebox(scene);stairs(scene);let sky;
  return (room,t)=>{
    glow(t,room.fire);const visible=room.up||!!room.climb;
    if(visible)sky??=dome(scene);
    sky?.(t,visible);
  };
}
