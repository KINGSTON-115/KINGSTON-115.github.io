// Two woodblocks for the fourth journey. The same curved cuts that start at
// the foot of the wave narrow to threads at the lip and break into spray.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { n,many,rect,dot,fill,ink,line,group,wash,defs,random,birds,pine } from './print-ink.mjs';
const r=random(5105),{sin,cos,PI}=Math;
const card='#fff1cd',navy='#133250';
function cloud(x,y,w,h){
  let d='M-210 0L-144 -6Q-140 -20 -119 -15Q-104 -46 -71 -38C-45 -114 39 -96 61 -52Q112 -59 115 -25Q157 -35 171 -7L225 -3Z';
  let a=fill(d,'#f9d5a9')+ink(d,card,3);
  for(let j=1;j<4;j++)a+=group(`scale(${1-.068*j})`,ink(d,card,1.8));
  a+=many(9,()=>{const y=r(1,21);return line(r(-250,-100),y,r(70,292),y,card,r(1,5));});
  return group(`translate(${x} ${y}) scale(${w} ${h})`,a,.87);
}
function fuji(){
  // Asymmetrical, flat-topped summit. All the chisel marks fan out from it.
  const outline='M-553 252Q-305 206 -178 135L-137 114L-112 97L-94 84L-80 72L-69 66L-44 36L-35 24L-27 15L-22 5L-16 2L-11 5L-4 0L3 1L8 4L15 1L24 4L34 19L45 28L50 39L62 48L83 69L97 89L111 101Q229 192 530 256Z';
  let a=`<defs><clipPath id="peak"><path d="${outline}"/></clipPath>${wash('rock',['#d94b29','#c34c36','#93393a','#403455','#26405a'])}</defs>`;
  a+=fill(outline,'url(#rock)')+'<g clip-path="url(#peak)">';
  a+=fill('M-4 -2Q66 139 462 271H547L40 -22Z','#642d3d',.68);
  a+=many(490,()=>{
    const i=r(-1,1),b=i*80+7,dx=i*r(174,586),y=r(60,262);
    return fill(`M${b} ${y*.18}Q${i*107} 151 ${dx} 248L${dx+r(-48,34)} 249Q${i*125} 151 ${b} ${y*.18}`,r()<.4?'#ffab57':'#461f37',r(.045,.36));
  });
  a+=fill('M-156 86L-89 74L-116 97L-52 50L-72 74L-44 53L-52 69L-38 58L-63 98L-26 49L-30 65L-9 31L-13 60L-5 50L-6 79L6 45L10 50L12 32L36 72L28 48L61 83L49 56L86 85L76 67L149 137L129 34L41 -14L-113 -22Z','#ffefcd');
  a+=many(105,()=>{
    const j=r(-1,1),x=j*28,y=r(2,62),dx=j*y*r(.6,1.65);
    return fill(`M${x} 9l${dx} ${y}l${r(1,7)} 1Z`,r()<.68?'#465176':card,r(.18,.84));
  });
  a+='</g>'+ink(outline,'#662b32',1.65);
  return group('translate(2418 568)',a);
}
function sky(){
  let a=defs+`<defs>${wash('wash',['#102d54','#184371','#2b6588','#6da4b5','#efcda6','#ffc08d','#e6b487'])}</defs>`+rect(0,0,4096,1024,'url(#wash)');
  a+=many(4100,()=>{const x=r(0,4096),y=r(80,814);return line(x,y,x+r(2,116),y+r(-.5,.5),r()<.5?card:navy,r(.4,1.85),r(.02,.16));});
  for(let j=0;j<6;j++)for(let i=0;i<12;i++){
    const x=330*i+r(0,300),y=j*61+r(282,358);
    if(x>1870&&x<2380&&y>478)continue;
    a+=cloud(x,y,r(.38,1.27),r(.19,.65));
  }
  a+=fuji();
  for(let j=0;j<3;j++){
    const pts=Array.from({length:1025},(_,i)=>{
      const amp=1-.79*Math.exp(-(((i*4-2418)/288)**2));
      return [4*i,n(739+j*24-amp*(89-19*j)*(.48+.41*sin(i*PI/43+j)+.25*cos(i*PI/31-j)+.12*sin(i*PI/9+j))**2+r(-3,3))];
    });
    const shape=`M${pts.join(' ')}V1024H0Z`;
    a+=fill(shape,['#87606a','#495372','#243d54'][j],.82)+ink(shape,card,1.5,.65);
    a+=`<defs><clipPath id="ridge${j}"><path d="${shape}"/></clipPath></defs><g clip-path="url(#ridge${j})">`;
    for(const [x,y] of pts){
      if(r()<.38)a+=pine(x,y+3,r(5,19),'#203454');
      a+=line(x,y+1,x-r(5,64),y+r(13,41),navy,r(.8,3.4),.5);
    }
    a+=' </g>'+many(95,()=>{const x=r(0,4096),y=r(702,762)+j*15;return line(x,y,x+r(8,179),y,card,r(1,3),r(.25,.84));});
  }
  return a+many(11,i=>birds(i*380+51,r(455,659),r,6,.5,navy));
}
function wave(){
  let a='';
  // Nested paths run up the wave then back underneath the barrel.
  const colors=['#183855','#f5ebce','#518599','#224f76','#14355d','#327798','#5fadb1','#b1d0bf','#225278','#215576','#1a4269'];
  for(let i=0;i<=44;i++){
    const f=i/44,lip=665+f*77,ht=125+f*151;
    const d=`M0 ${824+170*f}C${343+223*f} ${643+221*f} ${313+181*f} ${ht-61} ${lip} ${ht}Q${907-72*f} ${ht+25} ${945-190*f} ${318-28*f}C${774-198*f} ${220-47*f} ${480-177*f} ${338-91*f} ${650-214*f} ${604+38*f}Q${797-81*f} ${834+142*f} 1320 850V1050H0Z`;
    a+=fill(d,colors[i%colors.length])+ink(d,navy,1.6);
  }
  for(let j=0;j<30;j++){
    const y=r(438,836),x=r(34,300);
    a+=ink(`M${x} 970Q${x+239} ${y} 499 420T715 252`,j%3?'#75a7ae':'#faf4ce',r(.7,3),r(.16,.54));
  }
  // Give the crest a fringe of hooked ivory fingers, then split each tip.
  function foam(x,y,angle,len,width,k){
    const f=`M0 ${-width*.48}Q${len*.52} ${-width*.6} ${len} ${width*.6}Q${len*.58} ${-width*.07} 0 ${width*.54}Z`;
    let s=group(`translate(${x} ${y}) rotate(${angle*180/PI})`,fill(f,card));
    const end=x+len*cos(angle)-width*.58*sin(angle),top=y+len*sin(angle)+width*.58*cos(angle);
    if(k>0){
      for(let i=-1;i<=1;i++)s+=foam(end-len*.35*cos(angle),top-len*.35*sin(angle)-width*.38,angle+.31+i*.53,len*r(.29,.56),width*.41,k-1);
    }else s+=dot(end,top,r(1,4.4),card);
    return s;
  }
  for(let i=0;i<95;i++){
    const t=i/94,theta=t*2.53-2.76,x=686+cos(theta)*231,y=359+sin(theta)*212;
    const size=r(11,42)*(t+.35);
    a+=dot(x,y,size,card)+foam(x,y,theta+1.05,r(44,140),size*1.5,2);
  }
  a+=many(1100,()=>{const a=r(-2.9,.6),d=r(169,388);return dot(686+cos(a)*d,368+sin(a)*d*.84,r(.6,4),card);});
  a+=many(160,()=>{const x=r(0,1320),y=800+54*sin(x/93)+r(-17,24);return dot(x,y,r(8,43),card);});
  return a;
}
for(const [id,w,h,art] of [['sky-fuji',4096,1024,sky()],['fuji-surf',1320,949,wave()]]){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${art}</svg>`;
  // Avoid allocating a full transparent layer for each engraved line.
  const marks=svg.replace(/(<(?:path|circle|ellipse) [^>]*? )opacity=/g,(_,path)=>path+(path.includes('stroke=')?'stroke-':'fill-')+'opacity=');
  const out=await sharp(Buffer.from(marks),{unlimited:true}).webp({quality:91,effort:6}).toFile(fileURLToPath(new URL(`../assets/${id}.webp`,import.meta.url)));
  console.log(id,out.size);
}
