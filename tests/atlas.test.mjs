import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { parse } from 'parse5';
import { pageCurve, paperFaces, starPoint } from '../js/atlas-motion.mjs';
import { messages } from '../js/locales.mjs';
import { assetUrl } from '../scripts/asset-url.mjs';

const file = path => new URL(`../${path}`,import.meta.url);
const read = path => readFile(file(path),'utf8');
const html = await read('index.html');
const atlas = JSON.parse(await read('assets/atlas.json'));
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

test('the park ticket and both navigation menus lead directly to the game without loading it on the homepage', () => {
  const tickets = all(home,has('park-ticket'));
  assert.equal(tickets.length,1);
  assert.equal(all(all(home,has('hero-actions'))[0],has('park-ticket'))[0],tickets[0]);
  for (const section of ['desktop-nav','mobile-menu','hero-actions']) {
    const links = all(all(home,has(section))[0],tag('a')).filter(link=>attr(link,'href')==='game.html');
    assert.equal(links.length,1,section);
  }
  for (const key of ['home.parkName','home.parkBadge','home.parkTeaser','home.parkEnter']) {
    const [label] = all(tickets[0],node=>attr(node,'data-i18n')===key);
    assert.equal(label.childNodes[0].value,messages[key][0]);
  }
  assert.doesNotMatch(html,/src="js\/park\.min\.js/);
});

test('home and notebook publish the same direct email and Telegram links', async () => {
  for (const page of [home,parse(await read('articles.html'))]) {
    const [footer] = all(page,tag('footer'));
    const links = all(footer,tag('a'));
    const email = 'charlesleon115@gmail.com';
    const mail = links.filter(a=>attr(a,'href')?.startsWith('mailto:'));
    assert.ok(mail.some(a=>a.childNodes[0].value===email));
    assert.ok(mail.every(a=>attr(a,'href')===`mailto:${email}`));
    const telegram = links.filter(a=>attr(a,'href')==='https://t.me/charlesleon115');
    assert.equal(telegram.length,1);
    assert.match(telegram[0].childNodes[0].value,/@charlesleon115/);
    assert.equal(all(footer,n=>attr(n,'data-copy') || attr(n,'onclick')).length,0);
  }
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


test('trimmed layers stay within the master plate at their original resolution', async () => {
  for (const [name,parts] of Object.entries(atlas)) {
    const [frame] = all(home,has(name));
    const [,,w,h] = parts.sky;
    assert.equal(all(frame,tag('img')).length,Object.keys(parts).length);
    for (const [id,[x,y,width,height]] of Object.entries(parts)) {
      const [part] = all(frame,has(`ink-${id}`));
      assert.equal(attr(part,'loading'),'lazy');
      assert.deepEqual(await dimensions(attr(part,'src')),[width,height]);
      assert.ok(x>=0 && y>=0 && x+width<=w && y+height<=h,`${name}/${id}`);
    }
  }
});

test('both sets of curved leaves share a spine and open into the static illustration', () => {
  const leaves = all(home,has('leaf'));
  assert.equal(leaves.length,16);
  leaves.forEach((page,i)=>{
    const n=i%8;
    assert.equal(pageCurve(n,0),pageCurve(0,0));
    assert.equal(pageCurve(n,1),attr(page,'d'));
    for (const t of [0,.25,.5,.75,1]) assert.match(pageCurve(n,t),/^M0 503Q[-.0-9 LQ]+ 0 378Z$/);
  });
});

test('each room loads the matching museum stylesheet and interaction bundle', async () => {
  for (const [page,bundle] of [[home,'home'],[parse(await read('gallery.html')),'gallery']]) {
    for (const [element,key,path] of [['link','href','css/museum.css'],['script','src',`js/${bundle}.min.js`]]) {
      const urls = all(page,tag(element)).map(el=>attr(el,key)).filter(url=>url?.split('?')[0]===path);
      assert.deepEqual(urls,[assetUrl(path)]);
      assert.match(urls[0],/\?v=[0-9a-f]+$/);
    }
  }
});

test('both rooms share the same lazy, decorative handscroll with a transparent near bank', async () => {
  for (const page of [home,parse(await read('gallery.html'))]) {
    const [hall] = all(page,has('hall'));
    assert.ok(has('photo-rail')(hall.childNodes.find(el=>el.tagName)), 'unpositioned scenery must not push photos out of the room');
    const [scroll] = all(hall,has('handscroll'));
    assert.equal(attr(scroll,'aria-hidden'),'true');
    const layers = all(scroll,tag('img'));
    assert.deepEqual(layers.map(el=>attr(el,'src')),['assets/scroll-hills.webp','assets/scroll-bank.webp']);
    for (const [i,layer] of layers.entries()) {
      assert.equal(attr(layer,'alt'),'');
      assert.equal(attr(layer,'loading'),'lazy');
      const {width,height,hasAlpha} = await sharp(await readFile(file(attr(layer,'src')))).metadata();
      assert.deepEqual([width,height],['width','height'].map(k=>Number(attr(layer,k))));
      assert.equal(height, i ? 585 : 780);
      if (i) assert.equal(hasAlpha,true);
    }
  }
});

test('the room and index show the same originals, without fabricated camera data', async () => {
  const gallery = parse(await read('gallery.html'));
  const manifest = JSON.parse(await read('photos/gallery_manifest.json'));
  const originals = new Map(manifest.map(p=>[p.src,p]));
  const room = all(gallery,has('photo-card'));
  const selection = all(home,has('photo-card'));
  const index = all(all(gallery,has('contact-sheet'))[0],tag('a'));
  const links = nodes => nodes.map(el=>attr(el,'href'));
  assert.equal(room.length,originals.size);
  assert.deepEqual(new Set(links(room)),new Set(originals.keys()));
  assert.deepEqual(links(room),links(index));
  assert.deepEqual(links(selection),links(room.slice(0,7)));
  assert.equal(attr(selection[1],'data-dusk'),'');
  assert.equal(attr(selection[1],'href'),'photos/IMG_5069.JPG');
  for (const [i,card] of room.entries()) {
    const original = originals.get(attr(card,'href'));
    const [img] = all(card,tag('img'));
    assert.equal(attr(img,'src'),original.thumbnail);
    assert.equal(attr(img,'loading'),'lazy');
    assert.deepEqual(['width','height'].map(k=>Number(attr(img,k))),[original.width,original.height]);
    assert.ok(messages[attr(img,'data-i18n-alt')]);
    assert.equal(attr(card,'data-category'),attr(index[i],'data-category'));
  }
  const categories = new Set(room.map(card=>attr(card,'data-category')));
  assert.deepEqual(categories,new Set(['coast','life','city']));
  assert.doesNotMatch(await read('gallery.html'),/ISO [0-9]|Math\.random|ENCRYPTED_DATA/);
});
