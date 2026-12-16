// Cut the colour plate along its own geometry. One side of each 1600 × 500
// spread occupies an 800 × 500 window, also when stacked on a phone.
const clip = t=>Math.min(1,Math.max(0,t));
const smooth = t=>clip(t)**2*(3-2*clip(t));
const repeat = (n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const arc = (x,y,rx,ry)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0`;

export function cutPath(id,side,t) {
  if (t>=1) return 'M0 0H800V500H0Z';
  if (id==='relay') {
    // Staggered traces enter the circuit and exit into the cloud bank.
    return repeat(10,i=>{
      const x=910*smooth((t-.16*side-.11*Math.sin(i*1.42)**2)/.73)-55;
      const y=i*50;
      return `M0 ${y}H${x}l${i<5?51:-51} 51H0Z`;
    });
  }
  if (id==='orbit') {
    // Two openings: the clock face and the sun over the city.
    const r=(side?766:480)*smooth((t-(side?0:.09))/.91);
    return arc(side?85:400,side?308:246,r,r);
  }
  if (id==='valley') {
    // The ridge is reflected back into the water below the horizon.
    const y=274-358*smooth(t/.85), b=223+347*smooth((t-.13)/.87);
    const slope=side?-1:1;
    return `M0 ${y}q200 ${-109*slope} 400 0t400 0V${b}q-200 ${62*slope} -400 0t-400 0Z`;
  }
  // A shuttle runs alternately under and over the warp.
  return repeat(20,i=>{
    const run=802*smooth((t-.24*(i/19)-.08*side)/.68);
    return `M${i%2?800:0} ${i*25}h${i%2?-run:run}v26H${i%2?800:0}Z`;
  });
}

function etching(id,side) {
  switch (id) {
    case 'relay': return repeat(20,i=>`M0 ${i*25}h${55+i*9}l85 ${i<10?85:-85}h${350-i*6}l60 -60H800`);
    case 'orbit': return repeat(18,i=>arc(side?85:400,side?308:246,55+i*26,55+i*26));
    case 'valley': return repeat(21,i=>side?arc(420,348,16+i*27,5+i*8):`M376 225Q${420-i*12} 300 ${i*56-160} 500`);
    case 'loom': return repeat(24,i=>`M0 ${i*22}H800M${i*35} 0V500`);
  }
}
export function proof(id,side) {
  return `<svg class="proof" viewBox="0 0 800 500" preserveAspectRatio="none" focusable="false" fill="none">
    <defs><clipPath clipPathUnits="objectBoundingBox" id="cut-${id}-${side}"><path transform="scale(.00125 .002)"/></clipPath></defs>
    <path stroke="currentColor" opacity=".39" d="${etching(id,side)}"/>
    <path class="cut-edge" stroke="currentColor" stroke-width="2"/>
  </svg>`;
}

export function setupPress(art,id,side) {
  const sheet = art.querySelector('.press-window');
  const sketch = art.querySelector('.proof');
  const cut = sketch.querySelector('clipPath path');
  const edge = sketch.querySelector('.cut-edge');
  let previous;
  return t=>{
    if (t===previous) return;
    previous=t;
    const stamp = smooth((t-.29-side*.07)/.64);
    art.style.setProperty('--lift',`${(1-stamp)*19}%`);
    art.style.setProperty('--develop',stamp);
    if (t===1) {
      sheet.style.clipPath='none';
      sketch.style.visibility='hidden';
      return;
    }
    const d=cutPath(id,side,t);
    cut.setAttribute('d',d);
    edge.setAttribute('d',d);
    edge.style.opacity=1-smooth((t-.54)/.46);
    sketch.style.visibility='visible';
    sheet.style.clipPath=`url(#cut-${id}-${side})`;
  };
}
