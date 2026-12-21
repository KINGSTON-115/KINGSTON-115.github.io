// The routes are linear, the rooms aren't. A beacon names the next object,
// not a barrier: the player can walk straight past it in either direction.
export const excursions=[
  {id:'crater',name:['风筝旧巷','Kite Alley'],ink:'#ffb353',gate:[-3.9,-3.7],view:[10,.19],
    points:[[-2.42,4.2],[2.42,-1.7],[0,-7.8]],
    steps:[['点亮檐灯','Light the eaves'],['点亮窗灯','Light the window'],['松开风筝线','Release the kite']],
    stamp:['纸鸢','Kite']},
  {id:'laurel',name:['桂下月泉','Moonwell'],ink:'#65ecff',gate:[0,-1.52],view:[11,.185],
    points:[[-5.5,1],[5.5,1],[0,5.8]],
    steps:[['唤醒左泉','Wake the west spring'],['唤醒右泉','Wake the east spring'],['汇成月泉','Join the streams']],
    stamp:['月泉','Spring']},
  {id:'boulevard',name:['火星航务厅','Mars Terminal'],ink:'#ff87a2',gate:[0,-6],view:[12,.24],
    points:[[-6.5,-.7],[6.5,-.7],[0,5.85]],
    steps:[['接通地球','Link Earth'],['接入月球','Link the Moon'],['投映航线','Project the route']],
    stamp:['星轨','Orbit']},
];
export const excursion=s=>s?.land&&excursions.find(e=>e.id===s.course);
export const inside=s=>s?.step!==undefined;
export function overlook(e){return {x:0,z:e.view[0],angle:0,pitch:e.view[1]};}
export function walkInterior(s,x,z){
  const e=excursion(s);if(!e)return false;
  if(e.id==='crater'){if(Math.abs(x)>2.56||z< -11||z>12)return false;}
  else{
    const r=Math.hypot(x,z),moon=e.id==='laurel';
    if(r>(moon?12.2:13.1)||r<(moon?2.3:3.12))return false;
  }
  return e.points.every(([a,b])=>Math.hypot(x-a,z-b)>.73);
}
export function focus(s,p){
  const e=excursion(s);if(!e)return;
  const [x,z]=inside(s)?e.points[Math.min(s.step,2)]:e.gate;
  const d=Math.hypot(x-p.x,z-p.z);
  return {x,z,d,close:d<=2.85,angle:Math.atan2(x-p.x,p.z-z)};
}
export function stepInside(s,p,step=0){
  s.outside={x:p.x,z:p.z,angle:p.angle,pitch:p.pitch};s.step=step;
  Object.assign(p,overlook(excursion(s)));
}
// G (also the touchable compass) is an optional short cut to a good viewing
// position. It never collects a stamp or plays the interaction on its own.
export function follow(s,p){
  const f=focus(s,p);if(!f)return;
  if(s.step===3){Object.assign(p,overlook(excursion(s)));return;}
  const dx=inside(s)?Math.sign(f.x)*1.2:0;
  Object.assign(p,{x:f.x-dx,z:f.z+(dx?1.9:2.35),angle:Math.atan2(dx,1.9),pitch:s.step===2?.26:-.08});
}
export function explore(sea,p,key,time){
  const s=sea.ship,e=excursion(s);
  if(!e)return;
  if(key==='G'){follow(s,p);return 'move';}
  if(!inside(s)){
    if(key!=='E'||!focus(s,p).close)return;
    stepInside(s,p);return 'move';
  }
  if(key==='Q'){
    Object.assign(p,s.outside);delete s.outside;delete s.step;delete s.pulse;return 'move';
  }
  if(key==='R'){Object.assign(p,overlook(e));return 'move';}
  if(key==='E'){
    if(s.step<3&&!focus(s,p).close){follow(s,p);return 'move';}
    s.pulse=time;
    if(s.step===3)return 'replay';
    if(++s.step===3){(sea.stamps??=new Set()).add(e.id);return 'stamp';}
    return 'lit';
  }
}
