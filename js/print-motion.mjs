import { plates } from '../scripts/print-composition.mjs';
import { press, ease } from './print-press.mjs';
import { setupEngraving } from './print-engraving.mjs';

const clamp=t=>Math.max(0,Math.min(1,t));
// The press is completely closed at the change of register. One plate, one
// hit target, and one renderer at a time. No wheel, key or touch interception.
export function projection(position, count=plates.length) {
  const p=Math.max(0,Math.min(count-1,position));
  const current=Math.round(p), distance=Math.abs(p-current);
  return { current, seam:Math.floor(p), open:clamp((.49-distance)/.28), turn:clamp((p%1-.23)/.54) };
}

export function setupPrints(invalidate,scrollTo) {
  const grid=document.querySelector('.project-grid');
  const screen=grid.querySelector('.project-screen');
  const cards=[...grid.querySelectorAll('.project-card')];
  const art=cards.map(card=>card.querySelector('.panorama'));
  const images=art.map(el=>el.querySelector('img'));
  const prepare=i=>{
    const image=images[i];
    if(image && image.loading==='lazy') {
      image.loading='eager';
      image.decode?.().catch(()=>{});
    }
  };
  const controls=[...grid.querySelectorAll('.plate-index button')];
  const prints=cards.map(press);
  const engrave=setupEngraving(screen.querySelector('.metamorph'));
  let current=-1, bound=false, last, previousMotion, pin=0;
  const useCinema=()=>getComputedStyle(grid).getPropertyValue('--cinema').trim()==='1';
  let cinema=useCinema();
  function measure() {
    cinema=useCinema();
    if(bound && cinema) pin=parseFloat(getComputedStyle(screen).top);
    last=undefined;
    invalidate();
  }
  new ResizeObserver(measure).observe(grid);
  addEventListener('resize',measure);

  // Read the pin line from the layout rather than duplicating the header height.
  function visit(i) {
    if(!bound || i<0) return;
    scrollTo(scrollY+grid.getBoundingClientRect().top-pin+i*screen.getBoundingClientRect().height);
    invalidate();
  }
  cards.forEach((card,i)=>{
    const title=card.querySelector('h3');
    const summary=card.querySelector('summary');
    controls[i].addEventListener('focus',()=>prepare(i));
    controls[i].addEventListener('click',()=>visit(i));
    controls[i].addEventListener('pointerenter',()=>{ prepare(i); controls[i].title=title.innerText.replace(/\s+/g,' '); });
    summary.addEventListener('focus',()=>{
      if(bound && (i!==current || !card.hasAttribute('data-interactive') || Math.abs(screen.getBoundingClientRect().top-pin)>14)) visit(i);
    });
  });
  const followHash=()=>visit(cards.findIndex(card=>`#${card.id}`===location.hash));
  addEventListener('hashchange',followHash);
  addEventListener('load',followHash,{once:true});

  function select(i) {
    if(i===current) return;
    if(current>=0) {
      const previous=cards[current];
      previous.removeAttribute('data-on');
      previous.removeAttribute('data-interactive');
      controls[current].removeAttribute('aria-current');
    }
    current=i;
    if(i<0) return;
    cards[i].setAttribute('data-on','');
    controls[i].setAttribute('aria-current','step');
    screen.style.setProperty('--active-ink',plates[i].color);
  }
  return enabled=>{
    const wide=enabled && cinema && typeof HTMLDialogElement!=='undefined' && 'showModal' in HTMLDialogElement.prototype;
    if(wide!==bound || previousMotion!==enabled) {
      previousMotion=enabled;
      bound=wide;
      grid.toggleAttribute('data-bound',bound);
      last=undefined;
      if(bound) pin=parseFloat(getComputedStyle(screen).top);
      else {
        select(-1);
        engrave(null,null,0);
        prints.forEach(print=>print(1,false));
      }
    }
    const rect=grid.getBoundingClientRect();
    if(bound) {
      const pitch=rect.height/cards.length;
      const position=(pin-rect.top)/pitch;
      // The first print opens while coming into view under the hand-drawn rule.
      const {current:i,seam,open,turn}=projection(position);
      // Offstage images are clipped, so native lazy loading alone would
      // wait until after the cut. Keep one upcoming sheet in the wings.
      if(position>-1.95 && position<cards.length+.95) {
        prepare(i); prepare(i+1); prepare(i-1);
      }
      const start=position<0?ease((position+1)/.82):1;
      const key=`${i}:${open}:${turn}:${start}`;
      if(key===last) return;
      last=key;
      select(i);
      prints[i](Math.min(start,open),true);
      cards[i].toggleAttribute('data-interactive',open>.57 && start>.57);
      engrave(plates[seam],plates[seam+1],turn);
    } else if(!cinema && enabled) {
      if(rect.bottom<0 || rect.top>innerHeight) return;
      const tops=art.map(el=>el.getBoundingClientRect());
      prints.forEach((print,i)=>{
        const {top,height}=tops[i];
        print(clamp((innerHeight-top)/Math.min(innerHeight*.56,height*1.22)),false);
      });
    }
  };
}
