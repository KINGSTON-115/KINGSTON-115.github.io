import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parse } from 'parse5';
import sharp from 'sharp';
import { spreads } from '../scripts/print-composition.mjs';
import { foldDistance, travelDistance } from '../js/print-light.mjs';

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

test('split a curved path at the physical join, not at half its arc length', () => {
  const path = { getPointAtLength: d => ({ x: d < 1000 ? .8 * d : 800 + d - 1000 }) };
  assert.ok(Math.abs(foldDistance(path, 1800) - 1000) < .05);
});

test('both layouts pass through the fold continuously in either direction', () => {
  for (const gap of [0, 490, 810]) {
    const at = centre => travelDistance(centre - gap / 2, centre + gap / 2, 800, 880, 1700);
    assert.equal(at(1300), 0);
    assert.equal(at(416), 880);
    assert.equal(at(-400), 1700);
    assert.ok(at(417) < 880 && at(415) > 880 && at(415) - at(417) < 7);
    const positions = [1200, 860, 416, 325, 220, 0, -300];
    const forward = positions.map(at);
    assert.deepEqual(forward, [...forward].sort((a, b) => a - b));
    assert.deepEqual(forward, positions.reverse().map(at).reverse());
  }
});
