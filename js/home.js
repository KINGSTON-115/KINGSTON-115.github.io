import { setupOverture } from './overture.mjs';
import { setupMuseum } from './museum.mjs';
import { setupSoundtrack } from './soundtrack.mjs';
import { storyDepth, storyProgress } from './story-progress.mjs';
import { setupAtlasMotion } from './atlas-motion.mjs';
import { setupPrints } from './print-motion.mjs';
import { setupWorkHandoff } from './work-handoff.mjs';
import { setupIrisCut } from './iris-cut.mjs';
import { setupKnowledgeDemo } from './knowledge-note.mjs';
import { setupPidScope } from './pid-scope.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { projectDetails } from './project-data.mjs';
import { projectDetails as englishProjectDetails } from './project-data.en.mjs';

const i18n = window.siteI18n;
setupSoundtrack();
// Only the returning flight gets this coda. Nothing from local storage or
// the visitor's photo album is transferred to the portfolio page.
if(new URLSearchParams(location.search).get('from')==='xxxiv'&&location.hash==='#contact'){
  const mark=document.querySelector('#contact .signature');
  if(mark)window.addEventListener('load',()=>{
    const plane=document.createElement('span');plane.className='homebound';plane.setAttribute('aria-hidden','true');
    plane.innerHTML='<svg viewBox="0 0 72 50" fill="none"><path fill="#f6d599" d="M1 14 70 1 22 29Z"/><path fill="#b36a3f" d="m22 29 2 19L70 1Z"/><path fill="#fff0bd" d="M70 1 29 32l22 14Z"/><path fill="#e0ab67" d="m29 32-5 16 13-11Z"/></svg>';
    plane.style.cssText='position:absolute;left:1em;top:0;width:clamp(40px,4vw,74px);display:inline-block;pointer-events:none';
    const port=document.createElement('span');port.style.cssText='display:block;position:relative;width:0;height:0';mark.after(port);port.append(plane);
    requestAnimationFrame(()=>{
      const b=mark.getBoundingClientRect(),a=port.getBoundingClientRect();plane.style.left=b.right-a.left+12+'px';plane.style.top=b.top-a.top+'px';
      mark.scrollIntoView({block:'center',behavior:'instant'});
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.documentElement.classList.contains('motion-paused'))plane.animate([
        {transform:'translate(65vw,-60vh) rotate(-132deg) scale(3)'},{transform:'translate(-9vw,-18vh) rotate(-230deg) scale(1.4)',offset:.64},
        {transform:'translate(-3vw,-3vh) rotate(-327deg)'},{transform:'none'}],{duration:2730,easing:'cubic-bezier(.23,.61,.3,1)'});
    });
  },{once:true});
}
const localizedProjects = () => i18n.language === 'en' ? englishProjectDetails : projectDetails;

gsap.registerPlugin(ScrollTrigger);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = document.querySelector('.motion-toggle');
let userPaused = false;
try { userPaused = sessionStorage.getItem('charles-motion-paused') === 'true'; } catch { /* Storage may be unavailable. */ }
let lenis;
let motionContext;
let removeMotionListeners = () => {};
const dialog = document.querySelector('#project-dialog');
let dialogTrigger;
let latestStars;
let spatialScenes;

function renderProject(id) {
  const data = localizedProjects()[id];
  document.querySelector('#dialog-title').textContent = data.title;
  dialog.querySelector('.dialog-tags').replaceChildren(...data.tags.map(tag => {
    const span = document.createElement('span');
    span.textContent = tag;
    return span;
  }));
  // Authored, local project content; never populate this with remote HTML.
  dialog.querySelector('.dialog-body').innerHTML = data.content;
  if (latestStars !== undefined) applyStars(latestStars);
}
function translateProjects() {
  document.querySelectorAll('[data-project-content]').forEach(element => {
    element.innerHTML = localizedProjects()[element.dataset.projectContent].content;
  });
  if (dialog.open && dialogTrigger) {
    const scroll = dialog.scrollTop;
    renderProject(dialogTrigger.dataset.project);
    dialog.scrollTop = scroll;
  }
  if (latestStars !== undefined) applyStars(latestStars);
}
translateProjects();

// Content, navigation and dialogs are independent of the motion lifecycle.
document.querySelectorAll('[data-project]').forEach(summary => {
  summary.addEventListener('click', event => {
    const data = localizedProjects()[summary.dataset.project];
    if (!data || typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    dialogTrigger = summary;
    renderProject(summary.dataset.project);
    dialog.showModal();
    updateDecoration();
    dialog.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    lenis?.stop();
    dialog.querySelector('.dialog-close').focus({ preventScroll: true });
    if (motionEnabled()) {
      gsap.fromTo(dialog, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  });
});
dialog.setAttribute('data-lenis-prevent', '');
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const focusable = [...dialog.querySelectorAll('button, a[href], [tabindex="0"]')].filter(element => element.getClientRects().length);
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  gsap.killTweensOf(dialog);
  dialog.style.removeProperty('opacity');
  dialog.style.removeProperty('transform');
  document.documentElement.style.overflow = '';
  lenis?.start();
  updateDecoration();
  dialogTrigger?.focus({ preventScroll: true });
});

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#mobile-menu');
function closeMenu(returnFocus = false) {
  menu.hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
  i18n.setAttribute(menuButton, 'aria-label', 'home.menuOpen');
  if (returnFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  i18n.setAttribute(menuButton, 'aria-label', open ? 'home.menuClose' : 'home.menuOpen');
});
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) closeMenu(true);
});
document.addEventListener('click', event => {
  if (!menu.hidden && !event.target.closest('.site-header')) closeMenu();
});
matchMedia('(min-width: 761px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.defaultPrevented) return;
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    closeMenu();
    // Keep deep links and keyboard navigation meaningful after smooth scrolling.
    const finish = () => {
      const wasFocusable = target.hasAttribute('tabindex');
      if (!wasFocusable) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      if (!wasFocusable) target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    };
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    finish();
    if (target.id === 'projects') {
      // An explicit shortcut, not a fast-forward through the opening film.
      if (lenis) lenis.scrollTo(scrollY + target.getBoundingClientRect().top - (innerWidth <= 760 ? 69 : 76), { immediate: true });
      else target.scrollIntoView({ behavior: 'instant' });
    } else if (target.id === 'knowledge-story' || (innerWidth <= 760 && target.matches('.drive-copy'))) {
      const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
      const destination = scrollY + target.getBoundingClientRect().top - inset;
      if (lenis) lenis.scrollTo(destination, { duration: 1.15 });
      else window.scrollTo(0, destination);
    } else if (target.matches('.drive-copy')) {
      const destination = target.querySelector('h2').getBoundingClientRect().top + scrollY - storyDepth(innerHeight) * (target.id === 'pid-story' ? .28 : .43);
      if (lenis) lenis.scrollTo(destination, { duration: 1.15 });
      else window.scrollTo(0, destination);
    } else if (lenis) lenis.scrollTo(target, { offset: -85, duration: 1.15 });
    else target.scrollIntoView();
  });
});

const header = document.querySelector('.site-header');
const progress = document.querySelector('.reading-progress');
const heroArt = document.querySelector('.hero-art');
const drivePages = document.querySelector('.drive-pages');
const driveTitle = document.querySelector('#drive-title');
const pidTitle = document.querySelector('#pid-title');
const noteTitle = document.querySelector('#knowledge-title');
const pidMetrics = document.querySelector('.pid-metrics');
const overture = setupOverture(heroArt);
const setScopeBlend = setupPidScope(heroArt, document.querySelector('#pid-story'), i18n, overture.tune);
const setIris = setupIrisCut(heroArt, document.querySelector('#pid-story'), queueScrollUI);
setupKnowledgeDemo(heroArt, document.querySelector('#knowledge-story'), i18n);
const setWorkHandoff = setupWorkHandoff(heroArt, document.querySelector('#projects'), queueScrollUI);
let trackProgress = -1, scopeProgress = 0, noteProgress = 0, lastFold = -22;
function updateTrack() {
  const y = scrollY;
  const boardBottom = innerWidth <= 760 ? parseFloat(getComputedStyle(heroArt).top) + heroArt.offsetHeight : 0;
  const pages = boardBottom ? drivePages.getBoundingClientRect() : null;
  const { track, scope, note } = storyProgress({
    y, height: innerHeight, boardBottom, motion: motionEnabled(),
    drive: y + driveTitle.getBoundingClientRect().top,
    scope: y + pidTitle.getBoundingClientRect().top,
    metrics: y + pidMetrics.getBoundingClientRect().bottom,
    note: y + noteTitle.getBoundingClientRect().top,
  });
  setIris(note);
  setWorkHandoff(motionEnabled());
  if (pages) {
    const fold = Math.round(Math.max(-22, Math.min(pages.height, boardBottom - pages.top - 2)));
    if (fold !== lastFold) {
      drivePages.style.setProperty('--fold', `${fold}px`);
      lastFold = fold;
    }
  }
  if (track === trackProgress && scope === scopeProgress && note === noteProgress) return;
  noteProgress = note;
  trackProgress = track; scopeProgress = scope;
  heroArt.style.setProperty('--track-blend', track.toFixed(3));
  overture.scroll(track, scope, note);
  setScopeBlend(scope);
  heroArt.toggleAttribute('data-plotted', scope === 1);
  heroArt.style.setProperty('--note-blend', note.toFixed(3));
  heroArt.classList.toggle('is-track', track >= .55 && scope < .55);
  heroArt.classList.toggle('is-scope', scope >= .55);
  heroArt.classList.toggle('is-note', note >= .55);
  const label = note >= .55 ? 'home.noteArt' : scope >= .55 ? 'home.scopeArtLabel' : track >= .55 ? 'home.trackLabel' : 'home.artLabel';
  if (heroArt.dataset.i18nAriaLabel !== label) i18n.setAttribute(heroArt, 'aria-label', label);
  spatialScenes?.setTrackProgress(track, scope === 1);
}
const visibleAnimations = new Set();
const updatePrints = setupPrints(queueScrollUI, top => {
  if (lenis) lenis.scrollTo(top, { immediate: true });
  else window.scrollTo({ top, behavior: 'instant' });
});
const updateAtlas = setupAtlasMotion();
const preview = document.querySelector('.photo-view');
const updateMuseum = setupMuseum({motion:motionEnabled, onModal:open=>{
  if (open) lenis?.stop();
  else lenis?.start();
  updateDecoration();
  queueScrollUI();
}});
let scrollFrame = 0;
function updateScrollUI() {
  scrollFrame = 0;
  const range = document.documentElement.scrollHeight - innerHeight;
  if (!dialog.open && !preview.open && !document.hidden) {
    updatePrints(motionEnabled());
    updateAtlas(motionEnabled(),range-scrollY);
    updateMuseum(motionEnabled());
  }
  updateTrack();
  header.classList.toggle('scrolled', scrollY > 30);
  progress.style.transform = `scaleX(${range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0})`;
}
function queueScrollUI() { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollUI); }
new ResizeObserver(() => {
  heroArt.closest('.hero-layout').style.setProperty('--board-height', `${heroArt.offsetHeight}px`);
  queueScrollUI();
}).observe(heroArt);
addEventListener('scroll', queueScrollUI, { passive: true });
addEventListener('resize', queueScrollUI, { passive: true });
updateScrollUI();

let toastTimeout;
function toast(key) {
  const element = document.querySelector('#toast');
  clearTimeout(toastTimeout);
  i18n.setText(element, key);
  element.classList.add('visible');
  toastTimeout = setTimeout(() => element.classList.remove('visible'), 2600);
}

function applyStars(number) {
  latestStars = number;
  const text = number >= 1000 ? `${(number / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(number);
  document.querySelectorAll('.gh-stars').forEach(element => { element.textContent = text; });
}
async function refreshStars() {
  const key = 'gh-stars:KINGSTON-115/llm-pid-tuner';
  try {
    const cached = JSON.parse(localStorage.getItem(key));
    if (Number.isFinite(cached?.v)) {
      applyStars(cached.v);
      if (Date.now() - cached.t < 3600000) return;
    }
  } catch { /* Use the authored fallback. */ }
  try {
    const response = await fetch('https://api.github.com/repos/KINGSTON-115/llm-pid-tuner', { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return;
    const data = await response.json();
    if (!Number.isFinite(data.stargazers_count)) return;
    applyStars(data.stargazers_count);
    try { localStorage.setItem(key, JSON.stringify({ v: data.stargazers_count, t: Date.now() })); } catch { /* Optional cache. */ }
  } catch { /* The portfolio remains usable offline. */ }
}
refreshStars();

function motionEnabled() { return !userPaused && !reducedMotion.matches; }
function translateMotion() {
  const key = reducedMotion.matches ? 'home.systemMotion' : motionEnabled() ? 'home.pauseMotion' : 'home.startMotion';
  i18n.setAttribute(motionButton, 'aria-label', key);
  i18n.setAttribute(motionButton, 'title', key);
}
let firstLayout = true;
function configureMotion() {
  const opening = firstLayout && scrollY === 0 && !location.hash;
  firstLayout = false;
  removeMotionListeners();
  motionContext?.revert();
  lenis?.destroy();
  lenis = undefined;
  const enabled = motionEnabled();
  document.documentElement.classList.toggle('motion-paused', !enabled);
  motionButton.setAttribute('aria-pressed', String(!enabled));
  translateMotion();
  updateTrack();
  motionButton.querySelector('span').textContent = enabled ? 'Ⅱ' : '▷';
  if (!enabled) { removeMotionListeners = () => {}; return; }

  lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = time => { if (!document.hidden) lenis?.raf(time * 1000); };
  gsap.ticker.add(tick);
  const removals = [() => gsap.ticker.remove(tick)];

  motionContext = gsap.context(() => {
    if (opening) {
      gsap.from('.title-line > span', { yPercent: 105, duration: 1.05, stagger: .11, ease: 'power4.out', clearProps: 'transform' });
      gsap.from('.hero-intro, .hero-description, .hero-actions', { y: 12, opacity: 0, duration: .7, stagger: .08, clearProps: 'transform,opacity', ease: 'power3.out' });
      gsap.from('.overture', { opacity: .36, duration: 1.2, ease: 'power2.out', clearProps: 'opacity' });
      gsap.from('.opening-sun', { translate: '0 42%', duration: 1.48, ease: 'power3.out', clearProps: 'translate' });
      gsap.from('.art-guide, .hero-art .sculpture-parallax', { opacity: 0, scale: .84, duration: 1.24, ease: 'power3.out', clearProps: 'transform,opacity' });
    }

    const path = document.querySelector('.chart-after');
    const length = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: '.project-featured', start: 'top 80%', once: true }, clearProps: 'strokeDasharray,strokeDashoffset' });
  });
  if (dialog.open || preview.open) lenis.stop();
  removeMotionListeners = () => removals.forEach(remove => remove());
  ScrollTrigger.refresh();
}
motionButton.addEventListener('click', () => {
  if (reducedMotion.matches) { toast('home.systemMotionToast'); return; }
  userPaused = !userPaused;
  try { sessionStorage.setItem('charles-motion-paused', String(userPaused)); } catch { /* Optional preference. */ }
  configureMotion();
});
reducedMotion.addEventListener('change', configureMotion);
matchMedia('(min-width: 761px)').addEventListener('change', configureMotion);
configureMotion();

window.addEventListener('site:languagechange', () => {
  translateProjects();
  translateMotion();
  requestAnimationFrame(() => { lenis?.resize(); ScrollTrigger.refresh(); queueScrollUI(); });
});

// Continuous decoration runs only while visible, including when the tab is hidden.
const animatedElements = [...document.querySelectorAll('.sculpture-float, .scroll-line, .project-art')];
function updateDecoration() {
  queueScrollUI();
  spatialScenes?.sync();
  animatedElements.forEach(element => {
    const playing = visibleAnimations.has(element) && !document.hidden && !dialog.open && !preview.open && motionEnabled();
    element.style.animationPlayState = playing ? 'running' : 'paused';
    element.style.setProperty('--motion-state', playing ? 'running' : 'paused');
  });
}
const animationObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) visibleAnimations.add(entry.target); else visibleAnimations.delete(entry.target); });
  updateDecoration();
});
animatedElements.forEach(element => animationObserver.observe(element));
document.addEventListener('visibilitychange', updateDecoration);
motionButton.addEventListener('click', updateDecoration);
reducedMotion.addEventListener('change', updateDecoration);
document.fonts.ready.then(() => { ScrollTrigger.refresh(); queueScrollUI(); });
addEventListener('load', () => { ScrollTrigger.refresh(); queueScrollUI(); }, { once: true });

// Keep the content bundle small. The static artwork is visible while the local
// renderer loads; unsupported WebGL or a failed request simply retains it.
const loadSpatial = () => import('./spatial.min.js').then(({ createSpatialScenes }) => {
  spatialScenes = createSpatialScenes({ isEnabled: motionEnabled, isBlocked: () => dialog.open || preview.open });
  spatialScenes.setTrackProgress(trackProgress, scopeProgress === 1);
  spatialScenes.sync();
}).catch(() => {});
if ('requestIdleCallback' in window) requestIdleCallback(loadSpatial, { timeout: 1200 });
else setTimeout(loadSpatial, 100);
