import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { localizeMarkup } from '../scripts/i18n-markup.mjs';
import { parkPage } from '../scripts/park.mjs';
import { messages } from '../js/locales.mjs';
import { hanging } from '../js/exhibition.mjs';
import {
  advance, arrival, backWall, destinations, entrance, gallery, nearby,
  photos, pierAngle, plaza, polar, projects, spokes, walkable, wheel,
} from '../js/park/plan.mjs';

const file = path => new URL(`../${path}`, import.meta.url);
function assertFloor({x, z}) {
  assert.ok(walkable(x, z), `Expected a path at (${x}, ${z})`);
}

test('the park is built from its localized template with current asset hashes', async () => {
  const game = (await readFile(file('game.html'), 'utf8')).replace(/\r\n/g, '\n');
  assert.equal(game, localizeMarkup(parkPage(), 'game'));
  assert.match(game, /id="world"/);
  assert.match(game, /src="js\/park.min.js\?v=[a-f0-9]+"/);
  assert.doesNotMatch(game, /CORE DEFENSE|screen-overlay|tailwind.min.css/i);
});

test('each portfolio print has one island, a texture and bilingual labels', async () => {
  const home = await readFile(file('index.html'), 'utf8');
  const order = [...home.matchAll(/data-print="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(order).size, 10);
  assert.deepEqual(projects.map(p => p.id), order);
  await access(file('assets/park-distant.webp'));
  await access(file('assets/park-gallery.webp'));
  for (const site of destinations) {
    assert.ok(messages[`game.${site.id}`]?.every(Boolean), site.id);
    if (!site.number) continue;
    assert.ok(messages[site.summary]?.every(Boolean), site.summary);
    await access(file(`assets/print-${site.id}.webp`));
  }
});

test('every map stop lands on solid ground facing its own interaction', () => {
  for (const site of destinations) {
    const pose = arrival(site);
    assertFloor(pose);
    assert.equal(nearby(pose), site === entrance || site === gallery ? undefined : site, site.id);
    assert.notEqual(nearby({...pose, angle:pose.angle + Math.PI}), site);
  }
});

test('the full promenade, six bridges, island approaches, pier and museum are connected on foot', () => {
  for (let i=0; i<720; i++) assertFloor(polar(i * Math.PI/360, 24));
  for (const a of spokes) for (let r=6; r<=24; r+=.125) assertFloor(polar(a, r));
  for (const site of projects) for (let r=24; r<=27.25; r+=.125) assertFloor(polar(site.angle, r));
  for (let r=24; r<=38; r+=.125) assertFloor(polar(pierAngle, r));
  for (let z=-24; z>=backWall+1; z-=.125) assertFloor({x:0,z});
  const p = arrival(entrance);
  advance(p, 0, -11);
  assert.equal(nearby(p), plaza);
});

test('a long frame cannot tunnel through water, a plinth or the gallery wall', () => {
  const p = arrival(entrance);
  advance(p, 23, 0);
  assert.ok(p.x > 2 && p.x <= 2.28);
  const q = arrival(plaza);
  advance(q, 0, -20);
  assert.ok(q.z >= 3.4 && q.z < 3.6);
  const r = arrival(gallery);
  advance(r, 0, -100);
  assert.ok(r.z > backWall && r.z < backWall + 1);
  advance(r, -15, 0);
  assert.ok(r.x > -5.4 && r.x < -5.2);
});

test('every photograph can be approached, selected, and opened in exhibition order', async () => {
  assert.deepEqual(photos.map(p => p.id), hanging.map(([id]) => id));
  for (const item of photos) {
    const pose = item.angle === 0 ? {x:item.x,z:item.z+3,angle:0}
      : {x:Math.sign(item.x)*2,z:item.z,angle:item.angle};
    assertFloor(pose);
    assert.equal(nearby(pose), item, item.id);
    assert.ok(item.width > 0 && item.height > 0);
    assert.ok(messages[`photograph.${item.id}`]?.every(Boolean));
    await access(file(item.thumbnail));
    await access(file(item.src));
  }
});
