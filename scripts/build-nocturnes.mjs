// Two original panoramic plates. Each spans one full turn, with the horizon
// at row 796. Run with node scripts/build-nocturnes.mjs from the repo root.
import sharp from 'sharp';
import {random} from '../js/park/art.mjs';
const W=4096,H=1024,tau=Math.PI*2,{sin,cos,floor}=Math;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const unit=x=>Math.min(1,Math.max(0,x));
function paper(seed){
  const rgb=Buffer.alloc(W*H*3),r=random(seed);
  function dot(x,y,ink,alpha=1){
    if(y<0||y>=H)return;
    let n=3*(floor(y)*W+(floor(x)+W)%W);
    for(let i=0;i<3;i++,n++)rgb[n]=Math.min(255,Math.max(0,rgb[n]*(1-alpha)+ink[i]*alpha));
  }
  // Tapered stroke with a broken edge and a ridge of raised paint.
  function draw(x,y,a,l,w,ink,alpha){
    const s=sin(a),c=cos(a);
    for(let j=-l;j<=l;j++){
      const h=w*(1-(j/l)**2),b=.8*sin(j*.15)+.6*r();
      for(let k=-h;k<h;k++)dot(x+c*j-s*(b+k),y+s*j+c*(b+k),ink,alpha*(k<1-h?.51:.86));
    }
  }
  async function save(id){
    for(let i=0;i<rgb.length;i+=3){
      const n=r()*13-6;for(let k=i;k<i+3;k++)rgb[k]=Math.max(0,Math.min(255,rgb[k]+n));
    }
    await sharp(rgb,{raw:{width:W,height:H,channels:3}}).webp({quality:91}).toFile(`assets/sky-${id}.webp`);
  }
  return {r,dot,draw,save};
}
async function river(){
  const {r,dot,draw,save}=paper(5371);
  const silk=[251,246,229],indigo=[27,58,72];
  for(let y=0;y<H;y++){
    const color=mix([126,161,174],silk,unit(y/573));
    for(let x=0;x<W;x++)dot(x,y,color,.99);
  }
  // Vermilion seal of the sun, broken by thin veils of cloud.
  for(let y=-63;y<64;y++)for(let x=-63;x<64;x++){
    const edge=unit((61-Math.hypot(x,y))*1.8+r());
    dot(2390+x,563+y,[221,73+18*sin(y*.025),43],edge*(.91-.19*cos(.062*y)));
  }
  for(let i=0;i<460;i++)draw(r()*W,533+r()*234,0,14+floor(r()*125),r()*3,silk,.08+r()*.35);
  for(let k=0;k<5;k++){
    const peaks=Array.from({length:26},(_,i)=>[i*W/26+r()*140,r()*174+92,44+r()*87]);
    const hill=x=>{
      let h=0;
      for(const [cx,height,w] of peaks){const d=Math.min(Math.abs(x-cx),W-Math.abs(x-cx));h=Math.max(h,height*Math.exp(-((d/w)**1.6)));}
      const a=x*tau/W;
      const detail=8*cos(83*a+k)+6*sin(155*a-3*k)+3*sin(476*a)+2*cos(1003*a+k);
      // A stretch of blank paper behind the boat.
      const open=unit(Math.abs(x-2390)/340);
      return 737+k*14-h*(1-k*.15)*(.17+open*.83)+detail;
    };
    const ridge=Array.from({length:W},(_,x)=>hill(x));
    for(let x=0;x<W;x++){
      const top=ridge[x],rock=sin(x*.061)+.5*sin(x*.12)+.3*sin(.45*x);
      for(let y=floor(top);y<824;y++){
        const fold=.53+.27*sin(.14*x+.03*y+rock)+.14*cos(.42*x+.19*y);
        const fog=unit((y-top)/125),shade=unit((y-top)/17);
        dot(x,y,mix(indigo,silk,.2+.77*fog),(.34+.13*k)*(.48+.52*fold)*(.35+.65*shade));
      }
      if(r()<.53)draw(x,top+12+r()*29,1.75+rock*.44,4+floor(r()*36),.8+r()*1.3,indigo,.05+r()*.24);
      if(k>1&&r()<.16){
        const h=2+r()**3*17;
        for(let j=0;j<h;j++)draw(x,top-j+4,-.2,floor(1+.31*(h-j)*r()),1,indigo,.16+.2*r());
      }
    }
    for(let i=0;i<1200;i++)draw(r()*W,657+22*k+r()*92,-.02,10+floor(91*r()),1+r()*6,silk,.08+r()*.24);
  }
  await save('snow');
}
async function terrace(){
  const {r,dot,draw,save}=paper(6178);
  const blue=[13,29,87],azure=[32,92,173],lemon=[255,217,90],cream=[255,254,197];
  function field(x,y){
    const u=x*tau/W,a=sin(8*u+.014*y)+.44*cos(17*u-.042*y)+.25*sin(.09*y+24*u);
    return mix(mix(blue,azure,unit(y/810+a*.16)),[111,178,177],unit(.23*a+(y-553)/430));
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)dot(x,y,field(x,y));
  for(let i=0;i<102000;i++){
    const x=r()*W,y=r()*H,u=x*tau/W;
    draw(x,y,.27*sin(15*u+.024*y)+.16*cos(.074*y+8*u),4+floor(r()*20),.8+r()*3,mix(field(x,y),r()<.6?[116,186,201]:[2,12,59],r()**3*.8),.84);
  }
  const stars=[[2056,532,21],[2230,459,18],[2337,609,13],[1870,361,23],[1930,585,11]];
  for(let i=0;i<131;i++){
    const x=r()*W,y=120+r()*610,rad=3+r()**3*17;
    if(stars.every(([a,b,s])=>Math.hypot(x-a,y-b)>3*(rad+s)))stars.push([x,y,rad]);
  }
  for(const [x,y,size] of stars){
    for(let i=0;i<size*36;i++){
      const a=r()*tau,d=r()*4.3+.33;
      const ink=d<1?cream:d<1.6?lemon:d<2.6?[93,179,183]:[152,198,203];
      draw(x+size*d*cos(a),y+size*d*sin(a),a+1.69,2+floor(r()*size*.64),1+r()*2.5,ink,.9-.17*d);
    }
    for(let j=-size*.66;j<size*.66;j++)draw(x,y+j,.1,Math.ceil(Math.sqrt((size*.68)**2-j*j)),1,cream,.95);
  }
  await save('arles');
}
await river();await terrace();
