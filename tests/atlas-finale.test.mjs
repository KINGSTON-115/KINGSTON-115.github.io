import test from 'node:test';
import assert from 'node:assert/strict';
import {pickCurio,shelfPose} from '../js/park/library.mjs';
import {openStudy,studyFloor,doorPose,printPose} from '../js/park/study.mjs';
import {orbitPose,stair,hearth,landing,houseAction,galleryFloor,climbStair,stepStair} from '../js/park/spiral.mjs';
import {afford,chapterNames,routes,startChapter,operate,roam,reach,cityPrints} from '../js/park/routes.mjs';
import {journalKey,validateEntry,bindPage,loadBook,bookmark,framePose,facingFrame,restoreChapter} from '../js/park/bindings.mjs';
import {castOff} from '../js/park/navigation.mjs';
import {almanac} from '../js/park/almanac.mjs';
import {photos,walkable} from '../js/park/plan.mjs';
import {messages} from '../js/locales.mjs';

test('the room and the eyepiece have reversible, non-overlapping hotspots',()=>{
  const r=openStudy(0),p={...hearth};
  assert.equal(houseAction(r,p),'bank');assert.equal(houseAction(r,printPose),undefined);
  assert.equal(houseAction(r,doorPose),undefined);assert.ok(studyFloor(p.x,p.z));
  p.angle=Math.atan2(stair.x-p.x,p.z-stair.z);assert.equal(houseAction(r,p),'goUp');
  assert.ok(!studyFloor(stair.x,stair.z));assert.ok(!galleryFloor(stair.x,stair.z));
  assert.ok(galleryFloor(landing.x,landing.z));
  for(let j=0;j<=stair.n;j++){
    const q=orbitPose(j/stair.n);assert.ok(Math.hypot(q.x-stair.x,q.z-stair.z)<stair.r);assert.ok(Math.abs(q.height-j*stair.h/stair.n)<1e-7);
  }
  climbStair(r,p,true);let h=0;
  while(r.climb){stepStair(r,p,.04);if(r.climb){assert.ok(r.climb.height>=h);assert.ok(Math.hypot(p.x-stair.x,p.z-stair.z)>.8);h=r.climb.height;}}
  assert.deepEqual(p,landing);assert.equal(houseAction(r,p),'observe');r.eye=0;assert.equal(houseAction(r,p),'turnLens');
  climbStair(r,p,false,true);assert.deepEqual(p,hearth);assert.equal(r.eye,null);assert.equal(r.up,false);
});

test('each miniature opens its own chapter; a fourteenth heart leads to the album',()=>{
  const room={up:true};assert.ok(galleryFloor(shelfPose.x,shelfPose.z));
  assert.equal(pickCurio(room,landing),undefined);assert.equal(pickCurio(room,shelfPose),'codex');
  for(const [i,id] of [...chapterNames,'frame34'].entries()){
    const x=(i%7-3)*.57,z=4.85-shelfPose.z,y=i<7?.93:1.83;
    const p={...shelfPose,angle:Math.PI+Math.atan2(x,z),pitch:Math.atan2(y-1.62,Math.hypot(x,z))};
    assert.equal(pickCurio(room,p),id);
    assert.equal(pickCurio({up:false},p),undefined);assert.equal(pickCurio({up:true,eye:0},p),undefined);
  }
});

test('five originals open the city without inventing a 34th entry in the manifest',()=>{
  assert.equal(photos.length,33);assert.ok(cityPrints.every(id=>photos.some(p=>p.id===id)));
  assert.ok(walkable(framePose.x,framePose.z));assert.ok(facingFrame(framePose));
  assert.ok(!facingFrame({...framePose,pitch:0}));assert.ok(!facingFrame({...framePose,realm:'night'}));
});

test('the elevated line, lift, rooftop and aircraft are distinct modes',()=>{
  const a=startChapter('metro'),p={...a.origin};operate(a,p);
  for(let i=0;i<340;i++)roam(a,p,1/30,0,0,0);
  assert.equal(a.done,1);assert.equal(operate(a,p),'hearth');operate(a,p,true);
  for(let i=0;i<130;i++)roam(a,p,1/30,0,0,0);
  assert.equal(a.lift,1);assert.equal(a.done,2);operate(a,p);assert.equal(a.air,true);assert.equal(a.done,3);
  operate(a,p,true);roam(a,p,.1,0,0,0,true);assert.equal(a.lift,0);assert.equal(a.air,false);
});
for(const id of chapterNames.slice(1))test(`${id}: both languages, three reachable stops, retry & replay`,()=>{
  assert.ok(messages['game.'+id].every(Boolean));
  for(const dt of [.016,.084]){
    const a=startChapter(id),p={...a.origin};
    for(let i=0;i<3;i++){
      operate(a,p);assert.ok(a.auto);
      for(let n=0;n<2000&&a.auto;n++)roam(a,p,dt,0,0,0);
      assert.ok(!a.auto&&reach(a,p)<3.2);
      for(const en of [true,false])assert.ok(afford(a,p,en).every(Boolean));
      const puzzle=routes[id].quiz?.[i];
      if(puzzle){
        if(puzzle[2]===0)operate(a,p);
        assert.equal(operate(a,p,true),'retry');assert.equal(a.done,i);
        while(a.choice!==puzzle[2])operate(a,p);
      }
      assert.equal(operate(a,p,!!puzzle),i===2?'kept':'lit');
    }
    assert.equal(a.mask,7);assert.equal(operate(a,p,true),'restart');
  }
});

test('survey buoy order can change, manual control releases the pilot and skips collected points',()=>{
  const a=startChapter('survey'),p={...a.origin};operate(a,p,true);assert.equal(a.order,1);operate(a,p);roam(a,p,.03,1,0,0);assert.equal(a.auto,false);
  Object.assign(p,{x:7,z:-5});operate(a,p);assert.equal(a.mask,2);operate(a,p,true);assert.equal(a.order,0);
});
const memory=()=>{
  const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
};
function print(id){
  const a=startChapter(id),state={sky:almanac(),chapter:a,entry:'private draft',study:undefined};
  return {...bookmark(id,a?.origin??doorPose,state),src:'data:image/jpeg;base64,/9j/AAAA'};
}
test('local six-print edition preserves order, serial, pose, weather and progress but no text',()=>{
  const shelf=memory(),book=loadBook(shelf);
  for(const [i,id] of chapterNames.entries()){
    const q=print(id);q.serial=String(i).padStart(6,'0');assert.ok(bindPage(book,q,shelf));assert.equal(restoreChapter(q).id,id);
    assert.ok(bindPage(book,id,shelf));assert.ok(bindPage(book,id,shelf));
  }
  const copy=loadBook(shelf);assert.deepEqual(copy,JSON.parse(JSON.stringify(book)));assert.equal(copy.photos.length,6);assert.equal(copy.kept.length,13);
  assert.equal(copy.photos[0].id,'dream');assert.equal(copy.photos[5].id,'dawnSail');assert.ok(!shelf.getItem(journalKey).includes('private draft'));
});
test('blocked storage retains a session print; malformed pose, external URL or inconsistent counters cannot be restored',()=>{
  const blocked={getItem(){throw Error();},setItem(){throw Error();}},book=loadBook(blocked),q=print('shower');
  assert.equal(bindPage(book,q,blocked),false);assert.equal(book.photos.length,1);
  for(const patch of [{id:'__proto__'},{src:'https://example.org'},{chapter:{...q.chapter,mask:7}},{pose:{x:Infinity}},{sky:'bogus'},{date:Infinity}])assert.equal(validateEntry({...q,...patch}),false);
});

test('a winter evening can bring back the calico without persisting the letter',()=>{
  const study=openStudy(0),shelf=memory(),book=loadBook(shelf);
  Object.assign(study,{weather:2,fire:false,seat:{call:0},letter:'for my eyes alone'});
  const photo={...print('studio'),...bookmark('studio',doorPose,{study,sky:almanac()})};
  assert.ok(bindPage(book,photo,shelf));assert.ok(!shelf.getItem(journalKey).includes(study.letter));
  assert.deepEqual(loadBook(shelf).photos[0].studio,{weather:2,up:false,eye:null,fire:false,cat:true,seat:true});
});

test('a return address keeps sampled water and a bounded track, never image buffers or the live journey',()=>{
  const voyage=castOff();Object.assign(voyage,{count:5,y:0,departure:'do not save',line:[{x:1.369,z:2,boat:true}],samples:[{ph:'7.31',ntu:'2.3'}]});
  const q={...print('voyage'),...bookmark('voyage',doorPose,{sky:almanac(),voyage})};
  voyage.line[0].x=33;voyage.samples.push({ph:'7.11',ntu:'3.2'});
  assert.ok(validateEntry(q));assert.deepEqual(q.bearings,[[1.37,2,true]]);assert.equal(q.readings.length,1);
  assert.ok(!JSON.stringify(q).includes('do not save'));
  assert.ok(!validateEntry({...q,progress:7}));assert.ok(!validateEntry({...q,bearings:Array(641).fill([0,0,true])}));
});
test('returning to a timed delivery does not refill a battery or zero the watch',()=>{
  const q=print('delivery');Object.assign(q.chapter,{clock:true,score:12.8,charge:89});
  assert.ok(validateEntry(q));const a=restoreChapter(q);assert.equal(a.score,12.8);assert.equal(a.charge,89);assert.ok(a.clock);
});
