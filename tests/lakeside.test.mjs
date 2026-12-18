import test from 'node:test';
import assert from 'node:assert/strict';
import { messages } from '../js/locales.mjs';
import { lakeside,arrival,coveAngle,advance,polar,nearby,distance,walkable,wheel } from '../js/park/plan.mjs';
import { almanac,advanceSky,clockFace } from '../js/park/almanac.mjs';
import { dayLength,hourAt,takeSeat,stepDay,turnDay,dayAction,restoreSky,verse,survey,brood,firefly } from '../js/park/phenology.mjs';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
test('the eastern pier connects to the path, not through the bench or into the water',()=>{
  const approach=arrival(lakeside),p=polar(coveAngle,24);
  assert.equal(nearby(approach),lakeside);
  for(let r=24;r<=40.5;r+=.04){
    const {x,z}=polar(coveAngle,r);
    assert.ok(walkable(x,z),`gap at ${r}`);
  }
  advance(p,approach.x-p.x,approach.z-p.z);
  close(distance(p,approach),0);
  advance(p,7,0);assert.ok(p.x<lakeside.x-1.4);
  advance(p,0,-7);assert.ok(p.z>9&&walkable(p.x,p.z));
  assert.ok(!walkable(lakeside.x,lakeside.z));
});

test('the 96-second day reads the same at three frame rates and puts the visitor’s sky back',()=>{
  for(const fps of [12,30,60]){
    const sky=almanac();sky.hour=sky.aim=1.25;sky.choice='snow';advanceSky(sky,0,false,true);
    const before={...sky},seat=takeSeat(sky,false),seen=new Set();
    assert.equal(clockFace(sky.hour),'05:24');
    for(let i=0;i<=dayLength*fps;i++){
      const last=sky.hour;stepDay(seat,sky,1/fps,false);advanceSky(sky,1/fps,true,false);
      assert.ok(sky.hour>=last);seen.add(verse(sky));
    }
    assert.deepEqual([...seen],['lakeMist','lakeTrain','lakeRain','lakeBow','lakeBoat','lakeLights','lakeStars']);
    for(const key of seen)assert.ok(messages['game.'+key].every(Boolean));
    assert.equal(clockFace(sky.hour),'22:30');assert.equal(dayAction(seat,false),'lakeReplay');
    turnDay(seat,sky,false);assert.equal(sky.hour,hourAt(0));
    restoreSky(seat,sky);assert.deepEqual(sky,before);
  }
});

test('hold, resume, manual forecast and reduced-motion stepping are independent',()=>{
  const sky=almanac(),seat=takeSeat(sky,false);
  stepDay(seat,sky,20,false);turnDay(seat,sky,false);stepDay(seat,sky,12,false);
  assert.equal(seat.elapsed,20);assert.equal(dayAction(seat,false),'lakeContinue');
  turnDay(seat,sky,false);stepDay(seat,sky,.1,false);assert.equal(seat.elapsed,20.1);
  seat.saved=null;sky.choice='rain';sky.aim=12;
  restoreSky(seat,sky);assert.equal(sky.aim,12);assert.equal(dayAction(seat,false),'lakeReplay');
  turnDay(seat,sky,true);stepDay(seat,sky,60,true);assert.equal(seat.elapsed,0);
  const weather=[];
  for(let i=0;i<7;i++){
    assert.equal(dayAction(seat,true),'lakeSkip');turnDay(seat,sky,true);weather.push(sky.weather);
  }
  assert.deepEqual(weather,['bloom','clear','rain','clear','amber','clear','meteors']);
  assert.equal(sky.bow,0);assert.equal(dayAction(seat,true),'lakeReplay');
  restoreSky(seat,sky);assert.equal(sky.choice,'rain');assert.equal(sky.aim,12);
});

test('the BeiDou hull steers along its wake and the ducklings follow in a separate pond',()=>{
  for(let t=0;t<48;t+=.04){
    const p=survey(t),q=survey(t+.0001),r=Math.hypot(p.x,p.z);
    assert.ok(r>45&&r<48.3&&distance(p,wheel)>7);
    assert.ok(p.x>44||p.z<7||p.z>14,'clear of pier');
    assert.ok(p.speed>0&&p.speed<3.3);
    assert.ok(Math.abs((q.x-p.x)/.0001-p.speed*Math.sin(p.heading))<.001);
    assert.ok(Math.abs((q.z-p.z)/.0001-p.speed*Math.cos(p.heading))<.001);
    close(distance(p,survey(t-48)),0);
    for(let i=0;i<4;i++){
      const duck=brood(t,i);
      assert.ok(duck.x>37&&duck.z<5.2&&distance(duck,p)>2);
      if(i)close(distance(duck,brood(t-1.34,i-1)),0);
    }
  }
});

test('the bell trail meets the heart continuously and closes in three dimensions',()=>{
  const tip=firefly(2.5),end=firefly(5.7),before=firefly(2.5-1e-9);
  for(const k of ['x','y','z']){close(before[k],tip[k]);close(end[k],tip[k]);}
  assert.ok(firefly(3.3).x<tip.x&&firefly(4.9).x>tip.x);
  assert.ok(firefly(4.1).y>tip.y);
});
