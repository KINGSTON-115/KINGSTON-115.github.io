import test from 'node:test';
import assert from 'node:assert/strict';
import { irisFrame } from '../js/iris-cut.mjs';

for (const [width, height] of [[600, 600], [346, 203]]) {
  const start = { x: width * .21, y: height * .35, r: 4 };
  const end = { x: width * .54, y: height * .44, r: 5 };
  const frame = t => irisFrame(t, start, end, width, height);
  test(`registration and reveal on a ${width} px board`, () => {
    for (const [t, mark] of [[0, start], [1, end]]) {
      const f = frame(t);
      for (const [value, expected] of [[f.x, mark.x], [f.y, mark.y], [f.register, mark.r]]) assert.ok(Math.abs(value - expected) < 1e-9);
      assert.equal(f.engraving, 0);
    }
    const frames = Array.from({ length: 101 }, (_, i) => frame(i / 100));
    assert.ok(frames.every((f,i) => f.register > 0 && (!i || f.wipe >= frames[i - 1].wipe)));
    assert.ok(frames[45].register > 8 * start.r);
    assert.ok(frames[90].wipe >= Math.hypot(width, height));
  });
}
