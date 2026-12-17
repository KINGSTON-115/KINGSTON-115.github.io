// Small objects carried through the nine changes of scene. Each is drawn in
// the local coordinates of its moving engraving, not in viewport pixels.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const rotate=(a,content)=>`<g transform="rotate(${a})">${content}</g>`;
const paper='url(#paper-ink)', edge='#fff2be', dark='#182225';
const plate=(d,fill=paper,stroke=edge,w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const wire=(d,w=2,c=edge)=>plate(d,'none',c,w);
const disc=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="2"/>`;
const page=plate('M-78 -107H32L78 -62V107H-78Z')+plate('M32 -107V-62H78Z','#c48447')+
  wire('M-52 -65H4M-52 -31H43M-52 -12H34M-52 7H53M-52 26H-1',6,dark)+wire('M14 65L26 76L55 45',6,dark);
const note=plate('M-34 40V-65L50 -92V11Q41 41 12 33C-10 21 16 -7 40 -1V-59L-24 -39V41C-25 68 -70 80 -73 58Q-73 38 -34 40Z');
const leaf=plate('M0 0Q-83 -98 0 -225Q81 -109 0 0Z')+plate('M0 0Q81 -109 0 -225Z','#bc7238')+
  repeat(7,i=>wire(`M-28 ${-71-i*14}l28 26 28 -26`,1.5));
const sky=plate('M-164 43C-215 51 -238 -37 -163 -47Q-147 -106 -101 -83C-80 -190 67 -188 84 -93Q136 -123 153 -59C231 -69 240 43 162 43Z',dark,edge,3);
const dial=disc(0,0,94,dark)+repeat(60,i=>rotate(i*6,wire(`M0 -85v${i%5===0?12:5}`,i%5?1:3)));
const petal=plate('M0 1Q-75 -93 0 -160Q75 -93 0 1Z')+plate('M0 -16L-23 -86L0 -141L23 -86Z','#872c22')+wire('M0 -35V-119M-12 -86H12');

const emblems={
  signal: t=>repeat(4,i=>rotate(i*90,repeat(8,j=>{
    const x=j*23-80, run=(j%3)*34;
    return wire(`M${x} -82v-${55+run}l${x} -44`,3)+disc(2*x,-181-run,5,dark);
  })))+rotate(90*(1-t),plate('M-98 -98H73L98 -73V98H-98Z')+plate('M-82 -82H82V82H-82Z',dark)+
    wire('M-65 30H-48C-24 30 -31 -55 -10 -55S8 33 27 14S35 -1 65 -1',6)+disc(-65,-65,5,paper)),
  pcb: t=>`<g transform="translate(0 ${42-72*t})">${sky}${wire('M-152 64H162M-115 77H91')}</g>`+
    repeat(3,i=>`<g transform="translate(${(i-1)*94} ${64-66*t+i*9}) rotate(${(i-1)*24+t*13})">${page}</g>`),
  knowledge: t=>repeat(12,i=>rotate(i*30*t,`<g transform="translate(0 -136) scale(.49 .76)">${page}</g>`))+
    dial+rotate(t*360,wire('M-39 -18L0 0L-62 32',6))+disc(0,0,8,paper),
  clock: t=>repeat(4,i=>rotate(90*i+144*t,plate('M0 0C-12 -120 7 -223 77 -241Q108 -245 100 -205L14 8Z')+
    plate('M0 0L77 -241Q108 -245 100 -205L14 8Z','#c18141')+wire('M23 -119L41 -174M32 -127L44 -162',1.6)))+
    disc(0,0,45,dark)+disc(0,0,32,paper)+disc(0,0,14,dark),
  drone: t=>`<g transform="translate(-12 57) rotate(${t*93-94})">${rotate(-34,leaf)}${rotate(43,leaf)}${wire('M-7 -4Q-8 57 -104 124',6)}${disc(0,0,9,paper)}</g>`,
  laser: t=>`<g transform="translate(${(t-.5)*283} ${-36-20*Math.sin(t*Math.PI)}) rotate(${(t-.5)*18})">
    ${plate('M-123 8L5 -144L114 8Z')}${plate('M5 -144L-20 8H114Z','#df9b4e')}
    ${plate('M-195 -23L-74 4H89L195 -23L99 81H-99Z')}${plate('M-195 -23L-74 4L99 81H-99Z','#b7793f')}
    ${plate('M-99 81L89 4L195 -23L99 81Z')}${wire('M-166 99H117M-121 112H40M80 112H188')}
  </g>`,
  ship: t=>repeat(8,i=>rotate(i*45*t-90,petal))+rotate(45,plate('M-45 -45H45V45H-45Z',dark)+plate('M-26 -26H26V26H-26Z')+disc(0,0,10,'#8c2c21')),
  culture: t=>repeat(5,i=>wire(`M-690 ${i*18+30}C-320 ${i*18-272} 236 ${i*18+198} 672 ${i*18-97}`,2))+
    repeat(3,i=>`<g transform="translate(${(i-1)*288+141*(t-.5)} ${i*43-57}) rotate(12) scale(${i===1?1.34:.63})">${note}</g>`),
  piano: t=>`<g transform="rotate(${12-15*t})">${plate('M-178 -117H178V117H-178Z',dark)}${wire('M-178 -81H178')}
    ${repeat(3,i=>disc(-155+i*21,-99,4,paper))}${repeat(12,i=>plate(`M${-166+i*28} 105v-${50+(1-t)*85}h24V105Z`))}
    ${repeat(11,i=>[2,6,9].includes(i%7)?'':plate(`M${-150+i*28} ${55-(1-t)*85}h17v${34+(1-t)*49}h-17Z`,dark))}
    ${wire('M-68 -51L-94 -26L-68 -2M1 -61L-30 12M31 -51L57 -26L31 -2',6)}
    <g transform="translate(${147-t*63} ${50-t*71})">${plate('M0 0L8 113L37 84L62 129L85 116L60 74L103 69Z',paper,dark,4)}</g>
  </g>`,
};

export function emblem(id,t) {
  return emblems[id](t);
}
