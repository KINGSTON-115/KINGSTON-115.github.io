import { printDoor } from './exhibition.mjs';

const clamp = t => Math.max(0, Math.min(1,t));
const ease = v => clamp(v)**2 * (3-2*clamp(v));
const mix = (a,b,t) => a + (b-a)*t;
const number = n => String(n).padStart(2,'0');

// A print develops inside the sunset viewfinder, lifts off the paper, and
// lands on the *actual* opening photograph. Never fly across the mobile copy.
function develop(section, dusk) {
  if (!section || !dusk) return () => {};
  const source = section.querySelector('.viewfinder');
  const target = dusk.querySelector('img');
  const print = target.cloneNode();
  print.className = 'transit-print';
  print.hidden = true;
  print.setAttribute('aria-hidden','true');
  section.append(print);
  return (t,enabled) => {
    const active = enabled && t>0 && t<1;
    if (!active && print.hidden) return;
    print.hidden = !active;
    target.style.filter = active ? 'grayscale(1) sepia(.35) opacity(.24)' : '';
    if (!active) return;
    const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
    const {left,top,width} = section.getBoundingClientRect();
    const small = width<=760;
    const travel = ease((t-.09)/.91);
    const grow = small ? ease((t-.61)/.39) : ease((t-.15)/.85);
    const w = mix(Math.min(a.height*4/3,small ? width*.26 : width*.34),b.width,grow), h = w*b.height/b.width;
    const edge = left+width-w*.57-8;
    const ax = a.left+a.width/2, bx = b.left+b.width/2;
    const cx = small ? mix(mix(ax,edge,ease((t-.07)/.25)),bx,grow) : mix(ax,bx,travel)+Math.sin(travel*Math.PI)*38;
    const cy = mix(a.top+a.height/2,b.top+b.height/2,travel);
    Object.assign(print.style,{
      width:`${w}px`,height:`${h}px`,left:`${cx-left-w/2}px`,top:`${cy-top-h/2}px`,
      opacity:ease(t/.14), transform:`rotate(${(small?-6:8)*Math.sin(Math.PI*travel)}deg)`,
    });
  };
}

export function setupMuseum({ motion, onModal = ()=>{} }) {
  const hall = document.querySelector('.hall');
  const landscape = hall.querySelector('.handscroll');
  const rail = hall.querySelector('.photo-rail');
  const cards = [...rail.querySelectorAll('.photo-card')];
  const dusk = rail.querySelector('[data-dusk]');
  const controls = document.querySelector('.gallery-controls');
  const count = controls.querySelector('.plate-count');
  const viewer = document.querySelector('.photo-view');
  const catalogue = [...document.querySelectorAll('.contact-sheet a')];
  const section = hall.closest('#gallery');
  const sun = section?.querySelector('.sun-target');
  const transfer = develop(section,dusk);
  let visible = cards, current = Math.max(0,cards.indexOf(dusk)), selected = current;
  let width, progress = 1, frame, drag, suppressClick = false;
  const loop = index => (index+visible.length)%visible.length;
  const align = (index,smooth=false) => {
    rail.scrollTo({left: index*width, behavior: smooth && motion() ? 'smooth' : 'instant'});
  };
  function paint() {
    frame=0;
    if (!width) return;
    const x = rail.scrollLeft/width;
    // The two shores start at the same point behind Seaside dusk. Keep the
    // travel continuous through snap points and bounded for short selections.
    if (landscape && motion()) {
      const travel = (x-1)/Math.max(10,visible.length-2);
      landscape.style.setProperty('--travel',Math.max(-.1,Math.min(1,travel)));
    }
    landscape?.style.setProperty('--unfold',ease((progress-.11)/.8));
    current = Math.max(0,Math.min(visible.length-1,Math.round(x)));
    const status = `${number(current+1)} / ${number(visible.length)}`;
    if (count.textContent!==status) count.textContent=status;
    controls.style.setProperty('--strip',`${(current+1)/visible.length*100}%`);
    for (let i=Math.max(0,current-3);i<=Math.min(visible.length-1,current+3);i++) {
      const distance = Math.abs(i-x);
      const lamp = ease((progress-.1-Math.min(2,distance)*.17)/.55);
      visible[i].style.setProperty('--distance',clamp(distance));
      visible[i].style.setProperty('--bulb',lamp);
    }
    transfer(progress, visible[current]===dusk && Math.abs(current-x)<.01);
  }
  const queue = () => { if (!frame) frame=requestAnimationFrame(paint); };
  function fit() {
    if (!visible.length) return;
    width = visible[0].getBoundingClientRect().width;
    align(current);
    paint();
  }
  fit();
  new ResizeObserver(fit).observe(hall);
  rail.addEventListener('scroll',queue,{passive:true});
  controls.querySelector('.stepper').hidden=false;
  controls.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{
    align(loop(current+Number(button.dataset.direction)),true);
  }));
  rail.addEventListener('keydown',event=>{
    const from = cards.includes(event.target) ? visible.indexOf(event.target) : current;
    const to = {ArrowLeft:loop(from-1),ArrowRight:loop(from+1),Home:0,End:visible.length-1}[event.key];
    if (!Number.isInteger(to)) return;
    event.preventDefault();
    if (event.target!==rail) visible[to].focus({preventScroll:true});
    align(to,true);
  });
  rail.addEventListener('focusin',event=>{
    if (event.target.matches('.photo-card:focus-visible')) align(visible.indexOf(event.target));
  });
  // Native touch and trackpad scrolling remain in charge on both axes.
  rail.addEventListener('pointerdown',event=>{
    suppressClick=false;
    if (event.pointerType!=='mouse' || event.button!==0) return;
    drag={id:event.pointerId,x:event.clientX,left:rail.scrollLeft};
  });
  rail.addEventListener('dragstart',event=>event.preventDefault());
  rail.addEventListener('pointermove',event=>{
    if (drag?.id!==event.pointerId || !event.buttons) return;
    const dx=event.clientX-drag.x;
    if (!suppressClick && Math.abs(dx)<5) return;
    rail.setPointerCapture(event.pointerId);
    suppressClick=true;
    rail.classList.add('dragging');
    rail.scrollLeft=drag.left-dx;
  });
  const release = event=>{
    if (drag?.id!==event.pointerId) return;
    drag=null;
    if (!suppressClick) return;
    const nearest=Math.round(rail.scrollLeft/width);
    rail.classList.remove('dragging');
    align(nearest,true);
  };
  for (const type of ['pointerup','pointercancel','lostpointercapture']) rail.addEventListener(type,release);

  function show(index) {
    selected=index;
    const card=visible[index];
    const photo=card.querySelector('img');
    const image=viewer.querySelector('img');
    image.src=photo.src;
    const full = new Image();
    full.onload=()=>{ if (viewer.open && visible[selected]===card) image.src=full.src; };
    full.src=card.href;
    window.siteI18n.setAttribute(image,'alt',photo.dataset.i18nAlt);
    const title=card.querySelector('.plaque span').dataset.i18n;
    window.siteI18n.setText(viewer.querySelector('#photo-title'),title);
    const film=printDoor(title.split('.').pop()),door=viewer.querySelector('.walk-print');
    door.hidden=!film;
    if(film){
      window.siteI18n.setText(door.querySelector('span'),film.label??'game.through');
      door.href=`game.html?lang=${window.siteI18n.language}#${film.id}`;
    }else door.removeAttribute('href');
    viewer.querySelector('.original').href=card.href;
    if (!viewer.open) {
      viewer.showModal();
      onModal(true);
    }
  }
  function preview(link,card) {
    link.addEventListener('click',event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (event.detail && link===card && (suppressClick || !event.target.closest('.mount,.plaque'))) return;
      show(visible.indexOf(card));
    });
  }
  cards.forEach(card=>preview(card,card));
  catalogue.forEach((link,i)=>preview(link,cards[i]));
  viewer.querySelector('.close-view').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',event=>{ if (event.target===viewer) viewer.close(); });
  viewer.addEventListener('close',()=>{
    onModal(false);
    if (rail.contains(document.activeElement)) visible[selected].focus({preventScroll:true});
    align(selected);
  });
  viewer.querySelectorAll('[data-direction]').forEach(button=>button.addEventListener('click',()=>show(loop(selected+Number(button.dataset.direction)))));
  const pane = viewer.querySelector('.viewer-image');
  let touch;
  pane.addEventListener('touchstart',event=>{
    touch=event.touches.length===1 ? event.touches[0] : null;
  },{passive:true});
  pane.addEventListener('touchend',event=>{
    if (!touch) return;
    const end=event.changedTouches[0], dx=end.clientX-touch.clientX;
    if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(end.clientY-touch.clientY)*1.5) show(loop(selected+(dx<0?1:-1)));
    touch=null;
  });
  viewer.addEventListener('keydown',event=>{
    if (event.key!=='ArrowLeft' && event.key!=='ArrowRight') return;
    event.preventDefault();
    show(loop(selected+(event.key==='ArrowLeft'?-1:1)));
  });
  const filters=document.querySelector('.filters');
  if (filters) {
    filters.hidden=false;
    filters.addEventListener('click',event=>{
      const button=event.target.closest('[data-filter]');
      if (!button) return;
      const {filter}=button.dataset;
      for (const item of filters.children) item.setAttribute('aria-pressed',String(item===button));
      for (const link of [...cards,...catalogue]) link.hidden=filter!=='all' && filter!==link.dataset.category;
      visible=cards.filter(card=>!card.hidden);
      current=0;
      fit();
    });
  }
  return enabled=>{
    const {top}=hall.getBoundingClientRect();
    let next=1;
    if (enabled && top>=innerHeight && progress===0) return;
    if (enabled && sun) {
      const source = sun.getBoundingClientRect();
      const shutter = Math.min(.99*innerHeight,.56*innerHeight+top-source.top-source.height/2);
      next=clamp((shutter-top)/Math.max(innerHeight*.35,shutter-innerHeight*.42));
    }
    if (progress===next) return;
    progress=next;
    paint();
  };
}
