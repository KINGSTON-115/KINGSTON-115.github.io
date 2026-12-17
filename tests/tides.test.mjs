import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { eighth, phrase, score, notes, scenes, takeoff } from '../js/tides.mjs';
import { assetUrl } from '../scripts/asset-url.mjs';

test('Tides on Paper loops after 64 bars without scheduling a note outside its phrase', () => {
  assert.equal(score.length,32);
  assert.equal(phrase,12*eighth);
  for (const [index,[,melody]] of score.entries()) {
    assert.equal(melody.split(/\s+/).length,12);
    const events = notes(index);
    assert.deepEqual(notes(index+score.length),events);
    for (const event of [...events,...takeoff(index)]) {
      assert.ok(event.hz>=65 && event.hz<1500);
      assert.ok(event.at>=0 && event.at<phrase);
      assert.ok(event.duration>0 && event.duration<phrase*1.2);
      assert.ok(event.level>0 && event.level<1.1);
      for (const mix of Object.values(scenes)) assert.ok(mix[event.part]>=0 && mix[event.part]<=1);
    }
  }
});

test('the 8051 echoes the melody, the gallery drops the pulse and the plane always climbs', () => {
  assert.equal(scenes.water.pick,0);
  assert.ok(scenes.workshop.pick>scenes.opening.pick);
  assert.deepEqual(Object.keys(scenes).filter(key=>scenes[key].chip>0),['keys']);
  for (const index of score.keys()) {
    const events = notes(index);
    const line = events.filter(n=>n.part==='felt' && n.level>.6);
    const echo = events.filter(n=>n.part==='chip');
    assert.deepEqual(echo.map(n=>n.hz*2),line.map(n=>n.hz));
    const flight = takeoff(index);
    assert.ok(flight.every((n,i)=>i===0 || (n.hz>flight[i-1].hz && n.at>flight[i-1].at)));
  }
});

test('the music controls start hidden, share versioned resources and do not load a recording', async () => {
  for (const page of ['index','gallery']) {
    const html = await readFile(new URL(`../${page}.html`,import.meta.url),'utf8');
    assert.equal(html.match(/data-music hidden aria-pressed="false"/g)?.length,page==='index'?4:2);
    for (const path of ['js/i18n.min.js','css/home.css']) assert.ok(html.includes(assetUrl(path)));
    assert.doesNotMatch(html,/<audio\b|\.(?:mp3|ogg|wav|m4a|flac)\b/i);
    if (page==='index') {
      assert.match(html,/data-i18n="home.siteSummary">[^<]*纯代码/);
      assert.match(html,/<footer[^]*data-i18n="common.scoreCredit">[^<]*纯代码/);
    }
  }
});
