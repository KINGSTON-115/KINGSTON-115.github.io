// The paper opens along the motif of each project. The SVG clip and its
// illuminated edge use the same path, including when scrolling backwards.
const clamp = t => Math.min(1,Math.max(0,t));
export const ease = t => clamp(t)**2 * (3-2*clamp(t));
const repeat = (count, fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
const polar = (a,r) => `${500+r*Math.cos(a)} ${366+r*Math.sin(a)}`;
const ellipse = (x,y,w,h) => `M${x-w} ${y}a${w} ${h} 0 1 1 ${2*w} 0a${w} ${h} 0 1 1 ${-2*w} 0`;
export function cutPath(id,t) {
  if(t<=0) return '';
  if(t>=1) return 'M0 0H1600V800H0Z';
  switch(id) {
    case 'signal': {
      const w=680*t;
      return `M0 ${400-w}q200 -270 400 0t400 0t400 0t400 0v${2*w}q-200 270 -400 0t-400 0t-400 0t-400 0Z`;
    }
    case 'pcb': return repeat(16,i=>{
      const x=1740*ease((t-.18*Math.sin(i*1.42)**2)/.82)-65;
      return `M0 ${i*50}H${x}l${i<8?55:-55} 51H0Z`;
    });
    case 'knowledge': return repeat(10,i=>{
      const y=836*ease((t-.2*Math.cos(i*.75)**2)/.8);
      return `M${i*160} 800v-${y}h161V800Z`;
    });
    case 'clock': return repeat(12,i=>{
      const a=i*Math.PI/6, b=a+Math.PI/6+.003,r=1310*ease((t-i*.025)/.72);
      return `M500 366L${polar(a,r)}L${polar(b,r)}Z`;
    });
    case 'drone': return repeat(4,i=>{
      const a=(i+t)*Math.PI/2, x=1100+Math.cos(a)*242, y=350+Math.sin(a)*242;
      return ellipse(x,y,1150*t,788*t);
    });
    case 'laser': return repeat(12,i=>{
      const u=ease((t-.18*Math.abs(i-4)/7)/.82);
      const x=500+(i*330-1440)*u;
      return `M500 327L${x} ${327+900*u}h${335*u}Z`;
    })+`M0 328V${327-350*t}H1600V328Z`;
    case 'ship': return ellipse(1100,472,1520*t,795*t);
    case 'culture': return repeat(20,i=>{
      const run=1602*ease((t-.24*(i/19))/.76);
      return `M${i%2?1600:0} ${i*40}h${i%2?-run:run}v41H${i%2?1600:0}Z`;
    });
    case 'piano': return repeat(25,i=>{
      const h=805*ease((t-.26*(i%7)/6)/.74);
      return `M${64*i} ${i%2?800:0}h65v${i%2?-h:h}h-65Z`;
    });
    case 'web': {
      const r=1820*t;
      return `M${polar(.25-t,r)}L${polar(1.82-t,r)}L${polar(3.39-t,r)}L${polar(4.96-t,r)}Z`;
    }
    default: throw new Error(`Unknown print: ${id}`);
  }
}

export function press(card) {
  const id=card.dataset.print;
  const window=card.querySelector('.panorama');
  const image=window.querySelector('img'), cut=window.querySelector('clipPath path'), edge=window.querySelector('.cut-edge');
  const art=card.querySelector('.project-art'), copy=card.querySelector('.project-copy');
  const direction=card.hasAttribute('data-left')?-1:1;
  let last;
  return (t,wide) => {
    const key=`${t}:${wide}`;
    if(key===last) return;
    last=key;
    const curve=t>0 && t<1?cutPath(id,t):'';
    image.style.clipPath=curve?`url(#cut-${id})`:'';
    image.style.opacity=t===0?'0':'';
    cut.setAttribute('d',curve);
    edge.setAttribute('d',curve);
    edge.style.opacity=.72*ease((1-t)/.56);
    const a=ease((t-.19)/.81), b=ease((t-.36)/.57);
    art.style.opacity=t===1?'':a;
    art.style.transform=t===1?'':`translate(${wide?-direction*16*(1-a):0}%,${(1-a)*8}%) scale(${.62+.38*a})`;
    copy.style.opacity=wide && t!==1?b:'';
    copy.style.transform=wide && t!==1?`translateX(${-direction*12*(1-b)}%)`:'';
    if(wide) card.style.opacity=t<.3?ease(t/.3):'';
    else card.style.opacity='';
  };
}
