import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { openingFrame, strand, uncover } from '../js/overture.mjs';
import { initialKd, simulateResponse, trialKd } from '../js/pid-response.mjs';

const frameAt = s => openingFrame(...[0,1,2].map(i => Math.min(1,Math.max(0,s-i))));

test('one sun and the same copper lines register across all four plates in either direction', () => {
  let previous = frameAt(0);
  for (let i = 1; i <= 300; i++) {
    const f = frameAt(i/100);
    assert.ok(Math.hypot(f.x-previous.x,f.y-previous.y) < 9);
    assert.ok(Math.abs(f.size-previous.size) < .02);
    previous=f;
  }
  for (const q of [0,.25,.5,.75,1]) {
    for (const index of [0,1]) {
      assert.equal(strand(index,1,q,.4),strand(index+1,0,q,.4));
    }
  }
  for (const s of [0,1,2,3,2,1,0]) {
    const {index,t}=frameAt(s);
    assert.equal(index+t,s);
    assert.deepEqual(uncover(index,t),{clip:'none',rim:''});
  }
});

test('engraved edges advance monotonically with no holes or jumps when scrolling backwards', () => {
  for (const i of [0,1,2]) {
    let previous;
    for (let j=1;j<100;j++) {
      const {clip,rim}=uncover(i,j/100);
      assert.doesNotMatch(clip+rim,/NaN|Infinity|undefined/);
      const edge=i===2 ? [parseFloat(clip.slice(8))] : [...clip.matchAll(/% ([\d.]+)%,/g)].map(m=>100-Number(m[1]));
      assert.equal(edge.length,i===2 ? 1 : 97);
      assert.ok(edge.every((v,k)=>Number.isFinite(v) && (!previous || v>=previous[k])));
      previous=edge;
    }
  }
});

test('only the sea takes a tuning signal; knowledge art is independent', () => {
  const ratio=simulateResponse(trialKd).overshoot/simulateResponse(initialKd).overshoot;
  assert.notEqual(strand(1,1,.3,1),strand(1,1,.3,ratio));
  for (const [i,t] of [[0,0],[0,1],[2,1]]) assert.equal(strand(i,t,.3,1),strand(i,t,.3,ratio));
});

test('the generated home includes four local plates and an initially visible night sky', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size,'SVG resources must stay unique even with the noscript plot');
  const images=[...html.matchAll(/class="opening-plate"(.*?)><img src="(assets\/overture-.*?\.webp)"/g)];
  assert.equal(images.length,4);
  for(const [i,[,attr,src]] of images.entries()) {
    assert.equal(attr.includes('hidden'),i!==0);
    const bytes=await readFile(new URL(`../${src}`,import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
  }
});
