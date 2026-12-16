// Seeded shapes and engraving tools shared by the portfolio and closing plates.
const { cos, sin } = Math;
const n = x => Number(x.toFixed(2));
const many = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');
const rect = (x,y,w,h,c,o=1) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${c}" opacity="${o}"/>`;
const dot = (x,y,r,c,o=1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" opacity="${o}"/>`;
const fill = (d,c,o=1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
const ink = (d,c,w=1,o=1,extra='') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" ${extra}/>`;
const line = (a,b,x,y,c,w=1,o=1) => ink(`M${n(a)} ${n(b)}L${n(x)} ${n(y)}`,c,w,o);
const group = (transform,art,o=1) => `<g transform="${transform}" opacity="${o}">${art}</g>`;
const move = (x,y,art,o=1) => group(`translate(${n(x)} ${n(y)})`,art,o);
const stops = colors => colors.map((c,i)=>`<stop offset="${n(i/(colors.length-1))}" stop-color="${c}"/>`).join('');
const wash = (id,colors,dir='y') => `<linearGradient id="${id}" x2="${dir==='x'?1:0}" y2="${dir==='y'?1:0}">${stops(colors)}</linearGradient>`;
const glow = (id,c) => `<radialGradient id="${id}"><stop stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const haze = (x,y,w,h,id,o) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#${id})" opacity="${o}"/>`;
const url = id => `url(#${id})`;
const hatch = (id,c,tilt,gap,weight=1) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${gap}" height="${gap}" patternTransform="rotate(${tilt})"><path d="M1 0V${gap}" stroke="${c}" stroke-width="${weight}"/></pattern>`;
const ring = (x,y,r,c,w=1,o=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" opacity="${o}" stroke-width="${w}"/>`;
const defs = `<defs>${glow('gold','#ffc365')}${glow('shade','#080f16')}${glow('azure','#5abdc8')}${hatch('ivory','#ffebbc',42,4)}${hatch('cut','#081722',-53,4)}${hatch('cross','#f9cca2',-48,7)}</defs>`;
function random(seed) {
  return (low=0,high=1) => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return low+(high-low)*seed/4294967296;
  };
}
function etchedCloud(x,y,s,tone,light,opacity) {
  const arch = 'M-188 0Q-159 -6 -131 -7C-136 -23 -113 -40 -93 -30C-95 -69 -56 -91 -24 -73C-7 -143 99 -123 89 -56C121 -73 149 -49 146 -24C178 -31 189 -17 198 -8L246 0Z';
  return group(`translate(${x} ${y}) scale(${s})`,fill(arch,tone)+fill(arch,url('ivory'),.18)+
    ink(arch,light,1.6,.85)+many(10,i=>ink(`M${-122+i*7} ${-2-i*2.6}h${319-i*18}`,light,.85,.55))+
    ink('M-94 -31Q-86 -76 -38 -68M-26 -70C-12 -115 67 -129 83 -61M-35 -36C14 -80 78 -56 63 -29M92 -41Q118 -64 136 -24',light,1.2,.65),opacity);
}
function birds(x,y,r,count,scale,color) {
  return many(count,i=>{
    const a=i*31, s=n(r(.35,1.2)*scale);
    return group(`translate(${x+a} ${n(y+sin(i*1.6)*12+r(-8,8))}) scale(${s}) rotate(${n(r(-18,12))})`,fill('M-15 -5Q-6 -6 0 0Q6 -9 15 -8Q7 -6 0 4Q-6 -3 -15 -5Z',color));
  });
}
function ridge(r,y,amp,freq,color,shade,phase) {
  let noise=0;
  const pts=Array.from({length:405},(_,i)=>{
    const x=4*i-8;
    noise=noise*.85+r(-2.6,2.6);
    return [x,n(y+noise+amp*(.72*sin(x/freq+phase)+.19*sin(x/21+phase)+.12*cos(x/12)+.07*cos(x/6)))];
  });
  const d=`M${pts.join(' ')}L1610 510H-10Z`;
  return fill(d,color)+fill(d,url('cut'),.17)+pts.map(([x,y],i)=>{
    const downhill=(pts[i+1]?.[1]??y)-y;
    return downhill>0?line(x,y,x-r(7,26),y+r(15,66),shade,n(r(1,3)),.33):'';
  }).join('');
}
function pine(x,y,h,c) {
  const twigs=many(10,i=>{
    const w=(i+1)*1.55, t=i*7.7;
    return `M0 ${n(t-14)}L${n(-w)} ${n(t+10)}l${n(w*.6)} -3l${n(-w*.5)} 6L0 ${n(t+9)}L${n(w)} ${n(t+14)}l${n(-w*.5)} -9l${n(w*.4)} 3Z`;
  });
  return group(`translate(${n(x)} ${n(y-h)}) scale(${n(h/100)})`,fill(`M-1.6 100L0 -7L2 100Z${twigs}`,c));
}

export { n, many, rect, dot, fill, ink, line, group, move, wash, glow, haze, url, hatch, ring, defs, random, etchedCloud, birds, ridge, pine };
