import { advanceSky } from './almanac.mjs';
import { lakeside } from './plan.mjs';

// Linger in the long light; hurry through noon. This is a second clock,
// not a second park. The visitor's own forecast goes back on standing up.
const hours=[[0,5.4],[17,7.5],[35,13],[44,15],[54,17],[78,19.5],[96,22.5]];
export const dayLength=hours.at(-1)[0];
export function hourAt(seconds){
  for(let i=1;i<hours.length;i++){
    const [end,h]=hours[i], [start,from]=hours[i-1];
    if(seconds<end)return from+(h-from)*Math.max(0,seconds-start)/(end-start);
  }
  return hours.at(-1)[1];
}
export function verse(s){
  if(s.rain>.35)return 'lakeRain';
  if(s.bow>0&&s.hour<17)return 'lakeBow';
  if(s.hour<5||s.hour>=19.6)return 'lakeStars';
  if(s.hour<8)return 'lakeMist';
  if(s.hour<16)return 'lakeTrain';
  return s.hour<18.4?'lakeBoat':'lakeLights';
}
export function takeSeat(sky,reduced){
  const seat={...lakeside,phase:'lake',pitch:.109,angle:.138,call:-100};
  rewind(seat,sky,reduced);return seat;
}
function rewind(seat,sky,reduced){
  seat.saved??={...sky};seat.elapsed=0;seat.hold=reduced;
  sky.hour=hourAt(0);sky.choice='auto';sky.aim=sky.hour;sky.bow=0;
  advanceSky(sky,0,false,true);
}
export function stepDay(seat,sky,dt,reduced){
  if(seat.hold||reduced)return;
  seat.elapsed=Math.min(dayLength,seat.elapsed+dt);
  sky.hour=sky.aim=hourAt(seat.elapsed);
  if(seat.elapsed===dayLength)seat.hold=true;
}
export function dayAction(seat,reduced){
  if(!seat.saved||seat.elapsed===dayLength)return 'lakeReplay';
  return reduced?'lakeSkip':seat.hold?'lakeContinue':'lakeStill';
}
export function turnDay(seat,sky,reduced){
  if(!seat.saved||seat.elapsed===dayLength)rewind(seat,sky,reduced);
  else if(reduced){
    seat.elapsed=[17,32,40,47,62,75,96].find(s=>s>seat.elapsed);
    if(seat.elapsed>=62)sky.bow=0;
    sky.hour=sky.aim=hourAt(seat.elapsed);advanceSky(sky,0,false,true);
  }else seat.hold=!seat.hold;
}
export function restoreSky(seat,sky){if(seat?.saved)Object.assign(sky,seat.saved);}

// Follow a slender oval in the navigable channel outside the wheel. On the
// inward leg the nearer hull sweeps across the bench's view.
export function survey(t){
  const a=t*Math.PI/24+1.8,r=46.78+1.45*Math.cos(a),bearing=1.41+.50*Math.sin(a);
  const dr=-1.45*Math.sin(a),da=.5*Math.cos(a),s=Math.sin(bearing),c=Math.cos(bearing);
  return {x:r*s,z:-r*c,heading:Math.atan2(dr*s+r*c*da,-dr*c+r*s*da),speed:Math.hypot(dr,r*da)*Math.PI/24};
}
// The bell is just in front of the cat. Its light crosses the lake and
// writes the same single-stroke heart that joins two chapters on the site.
export function firefly(age){
  if(age<2.5){
    const u=Math.max(0,age/2.5),v=1-u;
    return {x:-1.04+3.8*u-2.8*u*u+1.89*u**3,
      y:.99*v**3+7.5*v*v*u+1.05*v*u*u+1.33*u**3,z:-2.26-2.8*u-8*u*u};
  }
  const a=(Math.min(1,(age-2.5)/3.2)*2-1)*Math.PI;
  return {x:1.85+2.68*Math.sin(a)**3,y:3.88+.15*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),z:-13.06+.85*Math.sin(a)};
}
// Each duckling follows the same track a moment later. Keep the inner pond
// clear of the survey lane, the print island and the piles of the pier.
export function brood(t,i){
  const a=(t-i*1.34)*Math.PI/14+2.31;
  const x=39.9+2.71*Math.cos(a),z=1.27+3.81*Math.sin(a);
  return {x,z,heading:Math.atan2(-2.71*Math.sin(a),3.81*Math.cos(a))};
}
