// The island chamber ensemble. The ringing objects have separate decay times
// for each mode. The winds and strings breathe through a continuous bow/air
// envelope instead; vibrato is only allowed to emerge on a held note.
const resonators={
  // [relative frequency, peak, decay in fractions of the written ring time]
  qin:[[1,.155,1],[2,.058,.73],[3.008,.044,.57],[4,.023,.27],[6.012,.018,.11]],
  yangqin:[[1,.097,1],[1.004,.055,.94],[2.008,.048,.67],[3.011,.028,.42],[6.019,.017,.12]],
  koto:[[1,.139,1],[2,.06,.78],[3.006,.05,.37],[5,.027,.24],[7.008,.021,.12]],
  taiko:[[1,.21,1],[1.48,.087,.59],[2.19,.047,.25],[3.8,.018,.095]],
  mandolin:[[1,.1,1],[1.006,.048,.89],[2.003,.063,.51],[3.01,.042,.34],[4.016,.018,.22]],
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
  dizi:[[1,.38,.19,.12,.053,.062,.029,.019],.091,.053,-27,16],
  sheng:[[1,.76,.14,.25,.05,.08,.025],.089,.12,-4,3],
  erhu:[[1,.94,.46,.45,.21,.18,.146,.075,.045],.117,.106,-64,23],
  shakuhachi:[[1,.42,.28,.095,.07,.026],.109,.16,-56,19],
  oboe:[[1,.87,.69,.52,.22,.12,.054],.104,.075,-8,9],
  fiddle:[[1,.79,.53,.34,.31,.12,.12,.066,.036],.108,.042,-23,13],
  cornet:[[1,.63,.4,.14,.1,.034,.015],.117,.094,-21,7],
  harmonica:[[1,.58,.29,.26,.086,.054,.035,.03],.1,.066,-28,10],
  crystal:[[1,.021,.007,.09,.021],.081,.27,1,4],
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
      if(part==='flute'||part==='xiao'||part==='dizi')air(pan,t,a*.6,h,d+.1,hz*3,.026*level);
      if(part==='shakuhachi')air(pan,t,.037,h,d+.15,1550+hz,.088*level);
      if(part==='dizi')air(pan,t,.02,h,d+.025,hz*5,.016*level);
      if(part==='erhu'&&bend&&d>.44){
        o.detune.setValueAtTime(0,t+d*.41);o.detune.linearRampToValueAtTime(bend,t+d*.64);
        o.detune.linearRampToValueAtTime(0,t+d*.87);
      }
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
    if(part==='taiko')air(pan,t,.002,0,.084,420,.12*level);
    if(part==='qin'||part==='koto')air(pan,t,.002,0,.058,hz*4,.031*level);
    for(const [ratio,vol,decay] of resonators[part]){
      if(hz*ratio>Math.min(11200,ctx.sampleRate*.45))continue;
      const osc=ctx.createOscillator();osc.frequency.value=hz*ratio;
      if(part==='taiko'){
        osc.detune.setValueAtTime(345,t);osc.detune.setTargetAtTime(0,t,.038);
      }else if(part==='qin'&&bend){
        osc.detune.setValueAtTime(0,t+.12);osc.detune.linearRampToValueAtTime(bend,t+.38);
        osc.detune.setTargetAtTime(0,t+.45,.26);
      }else if(part==='drum'||part==='pizz'||part==='pan'){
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
