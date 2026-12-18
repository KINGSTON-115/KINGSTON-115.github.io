import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {coastRoll,hanging,onFilm,negative} from '../js/exhibition.mjs';
import {messages} from '../js/locales.mjs';
import {photos,walkable,nearby,advance} from '../js/park/plan.mjs';
import {allowed,regions} from '../js/park/regions.mjs';
import {onDeck,tripod,pullBack,besidePrint,nextFrame,recordFrame,launchPoint} from '../js/park/pier.mjs';

test('three stable negatives open from both galleries, separate from painting seals', async()=>{
  assert.deepEqual(coastRoll.map(f=>f.id),['lens-dusk','lens-blue','lens-harbor']);
  assert.deepEqual(coastRoll.map(f=>hanging.findIndex(p=>p[0]===f.stem)+1),[2,22,3]);
  assert.equal(photos.filter(item=>negative(item.id)).length,3);
  for(const frame of coastRoll){
    const {id,stem,horizon,action}=frame;
    assert.equal(negative(stem),onFilm(id));
    assert.ok(!regions.includes(id)&&horizon>.5&&horizon<.85);
    const {width,height,exif}=await sharp(`assets/${id}.webp`).metadata();
    assert.deepEqual([width,height,exif],[2048,1536,undefined]);
    const print=photos.find(item=>item.id===stem),pose=besidePrint(print);
    assert.ok(walkable(pose.x,pose.z));assert.equal(nearby(pose),print);
    for(const key of ['photograph.'+stem,'game.'+action,'game.through','game.toWall','game.filmHelp','game.afterlight']){
      assert.ok(messages[key]?.length===2&&messages[key].every(Boolean),key);
    }
  }
});

test('a continuous pullback from the negative ends at the walkable junction',()=>{
  assert.equal(pullBack(.96),tripod.z);
  assert.equal(pullBack(6),pullBack(Infinity));
  for(let i=0;i<600;i++){
    const z=pullBack(i/100);
    assert.ok(z>=pullBack((i-1)/100)&&onDeck(tripod.x,z));
  }
  for(const {id} of coastRoll){
    for(const dir of [-1,1]){
      const p={x:tripod.x,z:pullBack(5)},bounds=(x,z)=>allowed(id,x,z);
      advance(p,dir*25,0,bounds);assert.ok(Math.abs(p.x-dir*25)<.001);
      advance(p,0,-40,bounds);assert.ok(p.z< -11.3&&p.z>=-11.65);
      advance(p,0,20,bounds);assert.ok(p.z>8);
      advance(p,-dir*25,0,bounds);assert.ok(Math.abs(p.x)<.001);
      advance(p,0,35,bounds);assert.ok(p.z>21.6&&p.z<=21.83);
    }
  }
});

test('every half-metre on the pier can be reached without crossing the water or benches',()=>{
  const seen=new Set(),queue=[[0,0]];
  for(const [x,z] of queue){
    const key=`${x},${z}`;
    if(seen.has(key)||!onDeck(x,z))continue;
    seen.add(key);
    queue.push([x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]);
  }
  for(let x=-29;x<=29;x+=.5)for(let z=-13;z<=23;z+=.5){
    assert.equal(seen.has(`${x},${z}`),onDeck(x,z));
  }
  for(const [x,z] of [[0,-.55],[18,5],[20,11],[-14,11],[28,-4],[23,-12],[3,20],[4,12]]){
    assert.equal(onDeck(x,z),false,`${x},${z}`);
  }
});

test('sideways or backward releases start over water, not inside the deck',()=>{
  for(const [x,z] of [[0,0],[0,8.7],[8,8],[-25,-11],[25,5],[0,21]]){
    for(let i=0;i<32;i++){
      const angle=i*Math.PI/16,origin=launchPoint({x,z,angle});
      assert.ok(Math.abs((origin.x-x)*Math.cos(angle)+(origin.z-z)*Math.sin(angle))<1e-6);
      for(const d of [2,5,12,20,40])assert.equal(onDeck(origin.x+Math.sin(angle)*d,origin.z-Math.cos(angle)*d),false);
    }
  }
});

test('one exposure per hour: retakes replace that frame and the final print follows twilight order',()=>{
  const roll=new Map(),[a,b,c]=coastRoll.map(f=>f.id);
  assert.deepEqual([a,b,c].map(id=>nextFrame(id).id),[b,c,a]);
  assert.equal(recordFrame(roll,'flight','drone'),undefined);assert.equal(roll.size,0);
  assert.equal(recordFrame(roll,c,'night'),undefined);
  assert.equal(recordFrame(roll,b,'first'),undefined);
  assert.equal(recordFrame(roll,b,'retake'),undefined);assert.equal(roll.size,2);
  assert.deepEqual(recordFrame(roll,a,'gulls'),['gulls','retake','night']);
  assert.deepEqual(recordFrame(roll,c,'lamps'),['gulls','retake','lamps']);assert.equal(roll.size,3);
});
