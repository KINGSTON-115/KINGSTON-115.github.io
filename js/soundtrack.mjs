import { ensemble } from './ensemble.mjs';
import { eighth, phrase } from './tides.mjs';

// The fixed folio stacks ten prints on top of each other. In the static
// layout the same plates are in normal flow, so use the reading line instead.
function readingPosition() {
  if (document.body.classList.contains('gallery-page')) return ()=>'water';
  const cues = [
    ['#contact','flight'], ['#resources','paper'], ['#gallery','water'],
    ['#awards','summit'], ['#projects','workshop'], ['#smartcar-story','workshop'],
  ].map(([id,scene])=>[document.querySelector(id),scene]);
  const piano = document.querySelector('[data-print="piano"]');
  const folio = document.querySelector('.project-grid');
  return () => {
    const line = innerHeight*.56;
    for (const [section,scene] of cues) {
      if (!section || section.getBoundingClientRect().top > line) continue;
      if (section.id==='projects' && piano) {
        const box = piano.getBoundingClientRect();
        if (box.top<=line && box.bottom>=line && (!folio.hasAttribute('data-bound') || piano.hasAttribute('data-on'))) return 'keys';
      }
      return scene;
    }
    return 'opening';
  };
}

export function setupSoundtrack(getScene) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const buttons = [...document.querySelectorAll('[data-music]')];
  if (!Audio || !buttons.length) return;
  const sceneAt = getScene ?? readingPosition();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const meters = buttons.map(button=>button.querySelectorAll('i'));
  let context, band, timer, fadeTimer, scene;
  let enabled = false, index=0, next=0, lastLift=-Infinity;

  function sync() {
    for (const button of buttons) {
      button.hidden = false;
      button.setAttribute('aria-pressed',String(enabled));
      window.siteI18n.setAttribute(button,'title',enabled ? 'common.musicPause' : 'common.musicPlay');
    }
  }

  // The audio clock keeps time even while the canvas or the scroll thread
  // is busy. Queue whole phrases, never use a JS timer to trigger a note.
  function queue() {
    const now = context.currentTime;
    if (next < now+.016) next = now+.045;
    if (next < now+.85) {
      band.playPhrase(index++,next);
      next += phrase;
    }
    const cue = sceneAt();
    if (!reduced.matches && !document.documentElement.classList.contains('motion-paused')) {
      const levels = band.spectrum();
      for (const bars of meters) bars.forEach((bar,i)=>bar.style.setProperty('--level',(.16+.84*levels[i]).toFixed(2)));
    }
    if (scene===cue) return;
    band.arrange(cue);
    if (cue==='flight' && scene && now-lastLift>phrase*2) {
      // Align to the next eighth. A second phrase may already be queued.
      const at = next - Math.floor((next-now-.06)/eighth)*eighth;
      band.lift(index-(at<next-phrase ? 2 : 1),at);
      lastLift = now;
    }
    scene = cue;
  }

  function stop(immediate) {
    clearInterval(timer);
    clearTimeout(fadeTimer);
    if (!context || context.state==='closed') return;
    band?.output.setTargetAtTime(0,context.currentTime,.024);
    const suspend = ()=>context.suspend().catch(()=>{});
    if (immediate) suspend();
    else fadeTimer=setTimeout(suspend,160);
  }

  function failed() {
    enabled = false;
    stop(true);
    sync();
    for (const button of buttons) window.siteI18n.setAttribute(button,'title','common.musicRetry');
  }

  function start() {
    clearTimeout(fadeTimer);
    clearInterval(timer);
    try {
      // Create and unlock only from the explicit music control, including iOS.
      if (!context || context.state==='closed') {
        context = new Audio();
        band = undefined;
        next = 0;
        scene = undefined;
      }
      band ??= ensemble(context);
      context.resume().then(()=>{
        if (!enabled || document.hidden) return;
        clearInterval(timer);
        queue();
        band.output.setTargetAtTime(.64,context.currentTime,.08);
        timer=setInterval(queue,125);
      }).catch(failed);
    } catch { failed(); }
  }

  for (const button of buttons) button.addEventListener('click',()=>{
    enabled = !enabled;
    sync();
    if (enabled) start();
    else stop(false);
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) stop(true);
    else if (enabled) start();
  });
  window.addEventListener('pagehide',()=>stop(true));
  window.addEventListener('pageshow',event=>{
    if (event.persisted && enabled && !document.hidden) start();
  });
  sync();
}
