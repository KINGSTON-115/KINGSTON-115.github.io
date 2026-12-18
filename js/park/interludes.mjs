// This clock only advances in play: reading the map or developing a print
// cannot cost a bite. The same phase drives the rod, the prompts and the fish.
export const skiff={x:-1.7,z:6,angle:.07,pitch:-.15};
export const seat={x:-4.55,z:4.56,angle:.74,pitch:-.065};
export const biteLength=1.85,leapLength=2.3;
export function sit(id,random=Math.random){
  if(id==='arles')return {...seat,phase:'listening',t:0};
  return {...skiff,phase:'waiting',t:0,bite:3.4+random()*2.7};
}
export function advanceSeat(s,dt,random=Math.random){
  s.t+=dt;
  if(s.phase==='waiting'&&s.t>=s.bite){s.phase='bite';s.t-=s.bite;return 'bite';}
  if(s.phase==='bite'&&s.t>=biteLength){
    s.phase='waiting';s.t=0;s.bite=2.7+random()*2.3;return 'missed';
  }
  if(s.phase==='caught'&&s.t>=leapLength){s.phase='lantern';s.t=0;}
}
export function pull(s){
  if(s.phase==='bite'){
    s.phase='caught';s.t=0;s.angle=skiff.angle;s.pitch=skiff.pitch;return true;
  }
  return false;
}
export function seatAction(id,s){
  if(!s)return id==='snow'?'cast':'sit';
  return {listening:'stand',waiting:'watchFloat',bite:'strike',caught:'',lantern:'follow'}[s.phase];
}
