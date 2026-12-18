import * as T from 'three';
import {group,mesh,tau,workshop,sign,lights} from './art.mjs';
import {studio} from './plan.mjs';

// XI from the opposite side of the lake: a lantern room, a copper roof,
// and the brass dial that reappears on the other side of the door.
export function beacon(scene){
  const g=group(scene,studio.x,0,studio.z,-studio.angle),b=workshop(g);
  const copper='#b76032',brass='#f3b76e',teal='#144452',umber='#4f2830';
  for(const [r,h,y,col] of [[6.18,1,-.56,teal],[6.2,.08,-.067,brass],[6.11,.064,-.021,'#985332'],[3.85,.38,.14,umber],[3.68,5.27,2.88,'#a95336'],[3.83,.3,5.45,teal],[3.94,.14,5.65,brass],[3.42,1.19,6.19,teal],[1.84,.3,7.51,teal],[1.52,1.69,8.28,'!#ffcf73'],[1.89,.12,9.07,brass]])b.add('circle',col,0,y,0,r,h,r);
  b.add('cone',teal,0,6.88,0,4.38,2.63,4.38);b.add('cone',copper,0,9.86,0,2,1.56,2);
  b.add('post',brass,0,10.63,0,.077,1.86,.077);b.bulb(0,11.62,0,.18,3.2);
  for(let i=0;i<18;i++){
    const a=tau*i/18,s=Math.sin(a),c=Math.cos(a);
    b.add('post',teal,s*1.56,8.3,c*1.56,.072,1.6,.072);
    b.add('box',teal,s*3.61,2.82,c*3.61,.14,5.3,.18,a);
    if(i<2||i>16)continue;
    b.add('box',teal,s*3.69,2.52,c*3.69,1.01,2.87,.13,a);
    b.add('box','!#ffd186',s*3.76,2.52,c*3.76,.79,2.61,.061,a);
    for(const y of [2,3])b.add('box',umber,s*3.81,y,c*3.81,1.02,.084,.055,a);
    b.bulb(s*3.91,4.86,c*3.91,.079,1.49);
  }
  b.add('box',teal,0,1.67,3.68,2.72,3.46,.55);
  for(const side of [-1,1]){
    b.add('box',umber,side*.56,1.51,3.99,1.1,3,.088);
    b.add('box','!#ffc968',side*.56,2.04,4.04,.83,1.36,.05);
    b.add('box',brass,side*1.24,1.64,4.05,.086,3.31,.22);
    b.add('box',copper,side*.54,2.04,4.08,.05,1.38,.05);
    b.bulb(side*.18,1.11,4.12,.063,.63);
    b.add('post',teal,side*2.17,.43,4.05,.57,.86,.57);
    for(let j=0;j<8;j++)b.add('leaf',j%2?'#356c47':'#145556',side*2.17+.34*Math.sin(j*2.4),1.12+.116*j,4.07+.21*Math.cos(j*2.4),.46,.62,.46,j);
    b.bulb(side*1.67,2.93,3.65,.18,2.6);
  }
  sign(g,0,3.53,4.12,3.55,.74,(c,w,h)=>{
    c.fillStyle=teal;c.fillRect(0,0,w,h);c.strokeStyle=brass;c.lineWidth=6;c.strokeRect(7,7,w-14,h-14);
    c.fillStyle='#ffdc97';c.font='bold 62px Georgia';c.textAlign='center';c.fillText('XI    /    C H A R L E S',w/2,h*.64);
  });
  mesh(g,new T.TorusGeometry(.69,.074,8,48),new T.MeshBasicMaterial({color:0xf6aa59}),0,4.79,3.87);
  b.bulb(0,4.79,3.87,.52,4.16);b.finish();
  const lamp=lights(g,[[0,8.3,0,20,'#ff9135']]);
  return time=>{lamp.position.set(1.82*Math.sin(time*.54),0,1.82*Math.cos(time*.54));};
}
