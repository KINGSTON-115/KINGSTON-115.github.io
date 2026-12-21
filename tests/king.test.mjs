import test from 'node:test';
import assert from 'node:assert/strict';
import {ensemble} from '../js/ensemble.mjs';
import {again} from '../js/park/again.mjs';
import {soaring} from '../js/park/soaring.mjs';
import {rainbow,strand,safeWater} from '../js/park/promise.mjs';
import {advance} from '../js/park/plan.mjs';
import {bookmark,placeName,validateEntry} from '../js/park/bindings.mjs';
import {ports,embark,helm,walkShip,nearKing,captain,bridgePose,travelTime,crossing,crystalPath,iceWalls} from '../js/park/king-route.mjs';

test('the seven-stop circuit always comes home with a walkable pose',()=>{
  const room={},sea=rainbow(room,0),p={...strand};
  assert.equal(nearKing(p),false);
  advance(p,4,-12,safeWater);assert.ok(nearKing(p));
  embark(sea,p);assert.deepEqual(p,bridgePose);
  assert.equal(ports.length,7);
  for(const port of ports){
    assert.equal(sea.ship.course,port.id);assert.ok(walkShip(sea.ship,p.x,p.z));
    helm(sea,p,'E',0,false);
    assert.equal(travelTime(sea,p,crossing-.1,false),false);
    helm(sea,p,'C',0,false);assert.equal(sea.ship.course,port.id);
    assert.equal(travelTime(sea,p,.11,false),true);
    assert.ok(sea.ship.land&&walkShip(sea.ship,p.x,p.z));
    const old={...p};advance(p,.2,-.8,(x,z)=>walkShip(sea.ship,x,z));assert.notDeepEqual(p,old);
    helm(sea,p,'E',42,false);assert.equal(sea.ship.effect,42);
    helm(sea,p,'R',44,false);assert.deepEqual(p,old);
    helm(sea,p,'Q',44,false);assert.equal(sea.ship.land,false);assert.deepEqual(p,bridgePose);
  }
  assert.deepEqual([...sea.log],ports.map(v=>v.id));
  assert.equal(sea.ship.course,ports[0].id);
  helm(sea,p,'Q',0,false);assert.equal(sea.ship,null);assert.ok(safeWater(p.x,p.z)&&nearKing(p));
  assert.equal(sea.studio,room);assert.equal(sea.shower.time,0);
  embark(sea,p);helm(sea,p,'Q',4,false);assert.equal(sea.shower,null);
});

test('the helm restores the standing eye, ignores a moving seat and never logs an aborted crossing',()=>{
  const p={},s=rainbow({},0);embark(s,p);
  helm(s,p,'R',0,false);assert.equal(s.ship.course,'ring');
  captain(s.ship,p);const seat={...p};assert.notDeepEqual(p,bridgePose);
  helm(s,p,'E',0,false);captain(s.ship,p);assert.deepEqual(p,seat);
  helm(s,p,'Q',0,false);assert.equal(s.ship.elapsed,null);assert.ok(!s.log);
  captain(s.ship,p);assert.deepEqual(p,bridgePose);
  helm(s,p,'E',0,false);helm(s,p,'E',1,false);assert.ok(s.ship.land);
  helm(s,p,'Q',2,false);captain(s.ship,p);helm(s,p,'E',2,true);
  assert.ok(s.ship.land&&!s.ship.seat);assert.equal(s.ship.elapsed,null);
  assert.deepEqual([...s.log],['ring','crater']);
});

test('the crystal guide is traversable with the real sliding and wall clearance',()=>{
  const s={course:'drift',land:true},p={x:0,z:15},can=(x,z)=>walkShip(s,x,z);
  for(const [x,z] of iceWalls)assert.ok(!can(x,z));
  for(const [x,z] of crystalPath){
    advance(p,x-p.x,z-p.z,can);
    assert.ok(Math.hypot(p.x-x,p.z-z)<1e-7);
  }
});

test('album entries distinguish shore, pilot seat and lit destination and reject counterfeit positions',()=>{
  const p={},s=rainbow({},0);embark(s,p,'laurel');
  const snap=()=>({...bookmark('rainbow',p,{rainbow:s,sky:{hour:19,weather:'clear',rain:0,bow:0,opacity:1}}),src:'data:image/jpeg;base64,/9j/abcd'});
  assert.ok(validateEntry(snap()));captain(s.ship,p);
  const q=snap();assert.ok(validateEntry(q));assert.equal(placeName(q,k=>k),'game.kingBridge');
  assert.ok(!validateEntry({...q,pose:{...q.pose,x:2}}));
  helm(s,p,'E',1,true);helm(s,p,'E',2,true);const a=snap();assert.ok(validateEntry(a));
  assert.equal(placeName(a,k=>k),'game.port_laurel');assert.ok(a.rainbow.lit);
  for(const change of [{rest:true},{course:'__proto__'},{land:0},{lit:1},{seat:true},{land:false}])
    assert.equal(validateEntry({...a,rainbow:{...a.rainbow,...change}}),false);
});

test('the original 48-bar score keeps its old lead and kit, separate from the ballad',()=>{
  assert.equal(soaring.length,24);assert.equal(again.length,15);assert.equal(soaring.phrase,again.phrase);
  assert.ok(Object.keys(soaring.mixes).every(k=>!(k in again.mixes)));
  const parts=new Set();
  for(let i=0;i<soaring.length;i++){
    const events=soaring.notes(i);assert.deepEqual(events,soaring.notes(i+soaring.length));
    for(const {part,at,hz,duration} of events){
      assert.ok(Number.isFinite(hz)&&at>=0&&at<soaring.phrase&&duration>0);parts.add(part);
      for(const mix of Object.values(soaring.mixes))assert.ok(mix[part]>=0&&mix[part]<=1);
    }
  }
  assert.ok(parts.has('lead')&&parts.has('drums'));
  assert.ok(soaring.mixes.afterburn.drums>soaring.mixes.orbiting.drums);
});

test('changes of arrangement keep the playhead, changes of score restart it and replace the voice bank',()=>{
  const node=()=>({gain:{setTargetAtTime(){}},frequency:{},delayTime:{},Q:{},pan:{},connect(dest){return dest;}});
  const ctx={sampleRate:2000,createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),createPeriodicWave(){},
    createGain:node,createAnalyser:node,createBiquadFilter:node,createDelay:node,createConvolver:node,createStereoPanner:node};
  const heard=[];
  const guest=(id,mixes)=>({mixes,notes:i=>[{part:'solo',at:0,hz:440,level:1,pan:0,duration:1,i}],voices:()=>note=>heard.push([id,note.i])});
  const band=ensemble(ctx,guest('sea',again.mixes),guest('king',soaring.mixes));
  for(const [mix,reset] of [['prism',true],['petals',false],['orbiting',true],['afterburn',false],['snowfall',false],['outbound',false],['prism',true]]){
    assert.equal(band.arrange(mix,0),reset);band.playPhrase(0,0);
  }
  assert.deepEqual(heard,[['sea',0],['sea',1],['king',0],['king',1],['king',2],['king',3],['sea',0]]);
  assert.equal(band.arrange('opening',0),true);assert.equal(band.phrase,undefined);
});
