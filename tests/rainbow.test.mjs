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

test('Fly Again: 48 bars loop exactly, with all seven stems on one grid and safe Web Audio envelopes',()=>{
  assert.equal(again.length,24);assert.equal(again.phrase,16*eighth);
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
      if(part==='lead')assert.ok(duration>.12);
      for(const mix of Object.values(again.mixes))assert.ok(mix[part]>=0&&mix[part]<=1);
    }
  }
  assert.equal(stems.size,7);
});

test('the same phrase continues through the pier, swing, meteor shower and ascent',()=>{
  const p={...strand},s=rainbow(openStudy(0),0);
  assert.equal(seaMix(s,0),'prism');
  takeSeatBySea(s,p);assert.equal(again.mixes[seaMix(s,1)].drums,0);
  starsOverhead(s,p,2);assert.equal(seaMix(s,5),'stardust');
  sail(s,p);assert.equal(seaMix(s,6),'updraft');
  assert.ok(again.mixes.updraft.bow>again.mixes.prism.bow);
  sail(s,p);assert.equal(seaMix(s,13),'petals');
});
