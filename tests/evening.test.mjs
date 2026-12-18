import test from 'node:test';
import assert from 'node:assert/strict';
import {messages} from '../js/locales.mjs';
import {doorPose,openStudy,sitDown,stations,studyFloor,spot} from '../js/park/study.mjs';
import {chair,tea,lamp,byChair,settle,standUp,beckon,evening,weatherAt,changeNight,clockHands,readLetter,sealLetter,nights,forecasts} from '../js/park/evening.mjs';

function shelf(){
  const data=new Map();
  return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k),data};
}
const blocked={getItem(){throw Error('private')},setItem(){throw Error('quota')},removeItem(){throw Error('private')}};

test('the armchair is walkable to, not through, and never counts as a project',()=>{
  for(const {x,z} of [chair,tea,lamp,{x:-5,z:3}])assert.ok(!studyFloor(x,z));
  const approach={x:1.74,z:3.12,angle:Math.PI/2,pitch:-.36};
  assert.ok(studyFloor(approach.x,approach.z));assert.ok(byChair(approach));
  assert.ok(!byChair(doorPose));assert.ok(!byChair({...approach,angle:0}));
  for(const start of [doorPose,approach,...stations.map(spot)]){
    const p={...start},room=openStudy(0);
    settle(room,p,8);assert.deepEqual(p,chair);
    p.angle+=.7;p.pitch+=.3;settle(room,p,10);beckon(room.seat,11);
    assert.equal(room.seat.call,11);beckon(room.seat,11.4);assert.ok(room.seat.pet<0);
    beckon(room.seat,13);assert.equal(room.seat.pet,13);
    standUp(room,p);assert.deepEqual(p,start);assert.equal(room.seat,null);
    assert.equal(room.seen.size,0);assert.equal(room.lit,null);
    sitDown(room,stations[0],15);settle(room,p,16);assert.equal(room.seat,null);
  }
});

test('the window can change course halfway through a shower, and remembers the chosen sky',()=>{
  const store=shelf(),room=evening(store);
  assert.deepEqual(weatherAt(room,0),{rain:0,snow:0});changeNight(room,0,store);
  assert.equal(evening(store).weather,1);assert.deepEqual(weatherAt(room,0,true),{rain:1,snow:0});
  const middle=weatherAt(room,1.3);assert.equal(middle.rain,.5);changeNight(room,1.3,store);
  assert.deepEqual(weatherAt(room,1.3),middle);
  for(let i=0;i<=30;i++){
    const {rain,snow}=weatherAt(room,i/10+1.3);
    assert.ok(rain>=0&&snow>=0&&rain+snow<=1);
  }
  assert.deepEqual(weatherAt(room,6),{rain:0,snow:1});
  assert.equal(evening(store).weather,2);changeNight(room,7,store);
  assert.deepEqual(weatherAt(room,10),{rain:0,snow:0});
  const temp=evening(blocked);changeNight(temp,0,blocked);assert.equal(temp.weather,1);
});

test('the window clock uses local time with the fractional hour hand',()=>{
  assert.deepEqual(clockHands(new Date(2026,11,12,0,0,0)),[0,0,0]);
  assert.deepEqual(clockHands(new Date(2026,11,12,15,30,0)),[3.5/12,.5,0]);
});

test('one local letter survives a visit; no truncated saves or pretend success on storage failure',()=>{
  const store=shelf(),words='Unfinished\n今晚，下了雪。';
  assert.equal(readLetter(store),undefined);assert.ok(sealLetter(words,store));
  changeNight(evening(store),2,store);
  assert.equal(readLetter(store).text,words);assert.ok(!sealLetter('x'.repeat(361),store));
  assert.equal(readLetter(store).text,words);assert.ok(sealLetter('  \n',store));
  assert.equal(readLetter(store),undefined);assert.equal(store.data.size,1);
  assert.equal(evening(store).weather,1);
  assert.equal(readLetter(blocked),undefined);assert.equal(sealLetter('hello',blocked),false);
  for(const data of ['broken','null','{"text":1,"date":123}','{"text":"abc","date":1e92}'])
    assert.equal(readLetter({getItem:()=>data}),undefined);
});

test('the after-hours controls are bilingual',()=>{
  for(const k of [...nights,...forecasts,'armchair','beckon','scratchEars','letter','keepsake','dearSelf','letterLocal','sealLetter','foldLetter','letterError'])
    assert.ok(messages['game.'+k]?.every(Boolean),k);
});
