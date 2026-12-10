import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createSampleEntry } from '../js/knowledge-note.mjs';

test('a colleague can add, update and remove a sample entry', () => {
  const entry = createSampleEntry();
  assert.equal(entry.exists, false);
  assert.equal(entry.edit('No entry yet'), false);
  assert.equal(entry.add(), true);
  assert.equal(entry.edit('  Use the order details page.  '), true);
  assert.equal(entry.customAnswer, 'Use the order details page.');
  assert.equal(entry.add(), false);
  assert.equal(entry.edit('   '), false);
  assert.equal(entry.edit('a'.repeat(241)), false);
  assert.equal(entry.customAnswer, 'Use the order details page.');
  entry.remove();
  assert.equal(entry.exists, false);
  assert.equal(entry.add(), true);
  assert.equal(entry.customAnswer, null);
});

test('the knowledge scene and its drawing are independent of the PID demo', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const story = html.match(/<section[^>]*id="knowledge-story"[\s\S]*?<\/section>/)?.[0];
  const board = html.match(/<div class="kb-layer"[\s\S]*?<span class="art-coordinate coord-bottom"/)?.[0];
  assert.ok(story && board);
  assert.match(story, /阿里云/);
  assert.match(story, /data-kb="add"/);
  assert.match(story, /data-kb="edit"/);
  assert.match(story, /data-kb="remove"/);
  assert.doesNotMatch(story + board, /PID|Kd|Kp|调参|调试记录|响应曲线|scope-trace/i);
});
