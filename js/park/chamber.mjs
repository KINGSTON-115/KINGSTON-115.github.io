import {islandVoices} from './island-voices.mjs';

// Shared notation for the islands and paintings. An explicit bass line, not a
// chord-symbol-to-triad algorithm. Each column can be played as its own line.
const harmony={
  Ep:[40,47,52,59,64], EG6:[40,47,55,59,64], GD:[38,43,50,59,62],
  G2:[43,50,57,59,64], Am9:[33,45,52,59,60],
  Dp:[38,45,50,57,64], Bp:[35,42,47,54,62],
  Kd:[38,45,50,57,63], Kg:[31,43,50,58,62], Ka:[33,45,52,58,62],
  F6:[41,48,55,57,62], Ebs:[39,46,53,58,62], Bb6:[34,41,50,55,62],
  D:[38,45,54,59,64], DF:[42,45,50,57,64], DA:[45,50,54,59,62],
  Ds:[38,45,55,60,64], D7:[38,45,54,60,64], D5:[38,45,50,57,62],
  G:[43,50,55,59,64], GB:[35,43,50,57,62], GM:[43,50,54,59,62],
  G7:[43,50,53,59,62], Gs:[43,50,55,60,65], G5:[43,50,55,62,67],
  Em:[40,47,55,62,66], E:[40,47,56,61,66], Es:[40,47,54,57,62],
  E7:[40,47,56,62,64], EG:[44,47,52,59,64], Em7:[40,47,55,59,62],
  EA:[40,47,55,61,66], Bm:[35,42,50,57,62], B:[35,42,51,57,63],
  C:[36,43,52,57,62], CM:[36,43,52,59,64], CE:[40,43,48,55,60],
  Cs:[36,43,53,58,62], C7:[36,43,52,58,62],
  F:[41,48,53,57,64], FA:[45,48,53,60,65], F7:[41,48,51,57,60],
  Fs:[41,48,55,58,63], Fm:[41,48,56,60,63], Dm:[38,45,53,60,64],
  Fsm:[42,49,52,57,61],
  A:[33,45,52,57,61], AC:[37,45,52,57,64],
  A7:[33,45,52,55,61], As:[33,45,52,59,62], Am:[33,45,52,55,60],
  AE:[40,45,52,57,61], Csm:[37,44,52,59,64],
  Bb:[34,41,50,57,62], BD:[38,46,53,58,65], BF:[41,46,50,58,62],
  Gm:[43,50,53,58,62], Gm6:[43,50,55,58,64], Eb:[39,46,55,60,65],
  Ab:[32,44,51,60,63], Cm:[36,43,51,58,62], CGm:[43,48,51,58,63],
};
const tune=(midi)=>440*2**((midi-69)/12);
const space={marimba:-.44,kalimba:.49,vibes:.2,pan:.42,celesta:.31,rhodes:-.14,harp:-.36,
  nylon:-.25,zheng:.34,pizz:-.13,block:.43,brush:-.42,drum:0,ping:.16,flute:.07,xiao:-.14,
  qin:-.27,yangqin:.31,koto:-.38,taiko:0,mandolin:.37,dizi:-.12,sheng:.32,erhu:.1,
  shakuhachi:.15,oboe:-.11,fiddle:.14,cornet:.16,harmonica:-.16,crystal:.26,
  clarinet:-.13,horn:.22,cello:-.25,viola:.32,accordion:-.1};

// One character per subdivision; capitals start at C4, lower case at C5.
// A comma lowers an octave, '-' holds, '.' takes a breath. Accidentals in
// the signature carry; ! cancels one for a single note, # and ~ are local.
function readLine(text,signature){
  const line=[];
  for(const token of text.match(/[,!#~]*[a-gA-G]|[^\s]/g)??[]){
    if(!/^[,!#~]*[a-gA-G]$|^[.-]$/.test(token))throw new Error('Unknown note '+token);
    if(token==='.'||token==='-'){line.push(token);continue;}
    const letter=token.at(-1),name=letter.toUpperCase();
    const alter=token.includes('!')?0:token.includes('#')?1:token.includes('~')?-1:
      signature.includes(name)?(signature[0]==='~'?-1:1):0;
    line.push((letter===name?60:72)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name]+alter-(token.includes(',')?12:0));
  }
  return line;
}

// Schedule one written bar, never one frame. Dynamics, ornaments and the
// alternate orchestration are deterministic, including on the second lap.
export function movement(id,{steps,rate,signature='',swing=0,trim=1,mix,variants={},chords,melody,write,accent}){
  const beat=60/rate,rows=melody.split('|').map(s=>readLine(s,signature));
  const changes=chords.trim().split(/[\s|]+/).map((name,i)=>{
    if(!Object.hasOwn(harmony,name))throw new Error(`${id} bar ${i+1}: unknown chord ${name}`);
    return harmony[name];
  });
  const length=rows.length;
  if(changes.length!==length)throw new Error(`${id}: ${changes.length} chords for ${length} bars`);
  rows.forEach((row,i)=>{
    if(row.length!==steps)throw new Error(`${id} bar ${i+1}: ${row.length} steps, expected ${steps}`);
  });
  const mixes={[id]:mix};
  for(const [k,v] of Object.entries(variants))mixes[id+'-'+k]={...mix,...v};
  function notes(index,gesture=false){
    const i=index%length,lap=Math.floor(index/length)%2,b=i%8,section=Math.floor(i/8);
    const chord=changes[i],line=rows[i],list=[];
    const dynamic=trim*[.91,.98,1,.88,.96,1.04,.97,.84][b];
    function put(part,at,pitch,ticks,level=1,pan=space[part]??0,bend=0){
      const delay=Math.floor(at)%2?swing:0;
      list.push({part,at:(at+delay)*beat,hz:tune(pitch),duration:ticks*beat,level:level*dynamic,pan,bend});
    }
    function sing(part,level=1,{oct=0,pan,delay=0,tail=0,gate=.93,bend=0,only=()=>true}={}){
      line.forEach((p,n)=>{
        if(typeof p!=='number'||!only(n))return;
        let l=1;while(line[n+l]==='-')l++;
        const accent=n===0?1.05:l>=3?1:n%2?.82:.94;
        put(part,n+delay,p+oct*12,(l-(l%2&&n%2?swing:0))*gate+tail,level*accent,pan,l>1?bend:0);
      });
    }
    // Columns 0..4 use the written voicing; 5..9 are its octave.
    function figure(part,pattern,ring,level,pan){
      for(const [at,col,gain=1] of pattern)put(part,at,chord[col%5]+12*Math.floor(col/5),ring,level*gain,pan);
    }
    if(gesture)accent?.(put,chord);
    else write({i,b,section,lap,chord,line,put,sing,figure});
    return list;
  }
  return {id,mixes,length,fade:.22,response:id==='piano'?.085:.32,phrase:steps*beat,notes,voices:islandVoices,
    accent:accent?i=>notes(i,true):undefined,steps,rows,changes};
}
