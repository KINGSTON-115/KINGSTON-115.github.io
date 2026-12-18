import {signature} from './postcard.mjs';
import {random,tau} from './art.mjs';

// Intaglio of the west beacon. Draw at print size rather than enlarge the HUD.
export function callingCard(t){
  const sheet=document.createElement('canvas');sheet.width=1920;sheet.height=1080;
  const c=sheet.getContext('2d'),gold='#f6bf75',milk='#ffe6b0',rand=random(1979);
  const sky=c.createLinearGradient(0,70,0,1080);
  sky.addColorStop(0,'#0a1a31');sky.addColorStop(.62,'#164755');sky.addColorStop(1,'#102233');
  c.fillStyle=sky;c.fillRect(0,0,1920,1080);
  const path=(d,fill,stroke,width=2)=>{
    const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  };
  const ring=(x,y,r,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();};
  const type=(text,x,y,size,color=milk,font='monospace')=>{c.fillStyle=color;c.font=`${size}px ${font}`;c.fillText(text,x,y,927);};
  for(let i=0;i<620;i++){
    const x=900+rand()*960,y=68+rand()*821;
    c.fillStyle=rand()<.18?gold:'#c3f7ecad';c.fillRect(x,y,rand()*3,rand()*4);
  }
  for(const r of [217,286,312,323])ring(1430,434,r,'#dfa950a6',2);
  for(let i=0;i<120;i++){
    c.save();c.translate(1430,434);c.rotate(i*tau/120);c.fillStyle=gold;c.fillRect(-1,287,2,i%5?7:22);c.restore();
  }
  path('M1430 433L1000 248L1065 404ZM1430 433L1842 315L1842 393Z','#f3b85735');
  path('M1325 780L1351 529H1330V504H1379V408H1481V504H1530V529H1509L1535 780Z','#0d2034',gold,5);
  path('M1350 405L1430 333L1510 405ZM1379 408V504H1481V408M1430 333V276',null,gold,6);
  for(let i=-1;i<2;i++)path(`M${1398+i*34} 420h27v73h-27Z`,milk);
  for(let i=0;i<19;i++)path(`M${1355-i} ${541+i*12}h${150+i*2}`,null,'#daa5658c');
  path('M1397 781V693A33 33 0 0 1 1463 693V781Z','#e1934d',gold,4);
  for(let i=0;i<5;i++){
    const y=771+i*31;
    path(`M1050 ${y}q55 -32 110 0t110 0t110 0t110 0t110 0t110 0t110 0v172h-770Z`,sky);
    path(`M1050 ${y}q55 -32 110 0t110 0t110 0t110 0t110 0t110 0t110 0`,null,i%2?'#95c5bb':gold,3);
  }
  for(const i of [37,49]){c.strokeStyle=gold;c.lineWidth=i===37?3:1;c.strokeRect(i,i,1920-2*i,1080-2*i);}
  type('X I    /    L U M E N   P A R K                     ✦',123,158,30,gold);
  c.save();c.translate(105,208);c.scale(3.64,3.64);c.strokeStyle=milk;c.lineCap='round';signature(c);c.restore();
  type(t('game.practice'),127,572,47,milk,'"Microsoft YaHei", system-ui');
  path('M130 650H926',null,gold);
  for(const [i,[label,link]] of [['MAIL','charlesleon115@gmail.com'],['TELEGRAM','@charlesleon115'],['GITHUB','KINGSTON-115']].entries()){
    type(label,129,740+i*72,30,gold);type(link,336,740+i*72,36);
  }
  type('K I N G S T O N - 1 1 5 . G I T H U B . I O',1094,969,26,gold);
  return sheet.toDataURL('image/jpeg',.96);
}
