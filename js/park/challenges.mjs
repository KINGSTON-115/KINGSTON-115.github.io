// Simulation only. Distances are measured along the ribbon and the flight line,
// so a slow frame cannot skip a gate. Both faces of the ribbon make one run.
import {resetCar,drive} from './control-loop.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const lap=640, finish=lap*2, rings=24, rounds=6;
export const rivalTime=51.5;
// A rolling start: the pace car gives up its initial ten metre lead over the first bend.
export const rivalAt=time=>time*finish/rivalTime+Math.max(0,10-time*3);
export const gates=Array.from({length:40},(_,i)=>({
  at:32*i+24, x:[0,3,3,-3,-3,0,3,0,-3,0,3,0,-3,3,-3,3][i%16],
  hazard:i%4===3 || i%7===5,
}));
// The path is a closed oval. The moving local frame keeps left/right intuitive
// even as the paper plane circles the two ends of the wheat field.
export function flightFrame(d){
  const a=d*Math.PI*4/480;
  return {x:Math.sin(a)*32,z:Math.cos(a)*46,heading:Math.atan2(32*Math.cos(a),46*Math.sin(a))};
}
export const hoops=Array.from({length:rings},(_,i)=>({at:20*i+16,
  x:5*Math.sin(i*1.04), y:10+3.2*Math.sin(i*1.41),
}));
export function contest(id,random=Math.random,gains){
  const notes=[];
  if(id==='garden')for(let i=0;i<rounds+2;i++){
    const n=Math.floor(random()*4);notes.push(n===notes[i-1]?(n+1)%4:n);
  }
  const c={id,phase:'ready',time:0,d:0,x:0,y:10,bank:0,score:0,chain:0,hits:0,next:0,
    speed:19,boost:0,energy:1,slow:0,flash:0,notes,round:0,hearts:3,cursor:0,beat:0,key:-1};
  if(id==='lab')resetCar(c,gains);
  return c;
}
function display(c,key){c.key=key;c.flash=.39;}
export function inputNote(c,key){
  if(c.phase!=='play'||!c.listen)return false;
  display(c,key);
  if(key!==c.notes[c.cursor]){
    c.hearts--;c.bad=true;
    if(!c.hearts)c.phase='done';
  }else if(++c.cursor===c.round+3){
    c.score+=100*(++c.round)+25*c.hearts;
    if(c.round===rounds)c.phase='done';
  }else return true;
  c.listen=false;c.cursor=0;c.beat=-.8;
  return true;
}
export function turbo(c){
  if(c.id==='orbit'&&c.phase==='play'&&!c.boost&&c.energy){c.boost=2.2;c.energy--;}
}
export function tick(c,dt,dx=0,dy=0){
  if(c.phase!=='play')return;
  if(c.id==='lab')return drive(c,dt);
  c.time+=dt;c.flash=Math.max(0,c.flash-dt);
  if(c.id==='garden'){
    if(c.listen)return;
    c.beat+=dt;
    if(c.beat>=(.74-.045*c.round)){
      c.beat=0;c.bad=false;
      if(c.cursor===c.round+3){c.listen=true;c.cursor=0;return;}
      const n=c.notes[c.cursor++];display(c,n);return n;
    }
    return;
  }
  dx=clamp(dx,-1,1);dy=clamp(dy,-1,1);
  c.bank+=(dx-c.bank)*(1-Math.exp(-8*dt));
  const race=c.id==='orbit',limit=race?4.35:8;
  c.x=clamp(c.x+dx*dt*(race?9:10),-limit,limit);
  if(!race)c.y=clamp(c.y+dy*dt*8,5,15);
  c.boost=Math.max(0,c.boost-dt);c.slow=Math.max(0,c.slow-dt);
  const target=c.slow?10:(c.boost?34:21)+dy*2-(Math.abs(c.x)>4.14?5:0);
  c.speed=race?c.speed+(target-c.speed)*(1-Math.exp(-4*dt)):8+.11*c.next;
  c.d+=c.speed*dt;
  const gate=(race?gates:hoops)[c.next];
  if(gate && c.d>=gate.at){
    const hit=race?Math.abs(gate.x-c.x)<1.68:Math.hypot(gate.x-c.x,gate.y-c.y)<2.54;
    c.next++;
    if(gate.hazard){
      if(hit){c.boost=0;c.speed=8;c.slow=1.38;c.chain=0;c.flash=.54;c.bad=true;}
    }else{
      c.flash=.48;c.bad=!hit;
      if(hit){c.hits++;c.score+=100+25*Math.min(8,c.chain++);if(race)c.energy=Math.min(3,c.energy+1);}
      else c.chain=0;
    }
  }
  const end=race?finish:480;
  if(c.d>=end){c.time-=(c.d-end)/c.speed;c.d=end;c.flash=c.boost=0;c.phase='done';}
}
