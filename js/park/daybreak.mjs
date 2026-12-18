import * as T from 'three';
import {mesh,group,sign,paint,basic,random,workshop,lights,tau} from './art.mjs';
import {locomotive,carriage} from './railway.mjs';
import {quay,quayStart,bells,aboard,railTime,rideX} from './tideway.mjs';
import {breakwater} from './breakwater.mjs';

const coal='#24334b',bronze='#b65c33',teal='#155158',wood='#925b40',gold='#f1ac5d',cream='#ffeaad';
const smooth=T.MathUtils.smoothstep;
// A pair of painted cut-outs flank the moving carriage. The nearer line
// rushes past; between the branches the glitter of the quay comes into view.
function headland(scene,rng){
  for(let layer=0;layer<2;layer++){
    const cut=paint(2048,640,(c,w,h)=>{
      for(let j=0;j<28;j++){
        const x=77+j*(w-154)/27,y=layer?269+201*rng():135+rng()*290+Math.sin(j*.48)*92,r=23+rng()*59;
        if(layer&&j%7>1)continue;
        c.fillStyle=layer?'#0c2737':'#1d3755';c.fillRect(x-6,y,14,h-y);
        for(let i=0;i<550;i++){
          const v=rng(),a=4.82+.28*Math.cos(v*12)+.65*(rng()-.5);
          const dx=(rng()-.5)*r*(.14+Math.sin(v*2.88))+.13*r*Math.sin(v*14);
          c.fillStyle=layer?['#101e32','#142c3b','#0d3037','#143745','#275060'][i%5]:['#263656','#20314d','#344469','#334a69'][i%4];
          c.beginPath();c.ellipse(x+dx,y+(h-y)*v,3+rng()*6,9+rng()*18,a+Math.PI/2,0,tau);c.fill();
        }
      }
    });
    mesh(scene,new T.PlaneGeometry(79,layer?11:23),basic(cut,{side:T.DoubleSide,alphaTest:.43}),-76-7*layer,layer?4:10,-14+layer*28);
  }
}
function coastline(scene,rng){
  const b=workshop(scene),roof='#384861';
  for(let j=0;j<106;j++){
    const a=j*tau/106,s=Math.sin(a),c=Math.cos(a),x=s*91,z=-c*91,h=1+rng()**2*7;
    b.add('box',j%2?'#3b5c74':'#425575',x,h/2-1,z,6.74,h+1,4,-a);
    b.add('box',roof,x,h-.67,z,6.9,.62,4.7,-a);
    if(j%5===0&&(x< -5||x>36)){
      b.add('post',roof,x,h+3,z,.51,13,.51);
      b.add('post',coal,x,h+9.24,z,.65,.82,.65);
      for(let i=0;i<26;i++){
        const v=.33+i*.029;
        b.add('orb',i%2?'#8990a8':'#697791',x-i*.58,h+10+i*.21+Math.sin(i*1.4)*v,z,1.56*v,v,v);
      }
    }
    for(let k=0;k<3;k++)b.bulb(x-s*2.65+c*(k-1)*1.47,h*.52,z+c*2.65+s*(k-1)*1.47,.148,1.58);
  }
  // Three sizes of gantry and a tangle of stays in the mist.
  for(let j=0;j<21;j++){
    const x=-91+rng()*166,z=-46-rng()*19,h=6+rng()*9;
    if(x> -6&&x<24)continue;
    b.add('box',coal,x,.42,z,9.33,2.62,2.04);
    b.rod(roof,.23,[x,1,z],[x,h,z]);b.rod(roof,.21,[x-4.8,h*.6,z],[x+7.34,h*.87,z]);
    for(const d of [-4.8,7.34])b.rod(roof,.048,[x,h,z],[x+d,(d<0?.6:.87)*h,z]);
    b.rod(roof,.058,[x+6,h*.84,z],[x+6,2.63,z]);b.bulb(x,h,z,.094,1.3);
  }
  headland(scene,rng);
  // Between the cypresses, one last glimpse of the lighthouse left behind.
  for(let j=0;j<12;j++){
    const x=-106+j*5.19,z=5+Math.sin(j*2)*3,h=2.14+rng()*3.21;
    b.add('leaf',coal,x,-.9,z,5.8,1.2,4.5);
    if(j===7){
      b.add('post',cream,x,5,z,1.74,10,1.74);
      for(const y of [3,7])b.add('post',bronze,x,y,z,1.79,1.47,1.79);
      b.add('post',teal,x,10,z,2.19,.33,2.19);b.add('post','!#ffcf75',x,11,z,1.1,1.89,1.1);
      b.add('cone',bronze,x,12.84,z,1.71,2.14,1.71);b.bulb(x,11,z+1.14,.39,8.8);continue;
    }
    b.add('box',roof,x,h*.46,z,4.22,h,3.21);b.add('cone',j%2?coal:bronze,x,h+.44,z,3.02,2.27,3.02);
    for(const k of [-1,0,1])b.add('box','!#ffcf75',x+k*1.16,h*.61,z+1.67,.52,.81,.11);
    b.bulb(x,h*.61,z+1.78,.08,1.26);
  }
  b.finish();
}
function lanternPier(scene){
  const b=workshop(scene),rng=random(70);
  // A single grain plate for the long deck, broken at the gaps between boards.
  const grain=paint(1024,1024,(c,w,h)=>{
    c.fillStyle='#fff1cd';c.fillRect(0,0,w,h);
    for(let i=0;i<3700;i++){
      const x=rng()*w,y=rng()*h;
      c.strokeStyle=i%4?'#652b1922':'#fff9dc7a';c.lineWidth=rng()*3;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+52,y+rng()*7,x+146*rng(),y);c.stroke();
    }
    for(let i=0;i<45;i++){
      c.strokeStyle='#40170430';c.beginPath();c.ellipse(w*rng(),h*rng(),7+rng()*15,1+rng()*4,0,0,tau);c.stroke();
    }
  });
  grain.wrapT=T.RepeatWrapping;grain.repeat.y=8;
  const boards=new T.PlaneGeometry(5.28,55.36,1,113),pos=boards.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setX(i,pos.getX(i)+quay(-5.44-pos.getY(i)));
  mesh(scene,boards,new T.MeshLambertMaterial({map:grain,color:0xca8866,transparent:true,opacity:.56}),0,-.003,-5.44,-Math.PI/2);
  b.add('box',coal,0,-.45,24.32,19.4,.68,5.14);
  for(let i=-19;i<=19;i++)b.add('box',i%2?wood:'#a76041',i*.49,-.09,24.32,.477,.18,5.14);
  for(let i=0;i<=112;i++){
    const z=22-i*.49,x=quay(z);
    b.add('box',i%2?'#a86849':'#86503b',x,-.094,z,5.3,.18,.48);
    for(const s of [-1,1]){
      b.add('post',coal,x+s*2.09,.001,z,.036,.016,.036);
      if(i%8!==0)continue;
      const u=x+s*2.31;
      b.add('post',coal,u,-.47,z,.147,2.38,.147);b.add('post',bronze,u,.59,z,.164,.21,.164);
      b.add('post',gold,u,.72,z,.159,.047,.159);
      if(i%16===0)b.bulb(u,.79,z,.076,1.06);
      if(i>0){
        let prev;
        for(let j=0;j<=7;j++){
          const v=j/7,next=[u*(1-v)+(quay(z+3.92)+s*2.31)*v,.45-.25*Math.sin(Math.PI*v),z+3.92*v];
          if(prev)b.rod('#845031',.028,prev,next);prev=next;
        }
      }
    }
  }
  // Brass bells hang beside the path rather than blocking its centre.
  const shells=bells.map(([,z],i)=>{
    const s=i===1?1:-1,x=quay(z)+s*2.38;
    b.add('post',teal,x,1.52,z,.128,3.17,.128);
    for(const y of [.17,.42,2.62,3.09])b.add('post',gold,x,y,z,.18,.066,.18);
    b.add('box',bronze,x-.36*s,2.93,z,1.61,.17,.21);
    b.rod(bronze,.063,[x,2.27,z],[x-.68*s,2.96,z]);
    b.bulb(x,3.34,z,.146,2.93);b.add('cone',teal,x,3.56,z,.33,.29,.33);
    const bell=group(scene,x-.94*s,2.93,z),brass=workshop(bell);
    brass.rod(coal,.033,[0,0,0],[0,-.31,0]);
    brass.add('leaf',gold,0,-.49,0,.257,.335,.257);brass.add('cone',bronze,0,-.481,0,.363,.57,.363);
    brass.add('post',gold,0,-.737,0,.365,.066,.365);brass.add('orb',coal,0,-.824,0,.106,.106,.106);
    for(const [y,r] of [[-.37,.195],[-.6,.289],[-.69,.345]])brass.add('post',gold,0,y,0,r,.033,r);
    brass.add('post',bronze,0,-1,0,.021,.38,.021);
    brass.add('box','#b52d14',0,-1.31,0,.104,.35,.043);
    brass.bulb(0,-1.12,0,.043,.86);brass.finish();
    const halo=lights(bell,[[0,-.66,.23,2.64,'#ffc469']]);
    const seal=mesh(bell,new T.TorusGeometry(.58,.012,5,60),new T.MeshBasicMaterial({color:0xffdc81}),0,-.64,0);
    return {bell,halo,seal};
  });
  for(const x of [-8.2,8.2]){
    b.add('post',teal,x,2.1,24.6,.152,4.3,.152);b.add('box',teal,x,4.06,24.6,2.98,.18,5.45);
    for(const z of [22.5,26.5])b.bulb(x,3.78,z,.178,2.74);
  }
  b.finish();
  return (r,time,reduced)=>shells.forEach(({bell,halo,seal},i)=>{
    const age=r.tone?.i===i?time-r.tone.time:10;
    bell.rotation.z=reduced?0:Math.sin(age*9)*.62*Math.exp(-age*1.6);halo.visible=r.notes.includes(i);
    seal.visible=!halo.visible;seal.rotation.y=reduced?0:.39*Math.sin(time+i);
  });
}
function train(scene){
  const rail=group(scene,0,-.75,29.24),b=workshop(rail);
  b.add('box',coal,-46,-.07,0,153,.56,3.8);
  for(let i=-12;i<=12;i++){
    const x=i*6.1-46;
    b.add('post',coal,x,-1.4,0,.45,3,.45);
    for(const side of [-1,1])b.add('box',bronze,x,.21,side*1.25,6.1,.08,.11);
    if(x< -13){
      b.add('post',teal,x,2.59,-2.7,.112,5.17,.112);
      b.add('box',coal,x,5.19,-2.66,.12,.16,1.06);
      b.bulb(x,4.83,-3.16,.13,2.8,'#ffa446');
    }
  }
  b.finish();
  const coach=group(rail),body=workshop(coach);carriage(body,0);carriage(body,-10.84);locomotive(body);body.finish();
  const signpost=group(coach,0,0,0,Math.PI);
  sign(signpost,0,3.1,2.04,2.8,.52,(c,w,h)=>{
    c.fillStyle='#18353f';c.fillRect(0,0,w,h);c.fillStyle='#ffda87';c.textAlign='center';c.font='600 60px Georgia';c.fillText('XI    /    L U M E N',w/2,h*.67);
  });
  const light=new T.PointLight(0xffb35b,6,5);light.position.set(0,3.93,-.69);coach.add(light);
  return r=>{coach.position.x=rideX(r.seconds);};
}
// The entire fleet shares one batch per hull detail and one per sail.
// Preserve the shipwright's local matrices and only move their parent poses.
function regatta(scene,rng){
  const boats=[],parts=[],sails=[],b=workshop(scene);
  // Reserve the channel straight ahead for the red sun and its reflection.
  for(let i=0;i<18;i++){
    const x=i<8?[-26,30,-19,22,-12,16,-5,10][i]:i<13?-16-rng()*66:15+rng()*34;
    const z=i<8?-44-rng()*9:16-rng()*51,pose=new T.Object3D();
    pose.scale.setScalar(.59+rng()*1.08);pose.rotation.y=-.34+rng()*.69;
    boats.push({x,z,pose,phase:rng()*tau,racing:i<8});
    b.add('leaf',coal,0,.41,0,3.31,.68,.97);b.add('box',bronze,0,.71,0,5.35,.107,1.25);
    b.add('post',coal,-.42,3.64,0,.058,6.49,.058);
    b.rod(coal,.018,[-.42,6.69,0],[2.84,.71,0]);b.rod(coal,.018,[-.42,6.74,0],[-2.78,.71,0]);
    b.add('orb','!#ffe69b',-.49,6.95,0,.065,.065,.065);b.add('orb','!#fff5ca',1.88,1.1,0,.083,.083,.083);
  }
  b.finish((kind,batch)=>{
    const local=Array.from({length:batch.count/boats.length},(_,i)=>{
      const m=new T.Matrix4();batch.getMatrixAt(i,m);return m;
    });
    batch.frustumCulled=false;parts.push({batch,local});
  });
  const lamps=lights(scene,boats.flatMap(()=>[[0,0,0,1.21,'#ffcd74'],[0,0,0,1.13,'#ffcd74']]));
  lamps.frustumCulled=false;
  const positions=lamps.geometry.attributes.position,tip=new T.Vector3();
  for(const side of [-1,1]){
    const fabric=new T.PlaneGeometry(1,1,8,12),a=fabric.attributes.position;
    for(let i=0;i<a.count;i++){
      const u=a.getX(i)+.5,v=a.getY(i)+.5;
      a.setXYZ(i,side*(.095+u*(1-v)*(side===1?2.89:2.07)),v*(side===1?5.43:4.66)+.25*u,.35*Math.sin(u*3.14)*(1-v));
    }
    fabric.computeVertexNormals();
    const cloth=new T.InstancedMesh(fabric,new T.MeshLambertMaterial({side:T.DoubleSide}),boats.length);
    boats.forEach(({racing},i)=>cloth.setColorAt(i,new T.Color(racing?(side===1?cream:'#ffa454'):side===1?'#517387':'#bd6c4a')));
    cloth.frustumCulled=false;scene.add(cloth);sails.push(cloth);
  }
  const m=new T.Matrix4();
  return (t,age)=>{
    boats.forEach(({x,z,pose,phase,racing},i)=>{
      const rise=racing?smooth(age,i*.23,2.64+i*.23):0;
      pose.position.set(x+Math.sign(x)*rise*3,-.88+.073*Math.cos(t+phase),z-rise*5);
      pose.rotation.z=.052*Math.cos(t*.82+phase);pose.updateMatrix();
      for(const {batch,local} of parts){
        local.forEach((base,j)=>batch.setMatrixAt(i*local.length+j,m.multiplyMatrices(pose.matrix,base)));
      }
      m.makeScale(1,racing?.014+.986*rise:1,1).setPosition(-.42,1.16,0).premultiply(pose.matrix);
      for(const cloth of sails)cloth.setMatrixAt(i,m);
      tip.set(-.49,6.95,0).applyMatrix4(pose.matrix).toArray(positions.array,i*6);
      tip.set(1.88,1.1,0).applyMatrix4(pose.matrix).toArray(positions.array,i*6+3);
    });
    positions.needsUpdate=true;
    for(const {batch} of parts)batch.instanceMatrix.needsUpdate=true;
    for(const cloth of sails)cloth.instanceMatrix.needsUpdate=true;
  };
}
function crossing(scene,rng){
  const skiffs=[];
  for(let i=0;i<9;i++){
    const hull=group(scene),b=workshop(hull);
    b.add('leaf',coal,0,.28,0,2.45,.49,.71);b.add('box',teal,0,.49,0,4.03,.128,.92);
    for(const x of [-.79,.78]){
      b.add('leaf',coal,x,.98,0,.24,.47,.27);b.add('orb',coal,x,1.52,0,.196,.213,.185);
      b.add('cone',coal,x,1.74,0,.31,.16,.31);
    }
    b.bulb(1.94,.72,0,.064,1.08);b.finish();
    const oar=group(hull,.65,1.03,.32),blade=workshop(oar);
    blade.rod(coal,.045,[0,0,0],[1.21,-1.23,2.43]);blade.finish();
    const z=-43+rng()*64,phase=rng()*tau;
    skiffs.push(t=>{
      const u=((i*17+t*.64)%148)-106;
      hull.position.set(u,-.91+.06*Math.cos(t*1.6+phase),z);hull.rotation.y=.31*Math.sin(phase);
      hull.visible=Math.abs(u-quay(z))>5||z< -36;
      oar.rotation.y=.44*Math.sin(t*1.67+phase);
    });
  }
  // All 56 wings share one draw, including in the reflected view.
  const wing=new T.Object3D(),flock=new T.InstancedMesh(new T.DodecahedronGeometry(.52),new T.MeshLambertMaterial(),56);
  flock.frustumCulled=false;scene.add(flock);
  const birds=Array.from({length:28},(_,i)=>{
    const color=new T.Color(i%3?cream:coal);
    flock.setColorAt(2*i,color);flock.setColorAt(2*i+1,color);
    return {x:rng()*54-27,z:-36-rng()*16,seed:rng()*tau};
  });
  return (t,drift,rise)=>{
    skiffs.forEach(f=>f(drift));
    wing.scale.set(1,.105,.31);
    birds.forEach(({x,z,seed},i)=>{
      const yaw=t*.12+seed,flap=.21+Math.sin(t*4+seed*5)*(.12+rise*.47);
      const y=-.66+rise*(4+seed*1.23)+Math.sin(t*1.15+seed)*(.14+.78*rise);
      for(const side of [-1,1]){
        const d=side*.43*Math.cos(flap);
        wing.position.set(x+d*Math.cos(yaw)+3*rise*Math.sin(yaw),y+.43*Math.sin(flap),z-d*Math.sin(yaw)+rise*4);
        wing.rotation.set(0,yaw,side*flap,'YXZ');wing.updateMatrix();flock.setMatrixAt(2*i+(side===1?1:0),wing.matrix);
      }
    });
    flock.instanceMatrix.needsUpdate=true;
  };
}
export function daybreak(scene){
  scene.fog=new T.FogExp2(0xecad8b,.0145);
  const rng=random(184),hemi=new T.HemisphereLight(0xffe8cc,0x8194c3,1.47),sun=new T.DirectionalLight(0xffca87,2.31);
  sun.position.set(6,9,-20);scene.add(hemi,sun);
  const sky=breakwater(scene),coach=train(scene),deck=lanternPier(scene),fleet=crossing(scene,rng);
  coastline(scene,rng);
  const sail=regatta(scene,rng);
  const navy=new T.Color('#122642'),fog=new T.Color('#b4bdc8'),apricot=new T.Color('#ffc398');
  const draw=(renderer,cam,p,state,time,dt,bob,reduced)=>{
    const r=state.harbor,t=reduced?0:time,ride=aboard(r);
    const since=i=>r.strikes[i]==null?-1:reduced?10:time-r.strikes[i];
    const approach=smooth(r.seconds,1,railTime-1),clear=smooth(since(0),0,3.5),age=since(2);
    const day=.66*approach+.14*clear+.2*smooth(age,0,5);
    scene.fog.density=.0145+.021*approach*(1-clear);
    scene.fog.color.copy(navy).lerp(fog,approach).lerp(apricot,clear*.85);
    hemi.intensity=.78+day;sun.intensity=.27+day*2.35;
    coach(r);deck(r,time,reduced);fleet(t,reduced?0:Math.max(0,since(0)),smooth(since(1),.1,3.64));
    sail(t,age);
    // Keep both sides of the channel in a portrait frame without stretching the art.
    const zoom=T.MathUtils.clamp(cam.aspect*1.25,.48,1);
    if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix();}
    const lean=ride?smooth(r.seconds,railTime-2.2,railTime):0;
    cam.position.set(p.x,ride?2.31+.027*Math.sin(t*7):1.74+bob+state.stride.y,p.z-lean*1.63);
    cam.rotation.set(p.pitch,-p.angle-lean*quayStart.angle,0,'YXZ');
    const tone=r.tone&&!reduced?[...bells[r.tone.i].slice(0,2),time-r.tone.time]:[0,0,99];
    const ready=sky(renderer,cam,t,day,tone);
    renderer.render(scene,cam);return ready;
  };
  draw.dispose=sky.dispose;return draw;
}
