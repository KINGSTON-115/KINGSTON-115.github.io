import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,arrival,nearby,projects,gallery,walkable,inGallery} from '../js/park/plan.mjs';
import {almanac,advanceSky} from '../js/park/almanac.mjs';
import {restoreSky} from '../js/park/phenology.mjs';
import {bookmark,placeName,validateEntry} from '../js/park/bindings.mjs';
import {houses,musicRoom,rainCafe,houseAt,byMusic,toLake,local,porch,benchAt,windowSky,
  readRoll,rollKey,capacity,beginStrip,punch,closeStrip,turnDisc,followDisc,houseSong} from '../js/park/paper-song.mjs';

function walk(p,target){
  assert.ok(walkable(p.x,p.z));
  advance(p,target.x-p.x,target.z-p.z);
  assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<1e-8,`blocked on the way to ${JSON.stringify(target)}`);
}
for(const h of houses)test(`${h.id}: walk from the promenade to the bench without crossing water or furniture`,()=>{
  const p=porch(h,h.r-24);
  walk(p,arrival(h));assert.equal(houseAt(p.x,p.z,13),h);assert.equal(houseAt(p.x,p.z),undefined);
  walk(p,porch(h,1.57));assert.equal(houseAt(p.x,p.z),h);
  assert.ok(!inGallery(p));assert.ok(!walkable(h.x,h.z));
  const seat=benchAt(h,almanac());assert.ok(byMusic(seat));assert.ok(!walkable(seat.x,seat.z));
  for(const [x,z] of [[-1.6,3],[1.6,3],[1.68,5],[0,-2.96],[2.91,1.72]]){
    const q=toLake(h,x,z);assert.equal(walkable(q.x,q.z),false,`${x} / ${z}`);
  }
  walk(p,porch(h,h.r-24));
});

test('both side entrances connect to their original exhibits, not a new map',()=>{
  for(const p of [arrival(gallery),{x:0,z:-29.5}]){
    const x=-p.z*rainCafe.sin/rainCafe.cos;
    walk(p,{x,z:p.z});assert.ok(Math.abs(local(rainCafe,p.x,p.z).x)<1e-8);
    walk(p,porch(rainCafe,1.57));assert.equal(houseAt(p.x,p.z),rainCafe);
  }
  const piano=projects[8],q=arrival(piano);
  assert.equal(piano.id,'piano');assert.equal(nearby(q),piano);assert.equal(houseAt(q.x,q.z,13),undefined);
  walk(q,toLake(musicRoom,-4.6,12.3));walk(q,toLake(musicRoom,-4.6,10.52));
  walk(q,porch(musicRoom,10.52));walk(q,porch(musicRoom,1.57));assert.equal(houseAt(q.x,q.z),musicRoom);
});

test('weather belongs to the window only until the visitor gets up',()=>{
  const sky=almanac(),before={...sky};const chair=benchAt(musicRoom,sky);
  assert.deepEqual(sky,before);assert.equal(chair.saved,undefined);
  const s=benchAt(rainCafe,sky);
  for(const w of ['rain','snow','meteors','rain']){
    advanceSky(sky,.05,true,true);assert.equal(sky.weather,w);assert.equal(sky.hour,20.4);windowSky(sky);
  }
  restoreSky(s,sky);assert.deepEqual(sky,before);
});

test('each strip is only bounded key numbers and intervals; an empty take does not overwrite it',()=>{
  const s=benchAt(musicRoom,almanac());let raw;
  const storage={getItem:()=>raw,setItem:(key,value)=>{assert.equal(key,rollKey);raw=value;}};
  punch(s,3);assert.equal(s.recording,null);beginStrip(s);
  for(const k of [undefined,-1,7,.5,'2'])punch(s,k);
  for(const [k,at] of [[0,12],[2,12.303],[4,12.316],[6,22]])punch(s,k,at);
  const cut=closeStrip(s,storage);assert.equal(cut.saved,true);
  assert.deepEqual(cut.notes,[[0,0],[2,303],[4,85],[6,1600]]);assert.deepEqual(readRoll(storage),cut.notes);
  beginStrip(s);assert.equal(closeStrip(s,storage),undefined);assert.deepEqual(readRoll(storage),cut.notes);
});

test('full strip closes at 24, remains playable without storage, rejects malformed rolls',()=>{
  const s=benchAt(musicRoom,almanac());beginStrip(s);
  for(let i=0;i<capacity;i++)assert.equal(punch(s,i%7,i*.25),i===23);
  punch(s,2);assert.equal(s.recording.length,24);
  const blocked={getItem(){throw Error('private');},setItem(){throw Error('quota');}};
  const cut=closeStrip(s,blocked);assert.equal(cut.saved,false);assert.equal(readRoll(blocked),null);
  assert.equal(cut.notes.length,24);turnDisc(s,cut.notes);assert.equal(s.play.notes,cut.notes);
  for(const raw of ['{','[]','[[1,7]]','[[0,0],[1,0]]','[[0,0],[1,1700]]','[[1.5,0]]','[[7,0]]','[[0,0,4]]',JSON.stringify([...cut.notes,[1,110]])]){
    assert.equal(readRoll({getItem:()=>raw}),null);
  }
});

test('lookahead keeps the rhythm across irregular frames but never lights a key early',()=>{
  const s=benchAt(rainCafe,almanac()),heard=[];turnDisc(s,[[2,0],[5,300],[1,200]]);
  const step=t=>{s.t=t;followDisc(s,(key,wait)=>heard.push([key,Math.round(1000*(s.t+wait))]));};
  step(.49);assert.equal(s.last,2);step(.72);assert.equal(s.last,2);assert.equal(s.play.index,1);
  step(.8);assert.equal(s.last,5);step(.91);step(.912);step(1.01);assert.equal(s.last,1);
  assert.deepEqual(heard,[[2,490],[5,790],[1,990]]);step(3);assert.equal(s.play,null);
  turnDisc(s,null);assert.equal(s.play.notes,houseSong);turnDisc(s,null);assert.equal(s.play,null);
  turnDisc(s,null);punch(s,0);assert.equal(s.play,null);
});

test('framed views preserve the seat, not the recording or player; mismatched poses are rejected',()=>{
  for(const h of houses){
    const sky=almanac(),seated=benchAt(h,sky);beginStrip(seated);punch(seated,3);seated.angle+=.31;
    const q=bookmark('park',porch(h,1.57),{sky,seated});q.src='data:image/jpeg;base64,/9j/AA==';
    assert.ok(validateEntry(q));assert.equal(placeName(q,k=>k),'game.'+h.id);
    assert.deepEqual(q.windowSeat,{phase:h.id,angle:seated.angle,pitch:seated.pitch});
    assert.ok(!validateEntry({...q,pose:porch(h,9)}));
    assert.ok(!validateEntry({...q,windowSeat:{...q.windowSeat,pitch:NaN}}));
    assert.ok(validateEntry({...q,windowSeat:undefined}));
  }
});
