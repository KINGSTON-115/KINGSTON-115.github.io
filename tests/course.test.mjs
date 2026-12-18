import test from 'node:test';
import assert from 'node:assert/strict';
import { marks,starts,floorAt,allowed } from '../js/park/regions.mjs';
import { trail,legSize,stages,summit,wind,newStride,pushOff,releaseJump,hop,climb,restore,flyBy,flightTime } from '../js/park/course.mjs';

for(const fps of [12,24,30,60,120])for(const hold of [false,true]){
  test(`Fuji: ${hold?'continuous':'individual'} jumps reach every print at ${fps} fps`,()=>{
    const p={...starts.fuji},s=newStride(),collected=[],steps=[];
    let event,prev=0;
    if(hold)pushOff(s);
    for(let j=0;j<fps*180;j++){
      if(!hold&&s.ground){pushOff(s);releaseJump(s);}
      const a=trail[s.index].angle;
      event=climb(p,s,1/fps,Math.sin(a),-Math.cos(a));
      assert.notEqual(event,'reset',`fell at ${s.index}`);
      if(prev!==s.index){
        const {x,y,z,r}=trail[s.index];
        assert.ok(allowed('fuji',x,z));assert.equal(floorAt('fuji',x,z),y);
        assert.ok(Math.hypot(x-p.x,z-p.z)<r+.25);
        assert.ok(s.y>=y-1e-5);
        steps.push(s.index);prev=s.index;
        if(s.index%legSize===0)collected.push([x,z,stages[collected.length]]);
      }
      if(event==='peak')break;
    }
    assert.equal(event,'peak');assert.equal(s.best,54);
    assert.deepEqual(collected,marks.fuji);
    assert.deepEqual(steps,Array.from({length:summit},(_,i)=>i+1));
  });
}

test('All steps catch a fall on the most recent landing, not the beginning of the course',()=>{
  for(let i=0;i<=summit;i++){
    const p={},s=newStride();s.best=i;restore(p,s);const saved={...p};
    let event;
    for(let j=0;j<180&&!event;j++)event=climb(p,s,1/60,1,0);
    assert.equal(event,'reset',`miss at ${i}`);assert.deepEqual(p,saved);
    assert.ok(s.ground&&!s.held&&!s.buffer);assert.equal(s.index,i);assert.equal(s.y,trail[i].y);
  }
});

test('Late takeoff, early landing tap and no midair double jump',()=>{
  const p={...starts.fuji},s=newStride();
  while(s.ground)climb(p,s,1/60,0,-1);
  climb(p,s,.08,0,-1);pushOff(s);releaseJump(s);climb(p,s,.06,0,-1);
  assert.ok(s.v>0);const v=s.v;pushOff(s);releaseJump(s);climb(p,s,.06,0,-1);
  assert.ok(s.v<v);
  const flat=newStride();pushOff(flat);releaseJump(flat);
  for(let i=0;i<54;i++)hop(flat,1/60);
  assert.ok(flat.v<0);pushOff(flat);releaseJump(flat);
  for(let i=0;i<8;i++)hop(flat,1/60);
  assert.ok(!flat.ground&&flat.v>0);
});

test('A drone tour returns to the same landing and does not confer climbing progress',()=>{
  const p={},s=newStride();s.best=legSize;restore(p,s);const checkpoint={...p};
  s.tour=0;
  for(let j=0;j<flightTime*30-1;j++){
    assert.ok(!flyBy(p,s,1/30));assert.ok(Number.isFinite(s.y+p.x+p.z));
    assert.equal(s.best,legSize);assert.equal(s.index,legSize);
  }
  assert.equal(p.z,trail[summit].z);assert.ok(flyBy(p,s,.06));restore(p,s);assert.deepEqual(p,checkpoint);
});

test('Wind gaps: a tap just before the stick engages still carries to the far side',()=>{
  const pads=trail.map((_,i)=>i).filter(wind);assert.equal(pads.length,6);
  for(const i of pads){
    const p={},s=newStride();s.best=i;restore(p,s);pushOff(s);releaseJump(s);
    climb(p,s,.12,0,0);
    for(let j=0;j<270&&!s.ground;j++)climb(p,s,1/60,Math.sin(p.angle),-Math.cos(p.angle));
    assert.ok(s.ground);assert.equal(s.index,i+1);
  }
});
