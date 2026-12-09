// Normalised setpoint steps from 0 to 1. Plant: y'' + 0.8 y' + y = u.
// PID uses the measured velocity for its derivative, avoiding setpoint kick.
export const initialKd = 0.2;
export const trialKd = 3.2;
export const duration = 12;
const dt = 0.005;
const stride = 10;
export function simulateResponse(kd) {
  let position = 0, velocity = 0, integral = 0;
  let peak = 0, peakTime = 0, lastOutside = 0;
  const samples = [];
  const steps = Math.round(duration / dt);
  for (let step = 0; step <= steps; step++) {
    const time = step * dt;
    const error = 1 - position;
    if (step % stride === 0) samples.push(position);
    if (position > peak) { peak = position; peakTime = time; }
    if (Math.abs(error) > .02) lastOutside = step;
    if (step === steps) break;
    const effort = 9 * error + 2 * integral - kd * velocity;
    integral += error * dt;
    velocity += (effort - .8 * velocity - position) * dt;
    position += velocity * dt;
  }
  return { samples, peak, peakTime, overshoot: Math.max(0, peak - 1) * 100,
    settlingTime: lastOutside === steps ? null : (lastOutside + 1) * dt };
}

// Shared plot coordinates keep the static page and the interactive trace identical.
export const plotX = time => 48 + 447 * time / duration;
export const plotY = value => 252 - 131 * value;
export const pathFor = points => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('');
export const responsePoints = samples => samples.map((y, i) => [plotX(duration * i / (samples.length - 1)), plotY(y)]);
