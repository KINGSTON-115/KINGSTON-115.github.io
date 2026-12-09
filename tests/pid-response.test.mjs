import test from 'node:test';
import assert from 'node:assert/strict';
import { duration, initialKd, trialKd, simulateResponse, responsePoints } from '../js/pid-response.mjs';

test('all selectable gains produce finite responses and consistent peak and settling readings', () => {
  for (let tenth = 2; tenth <= 40; tenth++) {
    const { samples, peak, overshoot, settlingTime } = simulateResponse(tenth / 10);
    assert.equal(samples[0], 0);
    assert.ok(samples.every(Number.isFinite));
    assert.ok(peak >= Math.max(...samples));
    assert.ok(Math.abs(overshoot - (peak - 1) * 100) < 1e-9);
    const lastOutside = samples.findLastIndex(y => Math.abs(1 - y) > .02);
    const sampleInterval = duration / (samples.length - 1);
    assert.ok(settlingTime > lastOutside * sampleInterval);
    assert.ok(settlingTime <= (lastOutside + 1) * sampleInterval + 1e-9);
  }
});
test('trial improves both readouts and uses the same time axis for comparison', () => {
  const baseline = simulateResponse(initialKd), trial = simulateResponse(trialKd);
  assert.ok(baseline.overshoot > 50 && trial.overshoot < 7);
  assert.ok(baseline.settlingTime > 10 && trial.settlingTime < 2);
  assert.deepEqual(responsePoints(baseline.samples).map(p => p[0]), responsePoints(trial.samples).map(p => p[0]));
});
