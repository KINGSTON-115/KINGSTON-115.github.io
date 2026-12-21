import test from 'node:test';
import assert from 'node:assert/strict';
import {rainbow} from '../js/park/promise.mjs';
import {embark,helm,shipLabel,seaPrint,validSeaPrint,walkShip} from '../js/park/king-route.mjs';
import {aloft,bySong,castStarSail,driftSail,homeActions,nightLength,stepAshore,uranus,windowIndex} from '../js/park/uranus.mjs';
import {advanceSong,bellAt,bells,bench,halfFrame,limit,listen,lookout,pier,pitchWidth,posts,record,songBook,tapBell,validScore,windSong} from '../js/park/wind-song.mjs';
import {beacons} from '../js/park/star-sail.mjs';
import {bookmark,placeName,validateEntry} from '../js/park/bindings.mjs';
import {soaring} from '../js/park/soaring.mjs';
import {parkWords} from '../js/park/words.mjs';

function memory(){
  const values=new Map();return {getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
}
function trip(storage=memory(),reduced=false){
  const sea=rainbow({},0),p={};sea.songBook=songBook(storage);
  embark(sea,p,uranus.id,true);const s=sea.ship,w=s.wind;
  return {s,w,p,sea,act:(key,i)=>helm(sea,p,key,12,reduced,i),actions:()=>homeActions(s,p,reduced)};
}

test('landing is offered only after the last fold; both routes back preserve the sky ledger',()=>{
  for(const reduced of [false,true]){
    const {s,sea,p,act,actions}=trip(memory(),reduced);s.lamps=5;castStarSail(s,p,reduced);
    if(reduced){for(let i=0;i<3;i++)act('E');}else driftSail(s,p,nightLength,false,0,0);
    assert.equal(actions().reset,'sailBell');assert.equal(act('R'),'bell');act('E');
    assert.equal(actions().reset,'toIsle');act('R');assert.deepEqual(p,pier);assert.ok(s.isle&&!aloft(s));
    assert.equal(s.arc,undefined);assert.ok(validSeaPrint(seaPrint(sea),p));
    act('R');assert.deepEqual(p,lookout);act('R');assert.deepEqual(p,pier);
    act('E');assert.deepEqual(p,bench);act('Q');assert.ok(s.isle&&!s.harp);act('Q');
    assert.ok(aloft(s)&&s.unfurled&&s.moored);assert.equal(s.arc,nightLength);assert.equal(s.fold,1);
    assert.ok(validSeaPrint(seaPrint(sea),p));act('R');act('E');act('R');
    assert.equal(s.memory,windowIndex);assert.equal(s.lamps,5);assert.ok(!s.isle&&!s.harp);
    assert.equal(sea.log,undefined);assert.equal(sea.stamps,undefined);
  }
});

test('a route around the chimes connects both piers without walkable open water or solid brass',()=>{
  const {s,p}=trip();stepAshore(s,p);const walk=(x,z)=>walkShip(s,x,z);
  const route=[[0,15.6],[0,1.8],[2.68,1.8],[2.68,-1.8],[0,-1.8],[0,-12.48]];
  for(let j=1;j<route.length;j++)for(let n=0;n<=100;n++){
    const [x,z]=route[j].map((v,k)=>v*n/100+route[j-1][k]*(1-n/100));assert.ok(walk(x,z));
  }
  for(const [x,z] of [...posts,[0,0],[2.06,0],[2,11],[2,-8],[0,18],[0,-16],[6,0]])assert.ok(!walk(x,z));
});

test('all five bell bodies and tails stay playable in portrait and landscape, never the sky',()=>{
  assert.deepEqual([bells[0],bells[1],bells[3]],beacons);
  for(const ratio of [.42,.75,1,1.55,2.2,3]){
    const h=halfFrame(ratio);
    for(let i=0;i<5;i++)for(const side of [-1,0,1]){
      const u=((i-2)*pitchWidth+side*.315)/(h*ratio);
      assert.ok(Math.abs(u)<1);assert.equal(bellAt(u,.5/h,ratio),i);assert.equal(bellAt(u,-.89/h,ratio),i);
    }
    assert.equal(bellAt(0,.94,ratio),-1);assert.equal(bellAt(-.99,0,ratio),-1);
  }
});

test('a take follows the player’s timing and lights each window pendant once, even for a repeated pitch',()=>{
  const storage=memory(),{s,p,act,w}=trip(storage);stepAshore(s,p);act('E');act('E');advanceSong(w,5);
  act('note',0);advanceSong(w,.413);act('note',0);advanceSong(w,.702);act('note',4);
  assert.equal(act('E'),'saved');assert.deepEqual(songBook(storage).notes,[[0,0],[0,413],[4,702]]);
  w.pending.length=0;act('R');assert.ok(bySong(s));assert.equal(s.memory,windowIndex);
  advanceSong(w,.72);assert.equal(w.pending.length,0);advanceSong(w,.03);assert.equal(w.glints.length,1);
  advanceSong(w,.41);assert.equal(w.glints.length,2);advanceSong(w,.72);assert.equal(w.glints.length,3);
  assert.deepEqual(w.pending.map(n=>n.i),[0,0,4]);assert.ok(!w.play);
  act('Space');assert.ok(w.play);act('Space');assert.ok(!w.play);
  const again=trip(storage,true);again.act('E');again.act('G');assert.ok(bySong(again.s));
});

test('audition, cancellation and partial takes cannot replace a saved song; recording is bounded',()=>{
  const book=songBook(memory()),w=windSong(book);listen(w);advanceSong(w,25);
  assert.ok(!w.play&&!book.notes);assert.ok(w.pending.length>2);book.save([[3,0]]);
  record(w);tapBell(w,1);assert.equal(listen(w),'cancel');record(w);record(w);
  assert.deepEqual(book.notes,[[3,0]]);record(w);tapBell(w,-1);tapBell(w,5);tapBell(w,1.1);
  for(let j=0;j<limit;j++){advanceSong(w,5);tapBell(w,j%5);}
  assert.equal(w.draft,undefined);assert.equal(w.pending.length,limit);assert.equal(book.notes.length,limit);
  assert.deepEqual(book.notes[1],[1,3000]);assert.ok(validScore(book.notes));
  listen(w);tapBell(w,2);assert.equal(w.play,undefined);
});

test('storage failures keep a session tune, malformed old data can never play',()=>{
  const blocked={getItem(){throw Error();},setItem(){throw Error();}},w=windSong(songBook(blocked));
  record(w);tapBell(w,4);assert.equal(record(w),'session');listen(w);advanceSong(w,.1);assert.equal(w.pending.at(-1).i,4);
  for(const value of [null,{},[],[null],[[0,32]],[[0,0,1]],[[1,0],[4,3001]],[[1,0],[4,-1]],[[.3,0]],[[5,0]],Array(17).fill([1,0])]){
    assert.ok(!validScore(value));assert.equal(songBook({getItem:()=>JSON.stringify(value)}).notes,undefined);
  }
});

test('a postcard records the view, never a composition, playback or recording state',()=>{
  const {sea,p,s,act,actions}=trip();stepAshore(s,p);
  for(const key of ['G','R','E','E','note','E','G']){
    act(key,2);
    const q=JSON.parse(JSON.stringify({...bookmark('rainbow',p,{rainbow:sea,sky:{hour:19,weather:'clear',rain:0,bow:0,opacity:1}}),src:'data:image/jpeg;base64,/9j/abcd'}));
    assert.ok(validateEntry(q));assert.equal(placeName(q,k=>k),shipLabel(s));assert.ok(!('wind' in q.rainbow));
    for(const label of Object.values(actions()))assert.ok(parkWords['game.'+label]?.every(Boolean),label);
    for(const change of [{isle:1},{land:false},{lit:true},{lamps:undefined},{course:'drift'},{memory:0},{arc:76}])assert.ok(!validSeaPrint({...q.rainbow,...change},p));
    if(s.harp){assert.ok(!validSeaPrint(q.rainbow,{...p,angle:.1}));assert.ok(!validSeaPrint({...q.rainbow,isle:undefined},p));}
  }
  assert.equal(soaring.mixes.listening.glass,0);assert.equal(soaring.mixes.tidal.drums,0);
});
