import test from 'node:test';
import assert from 'node:assert/strict';
import { createTrackTrace, storyProgress } from '../js/story-progress.mjs';

test('very tall screens leave room to watch the full iris between projects', () => {
  for (const height of [1440, 2160, 3840]) {
    const frame = y => storyProgress({ height, y, boardBottom: 0, motion: true,
      drive: height + 189, scope: height + 799, metrics: height + 1150, note: height + 1522 });
    assert.equal(frame(height + 886).note, 0);
    assert.ok(frame(height + 990).note > .4 && frame(height + 990).note < .6);
    assert.equal(frame(height + 1100).note, 1);
  }
});

for (const layout of [
  { height: 900, boardBottom: 0, drive: 1067, scope: 1598, metrics: 1943, note: 2255 },
  { height: 844, boardBottom: 298, drive: 807, scope: 1159, metrics: 1462, note: 1721 },
  { height: 568, boardBottom: 253, drive: 725, scope: 1207, metrics: 1654, note: 1915 },
  { height: 390, boardBottom: 0, drive: 750, scope: 1173, metrics: 1580, note: 1885 },
]) {
  const title = `${layout.height}px tall with ${layout.boardBottom}px covered`;
  const frame = (y, motion = true) => storyProgress({ ...layout, y, motion });
  test(`${title}: keep the plot while reading results and settle at the next heading`, () => {
    const { height, boardBottom, metrics, note } = layout;
    const read = metrics - (boardBottom || height * .22);
    const deepLink = note - (boardBottom ? boardBottom + 80 : 217);
    assert.deepEqual(frame(0), { track: 0, scope: 0, note: 0 });
    assert.deepEqual(frame(read), { track: 1, scope: 1, note: 0 });
    assert.deepEqual(frame(deepLink), { track: 1, scope: 1, note: 1 });
    assert.ok(frame((read + deepLink) / 2).note > 0);
  });
  test(`${title}: no competing transitions, reduced motion uses complete drawings`, () => {
    let previous = frame(0);
    for (let y = 0; y < layout.note; y += 7) {
      const next = frame(y);
      assert.ok(next.scope === 0 || next.track === 1);
      assert.ok(next.note === 0 || next.scope === 1);
      for (const key of Object.keys(next)) {
        assert.ok(previous[key] <= next[key]);
        assert.equal(frame(y, false)[key], Number(next[key] >= .5));
      }
      previous = next;
    }
  });
}

test('the centre line opens continuously, then becomes a single-valued plot', () => {
  const response = Array.from({ length: 241 }, (_, i) => [48 + 447 * i / 240, 120 + 75 * Math.sin(i / 7)]);
  const unroll = createTrackTrace(response.length);
  let tip = unroll(0, response)[0];
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    const line = unroll(t, response);
    const [x, y] = line.at(-1);
    assert.ok(Math.hypot(x - tip[0], y - tip[1]) < 20);
    tip = [x, y];
    if (t < .46) continue;
    assert.equal(line.length, response.length);
    assert.ok(line.every(([x], j) => j === 0 || x > line[j - 1][0]));
  }
  assert.deepEqual(unroll(1, response), response);
});
