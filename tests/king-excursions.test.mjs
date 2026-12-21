import test from 'node:test';
import assert from 'node:assert/strict';
import {rainbow,strand} from '../js/park/promise.mjs';
import {advance} from '../js/park/plan.mjs';
import {passport,attachPassport,ports,embark,helm,travelTime,walkShip,seaPrint,validSeaPrint,homecoming,shipLabel} from '../js/park/king-route.mjs';
import {excursions,inside,focus,overlook,stepInside} from '../js/park/excursions.mjs';

const memory=(data=null)=>({getItem:()=>data,setItem:(_,value)=>data=value});
function voyage(book){
  const sea=rainbow({},0),p={...strand};attachPassport(sea,book);
  let time=10;
  const act=(key,reduced=true)=>helm(sea,p,key,time++,reduced);
  return {sea,p,act};
}

test('only real arrivals (including short crossings) keep lights on between visits; one homecoming',()=>{
  const disk=memory(),{sea,p,act}=voyage(passport(disk));
  embark(sea,p);act('E',false);act('Q');assert.equal(disk.getItem(),null);
  embark(sea,p,'ring',true);act('Q');assert.equal(disk.getItem(),null); // from an album
  act('E',false);assert.ok(travelTime(sea,p,6,false));
  assert.deepEqual([...passport(disk).log],['crater']);
  act('Q');act('E',false);act('E',false);act('Q');
  for(let i=2;i<ports.length;i++){act('E');act('Q');}
  const next=voyage(passport(disk));assert.equal(next.sea.log.size,7);
  homecoming(next.sea,next.p,strand,26);assert.equal(next.sea.shower.time,26);
  const again=voyage(passport(disk));homecoming(again.sea,again.p,strand,50);assert.equal(again.sea.shower,null);
});

test('a passport filters damaged storage, merges another tab and survives disabled storage in memory',()=>{
  const disk=memory('{');assert.equal(passport(disk).log.size,0);
  disk.setItem('',JSON.stringify({log:['drift','drift','__proto__',9],stamps:['ring','crater',null,'constructor'],welcomed:true}));
  const a=passport(disk),b=passport(disk);
  assert.deepEqual([...a.log],['drift']);assert.deepEqual([...a.stamps],['crater']);assert.equal(a.welcomed,false);
  a.log.add('mesa');a.save();b.log.add('laurel');b.save();assert.equal(passport(disk).log.size,3);
  const blocked=passport({getItem(){throw Error();},setItem(){throw Error();}});
  const {sea,p,act}=voyage(blocked);embark(sea,p);act('E');assert.equal(sea.save(),false);
  assert.ok(voyage(blocked).sea.log.has('crater'));
});

for(const e of excursions)test(e.id+': walkable gate, three separate interactions and a reversible return',()=>{
  const disk=memory(),{sea,p,act}=voyage(passport(disk));embark(sea,p,e.id);act('E');
  const s=sea.ship,can=(x,z)=>walkShip(s,x,z);
  const walk=(x,z)=>{advance(p,x-p.x,z-p.z,can);assert.ok(Math.hypot(p.x-x,p.z-z)<1e-6,`${x},${z}`);};
  assert.ok(!focus(s,p).close);act('E');assert.ok(s.effect!=null&&!inside(s));
  walk(e.gate[0],e.gate[1]+2);assert.ok(focus(s,p).close);const gate={...p};
  act('E');assert.deepEqual(p,overlook(e));assert.equal(s.step,0);assert.ok(can(p.x,p.z));
  // No shortcuts: use the front aisle to go around the pedestal and consoles.
  if(e.id==='crater')walk(-1.22,6.1);else{walk(-4,6.5);walk(e.points[0][0]+1.2,e.points[0][1]+1.9);}
  assert.equal(act('E'),'lit');assert.equal(s.step,1);
  if(e.id==='crater')walk(1.22,.2);else{walk(-4,4.1);walk(4,4.1);walk(e.points[1][0]-1.2,e.points[1][1]+1.9);}
  assert.equal(act('E'),'lit');assert.equal(passport(disk).stamps.size,0);
  if(e.id==='crater')walk(0,-5.45);else{walk(4,8);walk(0,8.2);}
  assert.equal(act('E'),'stamp');assert.deepEqual([...passport(disk).stamps],[e.id]);
  const snap=seaPrint(sea);assert.ok(validSeaPrint(snap,p));assert.equal(shipLabel(snap),'game.walk_'+e.id);
  assert.equal(act('E'),'replay');assert.equal(s.step,3);
  act('R');assert.deepEqual(p,overlook(e));assert.equal(s.step,3);act('Q');assert.deepEqual(p,gate);assert.ok(!inside(s)&&s.land);
  act('Q');assert.equal(sea.ship.land,false);assert.equal(sea.log.size,1);
});

test('touch shortcut positions are safe; recalling a partial scene never awards a stamp',()=>{
  for(const e of excursions){
    const {sea,p,act}=voyage(passport(memory()));embark(sea,p,e.id);act('E');
    for(let i=-1;i<3;i++){
      act('G');assert.ok(focus(sea.ship,p).close);assert.ok(walkShip(sea.ship,p.x,p.z));
      assert.ok(!sea.stamps.size);act('E');assert.equal(sea.ship.step,i+1);
      const q=seaPrint(sea),restore=voyage(passport(memory()));
      assert.ok(validSeaPrint(q,p));embark(restore.sea,restore.p,q.course,true);stepInside(restore.sea.ship,restore.p,q.step);
      assert.equal(restore.sea.log.size,0);assert.equal(restore.sea.stamps.size,0);
      restore.act('Q');assert.ok(walkShip(restore.sea.ship,restore.p.x,restore.p.z));
    }
    act('G');assert.deepEqual(p,overlook(e));
  }
});

test('album validation rejects bad counters, impossible rooms, furniture and a hidden step on the shore',()=>{
  const q={course:'laurel',land:true,lit:true,rest:false,seat:false,step:1},p={x:0,z:10};
  assert.ok(validSeaPrint(q,p));
  for(const step of [null,'1',-1,.4,4,Infinity])assert.ok(!validSeaPrint({...q,step},p));
  for(const change of [{course:'ring'},{course:'__proto__'},{land:false,lit:false},{seat:true}])assert.ok(!validSeaPrint({...q,...change},p));
  assert.ok(!validSeaPrint({rest:true,step:0},p));assert.ok(!validSeaPrint(q,{x:0,z:0}));
  for(const e of excursions)for(const [x,z] of e.points)assert.ok(!validSeaPrint({...q,course:e.id},{x,z}));
});
