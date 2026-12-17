import { cutPath } from '../js/print-press.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parse } from 'parse5';
import sharp from 'sharp';
import { plates } from '../scripts/print-composition.mjs';
import { projection } from '../js/print-motion.mjs';
import { engrave } from '../js/print-engraving.mjs';
import { emblem } from '../js/print-emblems.mjs';

const home = parse(await readFile(new URL('../index.html', import.meta.url), 'utf8'));
const attr = (node, key) => node.attrs?.find(item => item.name === key)?.value;
const all = (node, predicate) => [
  ...(predicate(node) ? [node] : []),
  ...(node.childNodes ?? []).flatMap(child => all(child, predicate)),
];
const has = name => node => attr(node, 'class')?.split(' ').includes(name);

test('each project keeps its own native details, artwork and dialog target', () => {
  const cards = all(home, has('project-card'));
  assert.equal(cards.length, 10);
  const ids = cards.map(card => attr(card, 'id'));
  assert.equal(new Set(ids).size, 10);
  assert.deepEqual(cards.map(card => attr(all(card, has('project-art'))[0], 'data-spatial')),
    ['signal','pcb','knowledge','clock','drone','laser','ship','culture','piano','web']);
  for (const card of cards) {
    assert.equal(card.tagName, 'details');
    const [summary] = all(card, node => node.tagName === 'summary');
    const id = attr(summary, 'data-project');
    assert.equal(attr(card, 'id'), `project-${id}`);
    assert.equal(attr(all(card, has('project-fallback'))[0], 'data-project-content'), id);
    assert.equal(all(summary, has('scene-parallax')).length, 1);
  }
});

test('every stage has a full resolution print, matching model, clip and index button', async () => {
  const [screen]=all(home,has('project-screen'));
  const cards=all(screen,has('project-card'));
  const controls=all(screen,n=>n.tagName==='button');
  assert.equal(cards.length,plates.length);
  assert.equal(controls.length,plates.length);
  assert.equal(all(screen,has('metamorph')).length,1);
  assert.equal(new Set(plates.map(p=>p.icon)).size,plates.length);
  for (const [i,{id,icon,left}] of plates.entries()) {
    const card=cards[i];
    assert.equal(attr(card,'data-print'),id);
    assert.equal(attr(card,'data-left')!==undefined,left);
    assert.equal(attr(all(card,has('project-art'))[0],'data-spatial'),id);
    assert.equal(attr(controls[i],'aria-labelledby'),attr(all(card,n=>n.tagName==='h3')[0],'id'));
    assert.equal(attr(all(controls[i],n=>n.tagName==='path')[0],'d'),icon);
    assert.equal(all(card,n=>attr(n,'id')===`cut-${id}`).length,1);
    const [print]=all(card,has('panorama'));
    const [img]=all(print,n=>n.tagName==='img');
    assert.equal(attr(img,'src'),`assets/print-${id}.webp`);
    assert.equal(attr(img,'loading'),'lazy');
    assert.equal(attr(img,'alt'),'');
    const bytes=await readFile(new URL(`../${attr(img,'src')}`,import.meta.url));
    const {width,height}=await sharp(bytes).metadata();
    assert.deepEqual([width,height],[2400,1200]);
    assert.equal(+attr(img,'width'),width);
    assert.equal(+attr(img,'height'),height);
  }
});

test('one focused project per stop, with a reading interval on either side', () => {
  for(let i=0;i<plates.length;i++) {
    for(const offset of [-.2,0,.2]) {
      const {current,open,turn}=projection(i+offset);
      assert.equal(current,i);
      assert.equal(open,1);
      assert.ok(turn===0 || turn===1);
    }
  }
  assert.deepEqual(projection(-2),projection(0));
  assert.deepEqual(projection(12),projection(9));
});

test('a closed press hides the change of scene; movement is symmetrical and reversible', () => {
  for(let i=0;i<plates.length-1;i++) {
    let previous=0;
    for(let j=1;j<100;j++) {
      const t=j/100,a=projection(i+t),b=projection(i+1-t);
      assert.equal(a.seam,i);
      assert.ok(a.turn>=previous && a.turn<=1);
      previous=a.turn;
      assert.ok(Math.abs(a.open-b.open)<1e-10);
      assert.ok(Math.abs(a.turn+b.turn-1)<1e-10);
      assert.equal(a.current,j<50?i:i+1);
      if(j===50) {
        assert.equal(a.open,0);
        assert.equal(a.turn,.5);
      }
    }
  }
});

test('all ten shutters open independently and never return malformed coordinates', () => {
  const forms = new Set();
  for (const {id} of plates) {
    const frames=[0,.125,.25,.5,.75,.875,1].map(t=>cutPath(id,t));
    for (const d of frames) assert.doesNotMatch(d,/NaN|Infinity|undefined/);
    assert.equal(frames[0],'');
    assert.equal(frames.at(-1),'M0 0H1600V800H0Z');
    assert.equal(cutPath(id,.5),frames[3]);
    forms.add(frames[3]);
  }
  assert.equal(forms.size,10);
});

test('all nine interludes pass the same engraving to the next scene without a jump', () => {
  const emblems=new Set();
  let previous;
  for(let i=0;i<plates.length-1;i++) {
    const a=plates[i].id,b=plates[i+1].id;
    const [start,mid,end]=[0,.5,1].map(t=>engrave(a,b,t));
    if(previous) assert.ok(start.join('')===previous.join(''),`discontinuity at ${a}`);
    previous=end;
    assert.notDeepEqual(start,mid);
    assert.notDeepEqual(mid,end);
    assert.deepEqual(engrave(a,b,.5),mid);
    assert.equal(mid.slice(0,3).join('').match(/M/g).length,48);
    for(const t of [0,.25,.5,.75,1]) assert.doesNotMatch(emblem(a,t),/NaN|Infinity|undefined/);
    assert.doesNotMatch(mid.join(''),/NaN|Infinity|undefined/);
    emblems.add(emblem(a,.5));
  }
  assert.equal(emblems.size,9);
});
