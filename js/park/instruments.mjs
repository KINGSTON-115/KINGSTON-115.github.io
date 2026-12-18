import {presets} from './control-loop.mjs';

export function instruments(state){
  const bench=document.querySelector('#bench'),scope=bench.querySelector('canvas'),pen=scope.getContext('2d');
  const knobs=[...bench.querySelectorAll('input')],modes=[...bench.querySelectorAll('button')];
  let last;
  function refresh(){
    const {gains}=state.contest;
    knobs.forEach((k,i)=>{
      k.value=gains[i];k.nextElementSibling.value=gains[i].toFixed(2);
    });
    modes.forEach(b=>b.setAttribute('aria-pressed',String(presets[b.dataset.pid].every((n,i)=>n===gains[i]))));
  }
  knobs.forEach((k,i)=>k.oninput=()=>{state.contest.gains[i]=+k.value;refresh();});
  modes.forEach(b=>b.onclick=()=>{state.contest.gains=presets[b.dataset.pid].slice();refresh();});
  return {
    show(lab){bench.hidden=!lab;if(lab){last=-1;refresh();}},
    plot(c){
      if(last===Math.floor(c.samples/5))return;last=Math.floor(c.samples/5);
      pen.clearRect(0,0,480,108);pen.strokeStyle='#385150';pen.lineWidth=1;
      for(let x=0;x<480;x+=30)pen.strokeRect(x,0,30,108);
      pen.fillStyle='#385150';
      for(const y of [14,34,74,94])pen.fillRect(0,y,480,1);
      pen.fillStyle='#d9b771';pen.fillRect(0,54,480,1.5);
      pen.strokeStyle=c.bad?'#ff775a':'#78ffeb';pen.lineWidth=3;pen.beginPath();
      c.plot.forEach((v,i)=>pen.lineTo(480-(c.plot.length-i)*3,54-v*10));pen.stroke();
    }
  };
}
