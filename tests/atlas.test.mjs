import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { parse } from 'parse5';
import { paperFaces, starPoint } from '../js/atlas-motion.mjs';
import { messages } from '../js/locales.mjs';

const file = path => new URL(`../${path}`,import.meta.url);
const read = path => readFile(file(path),'utf8');
const html = await read('index.html');
const home = parse(html);
const attr = (node,key) => node.attrs?.find(item=>item.name===key)?.value;
const has = name => node => attr(node,'class')?.split(' ').includes(name);
const tag = name => node => node.tagName===name;
const all = (node,test) => [
  ...(test(node) ? [node] : []),
  ...(node.childNodes ?? []).flatMap(child=>all(child,test)),
];
const dimensions = async path => {
  const { width,height } = await sharp(await readFile(file(path))).metadata();
  return [width,height];
};

test('the home link displays the full handwritten signature, not the previous block C', () => {
  const [brand] = all(home,has('wordmark'));
  const [footer] = all(home,tag('footer'));
  assert.equal(attr(brand,'href'),'#about');
  assert.equal(attr(brand,'data-i18n-aria-label'),'home.brand');
  const strokes = el => all(all(el,has('signature'))[0],tag('path')).map(n=>attr(n,'d'));
  assert.equal(strokes(brand).length,2);
  assert.deepEqual(strokes(brand),strokes(footer));
  assert.equal(all(brand,tag('circle')).length,0);
  assert.equal(all(all(home,has('hero-intro'))[0],has('signature')).length,0);
});

test('all four tabs use the handwritten initial and provide both PNG sizes', async () => {
  const [brand] = all(home,has('wordmark'));
  const [pen] = all(brand,tag('path'));
  const [initial] = all(parse(await read('assets/charles.svg')),tag('path'));
  assert.ok(attr(pen,'d').startsWith(attr(initial,'d')));
  for (const name of ['index','articles','gallery','game']) {
    const links = all(parse(await read(`${name}.html`)),tag('link')).filter(n=>attr(n,'rel')?.includes('icon'));
    assert.deepEqual(links.map(n=>attr(n,'href')),['assets/charles-32.png','assets/charles.svg','assets/charles-touch.png']);
  }
  assert.deepEqual(await dimensions('assets/charles-32.png'),[32,32]);
  assert.deepEqual(await dimensions('assets/charles-touch.png'),[180,180]);
});

test('three medal centres punctuate a selection, not a fifth award or a fake link', () => {
  const [section] = all(home,n=>attr(n,'id')==='awards');
  const awards = all(section,has('award-row'));
  assert.equal(awards.length,4);
  const [coda] = all(section,has('award-coda'));
  assert.equal(section.childNodes.filter(n=>n.tagName).at(-1),coda);
  assert.equal(attr(coda,'role'),'img');
  const labels = messages[attr(coda,'data-i18n-aria-label')];
  assert.equal(attr(coda,'aria-label'),labels[0]);
  assert.ok(labels[1]);
  const stars = all(coda,has('coda-star'));
  assert.equal(stars.length,3);
  for (const item of awards) {
    assert.equal(item.tagName,'details');
    const [summary] = all(item,tag('summary'));
    assert.equal(attr(summary,'data-project'),attr(all(item,has('project-fallback'))[0],'data-project-content'));
    const centre = all(summary,tag('path')).at(-1);
    assert.ok(stars.every(s=>attr(s,'d')===attr(centre,'d')));
  }
});

test('illustrations register with SVG overlays; photos, writing and contact work without scripts', async () => {
  const plates = all(home,has('atlas-plate'));
  assert.equal(plates.length,4);
  for (const plate of plates) {
    const [image] = all(plate,tag('img'));
    const [svg] = all(plate,tag('svg'));
    const size = attr(svg,'viewBox').split(' ').slice(2).map(n=>Number(n)*1.5);
    assert.deepEqual(await dimensions(attr(image,'src')),size);
    assert.equal(attr(image,'loading'),'lazy');
    assert.equal(attr(image,'alt'),'');
  }
  assert.equal(all(home,has('resource-link')).length,6);
  assert.ok(all(home,has('photo-card')).length>=3);
  assert.ok(all(home,tag('a')).some(a=>attr(a,'href')==='articles.html'));
  assert.match(attr(all(home,has('contact-title'))[0],'href'),/^mailto:/);
});

test('the star lifts clear of the rule and lands on the sun across both layouts', () => {
  for (const [x,y] of [[252,260],[-31,139]]) {
    const start = {x:220,y:45}, end = {x:start.x+x,y:start.y+y};
    const at = t => starPoint(start,end,t);
    assert.deepEqual(at(0),start);
    assert.deepEqual(at(1),end);
    assert.ok(at(.1).y<start.y);
    assert.ok(at(.5).x>start.x);
    assert.ok(at(.8).y>start.y && at(.8).y<end.y);
  }
});

test('the last fold matches the static paper plane exactly', () => {
  const [plane] = all(home,has('letter'));
  assert.deepEqual(all(plane,tag('path')).slice(0,5).map(n=>attr(n,'d')),paperFaces(1));
  assert.notDeepEqual(paperFaces(0),paperFaces(1));
  for (const phase of [0,.25,.5,.75,1]) {
    const paths = paperFaces(phase);
    assert.ok(paths.every(d=>!d.includes('NaN')));
    assert.ok(paths.slice(0,4).every(d=>d.endsWith('Z')));
  }
});
