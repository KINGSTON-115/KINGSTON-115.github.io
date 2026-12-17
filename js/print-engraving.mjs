// An engraving consists of 48 continuous strokes. A change of subject moves
// the points of each stroke, rather than dissolving one drawing over another.
import { emblem } from './print-emblems.mjs';
import { ease } from './print-press.mjs';
const { PI, sin, cos }=Math;
const circle=2*PI, count=48, steps=32;
const mix=(a,b,t)=>t===1?b:a+(b-a)*t;
const turn=(x,y,a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
function box(t,w,h) {
  // Equal samples per edge keep the pages and keys in register.
  if(t<.25) return [w*(8*t-1),-h];
  if(t<.5) return [w,h*(8*t-3)];
  if(t<.75) return [w*(5-8*t),h];
  return [-w,h*(7-8*t)];
}

// Each form has a physical analogue in its own woodcut. The same form is
// used when entering and leaving a scene, irrespective of scroll direction.
function stroke(id,i,t) {
  const u=i/(count-1), k=2*u-1, a=i*circle/count, v=t*circle;
  switch(id) {
    case 'signal': return [1100*t-550, (186-83*k)*sin(v*1.65+u*1.6)*sin(PI*t)+80*k];
    case 'pcb': {
      const j=i%12, b=2*PI*i/count;
      const x=(j-5.5)*19, y=-84-36*(j%3)-195*t;
      return turn(x+Math.sign(x)*Math.min(83,Math.max(0,t*360-94)),y,b-j*PI/24+PI*.25);
    }
    case 'knowledge': {
      const [x,y]=box(t,188,126);
      return turn(x+96*k,y-95*k,.42*k-.16);
    }
    case 'clock': {
      const r=(i%4?182:90)+t*(i%4?97:200);
      return turn(7*sin(v),-r,a);
    }
    case 'drone': {
      const blade=(i%12)/11;
      return turn(42*sin(v)-33*blade, -18-283*sin(PI*t), Math.floor(i/12)*PI/2+blade*.52+t*.45);
    }
    case 'laser': {
      const x=630*t-315, y=-172*k*sin(t*PI)+30*sin(v);
      return turn(x,y,-.39);
    }
    case 'ship': return [(61+u*482)*cos(v),(31+u*158)*sin(v)+76*u-49];
    case 'culture': {
      const radius=(102+u*162)*(1+.24*cos(8*v));
      return turn(radius*cos(v),radius*sin(v),u*.39);
    }
    case 'piano': {
      const [x,y]=box(t,7.8,i%7===0?121:91);
      return [x+k*474,y+123*sin(a*1.25+.76)];
    }
    case 'web': return [(387+69*k)*cos(v),(162+64*k)*sin(2*v+.42*k)];
    default: throw new Error(`No engraving for ${id}`);
  }
}
const forms=new Map();
function form(id) {
  if(!forms.has(id)) forms.set(id,Array.from({length:count},(_,i)=>
    Array.from({length:steps+1},(_,j)=>stroke(id,i,j/steps))));
  return forms.get(id);
}

export function engrave(from,to,t) {
  const next=form(to);
  const strokes=['','',''];
  let beads='';
  form(from).forEach((path,i)=>{
    // Let successive cuts start slightly later: the book fans open and the
    // dial unspools from the same side as the incoming rotor.
    const p=ease((t-.28-.14*i/(count-1))/.3);
    let d='';
    path.forEach(([x,y],j)=>{
      const [nx,ny]=next[i][j];
      const px=mix(x,nx,p).toFixed(1),py=mix(y,ny,p).toFixed(1);
      d+=`${j?'L':'M'}${px} ${py}`;
      if(j===steps && !(i%2)) beads+=`M${px} ${py}h.1`;
    });
    strokes[i%6===0?2:i%2?0:1]+=d;
  });
  return [...strokes,beads];
}

export function setupEngraving(svg) {
  svg.innerHTML=`<defs>
    <radialGradient id="ink-halo"><stop stop-color="currentColor" stop-opacity=".19"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
    <linearGradient id="foil" x2="1" y2=".46"><stop stop-color="currentColor"/><stop offset=".45" stop-color="#fffae2"/><stop offset=".75" stop-color="currentColor"/><stop offset="1" stop-color="#fff1ca"/></linearGradient>
    <linearGradient id="paper-ink" x2=".3" y2="1"><stop stop-color="#fffbe4"/><stop offset=".58" stop-color="#ffe6a7"/><stop offset="1" stop-color="#ebad59"/></linearGradient>
    </defs><g fill="none" stroke="url(#foil)" stroke-linejoin="round" stroke-linecap="round">
    <ellipse rx="810" ry="500" fill="url(#ink-halo)" stroke="none"/>
    <g>
    <path opacity=".52" stroke-width="1.1"/><path opacity=".76" stroke-width="1.7"/>
    <path stroke-width="2.4"/><path stroke-width="7"/></g><g class="seal" stroke="none"/></g>`;
  const group=svg.querySelector('g'), lines=group.querySelector('g');
  const paths=[...lines.children], stamp=svg.querySelector('.seal');
  let last;
  return (a,b,t) => {
    const show=t>0 && t<1;
    svg.toggleAttribute('data-running',show);
    if(!show) return;
    const scale=ease(Math.min(t,1-t)/.35);
    const rotation=(a.id==='drone'||b.id==='drone'?186:24)*(t-.5);
    const x=800+304*(a.left?-1:1)*(1-2*ease(t));
    group.setAttribute('transform',`translate(${x} 368) rotate(${rotation}) scale(${.5+.5*scale})`);
    svg.style.opacity=ease(Math.min(t,1-t)/.22);
    svg.style.color=`color-mix(in srgb,${a.color},${b.color} ${100*ease(t)}%)`;
    const arrive=ease((t-.19)/.28),leave=ease((t-.53)/.28);
    const weight=arrive-leave;
    lines.style.opacity=1-.53*weight;
    stamp.style.opacity=weight;
    const drift=ease((t-.18)/.64);
    stamp.setAttribute('transform',`rotate(${-rotation*.66}) scale(${.34+weight*.66})`);
    // Only redraw a moving stamp, never the plate, frames or index.
    const step=Math.round(48*drift), key=`${a.id}:${step}`;
    if(weight && last!==key) {
      last=key;
      stamp.innerHTML=emblem(a.id,step/48);
    }
    engrave(a.id,b.id,t).forEach((d,i)=>paths[i].setAttribute('d',d));
  };
}
