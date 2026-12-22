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

export function setupSoundtrack(getScene, createBand=ensemble) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const buttons = [...document.querySelectorAll('[data-music]')];
  if (!Audio || !buttons.length) return;
  const sceneAt = getScene ?? readingPosition();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const meters = buttons.map(button=>button.querySelectorAll('i'));
  let context, band, timer, fadeTimer, scene, title='common.music';
  const muteKey = 'charles-music-muted';
  let wanted=true, index=0, next=0, lastLift=-Infinity;

  function sync() {
    // A browser waiting for a gesture is not yet playing.
    const enabled = Boolean(timer);
    for (const button of buttons) {
      button.hidden = false;
      button.setAttribute('aria-pressed',String(enabled));
      window.siteI18n.setAttribute(button,'aria-label',title+'Label');
      window.siteI18n.setAttribute(button,'title',title+(enabled?'Pause':'Play'));
    }
  }

  // The audio clock keeps time even while the canvas or the scroll thread
  // is busy. Queue whole phrases, never use a JS timer to trigger a note.
  function queue() {
    const now = context.currentTime;
    const cue = sceneAt();
    // A change of score resets the downbeat; a change of instrumentation doesn't.
    if(scene!==cue&&band.arrange(cue))next=now+.045;
    if (next < now+.016) next = now+.045;
    if (next < now+.85) {
      band.playPhrase(index++,next);
      next += band.phrase ?? phrase;
    }
    if (!reduced.matches && !document.documentElement.classList.contains('motion-paused')) {
      const levels = band.spectrum();
      for (const bars of meters) bars.forEach((bar,i)=>bar.style.setProperty('--level',(.16+.84*levels[i]).toFixed(2)));
    }
    if (scene===cue) return;
    if (cue==='flight' && scene && now-lastLift>phrase*2) {
      // Align to the next eighth. A second phrase may already be queued.
      const at = next - Math.floor((next-now-.06)/eighth)*eighth;
      band.lift(index-(at<next-phrase ? 2 : 1),at);
      lastLift = now;
    }
    scene = cue;
  }

  function stopClock() {
    clearInterval(timer);
    timer = undefined;
    sync();
  }

  function stop(immediate) {
    stopClock();
    clearTimeout(fadeTimer);
    if (!context || context.state==='closed') return;
    band?.output.setTargetAtTime(0,context.currentTime,.024);
    const suspend = ()=>context.suspend().catch(()=>{});
    if (immediate) suspend();
    else fadeTimer=setTimeout(suspend,160);
  }

  function failed() {
    wanted = false;
    stop(true);
    for (const button of buttons) window.siteI18n.setAttribute(button,'title','common.musicRetry');
  }

  function stateChanged() {
    if (!wanted || document.hidden) return;
    if (context.state!=='running') {
      return stopClock();
    }
    if (timer) return;
    try {
      band ??= createBand(context);
      queue();
      band.output.setTargetAtTime(.64,context.currentTime,.22);
      timer=setInterval(queue,125);
      sync();
    } catch { failed(); }
  }

  function start(gesture=false) {
    if (!wanted || document.hidden || timer) return;
    clearTimeout(fadeTimer);
    try {
      if (!context || context.state==='closed') {
        if (!gesture && window.navigator.getAutoplayPolicy?.('audiocontext')==='disallowed') return;
        context = new Audio();
        context.onstatechange = stateChanged;
        band = undefined;
        next = 0;
        scene = undefined;
      }
      // An allowed context starts on its own. Don't wait on a blocked resume
      // promise: the next gesture must be able to retry synchronously on iOS.
      if (context.state==='running') stateChanged();
      else if (gesture || band) context.resume().catch(error=>{
        if (error.name!=='NotAllowedError' && wanted && !document.hidden && !timer) failed();
      });
    } catch { failed(); }
  }

  function unlock(event) {
    if (!wanted || timer || event.target.closest?.('[data-music]')) return;
    if (event.type==='pointerdown' && event.pointerType!=='mouse') return;
    if (event.type==='pointerup' && event.pointerType==='mouse') return;
    if (event.type==='keydown' && (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.key==='Escape')) return;
    start(true);
  }
  for (const type of ['pointerdown','pointerup','keydown']) document.addEventListener(type,unlock,true);
  for (const button of buttons) button.addEventListener('click',()=>{
    wanted = !timer;
    try { window.localStorage.setItem(muteKey,wanted?'false':'true'); } catch { /* Keep the in-page choice. */ }
    if (wanted) start(true);
    else stop(false);
  });

  function restore() {
    try { wanted = window.localStorage.getItem(muteKey)!=='true'; } catch { /* Storage is optional. */ }
    if (wanted) start();
    else stop(true);
  }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) stop(true);
    else restore();
  });
  window.addEventListener('pagehide',()=>stop(true));
  window.addEventListener('pageshow',event=>{ if (event.persisted) restore(); });
  window.addEventListener('storage',event=>{ if (event.key===muteKey || event.key===null) restore(); });
  sync();
  restore();
  // Interactive cues may borrow the unlocked clock, but never bypass mute.
  const audio=()=>timer ? context : null;
  audio.accent=id=>{if(timer)band.accent?.(id);};
  audio.title=key=>{if(key!==title){title=key;sync();}};
  // The tempo of the sea and the park share the same eighth-note grid.
  audio.nextPulse=()=>next-Math.floor((next-context.currentTime-.04)/eighth)*eighth;
  // Share the scheduled downbeat, not the canvas frame clock, with the streetlights.
  audio.beat=()=>timer ? (12+Math.floor((context.currentTime-next)/eighth)%12)%12 : null;
  // Reprise the first phrase on the next downbeat without overriding mute.
  audio.reprise=()=>{index=0;};
  return audio;
}
