import test from 'node:test';
import assert from 'node:assert/strict';
import {rainbow} from '../js/park/promise.mjs';
import {embark,helm,seaPrint,shipLabel,validSeaPrint,walkShip} from '../js/park/king-route.mjs';
import {aloft,castStarSail,driftSail,homeActions,nightLength,sailIndex,tableIndex,uranus,viewing,vistas,windowIndex} from '../js/park/uranus.mjs';
import {fullSail} from '../js/park/star-sail.mjs';
import {sailPosition} from '../js/park/aurora-passage.mjs';
import {soaring} from '../js/park/soaring.mjs';
import {parkWords} from '../js/park/words.mjs';

function trip(lamps=fullSail,reduced=false){
  const sea=rainbow({},0),p={};sea.sails={mask:lamps,add:()=>assert.fail('a ride is not a telescope observation')};
  embark(sea,p,uranus.id,true);const s=sea.ship;
  const act=(key,t=7)=>helm(sea,p,key,t,reduced),tick=(dt,dx=0,dy=0)=>driftSail(s,p,dt,reduced,dx,dy);
  if(lamps===fullSail){
    helm(sea,p,'E',0,true);act('R');act('E');assert.equal(s.memory,tableIndex);
    assert.equal(homeActions(s,p).reset,'castSail');act('R');
  }else castStarSail(s,p,reduced);
  assert.ok(aloft(s));assert.ok(walkShip(s,p.x,p.z));return {act,tick,s,sea,p};
}

test('departure clears the actual window bars and traverses the centre of the clock without a camera cut',()=>{
  let prior=sailPosition(0),window=false,gate=false;
  for(let frame=1;frame<=nightLength*60;frame++){
    const now=sailPosition(frame/60),[x,y,z]=now;
    assert.ok(now.every(Number.isFinite)&&z<prior[2]);
    assert.ok(Math.hypot(...now.map((v,i)=>v-prior[i]))<.05);
    if(Math.abs(z+6.3)<.4){window=true;assert.ok(Math.abs(x)<.64&&y>1.5&&y<3.54);}
    if(Math.abs(z+69)<1){gate=true;assert.ok(Math.hypot(x-3.9,y-17.4)<1);}
    prior=now;
  }
  assert.ok(window&&gate);assert.deepEqual(prior,[0,34,-128]);
});

test('a pause freezes travel, not head movement; chimes and camera controls leave the private collection alone',()=>{
  const {s,sea,p,tick,act}=trip();tick(17);act('E');tick(6,1,1);assert.equal(s.arc,17);
  assert.ok(p.angle>1&&p.pitch<=1.31);assert.equal(act('R'),'bell');assert.equal(act('R',7.6),undefined);
  assert.equal(act('R',9),'bell');act('G');tick(.1);assert.equal(s.arc,vistas[1]);assert.deepEqual(p,viewing(sailIndex));
  act('E');assert.equal(tick(90),true);assert.equal(tick(1),false);assert.equal(s.arc,nightLength);
  act('E');tick(1);assert.ok(s.fold>0&&s.fold<1);tick(3);assert.equal(s.fold,1);act('E');tick(3);assert.equal(s.fold,0);
  act('Q');assert.deepEqual(p,viewing(tableIndex));assert.equal(s.arc,undefined);assert.equal(s.signal,undefined);
  assert.equal(sea.sails.mask,fullSail);assert.equal(sea.log,undefined);assert.equal(sea.stamps,undefined);
});

test('a direct passage grants no stars, including after a replay or a return to the window',()=>{
  const {s,p,act,tick,sea}=trip(0);tick(nightLength);p.angle=3.12;act('E');assert.deepEqual(p,viewing(sailIndex));
  assert.equal(s.unfurled,true);act('G');assert.equal(s.arc,0);assert.equal(s.unfurled,undefined);assert.ok(!s.moored);
  act('Q');assert.equal(s.memory,windowIndex);assert.equal(sea.sails.mask,0);assert.equal(homeActions(s,p).reset,'studyDoor');
  s.lamps=fullSail;assert.equal(homeActions(s,p).reset,'castSail');act('R');assert.ok(aloft(s));
});

test('reduced motion presents four stationary compositions in both directions and instantly folds the sky',()=>{
  const {s,p,tick,act}=trip(fullSail,true),names=new Set();
  for(const mark of vistas){
    tick(150);assert.equal(s.arc,mark);names.add(shipLabel(s));
    for(const k of Object.values(homeActions(s,p,true)))assert.ok(parkWords['game.'+k]?.every(Boolean),k);
    act('E');
  }
  assert.equal(names.size,4);for(const name of names)assert.ok(parkWords[name].every(Boolean));
  assert.equal(s.fold,1);act('E');assert.equal(s.fold,0);
  for(const mark of [...vistas].reverse().slice(1)){act('G');assert.equal(s.arc,mark);}
  assert.equal(soaring.mixes.austral.drums,0);assert.ok(soaring.mixes.austral.glass>soaring.mixes.snowfall.glass);
});

test('the album records only a rail position and a valid terminal constellation, never transient timers',()=>{
  const {s,p,sea,act,tick}=trip();tick(42.95);act('E');act('R');const q=seaPrint(sea);
  assert.ok(validSeaPrint(q,p));assert.equal(q.arc,42.95);
  for(const k of ['signal','moored','fold','unfurled'])assert.ok(!(k in q));
  for(const arc of [NaN,null,-1,77,'1',undefined,Infinity])assert.ok(!validSeaPrint({...q,arc},p));
  for(const change of [{course:'drift'},{unfurled:true},{memory:windowIndex},{lamps:8},{land:false}])assert.ok(!validSeaPrint({...q,...change},p));
  assert.ok(!validSeaPrint(q,{...p,x:.5}));act('E');tick(70);act('E');const end=seaPrint(sea);
  assert.equal(end.unfurled,true);assert.ok(validSeaPrint(end,p));assert.ok(!validSeaPrint({...end,unfurled:1},p));
  act('Q');assert.equal(s.memory,tableIndex);assert.ok(validSeaPrint(seaPrint(sea),p));
});
