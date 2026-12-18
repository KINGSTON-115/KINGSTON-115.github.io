import test from 'node:test';
import assert from 'node:assert/strict';
import {catDoor,printDoor,negative} from '../js/exhibition.mjs';
import {messages} from '../js/locales.mjs';
import {photos,nearby} from '../js/park/plan.mjs';
import {besidePrint} from '../js/park/pier.mjs';
import {almanac} from '../js/park/almanac.mjs';
import {takeSeat,stepDay,restoreSky} from '../js/park/phenology.mjs';
import {newStride,pushOff,releaseJump} from '../js/park/course.mjs';
import {borrow,giveBack,subject,poseFor,withinReach,developMoment,catStart,moments,
  benchZ,seatHeight,boxes,trees,canProwl,perch,prowl,bat,spool} from '../js/park/cat-trail.mjs';

test('the fourth gallery door uses a stable photo key, not a twilight seal',()=>{
  assert.deepEqual(photos.filter(item=>printDoor(item.id)).map(item=>item.number),['02','03','09','22']);
  assert.equal(printDoor(moments.at(-1).stem),catDoor);
  assert.equal(negative(catDoor.stem),undefined);
  for(const {stem,pose,line,action} of moments){
    const item=photos.find(p=>p.id===stem);
    assert.equal(nearby(besidePrint(item)),item);
    assert.ok(canProwl(pose.x,pose.z));assert.equal(perch(pose.x,pose.z),0);
    for(const key of ['photograph.'+stem,'game.'+line,'game.'+action,catDoor.label,'game.cat','game.catAlbum']){
      assert.ok(messages[key]?.length===2&&messages[key].every(Boolean),key);
    }
  }
});

test('returning even after replay restores the interrupted call, boat, weather and held seat',()=>{
  const sky=almanac(false),original={...sky},seat=takeSeat(sky,false);
  stepDay(seat,sky,38,false);seat.call=44;seat.hold=true;seat.pitch=.41;
  const bench={...sky},story=borrow(46,seat,sky,8);
  restoreSky(seat,sky);assert.deepEqual(sky,original);
  story.start=172;
  const returned=giveBack(story,186,sky);
  assert.equal(returned.seated,seat);assert.equal(186-seat.call,2);
  assert.equal(186-returned.coveStart,38);assert.equal(seat.pitch,.41);assert.ok(seat.hold);
  assert.deepEqual(sky,bench);restoreSky(seat,sky);assert.deepEqual(sky,original);
  assert.equal(giveBack(borrow(8,null,sky,0,true),99,sky),undefined);
});

test('the path can be walked straight through on a single thumb, with only one exposure per subject',()=>{
  for(const dt of [1/120,1/30,.084]){
    const p={...catStart},s=newStride(),story=borrow(0,null,{},0);
    let captures=0,time=0;
    for(const [i,m] of moments.entries()){
      assert.equal(subject(story),m);assert.equal(poseFor(story,p,time),false);
      for(let j=0;j<1000&&!withinReach(story,p);j++){
        prowl(p,s,dt,0,-3.84);time+=dt;
      }
      assert.ok(poseFor(story,p,time));assert.ok(!poseFor(story,p,time));
      assert.equal(developMoment(story,time+.85,()=>++captures),undefined);
      assert.equal(developMoment(story,time+1.26,()=>++captures),m);
      for(let j=0;j<80;j++)developMoment(story,time+1.26+j*.014,()=>++captures);
      assert.equal(captures,i+1);assert.equal(story.shot,null);
      assert.deepEqual(p,m.pose);time+=3;
    }
    assert.equal(subject(story),undefined);assert.ok(!poseFor(story,p,time));
    assert.deepEqual(story.prints,[1,2,3]);
  }
});

test('a kitten fits under the slats; the side crate gives it enough height to land above them',()=>{
  for(const dt of [.084,1/60]){
    const p={x:0,z:benchZ},s=newStride();
    function leap(speed,duration){
      pushOff(s);releaseJump(s);
      for(let t=0;t<1;t+=dt)prowl(p,s,dt,0,t<duration?speed:0);
    }
    pushOff(s);releaseJump(s);
    for(let t=0;t<1;t+=dt){prowl(p,s,dt,0,0);assert.ok(s.y<=1.08);}
    assert.ok(s.ground);assert.equal(s.y,0);
    p.x=boxes[1][0];p.z=8.8;
    leap(-3.84,.45);assert.equal(s.y,boxes[1][4]);
    leap(-3.84,.4);assert.equal(s.y,seatHeight);assert.ok(s.ground);
    for(let j=0;j<100;j++)prowl(p,s,dt,0,-4);
    assert.ok(p.z>benchZ-1);assert.equal(s.y,seatHeight);
    const exit={...p},climber={...s};
    pushOff(climber);releaseJump(climber);
    for(let j=0;j<96;j++)prowl(exit,climber,dt,0,-3.84);
    assert.ok(exit.z<benchZ-1.4);assert.equal(climber.y,0);
    leap(3.84,.72);assert.equal(s.y,boxes[1][4]);
    for(let j=0;j<75;j++)prowl(p,s,dt,0,3.84);
    assert.equal(s.y,0);
    for(const [x,z] of trees)assert.ok(!canProwl(x,z));
    assert.ok(!canProwl(0,-13.4));assert.ok(!canProwl(0,19));
  }
});

test('the yarn rests until touched, splashes, rolls under the bench and bounces off the fence',()=>{
  const ball=spool(),away={...catStart},paw={x:ball.x,z:ball.z+.72,angle:0};
  bat(ball,away,0,.08,0);bat(ball,paw,1.1,.08,.1);assert.deepEqual(ball,spool());
  bat(ball,paw,0,.08,.2,3.84);assert.ok(ball.vz<0);assert.equal(ball.kick,.2);
  for(let i=0;i<108;i++)bat(ball,away,0,.084,.3+i*.084);
  assert.ok(ball.wet>0);assert.ok(Math.abs(ball.vz)<.04);
  Object.assign(ball,{x:0,z:7.6,vz:-9});bat(ball,away,0,.74,10);assert.ok(ball.z<benchZ-1);
  Object.assign(ball,{x:8.4,z:0,vx:8});bat(ball,away,0,.12,11);assert.ok(ball.vx<0&&ball.x<8.6);
});
