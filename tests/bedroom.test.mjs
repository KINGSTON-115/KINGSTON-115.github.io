import test from 'node:test';
import assert from 'node:assert/strict';
import {advance} from '../js/park/plan.mjs';
import {almanac} from '../js/park/almanac.mjs';
import {openStudy,studyFloor,station,doorPose,stations,spot} from '../js/park/study.mjs';
import {bed,bedside,pillow,threshold,doorway,doorAt,slideDoor,inBedroom,settle,standUp,beckon,turnQuilt,foldAt} from '../js/park/evening.mjs';
import {houseAction} from '../js/park/spiral.mjs';
import {bookmark,placeName,validateEntry} from '../js/park/bindings.mjs';
import {messages} from '../js/locales.mjs';

test('the studio and bedroom share one walkable threshold, never a shortcut through the wall',()=>{
  const r=openStudy(0),p={...doorPose};
  // The armchair is in the south-east corner; approach via the central aisle.
  advance(p,0,-3.12,studyFloor);advance(p,threshold.x,0,studyFloor);
  advance(p,0,threshold.z,studyFloor);p.angle=threshold.angle;
  assert.ok(Math.hypot(p.x-threshold.x,p.z-threshold.z)<1e-7);
  assert.equal(houseAction(r,p),'openDoor');
  advance(p,5,0,studyFloor);assert.ok(p.x<doorway.x);assert.equal(houseAction(r,p),'openDoor');
  assert.ok(!studyFloor(doorway.x,doorway.z,0));
  slideDoor(r,1);const part=doorAt(r,1.5);assert.ok(part>0&&part<1);
  slideDoor(r,1.5);assert.equal(doorAt(r,1.5),part);assert.equal(doorAt(r,3),0);
  slideDoor(r,4);assert.equal(doorAt(r,4,true),1);
  const open=(x,z)=>studyFloor(x,z,doorAt(r,6));
  for(const z of [doorway.z-1,doorway.z+1,0,2.2])assert.equal(open(doorway.x,z),false);
  assert.equal(houseAction(r,{...threshold,x:doorway.x}),undefined);
  advance(p,2,0,open);assert.ok(inBedroom(p));assert.equal(houseAction(r,p),'lieDown');
  p.angle=-Math.PI/2;assert.equal(houseAction(r,p),'closeDoor');
  slideDoor(r,6);advance(p,-2,0,studyFloor);assert.ok(inBedroom(p));
  assert.equal(houseAction(r,p),'openDoor');slideDoor(r,7);
  advance(p,-3,0,(x,z)=>studyFloor(x,z,doorAt(r,9)));assert.ok(!inBedroom(p));
  for(const s of stations)assert.equal(houseAction(r,spot(s)),undefined);
});

test('pillow view, auto-closing door and reversible blanket belong to rest, not the workbench',()=>{
  const r=openStudy(0),p={...bedside};slideDoor(r,0);
  assert.ok(studyFloor(p.x,p.z));assert.ok(!studyFloor(bed.x,bed.z,1));
  assert.equal(station(p),undefined);assert.equal(houseAction(r,p),'lieDown');
  settle(r,p,2,true);assert.deepEqual(p,pillow);assert.equal(houseAction(r,p),undefined);
  assert.equal(r.door.open,false);assert.equal(doorAt(r,4),0);
  const q=r.seat.quilt;turnQuilt(q,5);assert.equal(foldAt(q,5,true),1);
  const f=foldAt(q,5.62);assert.ok(Math.abs(f-.5)<1e-6);
  turnQuilt(q,5.62);assert.equal(foldAt(q,5.62),f);assert.equal(foldAt(q,7),0);
  turnQuilt(q,8);beckon(r.seat,9);assert.equal(foldAt(q,10),1);
  p.pitch=.48;p.angle=-1;standUp(r,p);assert.deepEqual(p,bedside);assert.equal(r.seat,null);
  assert.equal(r.seen.size,0);assert.equal(r.lit,null);assert.equal(foldAt(undefined,15),0);
});

test('a bedroom snapshot distinguishes an unfolded quilt from an armchair, and keeps lights and cat',()=>{
  const study=openStudy(0),p={...bedside};study.dim=true;study.bedFire=false;
  settle(study,p,0,true);beckon(study.seat,1);
  const snap=()=>JSON.parse(JSON.stringify({...bookmark('studio',p,{study,sky:almanac()}),src:'data:image/jpeg;base64,/9j/AAAA'}));
  const open=snap();assert.ok(validateEntry(open));assert.equal(open.studio.covered,false);
  assert.equal(placeName(open,k=>k),'game.bedroom');turnQuilt(study.seat.quilt,2);
  const q=snap();assert.ok(validateEntry(q));
  for(const k of ['cat','seat','dim','covered'])assert.equal(q.studio[k],true);
  assert.equal(q.studio.bedFire,false);assert.equal(q.studio.fire,true);
  for(const patch of [{seat:false},{up:true},{covered:0},{door:'yes'},{eye:1}])assert.equal(validateEntry({...q,studio:{...q.studio,...patch}}),false);
  for(const k of ['bedroom','bedroomDoor','openDoor','closeDoor','doorTip','lieDown','getUp','backToDesk','lampLow','lampOn','pullQuilt','foldQuilt']){
    assert.ok(messages['game.'+k].every(Boolean),k);
  }
});
