import { initialKd, trialKd, simulateResponse, responsePoints, pathFor, plotX, plotY } from './pid-response.mjs';
import { trackPoint } from './mobius-geometry.mjs';

export function setupPidScope(art, section, i18n) {
  const plot = art.querySelector('.pid-plot');
  const trace = plot.querySelector('.scope-trace');
  const peak = plot.querySelector('.scope-peak');
  const input = section.querySelector('#pid-gain');
  const gainValue = section.querySelector('.pid-gain-value');
  const preset = section.querySelector('.pid-preset');
  const referenceKey = section.querySelector('.pid-reference-key');
  const referenceLine = plot.querySelector('.scope-reference');
  const overshoot = section.querySelector('.pid-overshoot').firstChild;
  const settling = section.querySelector('.pid-settling').firstChild;
  const initial = simulateResponse(initialKd);
  let points = responsePoints(initial.samples);
  let blend = 0;
  const road = points.map((_, i, all) => {
    const [x, y] = trackPoint(-Math.PI / 2 + Math.PI * 2 * i / (all.length - 1));
    return [260 + x * 104, 150 - y * 98];
  });
  function drawTrace() {
    if (!blend) return;
    if (blend === 1) { trace.setAttribute('d', pathFor(points)); return; }
    trace.setAttribute('d', pathFor(points.map(([x, y], i) => [
      road[i][0] + (x - road[i][0]) * blend,
      road[i][1] + (y - road[i][1]) * blend,
    ])));
  }
  function updateGain() {
    const kd = input.valueAsNumber;
    const response = kd === initialKd ? initial : simulateResponse(kd);
    points = responsePoints(response.samples);
    gainValue.value = kd.toFixed(1);
    overshoot.nodeValue = response.overshoot.toFixed(1);
    settling.nodeValue = response.settlingTime === null ? '>12' : response.settlingTime.toFixed(2);
    const changed = kd !== initialKd;
    referenceKey.hidden = !changed;
    referenceLine.setAttribute('opacity', changed ? '.7' : '0');
    peak.setAttribute('cx', plotX(response.peakTime));
    peak.setAttribute('cy', plotY(response.peak));
    i18n.setText(preset, changed ? 'home.scopeReset' : 'home.scopeTry');
    input.style.setProperty('--gain-fill', `${100 * (kd - initialKd) / (Number(input.max) - initialKd)}%`);
    drawTrace();
  }
  input.addEventListener('input', updateGain);
  preset.addEventListener('click', () => {
    input.value = input.valueAsNumber === initialKd ? trialKd : initialKd;
    updateGain();
  });
  section.querySelector('.pid-controls').hidden = false;
  updateGain();
  return progress => {
    if (progress === blend) return;
    blend = progress;
    art.style.setProperty('--scope-blend', progress.toFixed(3));
    drawTrace();
  };
}
