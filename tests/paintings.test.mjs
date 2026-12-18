import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {messages} from '../js/locales.mjs';
import {advance,projects} from '../js/park/plan.mjs';
import {allowed,buildings,channel,crossings,cruise,dock,doors,floorAt,marks,regions,span,starts,width} from '../js/park/regions.mjs';

test('eight project portals lead to distinct illustrated worlds with translated signposts',async()=>{
  assert.deepEqual(Object.values(doors),regions);
  for(const [project,id] of Object.entries(doors)){
    assert.ok(projects.some(p=>p.id===project));
    for(const prefix of ['sky','journey'])await access(new URL(`../assets/${prefix}-${id}.webp`,import.meta.url));
    assert.equal(marks[id].length,3);
    for(const key of [id,id+'Info',...marks[id].map(mark=>mark[2])])assert.ok(messages['game.'+key]?.every(Boolean),key);
  }
});

for(const id of regions.filter(id=>id!=='fuji'))test(`${id}: every seal is reachable from the entrance on foot`,()=>{
  const {x,z}=starts[id];
  assert.ok(allowed(id,x,z));
  const queue=[[Math.round(x),Math.round(z)]],seen=new Set();
  for(const [a,b] of queue){
    if(seen.has(`${a},${b}`))continue;
    seen.add(`${a},${b}`);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      if(!seen.has(`${a+dx},${b+dz}`)&&allowed(id,a+dx/2,b+dz/2)&&allowed(id,a+dx,b+dz))queue.push([a+dx,b+dz]);
    }
  }
  for(const [a,b,label] of marks[id])assert.ok(seen.has(`${a},${b}`),label);
  for(const building of buildings[id])assert.ok(!allowed(id,building.x,building.z));
});

test('the arches connect both banks; no walk-throughs into the river',()=>{
  for(const id of ['jade','bian','snow']){
    for(const z of crossings[id]){
      const center=channel(id,z);
      let previous=0;
      for(let x=-span(id);x<=span(id);x+=.25){
        assert.ok(allowed(id,x+center,z),`${id} ${x} ${z}`);
        const y=floorAt(id,x+center,z);assert.ok(Math.abs(y-previous)<.21);previous=y;
      }
      assert.ok(floorAt(id,center,z)>(id==='snow'?2:3));
    }
    const start=channel(id,21),p={x:start-12,z:21};
    advance(p,35,0,(x,z)=>allowed(id,x,z));
    assert.ok(p.x<start-width(id));
  }
});

test('steering and reversing preserve a free look angle; every disembarkation finds land',()=>{
  for(const sign of [-1,1]){
    const p={z:sign*63,x:0,heading:0,angle:.61};
    for(let i=0;i<1600;i++){
      const done=cruise(p,1/45,sign,sign);
      assert.ok(Math.abs(p.angle-p.heading-.61)<1e-9);
      assert.ok(Math.abs(p.x-channel('jade',p.z))<1.4);
      const {x,z}=dock(p);assert.ok(allowed('jade',x,z));assert.equal(floorAt('jade',x,z),0);
      if(done)break;
    }
    assert.equal(p.z,-sign*64);
  }
});

test('flight crosses the village but cannot leave the landscape',()=>{
  const {x,z}=buildings.night.find(b=>b.church);
  assert.ok(!allowed('night',x,z));assert.ok(allowed('night',x,z,true));
  assert.ok(!allowed('night',100,z,true));
});
