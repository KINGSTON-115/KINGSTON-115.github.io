// One sheet, four facets. The same vertices define the printed plane (build)
// and the moving sheet (browser), including the outline along the creases.
const mix = (a,b,t) => a+(b-a)*t;
const clip = t => Math.max(0, Math.min(1,t));
const ease = t => clip(t)**2 * (3-2*clip(t));

export function paperFaces(fold) {
  const sheet = [[-58,-80],[58,-80],[-58,8],[-58,80],[-11,80],[58,80]];
  const plane = [[-112,-45],[124,-38],[-44,-4],[-43,73],[-22,6],[28,76]];
  const [a,b,c,d,e,f] = sheet.map(([x,y],i) => `${mix(x,plane[i][0],fold)} ${mix(y,plane[i][1],fold)}`);
  return [`M${a}L${b}L${c}Z`,`M${c}L${b}L${d}Z`,`M${d}L${e}L${b}Z`,`M${e}L${b}L${f}Z`,
    `M${e}L${b}L${f}L${e}L${d}L${c}L${a}L${b}L${c}`];
}

// A cubic in viewport coordinates: clear the ornamental rule before turning
// down into the sun. On phones the two anchors are almost vertically aligned.
export function starPoint(start, end, t) {
  const dx = end.x-start.x, dy = end.y-start.y;
  const bow = Math.min(112, .49*dy), a = 1-t;
  return {
    x: start.x + 3*a*a*t*(bow+.25*dx) + 3*a*t*t*(dx+1.5*bow) + t*t*t*dx,
    y: start.y - 3*a*a*t*bow*.64 + 3*a*t*t*dy*.34 + t*t*t*dy,
  };
}
const center = el => {
  const { left,top,width,height } = el.getBoundingClientRect();
  return { x:left+width/2, y:top+height/2 };
};

function setupAscent() {
  const source = document.querySelector('.project-finale');
  const beacon = document.querySelector('.beacon');
  const ascent = document.querySelector('.ascent');
  const [orbit,trail,spark] = ascent.children;
  let length, curve, lit = false;
  return enabled => {
    const peak = center(beacon);
    const t = clip((.88-peak.y/innerHeight)/.48);
    const active = enabled && t > 0 && t < 1;
    if (!active && !lit) return;
    lit = active;
    ascent.toggleAttribute('data-lit',active);
    beacon.setAttribute('r',active ? 12+15*Math.sin(Math.PI*t*t) : 12);
    if (!active) return;
    const start = source.getBoundingClientRect(), origin = ascent.getBoundingClientRect();
    const x = start.left+start.width*.22, y = Math.round(start.bottom-origin.top);
    const dx = peak.x-x, dy = Math.round(peak.y-origin.top)-y;
    const d = `M${x} ${y}c${dx*.16} ${dy*1.19} ${dx*.57} ${-dy*.65} ${dx} ${dy}`;
    if (curve !== d) {
      curve = d;
      orbit.setAttribute('d',d);
      trail.setAttribute('d',d);
      length = orbit.getTotalLength();
    }
    const pos = orbit.getPointAtLength(length*ease(t));
    ascent.style.opacity = ease(t/.2)*(1-ease((t-.77)/.23));
    trail.setAttribute('stroke-dashoffset',.14-ease(t));
    spark.setAttribute('transform',`translate(${pos.x} ${pos.y}) scale(${.58+t*.42})`);
  };
}

function setupSunset() {
  const stars = [...document.querySelectorAll('.award-coda .coda-star')];
  const last = document.querySelector('.award-coda g:last-child circle');
  const flight = document.querySelector('.coda-flight');
  const target = document.querySelector('.sun-target');
  const frame = document.querySelector('.viewfinder');
  const [trail,spark] = flight.children;
  let previous;
  return enabled => {
    const start = center(last);
    const t = enabled ? clip((.67 - start.y/innerHeight)/.46) : 1;
    if (previous === t && (t === 0 || t === 1)) return;
    previous = t;
    const active = t > 0 && t < 1;
    flight.toggleAttribute('data-lit',active);
    frame.style.setProperty('--focus-scale',1+.22*(1-ease((t-.32)/.64)));
    target.style.opacity = Math.sin(Math.PI*clip((t-.71)/.29))*.65;
    stars.forEach((star,i) => {
      const flash = Math.sin(Math.PI*clip((t-i*.09)/.23));
      star.style.transform = `scale(${.68+flash*.39})`;
    });
    if (!active) return;
    const end = center(target);
    const {left,top} = flight.getBoundingClientRect();
    const progress = ease((t-.22)/.76);
    const point = u => starPoint(start,end,clip(u));
    const {x,y} = point(progress);
    const strength = ease((t-.22)/.11)*(1-ease((t-.81)/.18));
    flight.style.opacity = strength;
    spark.setAttribute('transform',`translate(${x-left} ${y-top}) scale(${.58+strength*.34})`);
    // Keep just a glimmer of the orbit behind the star, not a permanent divider.
    let d = '';
    for (let i=0;i<=16;i++) {
      const p = point(progress - (16-i)*.022);
      d += `${i?'L':'M'}${p.x-left} ${p.y-top}`;
    }
    trail.setAttribute('d',d);
  };
}

function setupLetter() {
  const book = document.querySelector('.book');
  const links = document.querySelector('.reading-list');
  const stars = book.querySelector('.leaf-stars');
  const route = document.querySelector('.letter-route');
  const plate = route.ownerSVGElement;
  const stage = document.querySelector('.dispatch');
  const letter = document.querySelector('.letter').cloneNode(true);
  stage.append(letter);
  const faces = [...letter.querySelectorAll('path')];
  let length, folding = false;
  return (enabled,remaining) => {
    const box = book.getBoundingClientRect();
    if (enabled && box.top > innerHeight && !folding) return;
    const sky = plate.getBoundingClientRect();
    const origin = stage.getBoundingClientRect();
    const small = matchMedia('(max-width: 760px)').matches;
    const scale = sky.width/1600;
    const x = box.left+box.width*.26, y = box.top+box.height*.64;
    // Use the actual bottom of the document on tall displays, where the
    // contact heading cannot scroll as far as the middle of the viewport.
    const finish = Math.min(remaining-innerHeight*.045, sky.top+205*scale-innerHeight*.44);
    const start = Math.min(y-innerHeight*.58,finish-innerHeight*.48);
    const t = enabled ? clip(start/(start-finish)) : 1;
    stars.style.setProperty('--lift', `${enabled ? 40-62*ease(1-box.top/innerHeight) : 0}px`);
    if (t === 0 || t === 1) {
      if (folding) {
        stage.parentElement.removeAttribute('data-folding');
        route.style.removeProperty('opacity');
        folding = false;
      }
      return;
    }
    if (!folding) stage.parentElement.setAttribute('data-folding','');
    folding = true;
    length ??= route.getTotalLength();
    // Leave the book, skim the outer margin of the narrow reading list, then
    // join the last swoop of the engraving. Never put paper over a link.
    const turn = small ? .15 : .36;
    const launch = small ? .67 : turn;
    const join = small ? .86 : .64;
    const u = clip(t/turn), v = clip((t-launch)/(join-launch)), w = clip((t-join)/(1-join));
    const inset = small ? .82 : .78+.12*clip((1150-origin.width)/390);
    const at = route.getPointAtLength(length*mix(inset,1,ease(w)));
    const edge = small ? links.getBoundingClientRect().left*.5 : box.left+box.width*.62;
    const edgeY = small ? box.bottom-9 : box.bottom+16;
    const px = mix(mix(x,edge,ease(u)),sky.left+at.x*scale,ease(small ? v : v*1.13));
    const departure = small ? mix(edgeY, origin.top, clip((t-turn)/(launch-turn))) : edgeY;
    const py = mix(mix(y,departure,u),sky.top+at.y*scale,small ? v : v*v*(2-v));
    const fold = ease((t-.06)/(join-.12));
    const approach = small ? 1 : mix(Math.min(1,origin.width/1080),1,ease(w));
    const size = mix(mix(box.width/1410,small ? .063 : scale*.52,ease(u)),scale*approach,ease(v));
    const angle = mix(-18,small ? 105 : 48,ease(u)) - (small ? 120 : 63)*ease(v);
    letter.setAttribute('transform',`translate(${px-origin.left} ${py-origin.top}) rotate(${angle}) scale(${size})`);
    letter.style.opacity = ease(t/.09);
    const paths = paperFaces(fold);
    paths.forEach((d,i)=>faces[i].setAttribute('d',d));
    faces[1].style.fill = `rgb(204,${216-77*fold},${150-77*fold})`;
    faces[2].style.fill = `rgb(${241-124*fold},${205-130*fold},${146-94*fold})`;
    faces[5].style.opacity = fold;
    route.style.opacity = ease((v-.47)/.53);
  };
}

export function setupAtlasMotion() {
  const summit = document.querySelector('.summit');
  const ascent = setupAscent();
  const sunset = setupSunset(), letter = setupLetter();
  let paused = false;
  return (enabled,remaining) => {
    if (!enabled && paused) return;
    paused = !enabled;
    const box = summit.getBoundingClientRect();
    if (enabled && box.top > innerHeight) return;
    if (!enabled || box.bottom > 0) ascent(enabled);
    sunset(enabled);
    letter(enabled,remaining);
  };
}
