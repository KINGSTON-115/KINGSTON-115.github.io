// 纸上潮汐 / Tides on Paper — original score in D, 6/8, dotted quarter = 54.
// Each line is two bars. Left hand: bass and three inner voices.
// The right hand is written in eighth notes, with room for the decay.
export const eighth = 60 / (54 * 3);
export const phrase = 12 * eighth;
const chords = {
  D:  'D2 A2 F#3 E4',  A:  'A2 E3 C#4 B3', Bm: 'B2 F#3 A3 D4',
  G:  'G2 D3 B3 A3',   F:  'F#2 A2 E3 D4', Em: 'E2 B2 G3 D4',
  B:  'B2 F#3 D4 E4',  C:  'C#3 E3 A3 B3', G6: 'G2 D3 E3 B3',
  S:  'A2 E3 G3 D4',   D5: 'D2 A2 D3 A3',  Am: 'A2 D3 F#3 E4',
};

export const score = [
  // I. A fold catches the light. The rising fourth returns in each stanza.
  ['D',  'A4 - D5 - - B4   - F#4 - E4 - -'],
  ['C',  '- E4 A4 - - -    C#5 - B4 - A4 -'],
  ['Bm', 'F#4 - - - A4 B4  - - D5 - - -'],
  ['G',  '- - B4 A4 - F#4  E4 - - D4 - -'],
  ['F',  'A4 - D5 - - E5   - D5 - A4 - -'],
  ['Em', 'G4 - - B4 - -    A4 - F#4 E4 - -'],
  ['S',  '- D4 E4 - - A4   B4 - - - A4 -'],
  ['A',  'E4 - - - - -     - - - E4 F#4 -'],

  // II. Shorter answers, picked up an eighth before the downbeat.
  ['Bm', 'B4 - - F#4 - A4  - D5 - C#5 - B4'],
  ['F',  'A4 - - - F#4 E4  - - A4 - - F#4'],
  ['G6', 'G4 - B4 - - D5   - - E5 - D5 -'],
  ['D',  'A4 - - - - F#4   - E4 - D4 - E4'],
  ['Em', 'G4 - - E4 - B4   - A4 - - G4 -'],
  ['B',  'F#4 - B4 - - D5  - B4 - A4 - -'],
  ['G',  'D5 - - - E5 D5   - - B4 A4 - -'],
  ['A',  'C#5 - B4 - A4 -  - - E4 - - -'],

  // III. Open water. Leave a whole bar for the answering harmonics.
  ['G',  '- - A4 D5 - -    - - - - - -'],
  ['Am', 'E5 - - - D5 -    A4 - - - - -'],
  ['B',  '- - - F#4 B4 -   - - A4 - F#4 -'],
  ['D5', 'E4 - - D4 - -    - - - - - -'],
  ['G6', 'B4 - - - - A4    - G4 - E4 - -'],
  ['F',  'A4 - - - D5 -    - - E5 F#5 - -'],
  ['Em', 'E5 - - B4 - -    - A4 - G4 - -'],
  ['S',  '- E4 - A4 - -    - - - - - -'],

  // IV. A paper plane carries the opening figure back to the sea.
  ['D',  'A4 - D5 - - B4   - F#4 - E4 - -'],
  ['G',  'D4 - - G4 A4 -   - B4 - D5 - -'],
  ['Bm', 'F#5 - - - E5 D5  - - B4 - - A4'],
  ['A',  'E5 - - C#5 - B4  A4 - - - - -'],
  ['G6', 'B4 - E5 - - D5   - B4 - G4 - -'],
  ['F',  '- F#4 - A4 - -   D5 - - - A4 -'],
  ['S',  'G4 - - E4 - -    - D4 - E4 - -'],
  ['D5', 'D4 - - - - -     - - - - - -'],
];

function pitch(note) {
  const semitone = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[note[0]] + Number(note.includes('#'));
  return 440 * 2 ** ((semitone - 9 + 12 * (Number(note.at(-1)) - 4)) / 12);
}

// Small timing offsets are part of the score, not tied to scroll velocity.
const picking = [[1,2,3,2,1,3],[2,1,2,3,2,1],[1,3,2,1,2,3],[1,2,3,1,3,2]];
const touch = [1,.68,.82,.9,.6,.75, .93,.62,.78,.86,.69,.73];
function voicing(index) {
  return chords[score[index % score.length][0]].split(' ').map(pitch);
}

// One upward flourish when the paper plane takes off. Borrow the pitches
// from the current chord, even if the visitor arrives halfway through it.
export function takeoff(index) {
  const [,a,b,c] = voicing(index).sort((x,y)=>x-y);
  return [a*2,b*2,c*2,b*4].map((hz,i)=>({part:'glass', at:i*eighth/2, hz, level:1-i*.13, duration:2.5}));
}

export function notes(index) {
  const [,melody] = score[index % score.length];
  const chord = voicing(index);
  const volume = [1,1.04,.86,1][Math.floor((index % score.length)/8)] * [1,.92,.98,.82][index%4];
  const events = [];
  const put = (part, step, hz, level, length) => {
    events.push({part, at:step*eighth, hz, level:level*volume, duration:length*eighth});
  };
  melody.split(/\s+/).forEach((note,i)=>{
    if (note === '-') return;
    const hz = pitch(note);
    put('felt', i + (i%3 ? .055 : .015), hz, .69 + touch[i]*.31, i%3 ? 6 : 8);
    // The little 8051 shadows the right hand, an octave lower.
    put('chip', i+.1, hz/2, touch[i], 1.35);
  });
  put('bass', 0, chord[0], 1, 11);
  for (let i=1; i<4; i++) put('bow', .12*i, chord[i], .92-i*.08, 13.8);
  const pattern = picking[index%4];
  for (let i=0; i<6; i++) {
    const hz = chord[pattern[i]];
    if (i===0 || i===3 || i===5) put('felt', i*2+.14, hz, i===0 ? .52 : .36, 6);
    put('pick', i*2+.04, hz*2, touch[2*i], 2.7);
    if (i%3===1) put('pick', i*2+1.06, hz, .44, 2);
  }
  // Two widely spaced pinpricks of light reflected in the water.
  put('glass', 4.1, chord[2]*2, .82, 8);
  put('glass', index%2 ? 9.2 : 10.15, chord[3]*2, .68, 7);
  return events;
}

// Fader levels for the same ensemble. No seeking or retriggering on scroll.
export const scenes = {
  winter:   {felt:.44, bass:.42, bow:.89, pick:0, chip:0, glass:.8},
  cafe:     {felt:1, bass:.82, bow:.23, pick:.56, chip:0, glass:.53},
  opening:  {felt:1, bass:.86, bow:.74, pick:.08, chip:0, glass:.32},
  workshop: {felt:.9, bass:1, bow:.54, pick:1, chip:0, glass:.08},
  keys:     {felt:.76, bass:.93, bow:.54, pick:.66, chip:1, glass:.2},
  summit:   {felt:.96, bass:1, bow:1, pick:.42, chip:0, glass:.55},
  water:    {felt:.76, bass:.7, bow:.94, pick:0, chip:0, glass:1},
  duet:     {felt:0, bass:.18, bow:.24, pick:0, chip:0, glass:0},
  paper:    {felt:1, bass:.68, bow:.44, pick:.2, chip:0, glass:.2},
  flight:   {felt:.84, bass:.85, bow:1, pick:.28, chip:0, glass:.92},
};
// 街灯小夜曲 / A Table for One. The same pulse but new harmony every bar.
// Four answering couplets: high on the second pass, then an empty last bar.
const serenade = [
  ['G6','A',  'B4 - D5 E5 - D5  C#5 - - A4 - -'],
  ['F','Bm',  'A4 - F#4 - E4 -  F#4 - B4 - - A4'],
  ['Em','S',  'G4 - E4 B4 - -   A4 - G4 E4 - -'],
  ['Am','D',  'F#4 - - A4 - E4  D4 - - - - A4'],
  ['G','A',   'B4 - D5 E5 - D5  E5 - - A5 - G5'],
  ['F','B',   'F#5 - - E5 - C#5 D5 - B4 - A4 -'],
  ['Em','A',  'G4 - B4 E5 - D5  C#5 - A4 E4 - -'],
  ['D','D5',  'F#4 - A4 D5 - -  - - - - - -'],
];
export function cafeNotes(index){
  const [a,b,line]=serenade[index%serenade.length],events=[];
  function put(part,step,note,level,length){
    events.push({part,at:step*eighth,hz:pitch(note),level,duration:length*eighth});
  }
  for(const [i,id] of [a,b].entries()){
    const [root,fifth,low,high]=chords[id].split(' '),t=i*6;
    put('bass',t,root,.74,5.5);put('felt',t+1.04,fifth,.41,4);
    put('felt',t+2,low,.44,3);put('pick',t+3.03,high,.59,3);
    if(index%2||i)put('glass',t+4.96,low.replace('3','5'),.34,5);
  }
  line.split(/\s+/).forEach((note,i)=>{
    if(note!=='-')put('felt',i+(i%3===2?.052:0),note,touch[i]*.95,4.7);
  });
  return events;
}
