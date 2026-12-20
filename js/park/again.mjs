// 再飞行 · 彩虹海 / Fly Again · Rainbow Sea. A free instrumental variation
// on the opening theme of 星游记. B flat, 4/4 at 81, two bars per line.
// Upper case starts at Bb3 (T), lower case at Bb4 (t); E/e are E flats.
// One character per eighth. Dashes let the previous note ring out.
const eighth=30/81;
const pitch={T:58,C:60,D:62,E:63,F:65,G:67,A:69,t:70,c:72,d:74,e:75,f:77,g:79,a:81,h:82};
const chords={
  Bb:[46,53,58,62,65], A:[45,53,57,60,65], Gm:[43,50,58,62,65],
  Dm:[50,53,57,60,65], Eb:[39,51,58,63,67], D:[38,53,58,62,65],
  Cm:[48,55,58,63,67], F:[41,53,57,60,65], Sus:[41,53,58,60,65],
  G:[43,55,58,63,67], Bb9:[46,53,60,62,65],
};
// Start on the familiar little arch, but let it hang in the air. The second
// time the ship passes over the pier the answering line climbs an octave.
const score=[
  // I. Through glass. A high reply in the left of the stereo field.
  ['Bb','A',  .28,'d--ef--- e-d--c--','-------F --t-----'],
  ['Gm','Dm', .32,'t--ct--- --F-G-A-','---d---- c-------'],
  ['Eb','D',  .38,'t---G-F- --D--F-G','----d--- --c-t---'],
  ['Cm','Sus',.40,'E--G-t-- c-----F-','---t---- ----A---'],
  // II. Footprints. The tune sits just above the picked strings.
  ['Bb','A',  .46,'-D-D-EDC D-C--T-C','-------- ------F-'],
  ['Gm','Dm', .44,'D---F-G- F-----D-','-----t-- --A-F---'],
  ['Eb','D',  .49,'-G-G-tGF G-F--G-D','-------- ------t-'],
  ['Cm','F',  .53,'E--D-C-- --F-G-A-','--G----- c-------'],
  // III. The line goes taut. Leave space before the downbeat.
  ['Eb','G',  .66,'t--Gt--c d---c-t-','-------G ------G-'],
  ['Cm','F',  .78,'G--t-c-- F--A--tc','----G--- --F-----'],
  // IV. First crossing.
  ['Bb','A',  .93,'d-de-f-- --e-d---','---F---- -c-----A'],
  ['Gm','Dm', .87,'-t-ct--- F--G-A--','------d- ----c---'],
  ['Eb','D',  .94,'t--cd--e f--d--t-','----G--- ----F---'],
  ['Cm','F',  .84,'G-t--G-- c-----A-','----e--- ---t----'],
  // V. A swing at the far end of the island. Echo, then a breath.
  ['Gm','D',  .36,'t---d--- --------','-------- c--t-F--'],
  ['Eb','Sus',.52,'----G-t- c----F-c','--d----- ---A----'],
  // VI. Out over the clouds. The piano and electric strings trade the lead.
  ['Bb','A',  .99,'d--ef-f- e-d--c--','---t---- --A-----'],
  ['Gm','Dm', .95,'t--ct--d c---F-GA','-----d-- -----F--'],
  ['Eb','D', 1.00,'t--cd-ef --g-f-d-','----t--- ---d----'],
  ['Cm','F',  .96,'e--dc--t c--f----','---G---- ------A-'],
  // VII. Return the light to the frame. Let the tide carry the last bar.
  ['Eb','F',  .73,'g---f-e- c---A--c','--t----- ------F-'],
  ['Dm','Gm', .60,'d---c--A t---G---','----F--- ------d-'],
  ['Cm','Sus',.43,'E--G--t- c--A--F-','------e- ----c---'],
  ['Bb9','Bb',.23,'T------- --------','--F--t-- ---c----'],
];
const mixes={
  prism:    {felt:.89,bass:.74,bow:.64,pick:.74,glass:.41,lead:.46,drums:.36},
  petals:   {felt:.88,bass:.48,bow:.35,pick:.38,glass:.71,lead:.09,drums:0},
  stardust: {felt:.70,bass:.58,bow:.80,pick:.36,glass:.86,lead:.20,drums:.08},
  updraft:  {felt:.58,bass:.98,bow:.93,pick:.94,glass:.34,lead:.95,drums:.90},
};
export function seaMix(sea,time){
  if(sea.flight)return 'updraft';
  if(sea.shower&&time-sea.shower.time<10)return 'stardust';
  return sea.rest?'petals':'prism';
}
const hz=n=>440*2**((n-69)/12);
// The seven lights overhead answer the same phrase in B flat pentatonic.
export const starNotes=[74,77,82,79,77,72,70].map(hz);
export const starBeat=eighth*2;
function notes(index){
  const i=index%score.length,[a,b,power,line,reply]=score[i];
  const events=[];
  const add=(part,step,midi,level,duration,pan,hit)=>events.push({part,at:step*eighth,hz:hz(midi),level,duration,pan,hit});
  const melody=line.replace(' ',''),answer=reply.replace(' ','');
  for(let j=0;j<16;j++){
    const key=pitch[melody[j]],echo=pitch[answer[j]];
    if(key){
      let end=j+1;
      while(melody[end]==='-')end++;
      const hold=Math.min(2.6,(end-j)*eighth),loud=.77+.15*power-(j%2?.092:0);
      add('felt',j,key,loud,1.22+hold*.75,-.09);
      add('lead',j+.026,key,loud*(.54+.44*power),hold,.16);
      if(hold>1&&i!==23)add('glass',j+.043,key+12,.18,2.66,-.26);
    }
    if(echo)add('glass',j+.037,echo+12,.36,2.32,-.49);
  }
  for(let bar=0;bar<2;bar++){
    const start=bar*8,[root,...frets]=chords[bar?b:a];
    const open=i===23&&bar===1;
    add('bass',start,root,.59+.32*power,3.39,0);
    if(power>.45)add('bass',start+(bar?5:4),root+12,.46*power,1.24,0);
    for(const k of [1,2])add('bow',start+.021*k,frets[k],.26+.39*power,3.84,k===1?-.56:.49);
    const pattern=bar?[0,2,1,3,0,1,2,1]:[0,1,3,2,1,3,2,3];
    for(const [j,k] of pattern.entries()){
      if(open&&j>1||power<.4&&[3,6].includes(j))continue;
      const level=(j%4===0?.69:j%2?.39:.49)*(.67+.33*power);
      add('pick',start+j+(j%2?.029:.012),frets[k],level,1.39,k%2?.42:-.43);
    }
    if(open)continue;
    // The downstroke spreads across 32 ms; the return stroke runs backwards.
    if(power>.64)for(let k=0;k<3;k++){
      add('pick',start+k*.043,frets[k+1],.39*power,2.03,.56);
      add('pick',start+5+k*.032,frets[3-k],.24*power,1.16,-.56);
    }
    for(const j of (power>.63?[0,3.5,4.5]:[0,4]))add('drums',start+j,34,(j===0?.98:.66)*power,.36,0,'kick');
    for(const j of [2,6])add('drums',start+j+.02,50,.84*power,.24,-.13,'brush');
    for(let j=0;j<8;j++)if(power>.62||j%2)add('drums',start+j+.012,96,(j%2?.64:.38)*power,j===7?.23:.11,.36,'hat');
    if(!bar&&[10,16,18].includes(i))add('drums',start,93,.66,1.86,-.47,'wash');
  }
  return events;
}

// A sustained electric string with a soft bend and delayed vibrato. The kit
// underneath it is a pitched membrane and a filtered, seeded noise buffer.
function voices(ctx){
  const wave=ctx.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.44,.24,.13,.08,.049,.031]));
  const air=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate),noise=air.getChannelData(0);
  let seed=115;
  for(let i=0;i<noise.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    noise[i]=seed/2147483648-1;
  }
  return ({part,hz,level,duration,hit},at,out)=>{
    const end=at+duration,amp=ctx.createGain(),v=amp.gain;
    amp.connect(out);v.setValueAtTime(0,at);
    let source;
    if(part==='lead'){
      source=ctx.createOscillator();source.setPeriodicWave(wave);source.frequency.value=hz;
      source.detune.setValueAtTime(-21,at);source.detune.setTargetAtTime(0,at,.037);
      if(duration>.61){
        const lfo=ctx.createOscillator(),depth=ctx.createGain();lfo.frequency.value=4.93;
        depth.gain.setValueAtTime(0,at+.21);depth.gain.linearRampToValueAtTime(9,at+.57);
        lfo.connect(depth).connect(source.detune);lfo.start(at);lfo.stop(end+.21);
      }
      source.connect(amp);
      v.linearRampToValueAtTime(.112*level,at+.054);
      v.exponentialRampToValueAtTime(.075*level,end-.065);
      v.exponentialRampToValueAtTime(.0001,end+.2);
    }else if(hit==='kick'){
      source=ctx.createOscillator();source.frequency.setValueAtTime(148,at);
      source.frequency.exponentialRampToValueAtTime(hz,at+.088);
      source.connect(amp);
      v.linearRampToValueAtTime(.21*level,at+.006);
      v.exponentialRampToValueAtTime(.0001,end);
    }else{
      source=ctx.createBufferSource();source.buffer=air;
      const filter=ctx.createBiquadFilter(),brush=hit==='brush';
      filter.type=brush?'bandpass':'highpass';filter.Q.value=.61;
      filter.frequency.value=brush?1540:hit==='wash'?4350:6830;
      source.connect(filter).connect(amp);
      v.linearRampToValueAtTime((brush?.15:hit==='hat'?.038:.056)*level,at+.012);
      v.exponentialRampToValueAtTime(.0001,end);
    }
    v.linearRampToValueAtTime(0,end+.21);source.start(at);source.stop(end+.22);
  };
}
export const again={mixes,phrase:eighth*16,length:score.length,notes,voices};
