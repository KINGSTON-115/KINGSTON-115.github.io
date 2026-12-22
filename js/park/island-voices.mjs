// The island chamber ensemble. The ringing objects have separate decay times
// for each mode. The winds and strings breathe through a continuous bow/air
// envelope instead; vibrato is only allowed to emerge on a held note.
const resonators={
  // [relative frequency, peak, decay in fractions of the written ring time]
  marimba:[[1,.166,1],[3.99,.041,.29],[9.93,.012,.09]],
  kalimba:[[1,.12,1],[2.01,.026,.49],[5.87,.035,.15],[8.88,.013,.08]],
  vibes:[[1,.14,1],[3.997,.022,.46],[10.01,.007,.18]],
  pan:[[1,.135,1],[2.002,.051,.63],[2.997,.023,.42],[4.75,.008,.09]],
  celesta:[[1,.125,1],[2.005,.052,.58],[3.93,.027,.28],[5.49,.011,.14]],
  rhodes:[[1,.15,1],[1.002,.033,.91],[2.01,.026,.57],[7.01,.018,.14]],
  harp:[[1,.142,1],[2,.065,.68],[3.005,.024,.43],[4.01,.009,.18]],
  nylon:[[1,.151,1],[2.001,.052,.64],[3,.041,.42],[5.01,.017,.19]],
  zheng:[[1,.118,1],[2.002,.064,.81],[3.01,.046,.37],[4.019,.02,.16],[6.02,.017,.12]],
  pizz:[[1,.164,1],[2,.063,.6],[3,.036,.29]],
  block:[[1,.077,1],[1.49,.042,.66],[3.16,.019,.18]],
  drum:[[1,.16,1],[1.58,.05,.44],[2.15,.025,.23]],
  ping:[[1,.11,1],[2.004,.017,.32]],
};
const solo={
  // partials, peak, attack, initial pitch in cents, vibrato depth
  flute:[[1,.19,.074,.038,.008],.092,.083,-19,12],
  xiao:[[1,.38,.114,.058,.032],.104,.125,-34,17],
  clarinet:[[1,.085,.46,.039,.137,.023,.046],.119,.069,-8,6],
  horn:[[1,.79,.49,.21,.102,.044,.032],.127,.19,-16,5],
  cello:[[1,.64,.54,.33,.24,.127,.069,.055,.031],.119,.16,-11,14],
  viola:[[1,.79,.35,.26,.19,.11,.096,.045,.03],.093,.114,-6,13],
  accordion:[[1,.49,.28,.19,.094,.052,.031],.103,.048,4,3],
};
export function islandVoices(ctx){
  const waves={};
  function strike(dest,start,attack,hold,end,vol,peak=1){
    const g=ctx.createGain(),a=g.gain;
    a.setValueAtTime(0,start);
    a.linearRampToValueAtTime(vol,start+attack);
    if(hold>attack)a.linearRampToValueAtTime(vol*peak,start+hold);
    a.exponentialRampToValueAtTime(vol*.004,start+end);
    a.linearRampToValueAtTime(0,start+end+.012);
    g.connect(dest);return g;
  }
  let breath;
  function air(dest,start,attack,hold,end,hz,vol){
    if(!breath){
      breath=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const data=breath.getChannelData(0);
      let seed=1523;
      for(let i=0;i<data.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1;
      }
    }
    const n=ctx.createBufferSource(),f=ctx.createBiquadFilter();
    f.type='bandpass';f.frequency.value=hz;f.Q.value=1.4;
    n.buffer=breath;n.loop=true;
    n.connect(f).connect(strike(dest,start,attack,hold,end,vol,.36));
    n.start(start,start%1);n.stop(start+end+.02);
  }
  return ({part,hz,level,duration:d,bend=0},t,pan)=>{
    if(part==='brush')return air(pan,t,.009,0,d,hz,.09*level);
    if(solo[part]){
      const [partials,peak,attack,scoop,depth]=solo[part];
      waves[part]??=ctx.createPeriodicWave(new Float32Array(partials.length+1),new Float32Array([0,...partials]));
      const o=ctx.createOscillator(),a=Math.min(d*.35,attack),h=d*.83;
      o.setPeriodicWave(waves[part]);o.frequency.value=hz;
      o.detune.setValueAtTime(scoop,t);o.detune.setTargetAtTime(0,t,a*.49);
      if(d>.46){
        const vibrato=ctx.createOscillator(),amount=ctx.createGain();
        vibrato.frequency.value=4.65+hz%17*.045;
        amount.gain.setValueAtTime(0,t+.16);amount.gain.linearRampToValueAtTime(depth,t+Math.min(.68,h));
        vibrato.connect(amount).connect(o.detune);vibrato.start(t);vibrato.stop(t+d+.2);
      }
      if(part==='flute'||part==='xiao')air(pan,t,a*.6,h,d+.1,hz*3,.026*level);
      // A second, slightly sharp reed gives the accordion a slow beating
      // sound. It is not a generic chorus on the entire orchestra.
      if(part==='accordion'){
        const reed=ctx.createOscillator();reed.setPeriodicWave(waves[part]);
        reed.frequency.value=hz+1.45;reed.connect(strike(pan,t,a+.008,h,d+.12,level*peak*.41,.62));
        reed.start(t);reed.stop(t+d+.16);
      }
      o.connect(strike(pan,t,a,h,d+.16,level*peak,.76));o.start(t);o.stop(t+d+.19);
      return;
    }
    if(part==='vibes'){
      const rotor=ctx.createOscillator(),depth=ctx.createGain(),tremolo=ctx.createGain();
      rotor.frequency.value=3.9;depth.gain.value=.16;tremolo.gain.value=.94;
      rotor.connect(depth).connect(tremolo.gain);rotor.start(t);rotor.stop(t+d+.05);
      tremolo.connect(pan);pan=tremolo;
    }
    for(const [ratio,vol,decay] of resonators[part]){
      if(hz*ratio>Math.min(11200,ctx.sampleRate*.45))continue;
      const osc=ctx.createOscillator();osc.frequency.value=hz*ratio;
      if(part==='drum'||part==='pizz'||part==='pan'){
        osc.detune.setValueAtTime(part==='drum'?510:23,t);osc.detune.setTargetAtTime(0,t,.019);
      }else if(bend){
        // The left hand presses the bridge after (not before) the pluck.
        osc.detune.setValueAtTime(0,t+.07);
        osc.detune.linearRampToValueAtTime(bend,t+.195);osc.detune.setTargetAtTime(0,t+.24,.111);
      }
      const attack=part==='ping'?.036:part==='rhodes'?.014:.005,end=attack+d*decay;
      osc.connect(strike(pan,t,attack,0,end,level*vol));osc.start(t);osc.stop(t+end+.02);
    }
  };
}
