// Original panoramas. A full turn occupies 4096 units so each brush mark has
// the same angular scale in both directions at the horizon.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { random, n, many, rect, dot, fill, ink, line, group, wash, haze, ring, defs, birds } from './print-ink.mjs';
const {sin,cos,PI,atan2}=Math;
const w=4096,h=1024;
function ground(colors){
  return `${defs}<defs>${wash('wash',colors)}</defs>${rect(0,0,w,h,'url(#wash)')}`;
}
function night(){
  const r=random(4861);
  let a=ground(['#040f26','#0e2450','#174687','#317ab2','#b6af66','#132538']);
  const pick=pal=>pal[Math.floor(r()*pal.length)];
  const cool=['#183a70','#13679c','#4789bb','#689cbc','#a5c8bf','#9bc9d3','#e1dc9d'];
  const warm=['#f9a536','#ffcf39','#f8e47f','#ffe890','#ffffc3'];
  function brush(x,y,b,s,d,color,o){
    const dx=s*cos(b),dy=s*sin(b),px=d*sin(b),py=-d*cos(b);
    return fill(`M${n(x-dx)} ${n(y-dy)}q${n(dx+px)} ${n(dy+py)} ${n(dx*2)} ${n(dy*2)}q${n(-dx-px*.65)} ${n(-dy-py*.65)} ${n(-dx*2)} ${n(-dy*2)}`,color,n(o));
  }
  a+=many(17500,()=>{const x=r(0,w),y=r(35,824);return brush(x,y,.22*sin(y*.03)+.4*cos(.015*x+y*.017),r(5,18),r(1,6),pick(cool),r(.06,.42));});
  for(let band=0;band<3;band++){
    const y=(x,j)=>640-band*119+56*sin(x*PI/256+band*.8)+22*cos(x*PI/128+j*1.5)+j*114;
    a+=many(5600,()=>{
      const x=r(0,w),j=r(-.5,.5),v=y(x,j),c=Math.min(6,Math.max(0,Math.floor(2.8+2.7*cos(j*9+sin(x*.02))+r(-1.5,1.5))));
      return brush(x,v,atan2(y(x+1,j)-v,1),r(6,22),r(2,10),cool[c],r(.25,.96));
    });
  }
  for(const [x,y,radius,spin] of [[340,489,129,-1],[970,573,132,1],[1570,441,100,-1],[1945,528,168,1],[2145,583,91,-1],[2760,464,116,1],[3260,573,141,1],[3560,502,94,-1]]){
    a+=haze(x,y,radius*1.34,radius*1.24,'shade',.96);
    a+=many(30,i=>{
      let row='';const phase=i/30;
      for(let t=0;t<13;t+=r(.09,.24)){
        const b=t+phase*3,k=(t+.6)/13,u=radius*k;
        row+=brush(x+u*cos(b),y+spin*.77*u*sin(b),atan2(spin*.77*(sin(b)+(t+.6)*cos(b)),cos(b)-(t+.6)*sin(b)),r(4,11)+15*k,r(4,10),cool[(Math.floor(r(0,2))+Math.floor(phase*6))%7],r(.45,.98));
      }return row;
    });
  }
  a+=many(880,()=>dot(r(0,w),r(90,755),r(.45,1.56),'#fffab0',.84));
  for(const [x,y,size] of [[290,300,40],[650,532,60],[985,318,52],[1340,560,61],[1650,553,38],[1807,377,63],[2040,298,44],[2178,428,45],[2360,523,78],[2575,358,42],[2810,620,62],[3130,401,76],[3490,310,41],[3790,531,49]]){
    a+=haze(x,y,size*2.6,size*2.6,'gold',.94);
    a+=many(530,()=>{
      const u=r(.01,1.32),b=r(0,PI*2);
      return brush(x+cos(b)*size*u,y+sin(b)*size*u,b+1.48,3+u*9,r(2,7),u<.54||r()<.23?pick(warm):pick(cool),r(.32,.85));
    });
    a+=dot(x,y,size*.38,'#ffda4e')+dot(x-1,y-2,size*.29,'#fff8ab');
    if(x===2360)a+=dot(x,y,36,'#ffcc31')+dot(x-11,y-5,31,'#fbf180');
  }
  return a;
}
function scroll(jade){
  const r=random(jade?807:112);
  let a=ground(jade?['#377980','#6baaa2','#cbdbbf','#f8edc4','#fcdfae','#68a193']:['#332945','#73405a','#bd6256','#f9a657','#ffde8f','#9e6859']);
  const x=jade?2215:2490,y=jade?552:584;
  a+=haze(x,y,460,400,'gold',.82)+dot(x,y,jade?47:65,jade?'#df6441':'#fff1ac');
  a+=many(11,i=>ring(x,y,76+i*6,'#ffeaab',.77,.72));
  a+=many(1230,()=>{const x=r(0,w),y=r(310,767);return line(x,y,x+r(6,228),y,r()<.5?'#fff0ac':'#fff5d7',r(.5,2),r(.1,.5));});
  for(let j=0;j<4;j++){
    const colors=jade?['#93b6a2','#659e91','#427e7c','#326566']:['#be7860','#914958','#71404e','#462b40'];
    const level=x=>688+j*40-(jade?100:62)*(.54+.44*sin(x*PI/256+j*.89)+.19*sin(x*PI/64+j)+.075*sin(x*PI/16))**2;
    const pts=Array.from({length:1025},(_,i)=>[i*4,n(level(i*4)+r(-4,4))]);
    const path=`M${pts.join(' ')}V1024H0Z`;
    a+=fill(path,colors[j],.72)+ink(path,'#ffe7ad',1.5,.9);
    a+=pts.map(([x,y])=>line(x,y,x+r(-14,22),y+r(5,81),r()<.6?'#1f5260':'#ffe2a0',r(.7,2.4),r(.1,.42))).join('');
    if(jade)a+=many(28,()=>haze(n(r(0,w)),690+j*43,r(55,285),r(9,42),'gold',.25));
  }
  return a+many(11,i=>birds(i*380+95,r(436,603),r,7,.54,jade?'#32505b':'#572339'));
}
for(const id of ['night','jade','bian']){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="4096" height="1024">${id==='night'?night():scroll(id==='jade')}</svg>`;
  // Paint opacity applies to the mark, without a compositing layer per dab.
  const marks=svg.replace(/(<(?:path|circle|ellipse) [^>]*? )opacity=/g,(_,path)=>path+(path.includes('stroke=')?'stroke-':'fill-')+'opacity=');
  const out=await sharp(Buffer.from(marks),{unlimited:true}).webp({quality:89,effort:6}).toFile(fileURLToPath(new URL(`../assets/sky-${id}.webp`,import.meta.url)));
  console.log(id,out.size);
}
