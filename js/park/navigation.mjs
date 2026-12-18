// The three kites form the handle. The waiting launch and the three sampling
// floats close the bowl. Map, camera, pilot and scenery share these bearings.
export const course=[
  [-38,54,14],[-17,24,19],[-12,-11,12],[-14,-44,5],
  [27,-35,0],[41,-75,0],[-18,-89,0]
].map(([x,z,y],i)=>({x,z,y,key:'bearing'+i}));
export const mooring=course[3],radius=111;
const buoys=course.slice(4);
export const islets=[[-70,32,15],[5,54,13],[66,7,18],[-69,-46,17],[78,-71,13],[-4,95,8]];
export const launchSite={x:-38,z:91,angle:0,pitch:0};
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export function ease(t){t=clamp(t,0,1);return t*t*(3-2*t);}
export const range=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
export const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function castOff(){
  return {count:0,y:14,speed:0,bank:0,auto:false,first:false,age:0,change:0,scan:0,
    wake:[],samples:[],line:[],chime:0,whale:null,night:0};
}
export const afloat=v=>v.count>=4;
export const busy=v=>!!(v.change||v.scan);
export function closeBy(v,p){return v.count>=3&&v.count<7&&range(p,course[v.count])<6.6;}
export function helm(v,p){
  if(busy(v))return '';
  if(v.count===7)return v.age-v.whale.start>=5.5?'singAgain':'';
  if(closeBy(v,p))return afloat(v)?'soundWater':'passChart';
  return v.auto?'takeHelm':afloat(v)?'autoSail':'followWind';
}
function sing(v,p){
  v.whale={x:p.x,z:p.z,angle:p.angle,start:v.age};
  p.pitch=0;v.first=false;
}
export function signal(v,p,reduced=false){
  if(busy(v))return;
  if(v.count===7){if(helm(v,p))sing(v,p);return;}
  if(!closeBy(v,p)){v.auto=!v.auto;return;}
  v.auto=false;v.speed=v.bank=0;
  if(!afloat(v)){
    v.change=.001;v.first=false;
    v.from={...p,y:v.y};
  }else {v.scan=.001;v.scanAngle=p.angle;}
  if(reduced)advanceVoyage(v,p,0,0,0,0,true);
}
// Keep the chase eye out of the little islands too, even when reversing.
export function clearShore(p,margin){
  for(const [x,z,r] of islets){
    const d=Math.hypot(p.x-x,p.z-z);
    if(d<r+margin){const a=Math.atan2(p.z-z,p.x-x);p.x=x+(r+margin)*Math.cos(a);p.z=z+(r+margin)*Math.sin(a);}
  }
}
// Bias the desired bearing toward the nearer tangent of the first island
// on the line of sight. Recompute from the actual position after each turn.
function pilot(p,goal,d){
  const direct=bearing(p,goal);
  let aim=direct,nearest=d;
  for(const [x,z,r] of islets){
    const q={x,z},a=bearing(p,q),l=range(p,q),offset=turn(direct-a),along=l*Math.cos(offset);
    if(along<=0||along>=nearest||Math.abs(l*Math.sin(offset))>=r+3)continue;
    nearest=along;
    aim=a+(offset<0?-1:1)*(Math.asin(Math.min(1,(r+3)/l))+.062);
  }
  return turn(aim-p.angle);
}
function note(v,p){
  v.count++;v.chime=v.age;
  if(v.count===7)sing(v,p);
}
export function advanceVoyage(v,p,dt,steer,throttle,lift,reduced){
  v.age+=dt;
  const boat=afloat(v),goal=course[v.count];
  const night=v.count===7?1:v.count*.096;
  v.night=reduced?night:v.night+(night-v.night)*(1-Math.exp(-dt*.87));
  if(v.change){
    v.change=reduced?1:Math.min(1,v.change+dt/3.8);
    const q=v.from,k=ease(v.change),angle=bearing(mooring,course[4]);
    p.x=q.x+(mooring.x-q.x)*k;p.z=q.z+(mooring.z-q.z)*k;
    p.angle=q.angle+turn(angle-q.angle)*k;p.pitch=q.pitch*(1-k);
    v.y=q.y+(3.4-q.y)*k;
    if(k===1){v.change=0;v.y=0;note(v,p);}
    return;
  }
  if(v.scan){
    v.scan=reduced?1:Math.min(1,v.scan+dt/2.35);
    if(v.count===6)p.angle=v.scanAngle+turn(-1.285-v.scanAngle)*ease(v.scan);
    if(v.scan===1){
      // Fictional samples depend on where the vessel actually stopped.
      v.samples.push({ph:(7.2+.36*Math.sin(p.x*.13+p.z*.04)).toFixed(2),ntu:(3+1.8*Math.cos(p.z*.16)).toFixed(1)});
      v.scan=0;note(v,p);
    }
    return;
  }
  if(Math.abs(steer)>.09||Math.abs(throttle)>.09||lift)v.auto=false;
  const d=goal?range(p,goal):Infinity;
  if(v.auto){
    const delta=pilot(p,goal,d);
    steer=clamp(delta*2.7,-1,1);throttle=Math.max(0,Math.cos(delta))*clamp(d/10,.38,1);
    if(!boat&&v.count<3&&d<9&&Math.abs(goal.y-v.y)>4)throttle=0;
    p.pitch*=Math.exp(-4*dt);
  }
  const yaw=clamp(steer,-1,1)*(boat?1.54:1.88);
  p.angle+=dt*yaw;
  v.bank+=(yaw-v.bank)*(1-Math.exp(-dt*5));
  if(!boat){
    const assist=goal&&v.auto?clamp((goal.y-v.y)*1.5,-6,6):0;
    v.y=clamp(v.y+dt*(lift?clamp(lift,-1,1)*9:assist),3.4,38);
  }
  const pace=boat?9.6:14.5;
  v.speed+=(clamp(throttle,-.6,1)*pace-v.speed)*(1-Math.exp(-dt*(boat?3.2:5)));
  p.x+=Math.sin(p.angle)*dt*v.speed;p.z-=Math.cos(p.angle)*dt*v.speed;
  const edge=Math.hypot(p.x,p.z);
  if(edge>radius){p.x*=radius/edge;p.z*=radius/edge;}
  clearShore(p,2.2);
  if(boat)for(const buoy of buoys){
    if(range(p,buoy)>=2.18)continue;
    const a=bearing(buoy,p);p.x=buoy.x+2.18*Math.sin(a);p.z=buoy.z-2.18*Math.cos(a);
  }
  if(goal&&(!v.line.length||range(p,v.line.at(-1))>1.4)){
    v.line.push({x:p.x,z:p.z,boat});
    // A long detour should not erase the launch or grow the chart forever.
    if(v.line.length>640)v.line=v.line.filter((_,i)=>i%2===0);
  }
  if(boat){
    const q=v.wake[0];
    if(!q||v.age-q.age>.045){
      v.wake.unshift({x:p.x,z:p.z,angle:p.angle,age:v.age,speed:v.speed});
      if(v.wake.length>52)v.wake.pop();
    }
  }
  if(!goal)return;
  const now=range(p,goal);
  if(v.count<3&&now<5.5&&Math.abs(v.y-goal.y)<5.5)note(v,p);
  else if(v.count>=3&&now<5.3&&d>=5.3){v.auto=false;v.speed=0;}
}
