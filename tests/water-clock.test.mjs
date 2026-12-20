import test from 'node:test';
import assert from 'node:assert/strict';
import {eighth} from '../js/tides.mjs';
import {polar,spokes,walkable,nearby,plaza,arrival} from '../js/park/plan.mjs';
import {score,tones,keyRadius,waterClock,touchKey,ringKeys,waveAt,playWater,frameWater,performing,concertLength,poolNote} from '../js/park/water-clock.mjs';

function walk(bridge,dt,speed,inward){
  const clock=waterClock(),notes=[];
  const point=r=>polar(spokes[bridge],r);
  for(let t=0,r=inward?19:11;inward?r>=11:r<=19;t+=dt){
    const {x,z}=point(r),p=point(r+=dt*speed*(inward?-1:1));
    assert.ok(walkable(x,z));
    const last=clock.strike;
    touchKey(clock,x,z,p,t);
    if(last===clock.strike)continue;
    assert.equal(clock.strike.bridge,bridge);
    notes.push(clock.strike.hz);
  }
  return notes;
}

test('all six bridges play six different phrases, reversible even at the sprint frame limit',()=>{
  assert.equal(new Set(score).size,spokes.length);
  for(const i of spokes.keys()){
    const expected=Array.from(score[i],n=>tones[n]);
    assert.equal(expected.length,6);assert.ok(expected.every(Number.isFinite));
    for(const [dt,speed] of [[.016,4.65],[.033,6.2],[.084,8.4]]){
      assert.deepEqual(walk(i,dt,speed,true),expected);
      assert.deepEqual(walk(i,dt,speed,false),expected.toReversed());
    }
  }
});

test('standing, map jumps, rail crossings and jitter cannot hammer a star',()=>{
  const clock=waterClock(),r=keyRadius(0);
  const cross=(a,b,t,x=0)=>touchKey(clock,x,a,{x,z:b},t);
  cross(r,r,0);cross(r+3,r-.1,1);cross(r+.2,r-.2,2,2.6);
  assert.equal(clock.strike,null);
  cross(r+.1,r-.1,3,2.2);assert.equal(clock.strike.time,3);
  cross(r-.1,r+.1,3.1);assert.equal(clock.strike.time,3);
  cross(r+.1,r-.1,3.5);assert.equal(clock.strike.time,3.5);
});

test('a cold audio start keeps the first sprint notes separate, without replaying old steps',()=>{
  const clock=waterClock(),heard=[],bell=(hz,pan,at)=>heard.push({hz,at});
  for(let k=0;k<3;k++){
    const z=keyRadius(k);
    touchKey(clock,0,z+.1,{x:0,z:z-.1},1+k*.16);
  }
  ringKeys(clock,1.36,.02,bell);ringKeys(clock,1.4,.06,bell);
  assert.deepEqual(heard.map(n=>n.hz),tones.slice(0,3));
  assert.ok(heard[1].at-heard[0].at>.1&&heard[2].at-heard[1].at>.1);
  const z=keyRadius(3);
  touchKey(clock,0,z+.1,{x:0,z:z-.1},2);
  ringKeys(clock,6,3,bell);assert.equal(heard.length,3);
});

test('light runs ahead of the feet and reaches the water even after the next note',()=>{
  const clock=waterClock(),r=keyRadius(0);
  touchKey(clock,0,r+.1,{x:0,z:r-.1},0);
  assert.ok(waveAt(clock,3,keyRadius(2),.25)>.9);
  assert.equal(waveAt(clock,3,3,.25),0);
  const second=keyRadius(1);
  touchKey(clock,0,second+.1,{x:0,z:second-.1},.3);
  assert.ok(waveAt(clock,3,3,.92)>.9);
  assert.ok(waveAt(clock,3,3,1.16)>.9);
  assert.equal(waveAt(clock,0,3,.92),0);assert.equal(waveAt(clock,3,3,2),0);
});

test('twelve bars resolve on D, fall silent, and can be stopped or replayed',()=>{
  const clock=waterClock(),p=arrival(plaza);
  assert.equal(concertLength,72*eighth);assert.equal(performing(clock,0),false);
  playWater(clock,3,p);
  const notes=[];
  for(let i=0;i<72;i++){
    const note=poolNote(clock,3+(i+.5)*eighth);
    if(!note)continue;
    assert.equal(note.step,i);assert.ok(Math.abs(note.pan)<=1&&tones.includes(note.hz));
    assert.ok(Math.abs(note.swell-1)<1e-7);notes.push(note.hz);
  }
  assert.ok(notes.length>20);assert.equal(notes.at(-1),tones[0]);
  assert.equal(poolNote(clock,3+71*eighth),undefined);
  assert.equal(performing(clock,3+concertLength),false);
  playWater(clock,36,p);assert.equal(poolNote(clock,36).step,0);
  playWater(clock,37,p);assert.equal(performing(clock,37),false);assert.equal(clock.view,null);
});

test('the opening retreat follows a clear radius, turns the short way and never takes back steering',()=>{
  for(let i=0;i<24;i++){
    const a=Math.PI*i/12,clock=waterClock();
    const p={...polar(a,3.45),angle:a+3*Math.PI+.45,pitch:.02};
    playWater(clock,2,p);assert.ok(Math.abs(clock.view.turn+.45)<1e-7);
    for(let j=0;j<=100;j++){
      frameWater(clock,2+.02*j,p,false);
      assert.ok(walkable(p.x,p.z));assert.equal(nearby(p),plaza);
    }
    assert.ok(Math.abs(Math.hypot(p.x,p.z)-8)<1e-6);
    assert.ok(Math.cos(clock.bearing+p.angle)>.999);assert.equal(clock.view,null);
    p.pitch=.08;frameWater(clock,5,p,false);assert.equal(p.pitch,.08);
  }
  const p={...arrival(plaza),z:9.5},clock=waterClock();
  playWater(clock,1,p);frameWater(clock,1,p,true);
  assert.equal(p.z,9.5);assert.equal(clock.view,null);
});
