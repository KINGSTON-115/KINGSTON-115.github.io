// Two full-turn skies, drawn from short, curved strokes on a coloured ground.
// Every stroke wraps horizontally. The panorama shader reads y=.777 at eye level.
import sharp from 'sharp';
import { random } from '../js/park/art.mjs';
const {sin,cos,PI,floor}=Math;
const W=4096,H=1024,r=random(1981);
for(const garden of [true,false]){
  const pixels=Buffer.alloc(W*H*3);
  const palette=garden?[[67,121,178],[113,180,207],[188,213,221],[255,219,180],[124,163,139]]:
    [[11,26,61],[15,47,101],[22,76,142],[92,159,189],[248,199,93]];
  const hill=(x,b)=>696+b*37+24*sin(.0092*x+b*7)+15*cos(.01687*x-b*2)+22*sin(x*.0046);
  function ink(x,y){
    const s=x*.001534,fluff=sin(s*11+y*.042)+.4*cos(s*26+y*.07)+sin(y*.028-s*4)+.2*sin(y*.18+s*45);
    const v=Math.min(3.99,Math.max(0,y/213+.06*fluff)),k=floor(v);
    let col=palette[k].map((c,i)=>c+(palette[k+1][i]-c)*(v-k));
    const l=garden?Math.max(0,fluff-.53)*Math.max(0,1-Math.abs(y-516)/245)*.58:Math.max(0,fluff-.8)*.28;
    col=col.map((c,i)=>c+([255,246,219][i]-c)*l);
    for(let i=0;i<3;i++)if(y>hill(x,i))col=(garden?[[110,153,154],[74,130,119],[45,97,106]]:[[74,126,123],[76,114,88],[226,156,48]])[i];
    return col;
  }
  function dab(x,y,a,len,h,col,o){
    for(let j=-len;j<=len;j++){
      const dy=Math.round(y+j*a+sin(j*.09)*.89),px=(Math.round(x+j)+W)%W;
      const rad=h*(1-(j/len)**2);
      for(let k=-floor(rad);k<=rad;k++){
        const n=((dy+k)*W+px)*3;if(n<0||n>=pixels.length)continue;
        for(let i=0;i<3;i++)pixels[n+i]=Math.min(255,Math.max(0,pixels[n+i]*(1-o)+(col[i]+(k===-floor(rad)?16:0))*o));
      }
    }
  }
  for(let y=0;y<H;y+=5)for(let x=0;x<W;x+=10)dab(x,y,0,12,7,ink(x,y),1);
  for(let i=0;i<122000;i++){
    const x=r()*W,y=r()*H,s=x*2*PI/W,light=r()**4*68-14;
    const a=.32*sin(s*8+y*.033)+.18*cos(y*.056-s*11)+r()*.15-.07;
    dab(x,y,a,Math.floor(4+r()*(garden?17:34)),.6+r()*3,ink(x,y).map(v=>v+light),.36+r()*.48);
  }
  if(!garden)for(let i=0;i<36;i++){
    const x=1980+320*r(),y=486+Math.sin(x*.025)*37+90*r(),size=4+r()**2*15;
    for(const side of [-1,1])for(let j=0;j<size;j++)dab(x+j*side,y-Math.sin(j/size*2.45)*size*.54,0,2,2-j/size,[18,28,45],.97);
  }
  for(let i=0;i<pixels.length;i++)pixels[i]=Math.min(255,Math.max(0,pixels[i]+r()*11-5));
  await sharp(pixels,{raw:{width:W,height:H,channels:3}}).webp({quality:89}).toFile(`assets/sky-${garden?'garden':'gold'}.webp`);
}
