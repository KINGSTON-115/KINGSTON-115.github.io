import { cutPath } from '../js/print-press.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parse } from 'parse5';
import sharp from 'sharp';
import { spreads } from '../scripts/print-composition.mjs';
import { bindingPath, distanceAtX, travelDistance } from '../js/print-light.mjs';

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
    ['signal', ...spreads.flatMap(({ pair }) => pair), 'web']);
  for (const card of cards) {
    assert.equal(card.tagName, 'details');
    const [summary] = all(card, node => node.tagName === 'summary');
    const id = attr(summary, 'data-project');
    assert.equal(attr(card, 'id'), `project-${id}`);
    assert.equal(attr(all(card, has('project-fallback'))[0], 'data-project-content'), id);
    assert.equal(all(summary, has('scene-parallax')).length, 1);
  }
});

test('each diptych registers both crops and the live thread on the same print', async () => {
  for (const { id, pair, strand, title } of spreads) {
    const [spread] = all(home, node => attr(node, 'data-print') === id);
    assert.deepEqual(all(spread, has('project-art')).map(art => attr(art, 'data-spatial')), pair);
    assert.equal(attr(all(spread, has('print-title'))[0], 'data-i18n'), title);
    const plates = all(spread, has('print-plate'));
    assert.equal(plates.length, 2);
    for (const plate of plates) {
      const [path] = all(plate, node => node.tagName === 'path');
      const [img] = all(plate, node => node.tagName === 'img');
      assert.equal(attr(path, 'd'), strand);
      assert.equal(attr(img, 'src'), `assets/print-${id}.webp`);
      assert.equal(attr(img, 'loading'), 'lazy');
      assert.equal(attr(img, 'alt'), '');
    }
  }
  for (const id of ['signal', ...spreads.map(s => s.id)]) {
    const bytes = await readFile(new URL(`../assets/print-${id}.webp`, import.meta.url));
    const { width, height } = await sharp(bytes).metadata();
    assert.deepEqual([width, height], [2400, 750]);
  }
});

test('the binding registers to the physical trim of each crop, not its arc midpoint', () => {
  const path = { getPointAtLength: d => ({ x: d < 1020 ? .8 * (d-20) : 800 + d - 1020 }) };
  const xs = [0, 400, 800, 1200, 1600];
  for (const x of xs) {
    const at = distanceAtX(path, 1840, x);
    assert.ok(Math.abs(path.getPointAtLength(at).x - x) < .05);
  }
});

test('opposite reading directions meet at the same edge and scroll reversibly', () => {
  for (const [a,m,b] of [[20,1020,1820], [20,520,1020], [1020,1420,1820]]) {
    const forward = t => travelDistance(t,a,m,b);
    const reverse = t => travelDistance(t,b,m,a);
    assert.equal(forward(-1),a);
    assert.equal(forward(.5),m);
    assert.equal(forward(2),b);
    assert.equal(forward(1),reverse(0));
    for (const t of [0,.1,.49,.5,.56,.91,1]) {
      assert.ok(Math.abs(forward(t)-reverse(1-t)) < 1e-8);
    }
  }
});

test('each page turn starts and ends at the trim and never enters the copy', () => {
  for (const [width,height] of [[22,295],[38,338],[86,530]]) {
    const d = bindingPath(width,height);
    assert.ok(d.startsWith('M0 0C') && d.endsWith(` 0 ${height}`));
    for (const part of d.split('C').slice(1)) {
      const coords = part.split('V')[0].split(' ').map(Number);
      assert.equal(coords.length,6);
      coords.forEach((n,i) => assert.ok(n >= 0 && n <= (i%2 ? height : width)));
    }
  }
});


test('each print has its own reversible cut and settles on the same trim', () => {
  const cuts = new Set();
  for (const {id} of spreads) {
    for (const side of [0,1]) {
      const name = `cut-${id}-${side}`;
      assert.equal(all(home,node=>attr(node,'id')===name).length,1);
      const frames = [0,.125,.25,.5,.75,.875,1].map(t=>cutPath(id,side,t));
      for (const d of frames) assert.doesNotMatch(d,/NaN|Infinity|undefined/);
      assert.equal(frames.at(-1),'M0 0H800V500H0Z');
      assert.equal(cutPath(id,side,.5),frames[3]);
      cuts.add(frames[3]);
    }
  }
  assert.equal(cuts.size,8);
});
