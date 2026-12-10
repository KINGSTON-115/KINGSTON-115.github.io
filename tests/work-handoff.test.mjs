import test from 'node:test';
import assert from 'node:assert/strict';
import { ruleFrame } from '../js/work-handoff.mjs';

for (const [width, start, finish] of [[1440, [865, 440, 71], [72, 445, 101]], [390, [98, 162, 32], [22, 214, 42]]]) {
  test(`the ${width}px cut registers both edges, not just their centres`, () => {
    const rect = ([left, y, width]) => ({ left, y, right: left + width });
    const frame = t => ruleFrame(t, rect(start), rect(finish));
    for (const [state, values] of [[frame(0), start], [frame(1), finish]]) {
      assert.deepEqual([state.left, state.y, state.width], values);
    }
    assert.deepEqual([frame(0).ink, frame(1).ink, frame(0).label, frame(1).label], [1, 0, 0, 1]);
    const forward = Array.from({length: 81}, (_, i) => frame(i / 80));
    assert.ok(forward.every(f => f.width > 0 && f.left >= finish[0] && f.left <= start[0]));
    assert.deepEqual(forward.toReversed(), Array.from({length: 81}, (_, i) => frame((80 - i) / 80)));
  });
}
