// All coordinates below share the 1600 × 960 printing bed. No second scroll
// clock: the track, trace and optical cut each turn exactly one page.
const mix = (a,b,t) => a + (b-a)*t;
function smooth(t) {
  t=Math.min(1,Math.max(0,t));
  return t*t*(3-2*t);
}
const sun = [[1346,246,1],[843,275,1.24],[1168,208,.7],[1190,216,.78]];
export function openingFrame(track,scope,note) {
  const index=scope===1 ? 2 : track===1 ? 1 : 0;
  const t=smooth([track,scope,note][index]);
  const [x,y,size]=sun[index].map((v,i)=>mix(v,sun[index+1][i],t));
  return { index,t,x,y:y-4*t*(1-t)*[64,48,35][index],size };
}

// The first two advancing edges use the same profile as a winding road
// and a wave. The third rings outwards from the response plot's first peak.
export function uncover(index,t) {
  if (t===0 || t===1) return {clip:'none',rim:''};
  if (index===2) {
    const radius=1220*t;
    return { clip:`ellipse(${radius/16}% ${radius/9.6}% at 61% 40%)`,
      rim:`M${976-radius} 384a${radius} ${radius} 0 1 1 ${2*radius} 0a${radius} ${radius} 0 1 1 ${-2*radius} 0` };
  }
  const points=['0 100%'],rim=[];
  for(let i=0;i<=96;i++) {
    const x=i/96;
    // A bounded perturbation keeps each edge travelling in one direction.
    const slope=index ? .73*Math.sin(x*12)-.15 : .53*Math.cos(x*5.7)-.41*x;
    const y=1-t+t*(1-t)*slope;
    points.push(`${(100*x).toFixed(3)}% ${(100*y).toFixed(3)}%`);
    rim.push(`${(1600*x).toFixed(1)} ${(960*y).toFixed(1)}`);
  }
  return {clip:`polygon(${points.join(',')},100% 100%)`,rim:'M'+rim.join(' ')};
}

// Each row describes the same three connected cubic spans. The sky's flowing
// lines dive to the kerb, gather as swells, then lift the loose archive pages.
function poses(q,sea) {
  return [
    [60,387+115*q, 486,604-439*q, 548,-74+416*q, 857,214+64*q, 1129,521-310*q, 1090,58-66*q, 1361,199+42*q, 1474,261+68*q, 1568,536-561*q, 1700,297],
    [78,865, 390,1042-123*q, 812,728+103*q, 1120,755+46*q, 1525,785+174*q, 1313,530+145*q, 1049,618+35*q, 825,681+24*q, 1460,613-64*q, 1700,214+327*q],
    [0,812, 381,1105, 694,838-sea*295+115*q, 878,753+88*q, 1032,779+sea*187-139*q, 1113,807-sea*218+175*q, 1279,793+44*q, 1447,787+sea*115+87*q, 1482,703-sea*98+203*q, 1680,730],
    [82,74, 404,118+116*q, 598,837+136*q, 766,583+62*q, 905,381-88*q, 761,74+184*q, 1141,175+58*q, 1476,267-36*q, 1374,776-178*q, 1690,566+154*q],
  ];
}
export function strand(index,t,q,sea) {
  const p=poses(q,sea);
  const values=p[index].map((v,i)=>mix(v,p[index+1][i],t).toFixed(1));
  return `M${values.slice(0,2).join(' ')}C${values.slice(2).join(' ')}`;
}

export function setupOverture(art) {
  const stage=art.querySelector('.overture');
  // Cached pages without the opening plates must still initialize the gallery.
  if (!stage) return { scroll() {}, tune() {} };
  const plates=[...stage.querySelectorAll('.opening-plate')];
  const seam=stage.querySelector('.opening-seam');
  const solar=stage.querySelector('.opening-sun');
  const silk=stage.querySelector('.opening-strands');
  const pages=stage.querySelector('.opening-leaves');
  const lines=Array.from({length:27},(_,i)=>{
    const line=document.createElementNS(silk.namespaceURI,'path');
    line.setAttribute('opacity',i%9 ? '.37' : '.86');
    line.setAttribute('stroke-width',i%9 ? '1' : '1.8');
    silk.append(line);
    return line;
  });
  const leaves=Array.from({length:15},()=>{
    const leaf=document.createElementNS(pages.namespaceURI,'use');
    leaf.setAttribute('href','#archive-leaf');
    pages.append(leaf);
    return leaf;
  });
  let sea=1, frame;
  function drawThreads() {
    lines.forEach((line,i)=>line.setAttribute('d',strand(frame.index,frame.t,i/(lines.length-1),sea)));
  }
  function draw() {
    const {index,t,x,y,size}=frame;
    const {clip,rim}=uncover(index,t);
    seam.style.opacity=Math.min(1, t*9,(1-t)*9);
    for(const stroke of seam.children) stroke.setAttribute('d',rim);
    plates.forEach((plate,i)=>{
      const visible=(i===index && t<1)||(i===index+1 && t>0);
      plate.hidden=!visible;
      if (!visible) return;
      const incoming=i===index+1;
      plate.style.clipPath=incoming?clip:'none';
      const offset=incoming ? t-1 : t;
      plate.firstElementChild.style.transform=`scale(${1+Math.abs(offset)*.085}) translateY(${(-offset*3).toFixed(2)}%)`;
    });
    solar.style.left=`${x/16}%`;
    solar.style.top=`${y/9.6}%`;
    solar.style.transform=`translate(-50%,-50%) scale(${size})`;
    drawThreads();
    const open=index===2 ? smooth((t-.19)/.81) : 0;
    pages.style.display=open ? '' : 'none';
    if (!open) return;
    leaves.forEach((leaf,i)=>{
      const k=i/(leaves.length-1), a=3.23+k*3.46;
      const show=smooth((open-.48*k)/.52);
      leaf.style.opacity=Math.abs(a-Math.PI*1.5)<.17 ? 0 : 1;
      const x=1165+Math.cos(a)*(423+41*Math.sin(i*4.1));
      const y=539+Math.sin(a)*(310+68*Math.cos(i*1.85));
      leaf.setAttribute('transform',`translate(${mix(974,x,show)} ${mix(365,y,show)}) rotate(${(1-show)*113+45*Math.cos(i*4.4)}) scale(${show*(.45+.27*Math.cos(i*2.4))})`);
    });
  }
  return {
    scroll(track,scope,note) {
      frame=openingFrame(track,scope,note);
      draw();
    },
    tune(relativeOvershoot) {
      sea=Math.min(1,relativeOvershoot);
      if (frame) drawThreads();
    },
  };
}
