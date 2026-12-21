import {eighth} from '../tides.mjs';

// 再飞行 / Fly Again — 星游记, opening theme (music: 格非, performed by 逃跑计划).
// Instrumental arrangement for the sea. TV reference and credits: docs/workshop.md.
// 4/4, quarter = 81. Each bar has two bass changes and a sung line in B flat.
// Each sixteenth is a scale degree (1 = Bb4, v = F4), a tie (-) or a rest (.).
// Read across phrase boundaries so a held note gets just one attack.
const tick=eighth/2;
const pitch={v:65,1:70,2:72,3:74,4:75,5:77,6:79};
const bars=[
  // Opening: piano over a returning low F, then the long, rising answer.
  ['Eb','F', .32,'1-v-2-v- 1-v-3-v-'],
  ['Dm','Gm',.36,'3-v-2-v- 1-v-5---'],
  ['Eb','F', .41,'1-v-2-v- 1-v-3-v-'],
  ['Dm','Gm',.46,'3-v-2-v- 1-v-5---'],
  ['Eb','F', .55,'2-3-5--- ----3-2-'],
  ['Dm','Gm',.60,'2-3-5--- ----3-2-'],
  ['Eb','F', .63,'2-3-5--- ----3-2-'],
  ['Dm','Gm',.51,'2-3-5--- -----...'],
  // Verse. Short repeated notes need a new hammer stroke, not a tied note.
  ['Bb','Bb',.34,'1--..33- 4-3-2-3-'],
  ['F', 'F', .37,'2---.22- 4-3-1-2-'],
  ['Gm','Gm',.39,'1---.11- 2--1-2-3'],
  ['Eb','Eb',.44,'1---.11- 4-3-1-2-'],
  ['Bb','Bb',.46,'3---...3 343-4-5-'],
  ['F', 'F', .48,'2---...2 232-3-2-'],
  ['Gm','Gm',.52,'1---.11- 2-1-2-3-'],
  ['Eb','Eb',.57,'1---.11- 4--3-1-2'],
  // The tied C leads into a breath before the first chorus pickup.
  ['Gm','Eb',.61,'-3--.33- 4--3-13-'],
  ['Fs','F', .68,'2------- ---..34-'],
  // Refrain. The little rest after 5–4 matters as much as the two short 3s.
  ['Eb','F', .86,'5--4.331 3-2-.34-'],
  ['Dm','Gm',.80,'5--4.331 2-1-.34-'],
  ['Eb','F', .87,'5--4.331 3-2-2-34'],
  ['Bb','Gm',.77,'3---.34- 5---.34-'],
  ['Eb','F', .96,'5--4.331 3-2-.34-'],
  ['Dm','Gm',.91,'5--4.331 2-1-.34-'],
  ['Eb','F', 1.0,'5--4.331 3-2-1-2-'],
  // Keep the last sung note over the change of bass. Let the opening
  // figure surface again above it, then leave the last pedal to decay.
  ['Eb','F', .77,'1------- -------.'],
  ['Dm','Gm',.62,'2-3-5--- ----3-2-'],
  ['Eb','F', .52,'2-3-5--- ----3-2-'],
  ['Dm','Gm',.44,'2-3-5--- 6-5-3-2-'],
  ['Gm','Gm',.25,'1------- ----....'],
];
const line=bars.map(bar=>bar[3].replace(' ','')).join('');
// Bass, fifth, two inner strings and the top of a broken chord.
const chords={
  Bb:[46,53,58,62,65], F:[41,48,57,60,65], Fs:[41,48,58,60,65],
  Gm:[43,50,58,62,67], Dm:[38,45,53,57,62], Eb:[39,46,55,58,63],
};
const mixes={
  prism:    {piano:.97,cello:.64,felt:.65,bass:.66,bow:.57,pick:.51,glass:.34},
  petals:   {piano:1,  cello:.32,felt:.66,bass:.46,bow:.30,pick:.22,glass:.33},
  stardust: {piano:.92,cello:.56,felt:.58,bass:.51,bow:.60,pick:.32,glass:.76},
  updraft:  {piano:.83,cello:.93,felt:.62,bass:.74,bow:.86,pick:.63,glass:.44},
};
export function seaMix(sea,time){
  if(sea.flight)return 'updraft';
  if(sea.shower&&time-sea.shower.time<10)return 'stardust';
  return sea.rest?'petals':'prism';
}
const hz=n=>440*2**((n-69)/12);
// The meteors trace the seven upper notes of the opening figure.
export const starNotes=[70,72,70,74,74,72,70].map(hz);
export const starBeat=eighth*2;

function notes(index){
  const events=[];
  function add(part,step,key,level,duration,pan){
    events.push({part,at:step*tick,hz:hz(key),level,duration,pan});
  }
  for(let half=0;half<2;half++){
    const i=(index*2+half)%bars.length,start=half*16,[a,b,power]=bars[i];
    const opening=i<4,verse=i>=8&&i<18,ending=i===bars.length-1;
    for(let j=0;j<16;j++){
      const pos=i*16+j,key=pitch[line[pos]];
      if(!key)continue;
      let end=pos+1;
      while(line[end]==='-')end++;
      const hold=(end-pos)*tick,accent=j%4===0?1:j%2===0?.91:.79;
      // Lean into long arrivals and ease off the last, softer syllable.
      const velocity=(.56+.42*power)*accent*(line[end]==='.'?.90:1);
      const at=start+j;
      // The low F is a distant response, not a second melody. Let the
      // piano speak alone at first; the cello enters under its longer notes.
      if(line[pos]==='v'){
        add('felt',at+.048,key,.42,1.26,-.27);
        continue;
      }
      add('piano',at,key,velocity,hold,-.07);
      if(!opening&&(i>=12||hold>eighth)){
        const weight=verse&&i<12?.45:hold<eighth?.54:1;
        add('cello',at+.058,key-12,velocity*weight,hold,.14);
      }
      if((opening&&j%4===0)||hold>=1.35)add('glass',at+.09,key+12,.33*velocity,2.42,.38);
    }
    for(let beat=0;beat<2;beat++){
      if(ending&&beat)break;
      const at=start+beat*8,[root,fifth,low,high,top]=chords[beat?b:a];
      const whole=a===b;
      if(!beat||!whole){
        const time=(whole?16:8)*tick;
        add('bass',at,root,.48+.44*power,time+.39,0);
        if(i>=2){
          add('bow',at,low,.26+.41*power,time+.68,-.56);
          add('bow',at+.07,high,.24+.38*power,time+.79,.52);
        }
      }
      // Each hand has its own breathing room. The two halves of a sustained
      // chord form a single ascending and descending left-hand figure.
      const level=.30+.29*power;
      if(ending){
        add('felt',at+.08,root+12,level,4.1,-.33);
        add('felt',at+.28,high,.31,3.82,-.13);
        add('glass',at+.56,top+12,.14,3.28,.32);
        continue;
      }
      const hand=whole&&beat?[top,high,low,fifth]:[fifth,root+12,low,high];
      add('felt',at+.08,hand[0],level,2.08,-.33);
      // Leave the pickup exposed. On the second crest a wider pair of
      // piano strings answers it instead of adding percussion.
      if(opening||(i===17&&beat))continue;
      if(i>=22&&i<=24){
        add('felt',at+.17,high,level*.75,1.94,.22);
        add('felt',at+.25,top,level*.64,1.87,.34);
      }
      add('pick',at+2.06,hand[1],level,1.46,.36);
      add('felt',at+4.03,hand[2],level*.79,1.66,-.24);
      if(power>.5)add('pick',at+6.07,hand[3],level*.73,1.32,.33);
    }
  }
  return events;
}

// Two slightly beating piano strings and a shorter, stretched hammer partial.
// The damper comes down at note-off, not at a fixed delay: a sixteenth can
// speak twice in a row without the long notes losing their resonance.
function voices(ctx){
  const wave=partials=>ctx.createPeriodicWave(new Float32Array(partials.length+1),new Float32Array([0,...partials]));
  const piano=wave([1,.49,.19,.078,.039,.021,.012]);
  const cello=wave([1,.61,.48,.21,.26,.14,.086,.04,.026,.017,.011]);
  // Wave, frequency ratio, peak, hammer travel time and damping rate.
  const strings=[[piano,1,.149,.009,1.36],[null,1.0021,.052,.014,1.03],[null,3.005,.039,.005,8]];
  return ({part,hz,level,duration},at,out)=>{
    const end=at+duration;
    function string(timbre,ratio,tail){
      const source=ctx.createOscillator(),amp=ctx.createGain();
      if(timbre)source.setPeriodicWave(timbre);
      source.frequency.value=hz*ratio;
      source.connect(amp).connect(out);
      amp.gain.setValueAtTime(0,at);
      source.start(at);source.stop(end+tail+.01);
      return [source,amp.gain];
    }
    if(part==='piano'){
      const tail=.27+Math.min(.6,duration*.6);
      for(const [timbre,ratio,peak,attack,decay] of strings){
        const [,v]=string(timbre,ratio,tail);
        const touch=peak*level*(ratio>2?level:1);
        v.linearRampToValueAtTime(touch,at+attack);
        v.exponentialRampToValueAtTime(touch*.67,at+.102);
        v.exponentialRampToValueAtTime(Math.max(.00001,touch*.67*Math.exp(-decay*(duration-.102))),end);
        v.exponentialRampToValueAtTime(.00001,end+tail);
        v.linearRampToValueAtTime(0,end+tail+.008);
      }
      return;
    }
    // The bow follows the breath, an octave under the piano. Bring vibrato
    // in only after the initial attack, and only if the note has time for it.
    const [bow,v]=string(cello,1,.19),peak=.132*level;
    bow.detune.setValueAtTime(-8,at);bow.detune.setTargetAtTime(0,at,.041);
    if(duration>.52){
      const lfo=ctx.createOscillator(),depth=ctx.createGain();
      lfo.frequency.value=4.6+level*.48;
      depth.gain.setValueAtTime(0,at+.18);depth.gain.linearRampToValueAtTime(7.5,at+.49);
      lfo.connect(depth).connect(bow.detune);lfo.start(at);lfo.stop(end+.19);
    }
    v.linearRampToValueAtTime(peak*.79,at+Math.min(.12,duration*.36));
    v.linearRampToValueAtTime(peak,at+duration*.58);
    v.linearRampToValueAtTime(peak*.64,end);
    v.exponentialRampToValueAtTime(.0001,end+.18);v.linearRampToValueAtTime(0,end+.19);
  };
}
export const again={mixes,phrase:eighth*16,length:bars.length/2,notes,voices};
