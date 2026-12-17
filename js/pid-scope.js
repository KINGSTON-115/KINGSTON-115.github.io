import { initialKd, trialKd, simulateResponse, responsePoints, pathFor, plotX, plotY } from './pid-response.mjs';
import { createTrackTrace } from './story-progress.mjs';

export function setupPidScope(art, section, i18n, onResponse) {
  const plot = art.querySelector('.pid-plot');
  const trace = plot.querySelector('.scope-trace');
  const wash = plot.querySelector('.scope-wash');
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
  const unroll = createTrackTrace(points.length);
  const pen = peak.cloneNode();
  pen.setAttribute('class', 'scope-pen');
  pen.setAttribute('opacity', '0');
  plot.append(pen);
  function drawTrace() {
    if (!blend) return;
    const line = unroll(blend, points);
    trace.setAttribute('d', pathFor(line));
    const [x, y] = line.at(-1);
    pen.setAttribute('cx', x);
    pen.setAttribute('cy', y);
    pen.setAttribute('opacity', Math.min(1, blend * 6, (1 - blend) * 5));
  }
  function updateGain() {
    const kd = input.valueAsNumber;
    const response = kd === initialKd ? initial : simulateResponse(kd);
    points = responsePoints(response.samples);
    wash?.setAttribute('d', `${pathFor(points)}V${plotY(1)}H${plotX(0)}Z`);
    onResponse(response.overshoot / initial.overshoot);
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
