import test from 'node:test';
import assert from 'node:assert/strict';
import { createTuningNote } from '../js/knowledge-note.mjs';

test('a search can only return the answer after review', () => {
  const note = createTuningNote('3.2');
  for (const [stage, result] of [['draft', 'noteMissDraft'], ['pending', 'noteMissPending'], ['approved', 'noteHit']]) {
    note.search();
    assert.equal(note.view.stage, stage);
    assert.equal(note.view.message, result);
    assert.equal(note.view.gain, '3.2');
    note.advance();
  }
  assert.equal(note.view.stage, 'draft');
  note.search();
  assert.equal(note.view.message, 'noteMissDraft');
});

test('editing a filed run requires a fresh review, while keeping its gain preserves it', () => {
  const note = createTuningNote('0.2');
  note.advance(); note.advance(); note.search();
  note.setGain('0.2');
  assert.equal(note.view.message, 'noteHit');
  note.setGain('1.7');
  assert.equal(note.view.stage, 'draft');
  note.search();
  assert.equal(note.view.message, 'noteMissDraft');
  assert.equal(note.view.gain, '1.7');
});
