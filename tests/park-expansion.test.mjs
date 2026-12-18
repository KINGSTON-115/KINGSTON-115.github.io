import test from 'node:test';
import assert from 'node:assert/strict';
import { almanac,advanceSky,clockFace,forecast } from '../js/park/almanac.mjs';
import { contest,tick } from '../js/park/challenges.mjs';
import { length,presets,trace } from '../js/park/control-loop.mjs';
import { viewpoint,fly,floor,aerostats } from '../js/park/aerial.mjs';
import { wheel } from '../js/park/plan.mjs';

function elapse(s,seconds,running=true){
  for(let i=0;i<seconds*30;i++)advanceSky(s,1/30,running,false);
}
test('a day at the lake takes eight active minutes; the clock crosses midnight and freezes in menus',()=>{
  const sky=almanac();
  assert.equal(clockFace(sky.hour),'21:15');assert.equal(clockFace(24),'00:00');
  elapse(sky,10,false);assert.equal(sky.hour,21.25);
  elapse(sky,60);assert.equal(clockFace(sky.hour),'00:15');
  assert.equal(sky.weather,'snow');assert.equal(sky.day,0);
  elapse(sky,240);assert.equal(clockFace(sky.hour),'12:15');
  assert.equal(sky.day,1);assert.equal(sky.weather,'clear');
  elapse(sky,20);assert.equal(sky.rain,1);
  elapse(sky,160);assert.ok(Math.abs(sky.hour-21.25)<1e-8);
  assert.equal(sky.weather,'meteors');
  assert.deepEqual([3,5,10,13,15,17,19,23].map(forecast),['snow','bloom','clear','rain','clear','amber','clear','meteors']);
});

test('time presets take the short way round; weather is independent, and rain leaves a fading rainbow',()=>{
  const sky=almanac();sky.aim=6;
  advanceSky(sky,.02,true,false);assert.ok(sky.hour>21.25);
  elapse(sky,4);assert.equal(sky.hour,6);assert.equal(sky.weather,'bloom');assert.equal(sky.dusk,1);
  sky.choice='rain';elapse(sky,3);assert.equal(sky.rain,1);
  sky.choice='amber';elapse(sky,3);assert.equal(sky.rain,0);assert.ok(sky.bow>.8);
  elapse(sky,28);assert.equal(sky.bow,0);assert.equal(sky.hour,6);
  sky.choice='auto';elapse(sky,3);assert.equal(sky.weather,'bloom');
});

test('reduced motion starts pinned and switches lighting immediately; explicit playback still works',()=>{
  const s=almanac(true);advanceSky(s,.08,true,true);assert.equal(s.hour,21.25);
  s.aim=12;advanceSky(s,.08,true,true);assert.equal(s.hour,12);assert.equal(s.day,1);assert.equal(s.weather,'clear');
  s.choice='rain';advanceSky(s,.08,true,true);assert.equal(s.rain,1);
  s.aim=null;advanceSky(s,.08,true,true);assert.ok(s.hour>12);
});

function run(params,hz=60){
  const c=contest('lab',Math.random,params);c.phase='play';
  for(let i=0;i<hz*55&&c.phase==='play';i++)tick(c,1/hz);
  assert.equal(c.phase,'done');return c;
}
test('120 Hz steering produces the same samples, trajectory and finish score at different frame rates',()=>{
  assert.equal(trace(0),0);assert.equal(Math.abs(trace(length)),0);
  for(const params of Object.values(presets)){
    const reference=run(params);
    for(const hz of [12,24,30,59,120,144]){
      const c=run(params,hz);
      for(const key of ['samples','x','d','score','time','rms'])assert.equal(c[key],reference[key]);
      assert.deepEqual(c.plot,reference.plot);
      assert.ok(c.plot.length<=160&&Math.abs(c.time*120-c.samples)<1e-6);
    }
  }
});

test('the unstable preset loses the line, a stable one outperforms sluggish control, and tuning can beat both',()=>{
  const slow=run(presets.gentle),lost=run(presets.hunt),stable=run(presets.balanced),fine=run([22,6,7]);
  assert.ok(lost.d<length&&lost.peak>5&&lost.miss>.28);
  assert.equal(slow.d,length);assert.equal(stable.d,length);
  assert.ok(stable.time<slow.time&&stable.rms<slow.rms&&stable.score>slow.score);
  assert.ok(fine.score>stable.score&&fine.score>=750);
});

test('steering can be rescued in flight; hold, ready and finish freeze the scope and the controller',()=>{
  const c=contest('lab',Math.random,presets.hunt);
  for(const phase of ['ready','play','hold','play','done']){
    c.phase=phase;
    if(phase!=='play'){
      const before=structuredClone(c);tick(c,.084,1,-1);assert.deepEqual(c,before);
    }else if(c.samples===0){
      for(let i=0;i<300;i++)tick(c,1/60);
    }else{
      c.gains=presets.balanced.slice();
      for(let i=0;i<2400;i++)tick(c,1/60);
      assert.equal(c.d,length);assert.equal(c.phase,'done');
    }
  }
  const retry=contest('lab',Math.random,c.gains);retry.gains[0]=0;
  assert.equal(c.gains[0],13);assert.equal(retry.samples,0);assert.equal(retry.d,0);
});

test('aerial views are independent; the drone obeys the lake boundary and clears the wheel and balloons',()=>{
  assert.deepEqual(viewpoint(3),viewpoint());
  assert.ok(floor(wheel.x,wheel.z)>28);
  for(const [x,y,z,r] of aerostats)assert.ok(floor(x,z)>y+r*1.35+.88);
  for(let i=0;i<3;i++){
    const p=viewpoint(i);
    assert.ok(p.y>=floor(p.x,p.z));
    for(let j=0;j<1600;j++){
      p.angle+=.009;fly(p,.084,Math.cos(j/90),1,j<480?1:-1);
      assert.ok(p.y>=floor(p.x,p.z)&&p.y<=44);
      assert.ok(Math.hypot(p.x,p.z)<=46.000001);
    }
  }
  const p=viewpoint();p.angle=0;fly(p,.08,0,1,1);
  assert.equal(p.x,viewpoint().x);assert.ok(p.z<viewpoint().z&&p.y>viewpoint().y);
});
