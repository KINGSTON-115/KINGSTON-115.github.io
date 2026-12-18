import test from 'node:test';
import assert from 'node:assert/strict';
import {contest,finish,flightFrame,gates,hoops,inputNote,lap,rings,rivalAt,rivalTime,rounds,tick,turbo} from '../js/park/challenges.mjs';
import {ribbon} from '../js/park/orbit.mjs';
import {pickLily} from '../js/park/impressions.mjs';
import {PerspectiveCamera} from 'three';

const start=id=>({...contest(id,()=>.45),phase:'play'});
test('the ribbon joins edge to opposite edge and restores the steering frame after two turns',()=>{
  for(let d=0;d<=lap;d+=16){
    const a=ribbon(d),b=ribbon(d+lap),c=ribbon(d+finish);
    assert.ok(a.at(4,1).distanceTo(b.at(-4,-1))<1e-7);
    assert.ok(a.at(4,1).distanceTo(c.at(4,1))<1e-7);
    assert.ok(a.f.dot(b.f)>.999999&&a.x.dot(b.x)<-.999999&&a.y.dot(b.y)<-.999999);
    assert.ok(Math.abs(a.y.dot(a.f))<1e-7);
    assert.ok(a.y.dot(ribbon(d+.1).y)>.999,'no camera cut at the seam');
  }
  assert.equal(rivalAt(rivalTime),finish);
});

test('pause, instructions and results freeze motion, energy and input',()=>{
  for(const id of ['orbit','garden','gold'])for(const phase of ['ready','hold','done']){
    const c={...contest(id),phase,listen:true},before=structuredClone(c);
    turbo(c);tick(c,.084,1,1);inputNote(c,c.notes[0]);assert.deepEqual(c,before);
  }
});

test('a crystal cannot recharge twice or overflow, and a barrier cuts a boost',()=>{
  const c=start('orbit');c.energy=3;c.d=gates[0].at-.1;
  tick(c,.084);tick(c,.084);assert.equal(c.energy,3);assert.equal(c.hits,1);
  turbo(c);turbo(c);assert.equal(c.energy,2);assert.ok(c.boost>0);
  c.next=gates.findIndex(g=>g.hazard);const obstacle=gates[c.next];
  c.d=obstacle.at-.1;c.x=obstacle.x;tick(c,.084);
  assert.equal(c.boost,0);assert.ok(c.slow>0);assert.equal(c.chain,0);
});

function run(id,dt,steer){
  const c=start(id),race=id==='orbit';
  while(c.phase==='play'&&c.time<120){
    const target=(race?gates:hoops)[c.next];
    const x=target?.hazard?(target.x===0?3:0):target?.x??0;
    turbo(c);tick(c,dt,steer?(x-c.x)*4:0,race?1:((target?.y??10)-c.y)*4);
    assert.ok(c.energy>=0&&c.energy<=3);
  }
  assert.equal(c.phase,'done');return c;
}
for(const fps of [12,30,60,120]){
  test(`orbit at ${fps} fps: steer to win, don't just mash boost`,()=>{
    const c=run('orbit',1/fps,true);
    assert.equal(c.d,finish);assert.equal(c.next,gates.length);
    assert.equal(c.hits,gates.filter(g=>!g.hazard).length);
    assert.ok(c.time<rivalTime);assert.ok(run('orbit',1/fps,false).time>rivalTime);
  });
  test(`the entire ${rings}-ring glide can be flown at ${fps} fps`,()=>{
    const c=run('gold',1/fps,true);
    assert.equal(c.hits,rings);assert.equal(c.chain,rings);assert.equal(c.score,6300);
    const a=flightFrame(0),b=flightFrame(c.d);
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1e-7);
    assert.ok(c.time>51&&c.time<53);
  });
}

test('the four flowers can be played on the pond on a landscape phone',()=>{
  const camera=new PerspectiveCamera(56.13,844/390,.06,235);
  camera.position.set(0,2.56,21.3);camera.lookAt(0,.74,13);camera.updateMatrixWorld();
  for(let i=0;i<4;i++)assert.equal(pickLily(camera,(422+(i-1.5)*105)/844,218/390),i);
  assert.equal(pickLily(camera,.5,.2),-1);
  assert.equal(pickLily(camera,.06,.54),-1);
});

function listen(c){
  const demo=[];
  for(let i=0;i<200&&!c.listen;i++){
    assert.equal(inputNote(c,2),false);
    const note=tick(c,.084);if(note!=null)demo.push(note);
  }
  assert.ok(c.listen);assert.equal(demo.length,c.round+3);return demo;
}
test('lilies replay the same motif one note longer, with no auto-input or ambiguous repeated key',()=>{
  const c=start('garden');let prev=[];
  for(let i=0;i<rounds;i++){
    const demo=listen(c);
    assert.ok(demo.every((n,j)=>n>=0&&n<4&&n!==demo[j-1]));
    if(i)assert.deepEqual(demo.slice(0,-1),prev);
    for(const n of demo)assert.equal(inputNote(c,n),true);
    prev=demo;
  }
  assert.equal(c.phase,'done');assert.equal(c.round,6);assert.equal(c.hearts,3);assert.equal(c.score,2550);
});
test('a mistake repeats the phrase, the third ends the performance',()=>{
  const c=start('garden');
  for(let life=2;life>=0;life--){
    const demo=listen(c);assert.deepEqual(demo,c.notes.slice(0,3));
    inputNote(c,(demo[0]+1)%4);assert.equal(c.hearts,life);assert.equal(c.score,0);
    assert.equal(c.phase,life?'play':'done');
  }
});
