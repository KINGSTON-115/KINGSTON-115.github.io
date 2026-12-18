import {contest,tick,inputNote,turbo,lap,finish,rivalAt,rivalTime,rings,rounds} from './challenges.mjs';
import {length} from './control-loop.mjs';
import {instruments} from './instruments.mjs';
import {chime} from './guide.mjs';
const $=q=>document.querySelector(q),t=key=>window.siteI18n.t('game.'+key);
const set=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
const clock=s=>{
  const cs=Math.round(s*100);
  return `${Math.floor(cs/6000)}:${((cs%6000)/100).toFixed(2).padStart(5,'0')}`;
};

// Petals, falling grain or the sparks of the star circuit. Animate only on
// completion and remove the handful of elements on replay or departure.
function flourish(panel,id){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const inks={lab:['#fff9b1','#ff8359','#69fff6'],garden:['#fba9c7','#ffe7cd','#ceb5ff'],gold:['#ffac3c','#ffed85','#fffde7'],orbit:['#5efef9','#ffcc6a','#fffbe4']}[id];
  for(let i=0;i<46;i++){
    const fleck=document.createElement('i'),angle=i*2.4;
    fleck.className='fleck';fleck.style.color=inks[i%3];panel.prepend(fleck);
    const dx=Math.cos(angle)*(15+i%7*6),dy=Math.sin(angle)*(15+i%5*7);
    const flight=fleck.animate([
      {opacity:0,transform:'scale(.2)'},
      {opacity:1,transform:`translate(${dx*.65}vw,${dy*.65}vh) rotate(${i*21}deg)`,offset:.32},
      {opacity:0,transform:`translate(${dx}vw,${dy+38}vh) rotate(${i*21+200}deg)`},
    ],{duration:1750+170*(i%5),delay:i%9*32,fill:'both',easing:'ease-out'});
    flight.onfinish=()=>fleck.remove();
  }
}
export function scoreboard(state,keys,axis,touch,clear,exit){
  const panel=$('#challenge'),brief=$('#brief'),go=$('#go'),pad=$('#pad');
  const row=$('#notes'),notes=[...row.children],boost=$('#boost'),hold=$('#hold');
  const [title,info,stats,progress]=$('.scorebar').children;
  const bench=instruments(state);
  let best=0;
  function sound(i){
    const context=state.music?.();
    if(context)chime([1,2,4,5][i],context);
  }
  function open(id){
    state.contest=contest(id);panel.hidden=false;panel.dataset.id=id;
    best=0;try{best=Number(localStorage.getItem('lumen-record-'+id))||0;}catch{}
    render();go.focus({preventScroll:true});
  }
  function resetEffects(){panel.querySelectorAll('.fleck').forEach(n=>n.remove());}
  function close(){
    resetEffects();panel.hidden=true;pad.hidden=false;state.contest=null;exit();
  }
  function start(){
    let c=state.contest;
    if(c.phase==='done'){resetEffects();c=state.contest=contest(c.id,Math.random,c.gains);}
    if(c.phase==='play')return;
    clear();c.phase='play';go.blur();render();
  }
  function pause(){
    const c=state.contest;if(!c||c.phase!=='play')return;
    c.phase='hold';clear();render();go.focus({preventScroll:true});
  }
  function note(key){
    if(inputNote(state.contest,key)){sound(key);update();}
  }
  function update(){
    const c=state.contest;
    if(c.phase!=='done'){drawScore(c);return;}
    const race=c.id==='orbit',value=race?c.time:c.score;
    if((c.id!=='lab'||c.d===length)&&(!best||(race?value<best:value>best))){
      best=value;try{localStorage.setItem('lumen-record-'+c.id,String(best));}catch{}
    }
    clear();render();go.focus({preventScroll:true});
    const win={lab:c.d===length,garden:c.hearts>0,orbit:c.time<rivalTime,gold:c.hits>0};
    if(win[c.id])flourish(panel,c.id);
  }
  function drawScore(c){
    const race=c.id==='orbit',garden=c.id==='garden';
    const result=race?clock(c.time):`${c.score} ${t('points')}`;
    let center,detail,ratio;
    if(c.id==='lab'){
      center=`${Math.floor(c.d)} / ${length} m  ·  ${clock(c.time)}`;
      detail=`${t('deviation')} ${c.error.toFixed(2)} m  ·  ${result}`;
      ratio=c.d/length;bench.plot(c);
    }else if(race){
      const gap=Math.round(c.d-rivalAt(c.time));
      center=`${t('lap')} ${c.d<lap?1:2}/2  ·  ${result}`;
      detail=`${Math.round(c.speed*3.6)} km/h  ${'◆'.repeat(c.energy)}${'◇'.repeat(3-c.energy)}  ${t(gap>=0?'ahead':'behind')} ${Math.abs(gap)}\u00a0m`;
      ratio=c.d/finish;
      const disabled=!c.energy||!!c.boost;
      if(boost.disabled!==disabled)boost.disabled=disabled;
    }else if(garden){
      center=`${t(c.phase==='done'?(c.hearts?'perfect':'ended'):c.bad?'fail':c.listen?'echo':'listen')}  ${Math.min(rounds,c.round+1)}/${rounds}`;
      detail=`${'♥'.repeat(c.hearts)}  ${result}`;ratio=c.round/rounds;
      notes.forEach((node,i)=>node.classList.toggle('lit',i===c.key&&c.flash>0));
    }else{
      center=`◎ ${c.hits}/${rings}  ·  ${c.chain} ${t('streak')}`;detail=result;ratio=c.d/480;
    }
    set(info,center);set(stats,detail);
    const scale=`scaleX(${ratio})`;
    if(progress.style.transform!==scale)progress.style.transform=scale;
    const cue=c.phase!=='play'?'':c.flash>0?(c.bad?'miss':'hit'):c.boost?'fast':'';
    if(panel.dataset.cue!==cue)panel.dataset.cue=cue;
    return result;
  }
  function render(){
    const c=state.contest,{id,phase}=c,race=id==='orbit',garden=id==='garden',running=phase==='play';
    const lab=id==='lab';bench.show(lab);
    set(title,t(id));
    const result=drawScore(c);
    pad.hidden=!running||garden||lab;row.hidden=!running||!garden;
    hold.hidden=!running;boost.hidden=!running||!race;brief.hidden=running;
    if(running)return;
    const done=phase==='done';
    const tag=best?`${t('record')}  ·  ${race?clock(best):best}`:'LUMEN PARK   /   '+({lab:'PID  /  120 Hz',garden:'NOCTURNE',gold:'AIR MAIL',orbit:'GRAND PRIX'})[id];
    const end=lab?(c.d<length?'loopOff':c.score>=750?'labBest':'loopWon'):garden?(c.round===rounds?'perfect':'ended'):race?(c.time<rivalTime?'champion':'finish'):(c.hits===rings?'flawless':'delivered');
    set(brief.querySelector('small'),tag);
    set(brief.querySelector('h2'),t(done?end:phase==='hold'?'hold':id));
    const summary=lab?`${clock(c.time)}  ·  RMS ${c.rms.toFixed(2)} m`:race?'VS  '+clock(rivalTime):garden?c.round+' / '+rounds:'◎ '+c.hits+' / '+rings;
    set(brief.querySelector('p'),done?`${result}   ·   ${summary}`:t(id+'Rules'));
    set(brief.querySelector('strong'),done?(lab&&c.d<length?t('labHint'):''):t(id+(touch.matches?'Touch':'Keys')));
    set(go,t(done?'again':phase==='hold'?'continue':'go')+'　→');
  }
  function advance(dt){
    const c=state.contest;if(c.phase!=='play')return;
    const key=(a,b)=>Number(keys.has(a)||keys.has(b));
    const n=tick(c,dt,axis.x+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),-axis.y+key('KeyW','ArrowUp')-key('KeyS','ArrowDown'));
    if(n!=null)sound(n);
    update();
  }
  function keydown(e){
    const c=state.contest;
    if(e.code==='Escape'){if(!e.repeat)c.phase==='play'?pause():close();return;}
    if(c.phase!=='play')return;
    if(c.id==='lab'){if(e.code==='KeyP'&&!e.repeat)pause();return;}
    if(/^(Arrow|Key[WASD])/.test(e.code)){e.preventDefault();keys.add(e.code);}
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)turbo(c);}
    if(e.repeat)return;
    if(c.id==='garden'&&/^(Digit|Numpad)[1-4]$/.test(e.code))note(+e.code.at(-1)-1);
    if(e.code==='KeyP')pause();
  }
  notes.forEach((n,i)=>n.onclick=()=>note(i));
  boost.onpointerdown=e=>{e.preventDefault();turbo(state.contest);};
  boost.onclick=e=>{if(!e.detail)turbo(state.contest);};
  hold.onclick=pause;go.onclick=start;$('#leave').onclick=close;
  return {open,close,advance,pause,render,keydown,note};
}
