import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile, access } from 'node:fs/promises';
import { parse } from 'parse5';
import { entries } from '../scripts/notebook-data.mjs';
import { notebookPage } from '../scripts/notebook.mjs';
import { localizeMarkup } from '../scripts/i18n-markup.mjs';
import { assess } from '../js/retrieval-lab.mjs';
import { simulateResponse } from '../js/pid-response.mjs';

const html = await readFile(new URL('../articles.html',import.meta.url),'utf8');
const dom = parse(html);
const all = (node,tag) => [ ...(node.tagName===tag ? [node] : []), ...(node.childNodes||[]).flatMap(n=>all(n,tag)) ];
const attr = (node,key)=>node.attrs.find(a=>a.name===key)?.value;
const text = node => node.value ?? node.childNodes.map(text).join('');

test('notebook builds reproducibly, with stable targets, the two older notes and no remote runtime', async()=>{
  assert.equal(html.replaceAll('\r\n','\n'),localizeMarkup(notebookPage(),'archive').replaceAll('\r\n','\n'));
  assert.doesNotMatch(html, /tailwind|<script[^>]+src="http/i);
  const ids = entries.map(e=>e.id);
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual(all(dom,'article').map(el=>attr(el,'id')),ids);
  assert.deepEqual(all(dom,'li').map(el=>attr(el,'data-id')),ids);
  assert.equal(entries.find(e=>e.id==='lora').original,'2024.12.05');
  assert.equal(entries.find(e=>e.id==='pid').original,'2024.08.12');
  for(const {cover} of entries) {
    for (const prefix of ['','notes-']) await access(new URL(`../assets/${prefix}${cover}.webp`,import.meta.url));
  }
});

test('links between articles form one cycle, not isolated recommendation pairs',()=>{
  const links = new Map(entries.map(e=>[e.id,e.next]));
  let id=entries[0].id;
  for (let i=0;i<entries.length;i++) {
    assert.ok(links.has(id),id);
    const next=links.get(id);
    links.delete(id);
    id=next;
  }
  assert.equal(id,entries[0].id);
});

test('each note and guide has bilingual copy, credits and direct HTTPS references in static markup',()=>{
  const articles=all(dom,'article');
  for(const [i,e] of entries.entries()) {
    assert.match(e.id,/^[a-z0-9-]+$/);
    assert.ok(['ai','software','embedded'].includes(e.topic));
    const pairs=[e.title,e.lead,...e.body.map(b=>b.heading||b).filter(Array.isArray)];
    for (const [zh,en] of pairs) {
      assert.match(zh,/[一-龥]/);
      assert.doesNotMatch(en,/[一-龥]/);
      assert.ok(en.length && text(articles[i]).includes(en), e.id);
      assert.ok(text(articles[i]).includes(zh), e.id);
    }
    assert.ok(e.refs.length);
    const links=all(articles[i],'a').filter(el=>attr(el,'target')==='_blank');
    assert.equal(links.length,e.refs.length);
    if (e.guide) assert.equal(e.refs.length,1);
    for (const [j,ref] of e.refs.entries()) {
      const a=links[j];
      assert.equal(attr(a,'href'),ref.url);
      assert.equal(new URL(ref.url).protocol,'https:');
      assert.match(attr(a,'rel'),/noopener/);
      for (const field of ['by','publication','title']) assert.ok(ref[field] && text(a).includes(ref[field]));
    }
  }
});

test('the RAG demo separates hitting evidence from disclosing a disallowed passage',()=>{
  assert.deepEqual([1,2,3].map(k=>assess(k,false).hits),[1,2,3]);
  assert.deepEqual([1,2,3].map(k=>assess(k,false).risks),[2,4,5]);
  for (const k of [1,2,3]) {
    const result=assess(k,true);
    assert.equal(result.risks,0);
    assert.equal(result.hits,k===1?2:3);
    assert.ok(result.rows.every(s=>s.length<=k));
  }
});

test('PID article numbers and the static C and SQL examples stay in sync',()=>{
  const trials=[.2,3.2,7].map(simulateResponse);
  assert.deepEqual(trials.map(t=>t.overshoot.toFixed(1)),['54.0','6.2','4.3']);
  assert.deepEqual(trials.map(t=>Math.round(t.settlingTime*100)),[1040,183,777]);
  const examples=entries.flatMap(e=>e.body.filter(b=>b.code).map(b=>b.code));
  assert.deepEqual(all(dom,'pre').flatMap(pre=>all(pre,'code').map(text)),examples);
});
