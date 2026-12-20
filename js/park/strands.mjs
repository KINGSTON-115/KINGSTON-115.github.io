import {swing} from './promise.mjs';
import * as T from 'three';
import {group,lights,mesh,vec,tau,workshop,random,paint,basic} from './art.mjs';

const gold='#ffb331',ochre='#bb6424',red='#de2544',navy='#28223b',cream='#ffebba';
// Copper rivets, berry-coloured windows, horns, two outboard engines and the
// small star slung underneath the ship, from the print over the notebooks.
export function king(scene){
  const ship=group(scene),b=workshop(ship),cabin=group(ship);
  function shell(parent,color,x,y,z,w,h,d,rot=0){
    const m=mesh(parent,new T.SphereGeometry(1,36,22),new T.MeshPhongMaterial({color,shininess:52,specular:0xffce89}),x,y,z);
    m.scale.set(w,h,d);m.rotation.z=rot;return m;
  }
  shell(cabin,gold,0,0,0,1.5,1.26,1.43);shell(cabin,navy,0,-.14,0,1.536,.52,1.474);
  shell(cabin,gold,0,.197,0,1.53,.997,1.45);shell(cabin,'#df7d31',0,-.58,0,1.36,.65,1.26);
  shell(cabin,navy,0,-.628,0,1.33,.57,1.24);
  for(const s of [-1,1]){
    const pane=group(cabin,s*.84,.64,.852,s*.574);
    shell(pane,navy,0,0,0,.415,.537,.107,s*.41);
    shell(pane,cream,0,0,.017,.386,.506,.12,s*.41);
    shell(pane,red,0,0,.052,.337,.451,.135,s*.41);
    shell(pane,'#ff8491',-.11,.21,.16,.079,.137,.015,-.55);
    const x=1.765*s;
    b.rod(navy,.17,[s,0,0],[x,.096,0]);
    b.add('circle',navy,x,-.12,0,.455,.42,.455);
    b.add('circle',ochre,x,-.29,0,.416,.125,.416);
    b.add('circle','!#fff6dc',x,-.366,0,.347,.038,.347);
    b.add('circle',cream,x,.051,0,.632,.092,.632);
    shell(ship,red,x,.147,0,.637,.218,.637);shell(ship,gold,x,.214,0,.527,.157,.527);
    for(let j=0;j<14;j++){
      const a=j*tau/14;
      b.add('box',gold,x+.458*Math.cos(a),-.12,.458*Math.sin(a),.038,.293,.028,-a);
      b.add('orb',navy,x+.611*Math.cos(a),.132,.611*Math.sin(a),.036,.036,.036);
    }
    b.bulb(x,-.41,0,.22,2.61,'#ff9c47');b.rod(navy,.023,[s*.55,.939,0],[s*.84,1.56,0]);
    b.add('cone','#b8af42',s*.914,1.609,0,.176,.286,.176,0,0,s*1.91);
    b.add('post',navy,s*1.03,1.644,0,.142,.043,.142,0,0,s*1.91);
    for(let j=0;j<4;j++)b.rod(ochre,.044,[s*(1.13-.212*j),-.77-.172*j,.61],[s*(.94-.212*j),-.936-.173*j,.61]);
    b.bulb(s*.822,-.371,1.12,.04,.5,'#4affff');
  }
  for(let j=0;j<14;j++){
    const a=j*tau/14;b.add('orb',ochre,1.23*Math.sin(a),-.867,1.06*Math.cos(a),.194,.105,.11,-a);
  }
  shell(cabin,navy,0,.209,1.374,.35,.361,.124);shell(cabin,'#a2947f',0,.22,1.41,.296,.343,.136);
  shell(cabin,'#ffdc96',0,.22,1.526,.149,.144,.035);shell(cabin,navy,0,.22,1.548,.101,.105,.035);
  shell(ship,red,0,1.15,0,.245,.141,.245);
  for(let j=-1;j<2;j++){
    b.rod(gold,.024,[j*.081,1.164,0],[j*.149,1.431-.079*Math.abs(j),0]);b.bulb(j*.149,1.431-.079*Math.abs(j),0,.043,.291);
  }
  b.rod(ochre,.064,[0,-.927,0],[0,-1.598,0]);shell(ship,gold,0,-1.61,0,.322,.316,.322);
  const star=new T.Shape();
  for(let i=0;i<10;i++){const a=i*tau/10,r=i%2?.159:.31;star[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));}
  mesh(ship,new T.ExtrudeGeometry(star,{depth:.021,bevelSize:.014,bevelThickness:.012,bevelSegments:1}),new T.MeshBasicMaterial({color:'#fff4b0'}),0,-1.617,.292);
  b.finish();
  const jets=[-1,1].map(side=>{
    const base=group(ship,side*1.765,-.365,0),shape=new T.CylinderGeometry(.33,.091,3.62,16,28,true);
    const flame=mesh(base,shape,new T.ShaderMaterial({blending:T.AdditiveBlending,side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:{value:0}},
      vertexShader:`varying vec2 v;void main(){v=uv;vec3 p=position;p.z-=pow(1.-uv.y,2.)*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform float time;varying vec2 v;void main(){gl_FragColor=vec4(mix(vec3(.83,.26,.13),vec3(1.,.89,.61),v.y),v.y*(.61+.12*sin(v.x*80.+v.y*20.+time*6.)));}`
    }),0,-1.81,0);return flame.material.uniforms.time;
  });
  return t=>{
    ship.position.set(7.25+1.29*Math.sin(t*.11),5.47+.424*Math.sin(t*.71),-15+1.68*Math.sin(t*.137));
    ship.rotation.set(.046*Math.sin(t*.6),-.36+.23*Math.sin(t*.4),.104*Math.sin(t*.63));
    ship.scale.setScalar(1.24);for(const u of jets)u.value=t;
  };
}

function flowers(){
  return paint(256,256,c=>{
    const rng=random(64616);
    for(let j=0;j<320;j++){
      const r=Math.sqrt(rng())*109,a=rng()*tau,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;
      c.fillStyle=['#ee6595','#fc93ac','#fff0d2','#ffcade','#ffc6bf'][j%5];
      for(let i=0;i<5;i++){
        const u=a+i*tau/5;
        c.beginPath();c.ellipse(x+Math.cos(u)*6,y+Math.sin(u)*6,7,4.8,u,0,tau);c.fill();
      }
      c.fillStyle='#ffd36f';c.fillRect(x-2,y-2,4,4);
    }
  });
}
function peach(scene,b,rng,x,z){
  const wood='#442037',sprigs=[];
  function branch(p,dir,width,n){
    const end=p.clone().add(dir);b.rod(wood,width,p.toArray(),end.toArray());
    b.add('leaf',wood,...end.toArray(),width*1.11,width*1.11,width*1.11);
    if(n===0){sprigs.push(end);return;}
    for(let i=0;i<(n===4?4:3);i++){
      const a=tau*(i/3+rng()*.23+n*.44);
      const side=vec(Math.cos(a),.09+rng()*.64,Math.sin(a)).multiplyScalar(dir.length()*.812);
      const ray=dir.clone().multiplyScalar(.48).add(side).normalize().multiplyScalar(dir.length()*(.65+.26*rng()));
      branch(end,ray,width*.593,n-1);
    }
  }
  branch(vec(x,0,z),vec(-.74,2.37,.13),.52,4);
  const petals=new T.InstancedMesh(new T.PlaneGeometry(1,1),basic(flowers(),{alphaTest:.48,side:T.DoubleSide}),sprigs.length*4);
  const dummy=new T.Object3D();
  sprigs.forEach((p,i)=>{
    for(let j=0;j<4;j++){
      const k=i*4+j;dummy.position.copy(p);dummy.rotation.set(rng()*Math.PI,j*Math.PI/4,rng()*6);
      dummy.scale.setScalar(.79+rng()*1.86);dummy.updateMatrix();petals.setMatrixAt(k,dummy.matrix);
      petals.setColorAt(k,new T.Color().setHSL(.98,.66,Math.min(1,.417+p.y*.083+rng()*.16)));
    }
    if(i%14===0){const end=p.clone();end.y-=.984;b.rod('#802c3b',.012,p.toArray(),end.toArray());b.add('orb','!#fa6b41',...end.toArray(),.168,.243,.168);b.bulb(end.x,end.y-.126,end.z,.048,1.54);}
  });scene.add(petals);
}
function compass(){
  return paint(1536,1536,(c,w,h)=>{
    const rng=random(131);c.translate(w/2,h/2);
    for(let j=0;j<39;j++){
      const y=j*40-780;
      c.fillStyle=`hsl(${12+rng()*13},${40+rng()*21}%,${24+rng()*11}%)`;c.fillRect(-780,y,1560,40);
      for(let k=0;k<83;k++){
        c.fillStyle=k%2?'#f67e3c22':'#1e000c35';c.fillRect(-899+rng()*1750,y+rng()*40,60+rng()*250,1+rng()*2);
      }
      c.fillStyle='#210d21';c.fillRect(-780,y,1560,3);
    }
    for(const r of [212,225,245,268,484,501,668,675,732,753]){
      c.strokeStyle='#ffbf679c';c.lineWidth=r===732?8:3;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    }
    for(let j=0;j<144;j++){
      c.rotate(tau/144);c.fillStyle='#edb166';c.fillRect(-1,688,j%6?2:5,j%6?13:32);
      if(j%9)continue;
      for(const s of [-1,1]){c.fillStyle=s===1?'#d8a16b91':'#e1ad5333';c.beginPath();c.moveTo(0,80);c.lineTo(s*61,210);c.lineTo(0,j%18?346:448);c.fill();}
    }
  });
}
// A hanging seat with its own little pool of lamplight. The timber beam extends
// from the trunk and the eye and the swing share the same pendulum.
function seat(scene){
  const top=group(scene,swing.x,4.32,swing.z,-swing.angle),support=workshop(top);
  support.rod('#582637',.146,[-3.01,-.74,-.55],[-1.04,0,0]);
  support.rod('#732f42',.109,[-1.09,0,0],[1.36,0,0]);
  const swingSeat=group(top),b=workshop(swingSeat);
  for(const s of [-1,1]){
    support.add('post',ochre,.87*s,0,0,.125,.12,.125,0,0,Math.PI/2);
    b.rod('#f9b866',.017,[.87*s,0,0],[.87*s,-3.08,0]);
    for(let j=0;j<2;j++)b.rod('#edbc88',.019,[.87*s,-3.08,0],[.87*s,-3.446,j?.27:-.27]);
    for(let j=0;j<9;j++)b.add('post',gold,.87*s,-.112-j*.359,0,.028,.024,.028);
    b.bulb(.87*s,-2.064,0,.042,.59);b.add('leaf','!#f5a744',.87*s,-2.156,0,.045,.106,.045);
    b.add('box','#683642',s*.61,-3.564,0,.081,.092,.738);
  }
  for(let j=-1;j<=1;j++)b.add('box','#af593c',0,-3.482,j*.222,2.045,.096,.212);
  b.add('box','#17606a',0,-3.408,0,1.584,.068,.538);b.add('box',gold,0,-3.409,-.269,1.588,.012,.011);
  support.finish();b.finish();
  const lamp=new T.PointLight(0xffb171,7,5.3);lamp.position.set(swing.x,2.9,swing.z);scene.add(lamp);
  return a=>{swingSeat.rotation.x=a;};
}
function tie(b,x,y,z,u,v,w,slack,steps){
  let last=[x,y,z];
  for(let j=1;j<=steps;j++){
    const k=j/steps,p=[x+(u-x)*k,y+(v-y)*k-4*k*(1-k)*slack,z+(w-z)*k];
    b.rod('#683848',.016,last,p);last=p;
    if(j%2===1){b.rod('#ab6235',.017,p,[p[0],p[1]-.078,p[2]]);b.bulb(p[0],p[1]-.124,p[2],.052,.64,'#ffb558');}
  }
}
function shoreGarden(b,rng){
  // Brass footlights and beds of windflowers frame the open end of the pier.
  for(const side of [-1,1]){
    for(let i=0;i<268;i++){
      const a=.644+1.56*rng(),r=4.94-.77*rng(),x=side*r*Math.sin(a),z=2.6-r*Math.cos(a);
      const y=.29+.24*rng();
      b.add('leaf',i%2?'#235153':'#0b3e50',x,y,z,.221,.237,.18,0,rng()*.84);
      const h=y+.076+rng()*.26;
      b.add('leaf',i%2?'#38605a':'#258780',x,h,z,.056,.281,.067,a,.21,rng()-.5);
      if(i%3){
        const color=['#ff86a0','#f9c9af','#fff1d4','#fc5c85'][i%4];
        for(let j=0;j<5;j++){
          const a=j*tau/5;b.add('orb',color,x+.05*Math.sin(a),h+.179+.036*Math.cos(a),z+.03*Math.cos(a),.049,.044,.032,a);
        }
        b.add('orb','!#ffdf83',x,h+.175,z+.024,.034,.034,.034);
      }else if(i%21===0)b.bulb(x,h+.21,z,.021,.668);
    }
    for(let i=0;i<4;i++){
      const a=.632+i*.628,x=side*5.12*Math.sin(a),z=2.6-5.12*Math.cos(a);
      b.add('post','#1e3646',x,.847,z,.088,1.23,.088);b.add('post',gold,x,1.44,z,.105,.055,.105);
      b.add('post','!#fff4c8',x,1.65,z,.132,.388,.132);b.bulb(x,1.65,z,.063,1.909,'#ffc66f');
      for(let j=0;j<5;j++)b.add('post',navy,x+.135*Math.cos(j*tau/5),1.65,z+.135*Math.sin(j*tau/5),.014,.411,.014);
      b.add('cone',navy,x,1.932,z,.237,.236,.237);b.add('orb',gold,x,2.064,z,.041,.086,.041);
      if(i)tie(b,x,1.39,z,side*5.12*Math.sin(a-.628),1.39,2.6-5.12*Math.cos(a-.628),.385,16);
    }
  }
  for(let i=0;i<260;i++){
    const a=tau*rng(),r=Math.sqrt(rng())*5.07;
    b.add('leaf',i%2?'#ff8aaf':'#ffe3c1',Math.cos(a)*r,.246,2.6+Math.sin(a)*r,.029,.006,.064,a*8);
  }
  // Broken path of jasper inlays, like a constellation leading to the tree.
  for(let j=0;j<10;j++){
    const k=j/9,x=-3.55-5.23*k,z=-1.63-2.68*k-1.2*Math.sin(k*Math.PI);
    b.add('circle','#1c555d',x,.019,z,.312,.088,.312);b.add('circle',gold,x,.056,z,.301,.023,.301);
    b.add('circle','#367881',x,.076,z,.28,.023,.28);b.bulb(x,.104,z,.042,.49,'#ffc471');
  }
}
function islands(scene,b,rng){
  const foam=[];
  // Layered basalt rather than a row of identical cones. Keep a window of
  // negative space clear for the ringed planet and the path of the sun.
  for(let i=0;i<26;i++){
    const a=(i+.23)*tau/26,r=58+rng()*66,x=r*Math.sin(a),z=-r*Math.cos(a),s=1.6+rng()*5.94;
    if(Math.abs(x)<r*.542&&z<0)continue;
    const y=i%4?-.318:9+rng()*11;
    for(let j=0;j<26;j++){
      const q=rng()*tau,d=Math.sqrt(rng())*s*1.17,h=(1.41-d/(s*1.52)+rng()*.26)*s;
      const k=x+Math.sin(q)*d,l=z+Math.cos(q)*d;
      b.add('leaf',j%2?'#292850':'#39436d',k,y-.26*h,l,.312*s,h*.645,.34*s,q);
      b.add('leaf','#31627b',k,y+.28*h,l,.341*s,.16*h,.34*s,q);
      if(j%3===0){
        b.add('post','#51365a',k,y+.51*h,l,.063*s,.33*s,.069*s);
        b.add('leaf','#964276',k,y+.58*h,l,.199*s,.151*s,.22*s);
      }
    }
    const h=s*(1.13+rng()*.54);
    b.add('post','#eec386',x,y+h*.46,z,.154*s,h,.154*s);
    b.add('post','#29325a',x,y+h,z,.223*s,.071*s,.223*s);
    b.add('post','!#ffdf93',x,y+h+s*.091,z,.132*s,.155*s,.132*s);
    b.add('cone','#401e4d',x,y+h+.292*s,z,.231*s,.34*s,.231*s);
    b.rod('#54416d',.043,[x,y+h+.404*s,z],[x,y+h+.824*s,z]);
    if(y>0){
      for(let j=0;j<3;j++){
        const u=x+Math.cos(a)*(.56+.1*j)*s-Math.sin(a)*s,v=z+Math.sin(a)*(.56+.1*j)*s+Math.cos(a)*s;
        foam.push([u,v,y+s*.21]);
      }
    }
  }
  const spray=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{clock:{value:0}},
    vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float clock;varying vec2 p;void main(){float d=p.y*41.+clock*4.;float k=sin(p.x*75.+sin(d));
      gl_FragColor=vec4(.61,.83,1.,(.32+.12*k)*p.y*(1.-abs(p.x-.5)));}`});
  for(const [x,z,h] of foam)mesh(scene,new T.CylinderGeometry(.22,.46,h,7,1,true),spray,x,h*.5,z);
  return t=>{spray.uniforms.clock.value=t;};
}
export function landing(scene){
  const b=workshop(scene),rng=random(11463);
  mesh(scene,new T.CircleGeometry(5.35,128),basic(compass()),0,.23,2.6,-Math.PI/2);
  for(const [x,z,r] of [[0,2.6,5.35],[-13,-8,5.85]]){
    b.add('circle',navy,x,-.015,z,r,.461,r);b.add('circle',gold,x,.153,z,r+.021,.061,r+.021);
    if(x)b.add('circle','#365765',x,.191,z,r,.078,r);
    for(let j=0;j<30;j++){
      const a=j*tau/30,k=x+Math.sin(a)*(r-.19),l=z+Math.cos(a)*(r-.19);
      if(j%3===0&&x){
        b.add('post',navy,k,.439,l,.104,.58,.104);b.add('post',gold,k,.663,l,.123,.087,.123);
        b.add('post','!#fff8ba',k,.835,l,.088,.265,.088);b.add('cone',navy,k,.986,l,.17,.147,.17);b.bulb(k,.828,l,.053,1.146);
      }else b.bulb(k,.245,l,.032,.391);
    }
  }
  peach(scene,b,rng,-14.5,-9.2);
  // Windblown petals gather along the tree roots, leaving a path to the seat.
  const scatter=random(4648);
  for(let i=0;i<620;i++){
    const a=scatter()*tau,r=.43+scatter()**1.48*5.59,x=-14.5+Math.sin(a)*r,z=-9.2+Math.cos(a)*r;
    if(Math.hypot(x+13,z+8)>5.38)continue;
    const f=.55+scatter();
    b.add('leaf',['#ffb691','#e96296','#ffddb7','#e9abca'][i%4],x,.239,z,.036*f,.007,.056*f,a*7);
    if(r<1.91||r>4.2){
      b.add('leaf',i%2?'#277b70':'#377175',x,.25,z,.027,.11*f,.024,a,.7);
      if(i%9===0)b.bulb(x,.37,z,.017,.42,'#ffcc83');
    }
  }
  for(let i=0;i<240;i++){
    const a=rng()*tau,d=4.73+rng(),x=-13+Math.sin(a)*d,z=-8+Math.cos(a)*d;
    b.add('leaf',i%3?'#375a63':'#2a8795',x,.176,z,.39,.29,.41);
    b.add('orb',i%2?'#f69db2':'#fff1dd',x,.49,z,.07,.079,.096);
  }
  shoreGarden(b,rng);const spray=islands(scene,b,rng),pendulum=seat(scene);
  b.finish();
  const shadows=basic(paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#1d0916eb');g.addColorStop(1,'#170b2900');c.fillStyle=g;c.fillRect(0,0,128,128);
  }),{transparent:true,depthWrite:false});
  for(const [x,z,w] of [[-12.2,-7.88,2.41],[-14.5,-9.2,5]])mesh(scene,new T.PlaneGeometry(w,w*.74),shadows,x,.238,z,-Math.PI/2);
  const petals=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:'#ffbfcb'}),246),dummy=new T.Object3D();scene.add(petals);
  const flow=Array.from({length:petals.count},()=>[rng(),rng()*22,rng()*29,rng()]);
  return (t,arc)=>{
    spray(t);pendulum(arc);
    for(const [i,[a,b,z,r]] of flow.entries()){
      const k=(a+t*.037)%1;dummy.position.set(-19+k*21+b*.39,8*(1-k)+.33*Math.cos(t+z),z-17+1.73*Math.sin(k*tau+b));
      dummy.rotation.set(t+b,z,k*16);dummy.scale.set(.024+r*.032,.006,.041+r*.044);dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix);
    }
    petals.instanceMatrix.needsUpdate=true;petals.frustumCulled=false;
  };
}
