import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { parse } from 'parse5';
import { entries } from '../scripts/notebook-data.mjs';
import { notebookPage } from '../scripts/notebook.mjs';
import { localizeMarkup } from '../scripts/i18n-markup.mjs';

const read = path => readFile(new URL(path,import.meta.url),'utf8');
const html = await read('../articles.html');
const dom = parse(html);
const all = (node,tag) => [ ...(node.tagName===tag ? [node] : []), ...(node.childNodes||[]).flatMap(n=>all(n,tag)) ];
const attr = (node,key) => node.attrs.find(a=>a.name===key)?.value;
const text = node => node.value ?? node.childNodes.map(text).join('');
const rows = all(dom,'li');

test('the built reading list exposes every entry in editorial order even without JS',()=>{
  assert.equal(html.replaceAll('\r\n','\n'),localizeMarkup(notebookPage(),'archive').replaceAll('\r\n','\n'));
  const ids = entries.map(e=>e.id);
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual(rows.map(el=>attr(el,'data-id')),ids);
  assert.equal(new Set(entries.map(e=>e.url)).size,entries.length);
  assert.equal(all(all(dom,'main')[0],'a').length,entries.length);
});

test('each original title links directly to one external publisher and credits the byline and date',()=>{
  for (const [i,e] of entries.entries()) {
    const links = all(rows[i],'a');
    assert.equal(links.length,1,e.id);
    const [link] = links;
    const [title] = all(link,'h2');
    assert.equal(attr(link,'href'),e.url);
    const url = new URL(e.url);
    assert.equal(url.protocol,'https:');
    assert.notEqual(url.hostname,'kingston-115.github.io');
    assert.equal(attr(link,'target'),'_blank');
    assert.match(attr(link,'rel'),/\bnoopener\b/);
    assert.match(attr(link,'rel'),/\bnoreferrer\b/);
    assert.equal(text(title).trim(),e.title);
    assert.equal(attr(title,'lang'),e.language==='zh'?'zh-CN':'en');
    assert.equal(attr(title,'data-i18n'),undefined);
    assert.ok(e.author && text(link).includes(e.author),e.id);
    assert.ok(e.publisher);
    assert.equal(text(all(link,'cite')[0]),e.publisher);
    assert.match(e.date,/^\d{4}-(0[1-9]|1[0-2])$/);
    assert.equal(attr(all(link,'time')[0],'datetime'),e.date);
    assert.equal(text(all(link,'time')[0]),e.date.replace('-','.'));
  }
});

test('AI essays represent distinct voices and are separate from technical posts',()=>{
  const essays = entries.filter(e=>e.group==='ideas' && e.language==='en');
  assert.ok(new Set(essays.map(e=>e.author)).size>=5);
  assert.ok(new Set(essays.map(e=>new URL(e.url).hostname)).size>=5);
  const filters = all(dom,'button').map(el=>attr(el,'data-filter')).filter(Boolean);
  assert.deepEqual(filters,['all','ideas','ai','software','embedded']);
  assert.deepEqual(new Set(entries.map(e=>e.group)),new Set(filters.slice(1)));
  const languages = all(dom,'button').map(el=>attr(el,'data-read')).filter(Boolean);
  assert.deepEqual(languages,['any','zh','en']);
  for (const group of filters.slice(1)) {
    const works = entries.filter(e=>e.group===group);
    assert.deepEqual(new Set(works.map(e=>e.language)),new Set(languages.slice(1)),group);
  }
});

test('Chinese reading is well represented and comes first in the static list',()=>{
  const zh = entries.filter(e=>e.language==='zh');
  assert.ok(zh.length >= entries.length/2);
  assert.deepEqual(entries.slice(0,zh.length),zh);
  const essays = zh.filter(e=>e.group==='ideas');
  assert.ok(new Set(essays.map(e=>new URL(e.url).hostname)).size>=5);
});

test('filters, bilingual subjects and bookmarks identify their corresponding originals',()=>{
  for (const [i,e] of entries.entries()) {
    const row = rows[i];
    assert.equal(attr(row,'data-group'),e.group);
    assert.equal(attr(row,'data-language-of-work'),e.language);
    assert.match(e.topic[0],/\p{Script=Han}/u);
    assert.match(e.topic[1],/[A-Za-z]/);
    for (const term of e.topic) assert.ok(text(row).includes(term),e.id);
    const [save] = all(row,'button');
    assert.equal(attr(save,'data-save'),e.id);
    assert.equal(attr(save,'aria-describedby'),attr(all(row,'h2')[0],'id'));
    assert.equal(attr(save,'aria-pressed'),'false');
  }
});

test('the homepage leads to a text-only collection, not illustrated notes or project demos',async()=>{
  const home = parse(await read('../index.html'));
  const links = all(home,'a').filter(el=>attr(el,'href')==='articles.html');
  assert.ok(links.some(el=>text(el).includes('浏览文章收藏')));
  assert.doesNotMatch(html,/<(?:article|img|picture|video|canvas|iframe)\b|data-lab|data-project|og:image|<script[^>]+src="http/i);
  assert.doesNotMatch(await read('../css/notebook.css'),/url\s*\(/i);
});
