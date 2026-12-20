import * as T from 'three';
import {basic,mesh,paint,tau} from './art.mjs';
import {projects} from './plan.mjs';

// One strip of engraved enamel per diorama. The master is unrolled once,
// then bent around the actual drums so the marks disappear around the rim.
function engrave(c,site){
  const line=(path,w=2.4)=>{c.lineWidth=w;c.stroke(new Path2D(path));};
  const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fill();};
  c.fillStyle='#103342';c.fillRect(-960,-48,1920,96);
  c.strokeStyle='#b17a4c';line('M-960 -42H960M-960 42H960',5);
  c.strokeStyle='#ffdb94';line('M-960 -35H960M-960 35H960',1.7);
  c.strokeStyle=site.color;c.fillStyle=site.color;c.lineJoin='round';c.lineCap='round';
  for(let i=-6;i<=6;i++){
    if(i===0)continue;
    c.save();c.translate(i*146,0);
    switch(site.id){
      case 'signal':
        line('M-73 20H-52C-37 20 -30 -31 -7 -25S13 -2 26 -8S40 -15 48 -14H73');dot(-8,-25,4);break;
      case 'pcb':
        line('M-73 -17H-30L-8 5H16M-73 17H-37L-14 28H46L58 17H73M73 -17H24L12 -28H-28');
        dot(16,5,5);dot(-28,-28,4);break;
      case 'knowledge':
        line('M-73 0H-54V-21Q-25 -29 0 -12Q25 -29 54 -21V0H73M-54 0V20Q-23 12 0 25V-12M0 25Q23 12 54 20V0');break;
      case 'clock':
        for(let j=-5;j<=5;j++){const x=13*j,h=j===0?23:j%3?6:12;line(`M${x} ${-h}v${2*h}`);}
        break;
      case 'drone':
        line('M-73 -14Q-55 -28 -37 -14T0 -14T37 -14T73 -14M-48 -8L-9 16H9L48 -8M-18 24L-11 12M18 24L11 12');dot(0,12,7);break;
      case 'laser':
        line('M-73 16L-16 1M16 -1L73 -16M-8 -23L8 23M-23 -7L23 7M-16 18L16 -18');dot(0,0,6);break;
      case 'ship':
        for(let k=-1;k<=1;k++)line(`M-73 ${k*15}q18 -19 36.5 0t36.5 0t36.5 0t36.5 0`);break;
      case 'culture':
        line('M-73 0L-36 -26L0 0L36 26L73 0L36 -26L0 0L-36 26ZM-36 0L0 -26L36 0L0 26Z');break;
      case 'piano':
        for(let j=0;j<7;j++){
          c.fillRect(-72+j*20.86,-22,17,44);
          if(![2,6].includes(j)){c.save();c.fillStyle='#13303c';c.fillRect(-59+j*20.86,-22,10,26);c.restore();}
        }break;
      case 'web':
        line('M-73 7H-26L-8 23L34 -23L-51 -7L-26 7L34 -23M30 7H73');break;
    }
    c.restore();
  }
  c.fillStyle='#ffdc94';c.strokeStyle=c.fillStyle;
  line('M-70 0L-44 -26H44L70 0L44 26H-44Z');
  c.font='bold 39px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(site.number,0,-2);
  dot(-44,0,4);dot(44,0,4);
}
export function enamelBands(){
  const atlas=basic(paint(1920,960,c=>{
    c.translate(960,48);
    for(const site of projects){engrave(c,site);c.translate(0,96);}
  }));
  return (g,site)=>{
    const shape=new T.CylinderGeometry(2.331,2.331,.359,72,1,true,-Math.PI/2,Math.PI);
    const uv=shape.attributes.uv,row=projects.indexOf(site);
    for(let i=0;i<uv.count;i++)uv.setY(i,1-(row+1-uv.getY(i))/10);
    return mesh(g,shape,atlas,0,.258,0);
  };
}
