import test from 'node:test';
import assert from 'node:assert/strict';
import { ruleFrame } from '../js/work-handoff.mjs';

const rect = ([left, y, width, height = 0]) => ({ left, y, right: left + width, height });
const points = d => d.match(/[MLC][^MLC]*/g).map(cmd => cmd.slice(1).trim().split(/\s+/).map(Number));
for (const [width, start, finish] of [
  [1440, [865, 246, 71], [72, 623, 101, 1]],
  [390, [95, 140, 34], [22, 293, 42, 1]],
  [320, [90, 127, 23], [22, 256, 42, 1]],
]) {
  const frame = t => ruleFrame(t, rect(start), rect(finish), width);
  test(`${width}px: lift and dock register with the two static rules`, () => {
    const [x, y, w] = start, [dx, dy, dw] = finish;
    assert.equal(frame(0).d, width <= 760 ? `M${x} ${y} L${x+w} ${y}` : `M${x+w} ${y} L${x} ${y}`);
    assert.equal(frame(1).d, `M${dx+dw} ${dy+.5} L${dx} ${dy+.5}`);
    assert.deepEqual([frame(0).ink, frame(1).ink, frame(0).label, frame(1).label], [1, 0, 0, 1]);
  });
  test(`${width}px: both lobes, cleft and tip form one continuous loop before descent`, () => {
    for (const t of [.56, .66, .76]) {
      const d = frame(t).d, [tip, a, b, c, returned, exit] = points(d);
      assert.equal(d.match(/M/g).length, 1);
      assert.deepEqual(returned.slice(-2), tip);
      const [ax, ay] = a.slice(-2), [, by] = b.slice(-2), [cx, cy] = c.slice(-2);
      assert.ok((ax-tip[0])*(cx-tip[0]) < 0 && ay < by && cy < by && by < tip[1]);
      assert.ok(tip[1] < finish[1] && (!exit || exit.at(-1) > tip[1]));
    }
    const forward = Array.from({length: 101}, (_, i) => frame(i / 100));
    assert.ok(forward.every(f => f.d.startsWith('M') && points(f.d).flat().every(Number.isFinite)));
    assert.deepEqual(forward.toReversed(), Array.from({length: 101}, (_, i) => frame((100-i)/100)));
  });
}
