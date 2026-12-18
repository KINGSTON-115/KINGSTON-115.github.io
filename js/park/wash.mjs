import * as T from 'three';
import {paint,mesh,basic,tau,random,lights} from './art.mjs';
// Zenith, sunset, far bank, near bank, ground, sunlight.
const colours={
  mist:['#3e627d','#ffdbad','#b9af9f','#455362','#6d614c','#ffedbe'],
  scroll:['#b7b397','#ffebbd','#95ad87','#197675','#196467','#fff1a9'],
  stag:['#06172c','#78a4bf','#355274','#153853','#153656','#d4fbff'],
  shower:['#122344','#9389a1','#454467','#213b51','#16415d','#ffc478'],
  dawnSail:['#7693ad','#ffc29a','#a7848a','#555976','#668192','#ff6334'],
  squall:['#080e26','#ca9ea0','#4f5975','#232e48','#102a42','#f9e7c0'],
  survey:['#407cad','#ffe0a8','#557f86','#184458','#157889','#ffe98f'],
  metro:['#050f26','#bc6489','#764564','#18253c','#1a2439','#ffbaab'],
  archive:['#07182a','#516882','#37364c','#192437','#172935','#ffd587'],
  copper:['#031324','#145175','#1b3454','#0a1d2f','#092c36','#7affed'],
  dream:['#13184b','#fc9e70','#944252','#192649','#13352f','#fff5ac'],
  codex:['#a57650','#ffe4a6','#cc9b66','#7e5132','#a0714a','#ffe6ac']
};
export function wash(scene,id){
  const [top,low,far,near,soil,sun]=colours[id],rnd=random(852),paper=id==='codex',ink=id==='scroll',oil=id==='dawnSail';
  const sky=paint(3584,1152,(c,w,h)=>{
    const g=c.createLinearGradient(0,100,0,753);g.addColorStop(0,top);g.addColorStop(1,low);c.fillStyle=g;c.fillRect(0,0,w,h);
    const x=w*.528,y=id==='stag'?542:oil?682:603;
    const aura=c.createRadialGradient(x,y,15,x,y,285);aura.addColorStop(0,sun+'ad');aura.addColorStop(1,sun+'00');c.fillStyle=aura;c.fillRect(x-300,y-300,600,600);
    for(let i=0;i<3000;i++){
      const u=rnd()*w,v=80+Math.pow(rnd(),.55)*660,l=12+rnd()*86;
      c.fillStyle=(i%3?far:low)+(oil?'31':'10');c.beginPath();c.ellipse(u,v+37*Math.sin(.014*u),l,1+rnd()*(oil?5:11),oil?-.04:.018,0,tau);c.fill();
    }
    c.beginPath();c.arc(x,y,oil?39:54,0,tau);c.fillStyle=sun;c.fill();
    for(let j=0;j<5;j++){
      c.beginPath();c.moveTo(0,h);
      for(let u=0;u<=w;u+=3){
        const ridge=52*Math.cos(u*.008+j*2)+22*Math.cos(u*.026+j)+17*Math.cos(u*.057+j);
        const amp=ink?1.7:oil?.12:1;
        const v=722+j*25+amp*(ridge-32+rnd()*6)*Math.min(1,.22+Math.abs(x-u)/299);
        c.lineTo(u,v);
      }
      c.lineTo(w,h);const f=c.createLinearGradient(0,620,0,853);f.addColorStop(0,j<3?far:near);f.addColorStop(1,j<4?low:near);c.fillStyle=f;c.globalAlpha=.5+j*.125;c.fill();
      if(paper||ink){c.strokeStyle=paper?'#67442e':'#777a57';c.stroke();}
    }
    c.globalAlpha=1;
    for(let i=0;i<(paper?37000:16500);i++){
      const u=rnd()*w,v=rnd()*h;c.fillStyle=(rnd()<.5?top:sun)+(oil?'51':'2c');c.fillRect(u,v,oil?4+rnd()*18:1+rnd()*4,oil?4:1.6);
    }
    if(paper){c.strokeStyle='#70411f6b';for(let i=0;i<32;i++){c.beginPath();c.arc(i*127,520+93*Math.sin(i),50+100*rnd(),0,tau);c.stroke();}}
  });
  const dome=mesh(scene,new T.CylinderGeometry(95,95,174,126,1,true),basic(sky,{side:T.BackSide,fog:false}),0,30,0);dome.rotation.y=-.28;
  scene.background=new T.Color(top);scene.fog=new T.FogExp2(low,id==='mist'?.026:id==='metro'?.015:.012);
  scene.add(new T.HemisphereLight(0xffefd6,0x98bede,id==='stag'||id==='metro'?1.05:1.59));
  const key=new T.DirectionalLight(sun,1.95);key.position.set(14,17,-11);scene.add(key);
  const plane=paint(768,768,(c,w,h)=>{
    c.fillStyle=soil;c.fillRect(0,0,w,h);
    if(id==='copper'||paper){c.strokeStyle=paper?'#4a251b5c':'#50e6cb33';for(let j=0;j<768;j+=32)c.strokeRect(j,j,768-j,768-j);}
    for(let i=0;i<5100;i++){
      c.fillStyle=(i%2?low:top)+(oil?'49':'21');c.fillRect(rnd()*w,rnd()*h,oil?3+rnd()*30:2+rnd()*10,oil?4:1.5);
    }
  });plane.wrapS=plane.wrapT=T.RepeatWrapping;plane.repeat.set(9,9);
  const sea=['squall','shower','dawnSail','survey','stag','mist','scroll'].includes(id);
  mesh(scene,new T.PlaneGeometry(164,164),basic(plane),0,id==='mist'?-2:0,0,-Math.PI/2);
  const sparks=[];
  if(['stag','archive','copper','dream','squall'].includes(id))for(let i=0;i<1400;i++)sparks.push([rnd()*140-70,rnd()*48+6,42-rnd()*105,.06+rnd()**4*.71,'#f8f4da']);
  if(sparks.length)lights(scene,sparks);
  const surf=new T.Group();scene.add(surf);
  if(sea){
    const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),2300),o=new T.Object3D();
    for(let j=0;j<m.count;j++){
      const z=40-rnd()*104,beam=j%5===0,x=beam?(20-z)*.11+5*(rnd()+rnd()-1):rnd()*96-48;
      o.position.set(x,id==='mist'?-1.7:.027+rnd()*.057,z);o.scale.set(.09+rnd()*.91,.014,rnd()*(oil?.18:.068));o.rotation.y=rnd()*.11;o.updateMatrix();m.setMatrixAt(j,o.matrix);
      m.setColorAt(j,new T.Color(beam?sun:j%3?far:low));
    }
    surf.add(m);
  }
  const rain=['shower','metro','squall'].includes(id),pts=[];
  if(rain)for(let i=0;i<2300;i++){
    const x=rnd()*46-23,y=rnd()*23,z=rnd()*46-23,l=id==='shower'?2.7:1.14;
    pts.push(x,y,z,x+l*.34,y+l,z);
  }
  const rainfield=new T.Group();scene.add(rainfield);
  if(rain){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));const mat=new T.LineBasicMaterial({color:0xd0edff,transparent:true,opacity:id==='shower'?.28:.24,depthWrite:false});
    for(let i=0;i<2;i++){const m=new T.LineSegments(geo,mat);m.position.set(i*23*.34,i*23,0);rainfield.add(m);}}
  return (t,cam,a)=>{
    dome.position.set(cam.position.x,cam.position.y+30+(id==='stag'&&a.extra?5:oil?a.done*2.25:0),cam.position.z);
    const v=t*13%23;rainfield.position.set(cam.position.x-v*.34,cam.position.y-v-5,cam.position.z);
    surf.position.x=.25*Math.cos(t*1.4);surf.position.z=.17*Math.sin(t*1.65);
  };
}
