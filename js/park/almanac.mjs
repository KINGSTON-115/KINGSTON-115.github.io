// The astronomical clock in island 04. Weather and time may be pinned separately.
export const skies=['auto','clear','bloom','rain','amber','snow','meteors'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=x=>{const v=clamp(x,0,1);return v*v*(3-2*v);};
const wrap=h=>(h%24+24)%24;
const delta=(a,b)=>wrap(b-a+12)-12;
export function clockFace(hour){
  const minutes=Math.floor(wrap(hour)*60+1e-6)%1440;
  return [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':');
}
export function almanac(reduced=false){
  return {hour:21.25,aim:reduced?21.25:null,choice:'auto',weather:'meteors',opacity:1,bow:0,rain:0,day:0,dusk:0};
}
export function forecast(h){
  if(h<4)return 'snow';
  if(h<9)return 'bloom';
  if(h>=13&&h<15)return 'rain';
  if(h>=16&&h<19)return 'amber';
  if(h>=20)return 'meteors';
  return 'clear';
}
export function advanceSky(s,dt,running,reduced){
  if(s.aim!=null){
    const d=delta(s.hour,s.aim);
    s.hour=reduced||Math.abs(d)<.002?s.aim:wrap(s.hour+d*(1-Math.exp(-4*dt)));
  }else if(running)s.hour=wrap(s.hour+dt/20);
  const next=s.choice==='auto'?forecast(s.aim??s.hour):s.choice;
  if(next!==s.weather){
    s.opacity=reduced?0:Math.max(0,s.opacity-dt*2.5);
    if(!s.opacity){
      if(s.weather==='rain')s.bow=1;
      s.weather=next;if(reduced)s.opacity=1;
    }
  }else s.opacity=reduced?1:Math.min(1,s.opacity+dt*1.4);
  s.rain=s.weather==='rain'?s.opacity:0;
  s.day=smooth((s.hour-4.6)/3.4)*smooth((19.9-s.hour)/3.6);
  s.dusk=Math.max(0,1-Math.abs(s.hour-6)/2.1,1-Math.abs(s.hour-18)/2.35);
  s.bow=Math.max(0,s.bow-dt/28);
}

export function bindAlmanac(s,onEdit=()=>{}){
  const panel=document.querySelector('#almanac'),dial=panel.querySelector('input');
  const clock=panel.querySelector('output'),auto=panel.querySelector('#cycle');
  const options=[...panel.querySelectorAll('[data-sky]')];
  const t=id=>window.siteI18n.t('game.'+id);
  const pin=h=>{onEdit();s.aim=h;sync();};
  for(const b of panel.querySelectorAll('[data-hour]'))b.onclick=()=>pin(+b.dataset.hour);
  for(const b of options)b.onclick=()=>{onEdit();s.choice=b.dataset.sky;sync();};
  auto.onclick=()=>{
    if(s.aim==null)pin(s.hour);
    else{s.hour=s.aim;pin(null);}
  };
  dial.oninput=()=>{s.hour=+dial.value/60;pin(s.hour);};
  function sync(){
    const h=s.aim??s.hour,stamp=clockFace(h);
    if(stamp!==clock.value){
      clock.value=stamp;dial.value=Math.floor(60*h+1e-6);dial.setAttribute('aria-valuetext',stamp);
      panel.style.setProperty('--clock',h*15+'deg');
    }
    const mode=s.aim==null?'running':'pinned';
    if(auto.textContent!==t(mode))auto.textContent=t(mode);
    for(const b of options){
      const pressed=String(s.choice===b.dataset.sky);
      if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
    }
  }
  return sync;
}
