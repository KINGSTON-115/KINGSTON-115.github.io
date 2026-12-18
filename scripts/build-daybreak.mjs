// A cylindrical dawn painted in short, dry strokes. The disc, boats and
// reflections live in the scene, not this plate. Run from the repository root.
import sharp from 'sharp';
import {random,tau} from '../js/park/art.mjs';
const W=4096,H=1024,rng=random(524193),pixels=Buffer.alloc(W*H*3);
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,q)=>a.map((v,i)=>v+(b[i]-v)*clamp(q));
function dab(x,y,color,opacity){
  if(y<0||y>=H)return;
  const k=3*(Math.floor(y)*W+(W+Math.floor(x))%W);
  for(let i=0;i<3;i++)pixels[k+i]=Math.min(255,Math.max(0,Math.round(pixels[k+i]+(color[i]-pixels[k+i])*opacity)));
}
function wash(x,y){
  const u=tau*x/W,s=y/780;
  const light=Math.pow(.5-.5*Math.cos(u-.15),7);
  const a=.045*Math.cos(8*u+3*s)+.019*Math.cos(15*u-8*s)+.04*Math.cos(4*u-12*s);
  let v=mix([38,79,125],[134,178,191],s*1.57+a);
  v=mix(v,[249,180,144],(s-.47+a)*1.63*(.34+.86*light));
  v=mix(v,[255,214,148],light*Math.exp(-((s-.886+a)**2)*100));
  return mix(v,[99,138,155],(s-.88)*7.7);
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++)dab(x,y,wash(x,y),1);
function stroke(x,y,length,width,tilt,col,amount){
  const skew=rng()*6,grain=Array.from({length:30},()=>.38+rng()*.62);
  for(let j=-length;j<=length;j++){
    const k=j/length,b=width*(1-k*k),yc=y+tilt*j+Math.sin(k*2)*skew*.32;
    for(let h=-b;h<b;h++)dab(x+j,yc+h,col,amount*grain[Math.floor(h+width)]*(.53+rng()*.47));
  }
}
for(let n=0;n<37000;n++){
  const x=W*rng(),y=rng()*804,a=.17*Math.sin(19*x*tau/W+y*.027)+.12*(rng()-.5);
  const ink=mix(wash(x,y),[[53,109,157],[255,233,173],[246,140,103],[122,157,187]][n%4],rng()*.47);
  stroke(x,y,5+rng()*38,1+rng()*5,a,ink,.52);
}
for(let n=0;n<112;n++){
  const x=rng()*W,y=318+423*rng(),size=40+120*rng(),tilt=rng()*.32-.17;
  const ink=mix(wash(x,y),[[58,97,139],[196,130,140],[255,219,152],[248,140,108]][n%4],.3+rng()*.38);
  for(let j=0;j<135;j++){
    const offset=(rng()-.5)*size*2;
    stroke(x+offset,y+offset*tilt+(rng()-.5)*size*(1-(offset/size)**2)*.37,4+rng()*31,rng()*3+.86,tilt,ink,.37);
  }
}
for(let x=0;x<W;x++){
  const u=x*tau/W,y=759+7*Math.sin(u*17)+6*Math.sin(u*31)+4*Math.sin(u*57);
  const a=14*rng()+(rng()<.035?rng()*51:0);
  for(let j=0;j<a+60;j++)dab(x,y-a+j,[51,102,126],.32+rng()*.22);
}
for(let n=0;n<21000;n++){
  const x=rng()*W,y=774+rng()*250;
  stroke(x,y,4+rng()*12,.5+rng()*1.3,.01,n%2?[234,167,122]:[78,120,152],.32);
}
for(let i=0;i<pixels.length;i+=3){
  const grain=(rng()-.5)*14;
  for(let j=0;j<3;j++)pixels[i+j]=Math.min(255,Math.max(0,pixels[i+j]+grain));
}
await sharp(pixels,{raw:{width:W,height:H,channels:3}}).webp({quality:86}).toFile('assets/sky-rouge.webp');
