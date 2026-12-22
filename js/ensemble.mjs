import { eighth, notes, cafeNotes, scenes, takeoff } from './tides.mjs';

// A short stereo room made entirely from decaying diffuse reflections.
// A fixed seed gives the same space on each visit. No sampled instruments,
// impulse-response files, or audio requests.
function room(context) {
  const rate = context.sampleRate;
  const ir = context.createBuffer(2, Math.ceil(rate * 2.15), rate);
  let seed = 431;
  for (let ch=0; ch<2; ch++) {
    const channel = ir.getChannelData(ch);
    for (let i=Math.floor(rate*.024); i<channel.length; i++) {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      channel[i] = (seed/2147483648-1) * (1-i/channel.length)**3;
    }
  }
  return ir;
}

export function ensemble(context, ...guests) {
  function gain(value, destination) {
    const node = context.createGain();
    node.gain.value = value;
    node.connect(destination);
    return node;
  }
  const output = gain(0,context.destination);
  const meter = context.createAnalyser();
  meter.fftSize = 2048;
  meter.smoothingTimeConstant = .42;
  meter.minDecibels = -77;
  meter.maxDecibels = -34;
  output.connect(meter);
  const bins = new Uint8Array(meter.frequencyBinCount);
  const edges = [50,140,255,430,780,2100].map(hz=>Math.round(hz*meter.fftSize/context.sampleRate));
  const dry = gain(1,output);
  const space = context.createConvolver();
  space.buffer = room(context);
  const velvet = context.createBiquadFilter();
  velvet.frequency.value = 3300;
  velvet.Q.value = -.8;
  dry.connect(velvet).connect(space).connect(gain(.34,output));
  const reflection = context.createDelay(2);
  reflection.delayTime.value = eighth * 2;
  velvet.connect(reflection).connect(gain(.115,output));

  let parts, visiting, soloist;
  const wave = harmonics => context.createPeriodicWave(new Float32Array(harmonics.length+1),new Float32Array([0,...harmonics]));
  const piano = wave([1,.34,.107,.042,.02]);
  const string = wave([1,.45,.18,.08,.04,.025]);
  const square = wave([1,0,.22,0,.08,0,.03]);
  const lute = wave([1,.57,.21,.09,.04]);
  // The felt hitting the string: a very short, low-passed noise transient.
  const felt = context.createBuffer(1,Math.ceil(context.sampleRate*.062),context.sampleRate);
  const noise = felt.getChannelData(0);
  let sample=0;
  for (let i=0; i<noise.length; i++) {
    sample = sample*.76 + (Math.random()-.5)*.24;
    const t = i/noise.length;
    noise[i] = sample*Math.min(1,t*30)*(1-t)**4;
  }
  let scene;

  function play(note, start) {
    const {part,at,hz,level,duration} = note;
    const when = start + at;
    const pan = context.createStereoPanner();
    pan.pan.value = note.pan ?? {bass:0, felt:-.09, bow:hz<200 ? -.46 : .43, pick:.31, glass:-.36, chip:.16}[part];
    pan.connect(parts[part]);

    function tone(timbre,ratio,peak,attack,decay,sustain=0) {
      const osc = context.createOscillator();
      osc.frequency.value = hz*ratio;
      if (part==='bow') {
        osc.detune.setValueAtTime(ratio<1 ? -6 : 5,when);
        osc.detune.linearRampToValueAtTime(0,when+1.6);
        osc.detune.linearRampToValueAtTime(ratio<1 ? 3 : -2,when+duration);
      } else if (part==='pick') {
        osc.detune.setValueAtTime(13,when);
        osc.detune.setTargetAtTime(0,when,.023);
      }
      if (timbre) osc.setPeriodicWave(timbre);
      const amp = gain(0,pan);
      const env = amp.gain;
      const top = when + attack;
      const end = top + decay;
      env.setValueAtTime(0,when);
      env.linearRampToValueAtTime(peak*level,top);
      if (sustain) env.linearRampToValueAtTime(peak*level*.74,top+decay*sustain);
      env.exponentialRampToValueAtTime(peak*level*.008,end);
      env.linearRampToValueAtTime(0,end+.025);
      osc.connect(amp);
      osc.start(when);
      osc.stop(end+.03);
    }
    switch (part) {
      case 'felt': {
        // Paired strings and a brief, slightly stretched hammer partial.
        tone(piano,1,.148,.011,duration);
        tone(null,1.0019,.044,.021,duration*.87);
        tone(null,3.009,.033,.005,.34);
        const tap = context.createBufferSource();
        tap.buffer = felt;
        tap.playbackRate.value = .64 + hz/1100;
        tap.connect(gain(.21*level,pan));
        tap.start(when);
        break;
      }
      case 'bass': tone(string,1,.15,.052,duration,.12); break;
      case 'bow':
        tone(string,.9987,.052,.91,duration-.91,.5);
        tone(null,1.0017,.036,1.14,duration-1.14,.48);
        break;
      case 'pick':
        tone(lute,1,.086,.006,duration);
        tone(null,2.012,.018,.004,.17);
        break;
      case 'chip': tone(square,1,.074,.014,duration,.23); break;
      case 'glass':
        tone(null,1,.098,.041,duration);
        tone(null,2.004,.024,.017,duration*.64);
        tone(null,4.08,.008,.009,.46);
        break;
      default:
        soloist ??= visiting.voices(context);
        soloist(note,when,pan);
    }
  }

  let bar=0,downbeat=0,lastAccent=-Infinity;
  return {
    output: output.gain,
    get phrase(){ return visiting?.phrase; },
    spectrum() {
      meter.getByteFrequencyData(bins);
      return edges.slice(1).map((end,i)=>Math.max(...bins.subarray(edges[i],end))/255);
    },
    arrange(name, time=context.currentTime) {
      if (name===scene) return;
      const score=guests.find(g=>g.mixes[name]), mix=score?.mixes[name], changed=visiting!==score;
      // Retire the previous bank, including notes queued ahead of the playhead.
      // A fast round trip through the frame must not wake them up again.
      if(changed||!parts){
        const fade=visiting?.fade??score?.fade??.095;
        if(parts)for(const node of Object.values(parts))node.gain.setTargetAtTime(0,time,fade);
        lastAccent=-Infinity;
        parts={};bar=0;visiting=score;soloist=undefined;
      }
      for (const [part,value] of Object.entries(mix ?? scenes[name])) {
        parts[part] ??= gain(0,dry);
        parts[part].gain.setTargetAtTime(value,time,scene&&!changed ? (score?.response??.44) : (score?.fade ? .034 : .01));
      }
      if(name==='cafe')bar=0;
      scene = name;
      return changed;
    },
    playPhrase(index, time) {
      downbeat=time;
      const line=visiting?visiting.notes(bar++):scene==='cafe'?cafeNotes(bar++):notes(index);
      for (const note of line) play(note,time);
    },
    // The scheduler can be one bar ahead. Answer a gesture in the harmony
    // that is actually sounding, not in the one already waiting in the queue.
    accent(id) {
      const now=context.currentTime;
      if(!visiting?.accent||visiting.id!==id||now-lastAccent<.32)return;
      lastAccent=now;
      const current=Math.max(0,bar-(now<downbeat?2:1));
      for(const note of visiting.accent(current))play(note,now+.018);
    },
    lift(index,time) {
      for (const note of takeoff(index)) play(note,time);
    },
  };
}
