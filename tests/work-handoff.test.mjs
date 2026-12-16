import test from 'node:test';
import assert from 'node:assert/strict';
import { handoffProgress, ruleFrame } from '../js/work-handoff.mjs';

test('the folder survives the iris and the knowledge shortcut on tall screens', () => {
  for (const height of [900, 1440, 2160, 3840]) {
    const at = top => handoffProgress(top + 932, height, top, 0);
    assert.equal(at(270), 0);
    assert.equal(at(100), 0);
    assert.ok(at(-240) > 0 && at(-240) < 1);
    assert.equal(at(-760), 1);
  }
});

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
    for (const f of forward) {
      assert.deepEqual(f.point.map(v => Number(v.toFixed(2))), points(f.d).at(-1).slice(-2));
      assert.ok(f.glow >= 0 && f.glow <= 1);
    }
    assert.deepEqual([frame(0).glow, frame(.6).glow, frame(1).glow], [0, 1, 0]);
    assert.deepEqual(forward.toReversed(), Array.from({length: 101}, (_, i) => frame((100-i)/100)));
  });
}
