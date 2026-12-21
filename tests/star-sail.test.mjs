import test from 'node:test';
import assert from 'node:assert/strict';
import {rainbow} from '../js/park/promise.mjs';
import {embark,helm,walkShip,seaPrint,validSeaPrint,shipLabel} from '../js/park/king-route.mjs';
import {uranus,foyer,viewing,scopeIndex,tableIndex,homeActions,inGlass} from '../js/park/uranus.mjs';
import {beacons,starAt,aimFor,shineCount,steerGlass,followStar,skyLedger,fullSail,withinSky} from '../js/park/star-sail.mjs';
import {parkWords} from '../js/park/words.mjs';

const disk=(data=null)=>({getItem:()=>data,setItem:(key,value)=>{assert.equal(key,'charles-uranus-lights-v1');data=value;}});
function fromBridge(storage=disk()){
  const sea=rainbow({},0),p={};sea.sails=skyLedger(storage);
  embark(sea,p,uranus.id,true);
  const act=(key,tap,reduced=true)=>helm(sea,p,key,10,reduced,tap);
  act('E');assert.deepEqual(p,foyer);assert.equal(homeActions(sea.ship,p).reset,'lookGlass');act('R');
  return {sea,s:sea.ship,p,act};
}

test('the telescope opens at a walkable tripod and returns there without turning a pan into a step',()=>{
  const {s,p,act}=fromBridge();assert.ok(inGlass(s));assert.ok(walkShip(s,p.x,p.z));
  assert.equal(act('E',undefined,false),'pan');followStar(s,p,.23,false);
  assert.ok(p.pitch>0&&p.pitch<beacons[0].y);steerGlass(s,p,9,-9);assert.ok(withinSky(p));
  const fixed={...p};followStar(s,p,1,false);assert.deepEqual(p,fixed);
  act('G');assert.deepEqual(p,viewing(scopeIndex));
  act('Q');assert.ok(!inGlass(s));assert.equal(homeActions(s,p).use,'lookGlass');assert.ok(walkShip(s,p.x,p.z));
  act('E');assert.ok(inGlass(s));act('R');assert.deepEqual(p,foyer);
});

test('guided focus and manual aim agree; every press illuminates at most one cut of the sail',()=>{
  const {sea,s,p,act}=fromBridge();
  for(let n=0;n<3;n++){
    const {focus}=aimFor(s,p);assert.equal(homeActions(s,p).use,'aimStar');
    assert.equal(act('E'),'pan');assert.equal(starAt(p),focus);assert.equal(shineCount(s.lamps),n);
    assert.equal(homeActions(s,p).use,'catchStar');assert.equal(act('E'),'chime');assert.equal(s.chime.i,focus);
    assert.equal(shineCount(s.lamps),n+1);assert.equal(act('E',focus),undefined);
  }
  assert.equal(homeActions(s,p).use,'carrySail');assert.equal(s.lamps,fullSail);
  act('E');assert.equal(s.memory,tableIndex);assert.deepEqual(p,viewing(tableIndex));assert.ok(walkShip(s,p.x,p.z));
  act('G');assert.ok(inGlass(s));act('G');assert.equal(s.lamps,0);assert.equal(sea.sails.mask,fullSail);
  assert.equal(sea.log,undefined);assert.equal(sea.stamps,undefined);
});

test('a star can only be tapped through the glass, not through the brass mount',()=>{
  const {p}=fromBridge(),b=beacons[2];
  p.angle=-.62;p.pitch=b.y;
  assert.equal(starAt(p,b.x-p.angle,0),-1);
  p.angle=-.32;
  assert.equal(starAt(p,b.x-p.angle,0),2);
});

test('touch targets move with the sky; get any of the three stars first, then go to its photograph',()=>{
  for(const [i,b] of beacons.entries()){
    const store=disk(),{s,p,act}=fromBridge(store);steerGlass(s,p,.17,-.165);
    assert.equal(starAt(p,b.x-p.angle,b.y-p.pitch),i);
    for(const miss of [-1,3,.1,'0'])assert.equal(act('E',miss),undefined);
    assert.equal(act('E',i),'chime');assert.equal(s.lamps,1<<i);
    act('R');assert.equal(s.memory,tableIndex);act('E');assert.equal(s.memory,0);
    for(let j=0;j<i;j++)act('E');assert.deepEqual(p,viewing(i));
    assert.equal(fromBridge(store).s.lamps,1<<i);assert.ok(parkWords['game.'+b.key].every(Boolean));
  }
});

test('star journal poses validate their mask, optical bounds and physical position; old prints still open',()=>{
  const {sea,p,act}=fromBridge();act('E',1);steerGlass(sea.ship,p,.61,.51);
  const q=seaPrint(sea);assert.ok(validSeaPrint(q,p));assert.equal(shipLabel(q),'game.skySail');
  for(const lamps of [null,'1',undefined,-1,1.23,8,NaN])assert.ok(!validSeaPrint({...q,lamps},p));
  for(const pose of [{x:0},{z:0},{pitch:-.79},{angle:.92}])assert.ok(!validSeaPrint(q,{...p,...pose}));
  assert.ok(!validSeaPrint({...q,course:'crater',memory:undefined},p));
  act('R');const desk=seaPrint(sea);assert.ok(validSeaPrint(desk,p));assert.ok(!validSeaPrint({...desk,lamps:0},p));
  act('E');const old=seaPrint(sea);delete old.lamps;assert.ok(validSeaPrint(old,p));
});

test('star storage rejects damaged data, merges two visits and works without persistent storage',()=>{
  for(const data of ['{','false','8','-1','1.5','"3"'])assert.equal(skyLedger(disk(data)).mask,0);
  const shared=disk(),a=skyLedger(shared),b=skyLedger(shared);
  a.add(0);b.add(2);assert.equal(a.mask,5);assert.equal(b.mask,5);a.add(1);assert.equal(b.mask,7);
  const offline=skyLedger({getItem(){throw Error();},setItem(){throw Error();}});
  offline.add(1);offline.add(99);assert.equal(offline.mask,2);
});
