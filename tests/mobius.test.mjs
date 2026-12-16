import test from 'node:test';
import assert from 'node:assert/strict';
import { mobiusPoint, mobiusSurface, trackPoint, ribbonAngle, runnerPoint, ribbonLight } from '../js/mobius-geometry.mjs';

const near = (a, b) => a.forEach((n, i) => assert.ok(Math.abs(n - b[i]) < 1e-10));
test('half-twist joins the reversed width and its single boundary closes after two turns', () => {
  for (const width of [-.32, -.2, 0, .2, .32]) near(mobiusPoint(2 * Math.PI, width), mobiusPoint(0, -width));
  near(mobiusPoint(4 * Math.PI, .32), mobiusPoint(0, .32));
  assert.notDeepEqual(mobiusPoint(2 * Math.PI, .32), mobiusPoint(0, .32));
});
test('the infinity crossing is separated in depth', () => {
  const front = mobiusPoint(0, 0), back = mobiusPoint(Math.PI, 0);
  near(front.slice(0, 2), back.slice(0, 2));
  assert.ok(front[2] - back[2] > .8);
});
test('the ribbon has finite vertices and nondegenerate triangles', () => {
  const { positions, indices } = mobiusSurface();
  assert.ok(positions.every(Number.isFinite));
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map(index => positions.slice(index * 3, index * 3 + 3));
    const u = b.map((x, j) => x - a[j]), v = c.map((x, j) => x - a[j]);
    const area = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
    assert.ok(area > 1e-8);
  }
});

test('the static and 3D ribbons share a continuous highlight across the twist', () => {
  for (const w of [-1, -.5, 0, .5, 1]) {
    for (let i = 0; i <= 48; i++) {
      const u = ribbonAngle(i / 48);
      const light = ribbonLight(u, w);
      assert.ok(light > 0 && light < .5);
      near([light], [ribbonLight(u + 2 * Math.PI, -w)]);
    }
  }
});

test('the flattened road has two closed shoulders and a separated crossing', () => {
  for (const offset of [-.216, 0, .216]) near(trackPoint(0, offset), trackPoint(Math.PI * 2, offset));
  for (let i = 0; i < 240; i++) {
    const u = i / 240 * Math.PI * 2;
    const left = trackPoint(u, -.216), right = trackPoint(u, .216);
    assert.ok(Math.abs(Math.hypot(right[0] - left[0], right[1] - left[1]) - .432) < 1e-10);
  }
  near(trackPoint(0).slice(0, 2), trackPoint(Math.PI).slice(0, 2));
  assert.ok(trackPoint(0)[2] - trackPoint(Math.PI)[2] > .25);
});

test('the half-twist seam opens below the overpass and shares the two road shoulders', () => {
  const { positions } = mobiusSurface(120, 4);
  for (const side of [-1, 1]) {
    near(mobiusPoint(ribbonAngle(0), .32 * side), mobiusPoint(ribbonAngle(1), -.32 * side));
    near(trackPoint(ribbonAngle(0), .216 * side), trackPoint(ribbonAngle(1), .216 * side));
    for (let i = 0; i <= 120; i++) {
      const k = (i * 5 + (side === 1 ? 4 : 0)) * 3;
      near(positions.slice(k, k + 3), mobiusPoint(ribbonAngle(i / 120), .32 * side));
    }
  }
  assert.ok(positions[2] < 0 && positions.at(-1) < 0);
});

test('the travelling light reaches the car at the same phase without a lap reset', () => {
  for (let i = 0; i <= 32; i++) {
    const u = i * Math.PI / 8;
    near(runnerPoint(u, 0), mobiusPoint(u, .32));
    near(runnerPoint(u, 1), trackPoint(u));
    const t = i / 32;
    near(runnerPoint(u, t), runnerPoint(u + 4 * Math.PI, t));
    const wrap = 2 * Math.PI;
    const before = runnerPoint(wrap - 1e-7, t), after = runnerPoint(wrap + 1e-7, t);
    assert.ok(Math.hypot(...before.map((x, j) => x - after[j])) < 1e-6);
  }
});
