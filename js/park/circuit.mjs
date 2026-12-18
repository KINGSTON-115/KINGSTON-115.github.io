import * as T from 'three';
import {basic,group,lights,mesh,paint,random,tau,workshop} from './art.mjs';
import {trace,length} from './control-loop.mjs';

// A printed circuit seen at the scale of the signal. The gold track and the
// controller sample exactly the same function in board coordinates.
function substrate(scene,r){
  const map=paint(1024,1024,(c,w,h)=>{
    c.fillStyle='#0b2837';c.fillRect(0,0,w,h);
    for(let j=0;j<2;j++){
      for(let i=0;i<22;i++){
        const x=34+i*22,y=120+Math.floor(r()*640);
        c.strokeStyle=i%6?'#20505b':'#33838a';c.lineWidth=i%6?3:6;
        c.beginPath();c.moveTo(x,0);c.lineTo(x,y);c.lineTo(x-84,y+84);c.lineTo(x-84,h);c.stroke();
        for(const [u,v] of [[x,y],[x-84,y+84]]){
          c.fillStyle=i%5?'#5b8c89':'#b2885a';c.beginPath();c.arc(u,v,8,0,tau);c.fill();
          c.fillStyle='#08222f';c.beginPath();c.arc(u,v,4,0,tau);c.fill();
        }
      }
      c.translate(w,h);c.rotate(Math.PI);
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(6,12);
  mesh(scene,new T.PlaneGeometry(174,348),new T.MeshLambertMaterial({map}),0,-.04,-132,-Math.PI/2);
  const lines=[],inks=[];
  for(let i=-36;i<length*4+110;i++){
    const d=i/4;
    for(const [offset,width,hex] of [[0,10.4,'#4c7c83'],[0,10.2,'#132332'],[-4.66,.085,'#5bffff'],[4.66,.085,'#5bffff'],[0,.48,'#ef7226'],[0,.21,'#fff7a0']]){
      if(Math.abs(offset)>0&&i%16>11)continue;
      if(offset===0&&width<1&&d>length+3)continue;
      const col=new T.Color(hex);
      for(const [j,side] of [[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]]){
        const v=d+j*.25;
        lines.push(trace(v)+offset+side*width*.5,.045-width*.004+(hex==='#fff7a0'?.01:0),-v);inks.push(col.r,col.g,col.b);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(lines,3));geo.setAttribute('color',new T.Float32BufferAttribute(inks,3));
  mesh(scene,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
}
function chipCity(scene,r){
  const b=workshop(scene,68);
  const teal='!#5bf5e8',pink='!#ff6281',gold='!#ffc764',copper='#c08755';
  for(const side of [-1,1]){
    for(let j=0;j<30;j++){
      const x=(16+r()*4)*side,z=9-j*10,h=4+r()*12,lit=j%3?teal:pink;
      if(j%3===1){
        // Aluminium electrolytics with a pale cathode strip and scored lid.
        for(const offset of [-2,2]){
          const y=h*(offset>0?.74:1);
          b.add('post','#15455b',x,y*.5,z+offset,1.91,y,1.91);
          for(const k of [.08,.12,.93,.97])b.add('post',k>.91?lit:copper,x,k*y,z+offset,1.94,.095,1.94);
          b.add('post','#e3cdb2',x,y,z+offset,1.71,.09,1.71);
          b.add('box','#82c3c6',x-side*1.9,y*.51,z+offset,.1,y*.72,.74);
          b.add('box','#092235',x-side*1.97,y*.54,z+offset,.1,.21,.52);
        }
      }else{
        b.add('box','#122839',x,h/2,z,6.4,h,7.8);
        for(const k of [-1,1])b.add('box',lit,x-side*3.21,h*.5,z+k*3.43,.06,h,.066);
        for(let i=0;i<10;i++){
          const zp=z+(i-4.5)*.71,px=x-side*4.11;
          b.add('box',copper,px,1.03,zp,2,.29,.31);
          b.add('box','#ffdd96',px-side, .49,zp,.28,1.07,.31);
          b.add('box',gold,px-side*1.57,.07,zp,1.47,.11,.32);
          for(let row=0;row<h-3;row+=1.31)if(r()<.48)b.add('box',i%4?lit:gold,x-side*3.23,row+2.18,zp,.08,.39,.28);
        }
        b.add('box','#295464',x,h+.32,z,5.37,.67,6.68);
        b.add('post',gold,x,h+1.9,z,.045,3.5,.045);b.bulb(x,h+3.66,z,.09,2.65);
      }
    }
    for(let i=0;i<330;i++){
      const x=side*(24+r()*57),z=23-r()*327,h=6+r()**2*42;
      b.add('box',i%2?'#254867':'#15293d',x,h*.45,z,4,h,5.1);
      for(let j=0;j<8;j++)b.add('box',i%4?'!#57bdbf':gold,x-1.4+r()*2.8,h*(.95-r()*.82),z+2.56,.28,.45,.1);
      b.add('box',i%4?pink:teal,x,h*.94,z,4.12,.17,5.2);
    }
    for(let i=0;i<69;i++){
      const d=i*4,x=trace(d)+side*5.15;
      b.add('post',copper,x,.45,-d,.093,.9,.093);b.bulb(x,.97,-d,.1,1.52,side>0?'#ffb443':'#57fff2');
    }
  }
  for(let i=1;i<=6;i++){
    const z=-length*i/6-(i===6?16:0),lit=i%2?pink:teal;
    for(const s of [-1,1]){
      b.add('box','#173347',s*11.5,4.1,z,.78,8.2,.86);
      b.add('box',lit,s*11.45,4,z+.48,.21,7.74,.08);
      b.rod(gold,.06,[s*11.5,4,z],[s*8,8,z]);
    }
    b.add('box','#112539',0,8.39,z,24,1.4,.98);
    for(const y of [7.68,9.09])b.add('box',lit,0,y,z,24,.104,1.12);
    const mark=paint(1024,96,(c,w,h)=>{
      c.fillStyle='#112539';c.fillRect(0,0,w,h);c.fillStyle=i%2?'#ffb5a0':'#7affea';
      c.textAlign='center';c.font='bold 56px monospace';c.fillText(i===6?'✦   L U M E N   /   F I N I S H   ✦':`+   C H A R L E S    /    0${i}   +`,512,67);
    });
    mesh(scene,new T.PlaneGeometry(14,1.26),basic(mark),0,8.39,z+.509);
  }
  b.finish();
}
// After the last sample the copper trace lifts off the board, returning
// to the figure eight from the opening page. Draw it in writing order.
function flourish(scene){
  const points=[new T.Vector3(0,.063,-length-3),new T.Vector3(0,.1,-length-12),
    new T.Vector3(-2,1.1,-length-21)];
  for(let i=0;i<=96;i++){
    const a=i*tau/96;
    points.push(new T.Vector3(5.8*Math.sin(a),3.94+2.36*Math.sin(2*a),-length-24+.86*Math.cos(a)));
  }
  const curve=new T.CatmullRomCurve3(points),segments=220,sides=6;
  const tube=new T.TubeGeometry(curve,segments,.116,sides,false);
  const line=mesh(scene,tube,new T.MeshBasicMaterial({color:'#ffe58a',fog:false}));
  const tip=group(scene);lights(tip,[[0,0,0,5.2,'#ff9731'],[0,0,0,1.28,'#fffadb']]);
  const sparks=Array.from({length:segments+1},(_,i)=>curve.getPointAt(i/segments));
  let elapsed=0;
  return (done,dt,reduced)=>{
    tip.visible=line.visible=done;
    if(!done){elapsed=0;return;}
    elapsed+=dt;
    const k=reduced?segments:Math.min(segments,Math.round(elapsed*segments/2.15));
    tube.setDrawRange(0,k*sides*6);tip.position.copy(sparks[k]);
  };
}
function rover(scene){
  const car=group(scene),b=workshop(car);
  b.add('box','#0a182b',0,.48,0,1.66,.38,2.28);
  b.add('box','#ff843d',0,.78,.16,1.73,.36,1.81);
  b.add('box','#257469',0,.98,.15,1.58,.145,1.54);
  b.add('box','#13192a',0,1.08,.1,.7,.155,.62);
  for(const side of [-1,1]){
    for(const x of [.97,1.16])for(const z of [-.69,.69]){
      b.add('post',x>1?'!#ffb957':'#111928',x*side,.45,z,x>1?.25:.45,x>1?.04:.37,x>1?.25:.45,0,0,Math.PI/2);
    }
    b.add('box','!#ff563b',side*.57,.74,1.115,.51,.137,.06);
    b.bulb(side*.57,.73,1.16,.07,1.47,'#ff5838');
    for(let i=0;i<6;i++)b.add('box','!#ffe4a6',side*.42,1.07,-.21+i*.12,.24,.06,.056);
    b.add('post','#d9c6a1',side*.57,1.17,.72,.11,.31,.11);
  }
  b.add('box','#ffb248',0,.46,-1.36,2.37,.15,.29);
  for(let i=-3;i<=3;i++)b.add('orb','!#8affff',i*.31,.54,-1.36,.06,.08,.06);
  b.add('post','#c1e3d5',0,1.44,.61,.027,.8,.027);b.bulb(0,1.89,.61,.09,.96,'#45ffea');
  b.finish();return car;
}
export function circuit(scene){
  const r=random(943);substrate(scene,r);chipCity(scene,r);
  const car=rover(scene),signOff=flourish(scene);
  scene.fog=new T.FogExp2(0x9b5365,.014);
  scene.add(new T.HemisphereLight(0xffefdd,0x7fb6c8,2.3));
  const lamp=new T.DirectionalLight(0xffaf8e,2.2);lamp.position.set(-4,8,3);scene.add(lamp);
  const world=mesh(scene,new T.SphereGeometry(181,48,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;void main(){vec3 d=normalize(p);
      float t=length(d.xy-vec2(.018,.234));
      vec3 c=mix(vec3(.99,.39,.24),vec3(.34,.14,.38),smoothstep(.01,.33,d.y));
      c=mix(c,vec3(.03,.045,.16),smoothstep(.26,.68,d.y));
      c+=vec3(.98,.37,.09)*exp(-abs(t-.15)*19.)*.62;
      if(d.z<0.&&t<.162&&(d.y>.24||fract(d.y*55.)>.32))c=vec3(1.,.44+1.47*d.y,.28+.64*d.y);
      gl_FragColor=vec4(c,1.);}`
  }));world.renderOrder=-10;
  lights(world,Array.from({length:520},()=>[r()*156-78,r()*55+31,-91,.25+r()*.61,'#ffddbb']));
  return (renderer,camera,p,state,time,dt,bob,reduced)=>{
    const c=state.contest;signOff(c.phase==='done'&&c.d===length,dt,reduced);
    car.position.set(c.x,.055,-c.d);car.rotation.y=-Math.atan(c.bank);
    const z=c.d,followX=trace(z)*.5+c.x*.5;
    camera.position.set(followX,reduced?4.9:4.1,7.8-z);
    camera.lookAt(followX*.73+trace(z+8)*.27,1.27,-z-9.3);
    world.position.copy(camera.position);renderer.render(scene,camera);return true;
  };
}
