import test from 'node:test';
import assert from 'node:assert/strict';
import {messages} from '../js/locales.mjs';
import {doorPose,openStudy,station,studyFloor,facingPrint,printPose} from '../js/park/study.mjs';
import {aboard,atBell,bells,dawnRun,developingFrame,nextBell,onPier,prompt,quay,quayStart,railTime,rideX,strike,walkPier} from '../js/park/tideway.mjs';

const at=i=>({x:bells[i][0],z:bells[i][1],angle:0,pitch:.03});
test('night train eases to a stop and a skipped ride still knows its return address',()=>{
  const room=openStudy(22),r=dawnRun(true,room),p=at(0);
  assert.equal(prompt(r,p),'skip');assert.ok(aboard(r));assert.ok(!strike(r,p,1));
  for(let s=0;s<railTime;s+=.1){assert.ok(rideX(s)<rideX(s+.1));assert.ok(rideX(s)<0);}
  r.seconds=railTime;assert.equal(rideX(railTime+1),0);assert.ok(!aboard(r));
  const direct=dawnRun(false,room);assert.equal(direct.studio,room);assert.equal(prompt(direct,quayStart),'followPier');
  assert.ok(!strike(direct,quayStart,4));assert.ok(onPier(quayStart.x,quayStart.z));
});

test('the narrow deck follows the surveyed boards; no resurfacing in open water',()=>{
  for(let z=-32.2;z<=22;z+=.07)for(const side of [-1,1]){
    assert.ok(onPier(quay(z)+side*1.95,z));assert.ok(!onPier(quay(z)+side*1.97,z));
  }
  assert.ok(!onPier(0,26.15));assert.ok(!onPier(quay(-32.3),-32.3));
});

for(const dt of [1/120,1/30,.084])test(`pier guide turns smoothly, from either platform edge and in reverse (${dt})`,()=>{
  for(const initial of [{...quayStart,x:8.88,z:22},{...quayStart,x:-8.88},{...at(2),z:-31,x:quay(-31)}]){
    const r=dawnRun(false),p={...initial};
    for(let i=0;i<3;i++){
      const target=nextBell(r,p);r.auto=true;
      for(let time=0;r.auto&&time<16;time+=dt){
        const prev={...p};walkPier(r,p,dt);
        assert.ok(onPier(p.x,p.z));assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<dt*8);
        assert.ok(Math.abs(p.angle-prev.angle)<dt*12);
      }
      assert.equal(atBell(p),target);assert.equal(prompt(r,p),'strikeBell');
      assert.equal(strike(r,p,i*10),true);assert.equal(strike(r,p,i*10+1),false);
      if(i<2)r.prints.push({});
    }
    assert.equal(nextBell(r,p),-1);assert.equal(r.finish,20);
    assert.equal(prompt(r,p),'lifting');assert.equal(developingFrame(r,23,false),false);
    assert.ok(developingFrame(r,20,true));assert.ok(developingFrame(r,25,false));
    r.prints.push({});assert.equal(prompt(r,p),'unfoldDawn');assert.ok(!developingFrame(r,32,false));
  }
});

test('a walker can ring the middle bell first, cancel the guide and start a fresh album',()=>{
  const r=dawnRun(false),p=at(1);assert.equal(nextBell(r,p),1);
  assert.ok(strike(r,p,4));assert.ok(developingFrame(r,4,false));r.prints.push({});assert.ok(!developingFrame(r,5,false));
  assert.equal(nextBell(r,p),0);r.auto=true;assert.equal(prompt(r,p),'roamPier');walkPier(r,p,.07);
  r.auto=false;const before={...p};walkPier(r,p,.07);assert.deepEqual(p,before);
  assert.equal(prompt(r,p),'followPier');assert.deepEqual(dawnRun(false).notes,[]);
});

test('the hanging print can be seen without entering another exhibit or walking through the desk',()=>{
  assert.ok(studyFloor(printPose.x,printPose.z));assert.ok(facingPrint(printPose));assert.equal(station(printPose),undefined);
  assert.ok(!facingPrint(doorPose));assert.ok(!facingPrint({...printPose,pitch:0}));assert.ok(!facingPrint({...printPose,angle:0}));
  for(const key of ['rouge','rougeInfo','rougeHelp','strikeBell','daybreakTrip','railDawn','lifting','dawnAlbum','unfoldDawn','roamPier','followPier','returnStudio','harbourAgain','pastBell']){
    const words=messages['game.'+key];assert.equal(words.length,2);assert.ok(words.every(Boolean));
  }
});
