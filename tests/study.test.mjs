import test from 'node:test';
import assert from 'node:assert/strict';
import {arrival,advance,walkable,nearby,polar,studio,west,projects,destinations} from '../js/park/plan.mjs';
import {floor} from '../js/park/aerial.mjs';
import {doorPose,stations,studyFloor,station,spot,openStudy,sitDown,revise,reveal,track,morph,reroute,pinChart,pinned,shelfKey} from '../js/park/study.mjs';
import {messages} from '../js/locales.mjs';

test('the west footbridge reaches the beacon without becoming a project stamp',()=>{
  for(let r=24;r<37.4;r+=.11){const {x,z}=polar(west,r);assert.ok(walkable(x,z),String(r));}
  const p=arrival(studio);assert.equal(nearby(p),studio);
  const step=polar(west,10);advance(p,step.x,step.z);
  assert.ok(Math.hypot(p.x,p.z)<37.41);assert.equal(nearby(p),studio);
  assert.ok(floor(studio.x,studio.z)>12);assert.equal(projects.length,10);assert.equal(destinations.length,14);
  for(const s of projects)assert.equal(nearby(arrival(s)),s);
});

test('all three stations can be approached from the door but not through furniture',()=>{
  assert.equal(station(doorPose),undefined);
  for(const s of stations){
    const dest=spot(s),p={...doorPose,angle:s.angle};
    advance(p,dest.x-p.x,dest.z-p.z,studyFloor);
    assert.ok(Math.hypot(dest.x-p.x,dest.z-p.z)<.001);
    assert.equal(station(p),s);assert.notEqual(station({...p,angle:p.angle+Math.PI}),s);
    assert.equal(studyFloor(s.x,s.z),false);
    assert.ok(studyFloor(s.view.x,s.view.z));
  }
  const p={...doorPose};advance(p,0,-20,studyFloor);
  assert.ok(p.z>=-1.43&&p.z< -1.26);assert.equal(station(p),stations[0]);
});

test('three different visits light the window once; flipping a card is not a visit',()=>{
  for(const order of [[1,0,2],[2,1,0],[0,2,1]]){
    const room=openStudy(0);
    sitDown(room,stations[order[0]],1);sitDown(room,stations[order[0]],2);
    for(const n of [1,2,0]){revise(room,3+n);assert.equal(room.page,n);}
    sitDown(room,stations[order[1]],6);assert.equal(reveal(room,7),false);
    sitDown(room,stations[order[2]],8);assert.equal(room.lit,8);assert.equal(reveal(room,9),true);
    assert.equal(reveal(room,10),false);assert.equal(room.revealed,9);assert.equal(room.seen.size,3);
  }
});

test('the moving desk circuit closes, follows its tangent and remains inside the inlay',()=>{
  for(const m of [0,.1,.49,.8,1]){
    const a=track(0,m),b=track(1,m);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1e-7);
    for(let j=0;j<192;j++){
      const p=track(j/192,m),q=track(j/192+.000001,m);
      assert.ok(Math.abs(p.x)<.85&&Math.abs(p.z)<.41);
      assert.ok(Math.sin(p.angle)*(q.x-p.x)+Math.cos(p.angle)*(q.z-p.z)>0);
    }
  }
  const room=openStudy(1);reroute(room,3);const partial=morph(room,3.5);
  assert.ok(partial>0&&partial<1);reroute(room,3.5);
  assert.equal(morph(room,3.5),partial);assert.equal(morph(room,5),0);
  reroute(room,6,true);assert.equal(morph(room,6),1);
});

test('only a bounded, inline JPEG can be pinned, even when storage is blocked',()=>{
  const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  for(const v of [null,'https://example.test/card.jpg','data:text/html;base64,abcd','data:image/jpeg;base64,/9j/'+('a'.repeat(3000000))]){
    data.set(shelfKey,v);assert.equal(pinned(storage),undefined);assert.equal(pinChart(v,storage),false);
  }
  const jpg='data:image/jpeg;base64,/9j/7gAA';assert.ok(pinChart(jpg,storage));assert.equal(pinned(storage),jpg);
  assert.ok(pinChart(jpg+'ab==',storage));assert.equal(data.size,1);assert.equal(pinned(storage),jpg+'ab==');
  const denied={getItem(){throw Error('denied');},setItem(){throw Error('quota');}};
  assert.equal(pinChart(jpg,denied),false);assert.equal(pinned(denied),undefined);
});

test('station prompts, print controls and narrative are bilingual',()=>{
  for(const key of [...stations.map(s=>s.key),'studio','business','saveBusiness','studioLink','practice','heartTrack','eightTrack',
    'benchTip','catalogTip','studioTip','studioLit','leaveDesk','lightWindow','yourChart','proofChart','chartView','voyageOut','pinnedChart','tempChart']){
    const [zh,en]=messages['game.'+key];assert.ok(zh&&en,key);
  }
});
