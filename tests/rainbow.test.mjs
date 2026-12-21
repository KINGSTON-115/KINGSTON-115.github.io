import test from 'node:test';
import assert from 'node:assert/strict';
import {aimedAtFrame,byFrame,deckLevel,flightLength,flyKite,grove,kitePoint,rainbow,safeWater,sail,starsOverhead,strand,swing,takeSeatBySea} from '../js/park/promise.mjs';
import {openStudy,stations,spot,studyFloor} from '../js/park/study.mjs';
import {bookmark,validateEntry} from '../js/park/bindings.mjs';
import {again,seaMix,starNotes,starBeat} from '../js/park/again.mjs';
import {eighth} from '../js/tides.mjs';

test('the photo is reachable without taking over any normal studio action',()=>{
  const room=openStudy(0);
  assert.ok(studyFloor(byFrame.x,byFrame.z));
  assert.ok(aimedAtFrame(room,byFrame));
  assert.ok(!aimedAtFrame(room,{...byFrame,angle:byFrame.angle+Math.PI}));
  for(const station of stations)assert.ok(!aimedAtFrame(room,spot(station)));
  for(const key of ['seat','focus','up','climb'])assert.ok(!aimedAtFrame({...room,[key]:true},byFrame));
});

test('both landings can be reached on foot, but neither the trunk nor the swing can be walked through',()=>{
  for(const {x,z} of [strand,grove]){
    assert.ok(safeWater(x,z));assert.equal(deckLevel(x,z),.23);
  }
  assert.equal(deckLevel(14,-9),0);
  for(const [x,z] of [[37,0],[0,-37],[-14.5,-9.2],[swing.x,swing.z]])assert.ok(!safeWater(x,z));
});

test('a kite circuit flies past pi without a camera reversal and returns to the swing, then the original view',()=>{
  const p={...grove},sea=rainbow(openStudy(0),0);
  takeSeatBySea(sea,p);assert.deepEqual(p,swing);sail(sea,p);
  const start=kitePoint(0),end=kitePoint(flightLength);
  assert.ok(Math.hypot(start.x-end.x,start.z-end.z,start.y-end.y)<1e-8);
  assert.ok(kitePoint(flightLength/2).y>11);
  let previous=0;
  for(let j=1;j<flightLength*32;j++){
    assert.ok(!flyKite(sea,p,1/32,false));
    assert.ok(p.angle<=previous&&previous-p.angle<.06);previous=p.angle;
  }
  assert.ok(flyKite(sea,p,1/32,false));assert.deepEqual(p,swing);
  takeSeatBySea(sea,p);assert.deepEqual(p,grove);
  for(const reduced of [false,true]){
    sail(sea,p);sea.flight.free=!reduced;
    flyKite(sea,p,11,reduced);assert.equal(p.angle,grove.angle);assert.equal(p.pitch,grove.pitch);
    sail(sea,p);assert.deepEqual(p,grove);
  }
});

test('a framed memory can revisit the swing without persisting the studio, local image or animation',()=>{
  const p={...strand},s=rainbow(openStudy(0),0);
  takeSeatBySea(s,p);starsOverhead(s,p,3);
  const q=bookmark('rainbow',p,{rainbow:s,sky:{hour:19,weather:'clear',rain:0,bow:0,opacity:1}});
  q.src='data:image/jpeg;base64,/9j/AAA=';
  assert.ok(validateEntry(q));assert.deepEqual(q.rainbow,{rest:true});
  assert.ok(!validateEntry({...q,rainbow:{rest:1}}));
  assert.ok(!validateEntry({...q,pose:{...p,z:50}}));
});

test('Fly Again: the 30-bar TV form loops on the park clock with seven instrumental stems',()=>{
  assert.equal(again.length,15);assert.equal(again.phrase,16*eighth);
  assert.equal(starBeat,2*eighth);assert.equal(starNotes.length,7);
  const stems=new Set();
  for(let i=0;i<again.length;i++){
    const events=again.notes(i);
    assert.deepEqual(events,again.notes(i+again.length));
    for(const {part,hz,at,duration,level,pan} of events){
      stems.add(part);
      assert.ok(hz>45&&hz<2200&&at>=0&&at<again.phrase);
      assert.ok(duration>0&&duration<again.phrase&&level>0&&level<=1&&Math.abs(pan)<=1);
      if(part==='bow')assert.ok(duration>1.14);
      if(part==='piano'||part==='cello')assert.ok(duration>=eighth/2);
      for(const mix of Object.values(again.mixes))assert.ok(mix[part]>=0&&mix[part]<=1);
    }
  }
  assert.deepEqual(stems,new Set(['piano','cello','felt','bow','pick','glass','bass']));
});

test('piano preserves the pickups, repeated attacks, tied C and breathing space in the refrain',()=>{
  const piano=i=>again.notes(i).filter(n=>n.part==='piano');
  const ticks=note=>Math.round(note.at*2/eighth);
  const midi=note=>Math.round(69+12*Math.log2(note.hz/440));
  assert.deepEqual(piano(0).slice(0,7).map(n=>n.hz),starNotes);
  const verse=piano(4).slice(1,8);
  assert.deepEqual(verse.map(ticks),[5,6,8,10,12,14,16]);
  assert.deepEqual(verse.map(midi),[74,74,75,74,72,74,72]);
  const last=piano(7).at(-1);
  assert.equal(midi(last),72);
  assert.ok(Math.abs(last.at+last.duration-again.phrase-eighth/2)<1e-8);
  assert.equal(ticks(piano(8)[0]),1);
  const refrain=[...piano(8).slice(-2),...piano(9).slice(0,7)];
  assert.deepEqual(refrain.map(ticks),[29,30,0,3,5,6,7,8,10]);
  assert.deepEqual(refrain.map(midi),[74,75,77,75,74,74,70,74,72]);
  assert.equal(refrain[3].duration,eighth/2);
  assert.equal(midi(piano(12).at(-1)),70);
});

test('cello joins below the right hand without breaking the piano line in any sea mix',()=>{
  for(let i=0;i<again.length;i++){
    const events=again.notes(i);
    const melody=events.filter(n=>n.part==='piano');
    const cello=events.filter(n=>n.part==='cello');
    if(i<2)assert.equal(cello.length,0);
    if(i>=6)assert.equal(cello.length,melody.length);
    for(const n of cello){
      const key=melody.find(p=>p.at<=n.at&&n.at-p.at<.02);
      assert.ok(key&&Math.abs(key.hz-2*n.hz)<1e-8);
      assert.equal(key.duration,n.duration);
    }
  }
  for(const mix of Object.values(again.mixes))assert.ok(mix.piano>=.8);
  assert.ok(again.mixes.petals.cello<again.mixes.prism.cello);
  assert.ok(again.mixes.updraft.cello>again.mixes.prism.cello);
});

test('the same phrase continues through the pier, swing, meteor shower and ascent',()=>{
  const p={...strand},s=rainbow(openStudy(0),0);
  assert.equal(seaMix(s,0),'prism');
  takeSeatBySea(s,p);assert.equal(seaMix(s,1),'petals');
  starsOverhead(s,p,2);assert.equal(seaMix(s,5),'stardust');
  sail(s,p);assert.equal(seaMix(s,6),'updraft');
  assert.ok(again.mixes.updraft.bow>again.mixes.prism.bow);
  sail(s,p);assert.equal(seaMix(s,13),'petals');
});
