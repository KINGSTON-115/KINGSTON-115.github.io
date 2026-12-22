import {islandVoices} from './island-voices.mjs';

// Ten Islands / 十岛来信. The bottom line is deliberately voiced, not a
// chord-symbol-to-triad algorithm. Each column can be played as its own line.
const harmony={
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
  clarinet:-.13,horn:.22,cello:-.25,viola:.32,accordion:-.1};

// One character per subdivision; capitals start at C4, lower case at C5.
// A comma lowers an octave, '-' holds, '.' takes a breath. Accidentals in
// the signature carry; ! cancels one for a single note, # and ~ are local.
function readLine(text,signature){
  const line=[];
  for(const token of text.match(/[,!#~]*[a-gA-G]|[.\-]/g)){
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
function movement(id,{steps,rate,signature='',swing=0,trim=1,mix,variants={},chords,melody,write,accent}){
  const beat=60/rate,rows=melody.split('|').map(s=>readLine(s,signature));
  const changes=chords.trim().split(/[\s|]+/).map(c=>harmony[c]);
  const length=rows.length;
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

// 01 · 过零之后 / After Zero — D, 4/4, quarter = 76.
// A leap over the centre line, a smaller rebound, then stepwise settling.
// In the middle eight the cello carries the whole thought below the axis.
const signal=movement('signal',{
  steps:8,rate:152,trim:1.06,signature:'FC',
  mix:{rhodes:1,cello:.93,vibes:.81,bass:.8,brush:.42},
  variants:{brake:{vibes:.36,cello:1.08},still:{vibes:.055,cello:1.12,rhodes:.84,brush:.16}},
  chords:`D Bm G As DF G Em A7 | Bm Fsm G D Em DF G As |
          Bm DF Em Bm G DF Em A | D AC Bm A G Em As D5`,
  melody:`D-d-F-A-|B--AF-E-|G-D-E---|.A-B-A--|F-e-c-B-|A--GF-D-|E-B-A-FE|C---.,A-C|
          D-FB--d-|c-A-F---|.G-Bd-e-|a---f-e-|d-BG--E-|.F-A-c-d|B---AGF-|E--D----|
          B--d-BA-|F---A-F-|E-G-B--A|F--E-D--|G-B-d-e-|A---F-ED|E--BAG-F|E----.,AC|
          D-d-F-A-|E--c-BA-|D-FB--A-|C---E-A-|B-d-AGF-|E--GF-E-|D-E-D--E|D----...`,
  write({b,section:s,lap,chord:c,put,sing,figure}){
    const quiet=s===2;
    sing(quiet?'cello':'rhodes',quiet?.98:.96,{oct:quiet?-1:0,tail:quiet?0:3,pan:-.12});
    sing('vibes',quiet?.36:.62,{only:n=>n<7,delay:.74,tail:2.5,oct:s===1?-1:0,pan:.52});
    put('bass',0,c[0],b===7?6:9,.87);
    if(!quiet){
      put('cello',b%2?1.87:.12,c[b%2?2:1],b%2?4.7:6,.57,-.4);
      if(b===2||b===5)put('cello',6,c[2],1.77,.5);
    }
    if(b!==7)figure('rhodes',quiet?[[.08,3],[3,4],[5.96,2]]:lap?[[1,1],[3,3],[6,2]]:[[.09,2],[4.03,3]],5,.44,.31);
    if(s===1||s===3)put('brush',b%2?6:2,91,1,.45);
  },
});

// 02 · 铜箔间的萤火 / Fireflies in Copper — E dorian, 5/8.
// Two interlocking combs. 3+2 becomes 2+3; a third line walks between
// the teeth and a low pizzicato marks the fourth layer of the board.
const pcb=movement('pcb',{
  steps:5,rate:158,trim:1.21,signature:'FC',
  mix:{marimba:1,kalimba:.63,pizz:.78,viola:.11,block:.48},
  variants:{open:{kalimba:1,viola:.88,marimba:.86,pizz:.99}},
  chords:`EA EA G A EA Bm A Em  Bm G A EA GM DF Bm B
          Em G D A EA Fsm Bm B  G D A Bm GM EA A Em
          EA A G D Bm A EA Em7`,
  melody:`E.B-G|.F.E-|G.D-B|.C-E.|E-GAB|F-.D.|C-E-A|G-...|
          B.d-F|G-.BA|c.E-A|B--G.|D.FGA|F-AD.|BF-B.|#D--.B|
          e--dB|GAB.d|A--FE|C-E.A|B-GEC|A-C.F|B-.dB|#D-F.B|
          G-.AB|d-A.F|E-A-c|B-F.D|.B.AG|E-B.c|E--AC|B--..|
          E.B-G|A.C-E|G.D-B|F-D.A|B-FD.|C-E-A|G-F.E|E--..`,
  write({b,section:s,i,lap,chord:c,put,sing}){
    const split=s===1||s===3?2:3;
    sing(i%2!==lap?'kalimba':'marimba',1,{tail:2.6});
    const other=i%2!==lap?'marimba':'kalimba';
    put(other,1.04,c[2]+12,3,.67);
    if(b!==7)put(other,split+.06,c[i%2?4:3],3.4,.61);
    put('pizz',0,c[0]+(i%4===2?12:0),4.6,.99);
    if(b%4!==3)put('pizz',split,c[1],2.7,.65);
    put('viola',.015,c[i%2?2:3],split+.4,.69,.16);
    if(b!==7)put('viola',split,c[i%2?3:4],4.77-split,.48,.1);
    if(s>0&&b!==7)put('block',split-.5,76,.74,.43);
  },
});

// 03 · 云端借阅证 / A Library in the Clouds — F, 4/4, laid-back eighths.
// Clarinet reads a question, guitar answers the rests. The second reader
// only joins the desk once a local knowledge entry has been written.
const knowledge=movement('knowledge',{
  steps:8,rate:144,signature:'~B',swing:.21,
  mix:{clarinet:.98,nylon:1,pizz:.96,brush:.73,vibes:.2},
  variants:{ink:{vibes:.93,nylon:.83},blank:{vibes:0,brush:.36}},
  chords:`F Dm Gm C7 FA Bb Gm C7   Am Dm Bb F Gm Dm Gm6 Cs
          Bb C7 Am Dm Gm FA Bb C7   F Dm Gm C7 Bb Gm6 C7 F`,
  melody:`.C-F-AG-|E--D...C|D-F.A-G-|E---..CD|F-A-c--A|G-FD...F|.B-AG-FD|E--...C-|
          .E-c-B-A|F--.E-D-|D-F-B--d|c---.A-G|G--.D-F-|.A-F-D-E|F-E-D--C|C---....|
          d--c-B-A|G--E.F-G|A-E-.C-E|F---A--c|B--AG--D|C--.F-A-|B-d-c-BA|G---..C-|
          F--.A-G-|E-D-,A-C-|D--F-G-A|c-B-G-E-|F-D-.B-A|G--E.D-C|.G-F-E-C|F----...`,
  write({i,b,section:s,lap,chord:c,put,sing,figure}){
    const solo=s===2;
    sing(solo?'nylon':'clarinet',solo?1:.95,{tail:solo?3:0,pan:-.09});
    put('pizz',0,c[0],5.9,.96);
    if(b!==7)put('pizz',4,c[1],4.4,.78);
    if(b%4===2)put('pizz',7,c[2],2.4,.52);
    if(solo){
      put('clarinet',.04,c[2],3,.69,.32);put('clarinet',3.98,c[3],b===7?2:3.7,.67,.31);
    }else{
      const pickup=b%2?4:1;
      for(let j=0;j<3;j++)put('nylon',pickup+j*.067,c[2+j],5-j*.18,.54,.38);
      if(b!==7)figure('nylon',lap?[[3,1],[5,3],[6,4]]:[[3,2],[5,4]],3.4,.47,.37);
    }
    figure('vibes',i%2?[[3.04,7],[5,8],[6,9]]:[[1,8],[4,7]],5,.64,.48);
    if(s!==0||b>2){put('brush',2.05,89,1.26,.68);if(b!==7)put('brush',6.05,86,1.64,.55);}
    if(b===3)put('brush',7.18,80,.53,.38);
  },
  accent(put,c){put('vibes',0,c[3]+12,5,.83);put('vibes',.56,c[4]+12,5,.65);},
});

// 04 · 第十三扇窗 / The Thirteenth Window — B flat, 3/4.
// Three twelve-bar turns of the dial. The clockwork is distributed in
// stereo; moving the sun swaps the near music box for a distant accordion.
const clock=movement('clock',{
  steps:6,rate:174,trim:1.22,signature:'~BE',
  mix:{celesta:1,accordion:.36,pizz:.89,block:.43,felt:.61},
  variants:{day:{celesta:.46,accordion:1,pizz:.88,felt:.8}},
  chords:`Bb BD Eb F7 Gm Dm Cm F7 Eb BD Fs F7
          Gm Dm Eb Bb Cm Gm Ab F7 Gm Cm Fs F7
          Bb Dm Eb F7 Gm BF Cm F7 Eb BD F7 Bb`,
  melody:`F-B-d-|c--BA-|G--FBG|A---.F|B-d-g-|f--dc-|e-d-cG|A--.FA|B-G-E-|F-D-B-|G-c-B-|A---..|
          d---gf|d-A-F-|G-B-e-|d--.FB|c-e-dc|B--AG-|c-B-~AG|A--CF-|D-G-B-|E-G-c-|F--GF-|A---.F|
          B-d-f-|c--AF-|B-e-dB|c-A-F-|G-B-d-|F--.DB|c--e-d|c-A-FG|B-G-E-|D-F-B-|c-.BA-|B----.`,
  write({i,lap,chord:c,put,sing}){
    const pos=i%12,answer=pos>7;
    sing('celesta',answer?.83:.95,{tail:3.6,oct:lap&&pos<4?-1:0});
    sing('accordion',.93,{oct:-1,delay:.04,pan:-.21});
    put('pizz',0,c[0],5,.97);
    if(pos!==11)for(const at of [2,4]){
      put('felt',at+.03,c[at===4?3:2],4,.44,-.32);
      put('felt',at+.085,c[at===4?4:3],3.4,.31,.24);
    }
    for(let k=0;k<3;k++){
      const tick=(3*i+k)%12;
      put('block',2*k,tick===0?86:tick%2?80:77,.51,tick===0?.7:.39,.55*Math.sin(tick*Math.PI/6));
    }
    if(pos===11)put('celesta',3,c[3]+12,4,.5,-.48);
  },
});

// 05 · 借一段上升气流 / Borrowed Lift — A, broad 12/8.
// The horn takes two bars to lift the horizon; the flute peels away from
// its octave at the crest. The harp crosses the barline in groups of four.
const drone=movement('drone',{
  steps:12,rate:186,signature:'FCG',
  mix:{horn:1,flute:.44,harp:.88,bow:.78,bass:.89,drum:.61},
  variants:{sky:{horn:.71,flute:1,harp:1.08,bow:1.04,drum:.8}},
  chords:`A AE Fsm D Bm A Es E   Fsm E D AC Bm Fsm D E7
          D E Csm Fsm Bm D Es E   A EG Fsm D Bm AE E A`,
  melody:`E--A----B-c-|e-----c--B--|A--c-e--f---|e--d----..A-|B--d--f--e-d|c----A---E--|B--A--F--E--|E-------....|
          C--F--A--B-c|B--E----.G-A|F--D--A--FE-|E---C---,B--,A|D--F--B--A-F|C----A---G-F|E--F--A--d--|B------.cde-|
          f-----e----d|B--G-----E--|E--G--B--c--|A-----F--EC-|D--F--A--B--|d----c-B--A-|B---A--F--E-|E--------...|
          A---B-c--e--|B----G---E--|F--A--c--B-A|F---E-D-----|D--E-F--B--A|C--E--A---c-|B--G--E--B--|A-------....`,
  write({b,section:s,lap,chord:c,put,sing,figure}){
    const crest=s===2;
    sing('horn',crest?.94:.91,{oct:-1,pan:.11,gate:.985});
    sing('flute',.95,{only:n=>n<8||crest,delay:.13,pan:-.22});
    if(!crest&&b!==7)put('flute',9.04,c[4]+12,2.8,.64,-.36);
    put('bass',0,c[0],13,.91);
    if(b!==7)put('bow',.2,c[2],13,.76,.38);
    if(s>0)put('bow',.11,c[1],12,.85,-.39);
    const pattern=lap||s===1?[[0,1],[1,2],[2,4],[4,3],[5,4],[7,7],[8,4],[10,2]]:
      [[0,1],[1,2],[2,3],[4,4],[5,3],[6,2],[8,3],[9,4],[10,7]];
    figure('harp',b===7?pattern.slice(0,4):pattern,5.7,.58);
    if(b===7||crest)put('drum',b===7?9:0,39,2.8,.78);
    if(crest)put('drum',7.5,46,1.44,.48);
  },
  accent(put,c){[1,2,3,4,7,8,9].forEach((n,j)=>put('harp',j*.32,c[n%5]+(n>4?12:0),5,.8-j*.045,.12*j-.39));},
});

// 06 · 田垄上的切分音 / Row by Row — G mixolydian, 4/4.
// A nylon-string syncopation over a 3+3+2 harvest dance. Accelerating the
// scanner brings out the wooden sixteenth-note answers, not a faster loop.
const laser=movement('laser',{
  steps:16,rate:368,trim:1.16,
  mix:{nylon:1,marimba:.71,pizz:.96,drum:.77,brush:.56,block:.17,flute:.66},
  variants:{fast:{marimba:.95,block:.89,nylon:.9,brush:.84}},
  chords:`G7 F C G7 G7 Dm C G7   Am C G7 Dm F C Gs G7
          Dm Am C G7 F CE Dm Gs   G7 F CE G7 Am C Gs G5`,
  melody:`G--B.d--..c-B-G-|.A--F-.C..D-F---|E--G..A-G--E.D--|,B-D..G--....D-F-|
          G--B.d--..f-d-B-|A--F..D-A---G---|.E-G..c--.A-G-E-|D--F.G--........|
          ..A-c--e...d-c-A|G-E...G--.c--B--|G--F-D..G---.B-d|f--d-A..F-------|
          A--c..d-c--A.G--|E--G-c..E--D.C--|D-G...A--.c-A-G-|F--D.G--........|
          D---F---A--c-d--|e----d-cA---E---|G--E-C..D---E-G-|B---d--B.G------|
          .F-A.c--A---F-D-|E--G-c--e-d-c---|A--F-D...F--G-A-|D-----..G-------|
          G--B.d--..c-B-G-|.A--F-.C..G-A---|c--G..E-D--C.D--|,B-D..G--....G-B-|
          c--A.E--..G-A-c-|e--d-c..G--E.C--|D--G..c-A--F.D--|G-------........`,
  write({b,section:s,i,lap,chord:c,put,sing,figure}){
    sing(s===2?'flute':'nylon',s===2?1.19:1,{tail:s===2?0:3.1,pan:-.14});
    if(s!==2&&b%2)put('flute',b===7?7:10,c[3]+12,4.5,.71,.33);
    if(s===2)figure('nylon',[[1,1],[4,3],[7,4],[10,2],[14,3]],5,.62);
    const bare=b===7||s===2&&b<2;
    figure('pizz',bare?[[0,0],[6,1]]:[[0,0],[6,1,.77],[12,0,.84],[15,1,.42]],6,.94);
    figure('marimba',bare?[[3,3],[7,2]]:lap?[[2,3],[5,2],[8,4],[11,3],[14,1]]:
      [[2,2],[5,4],[9,3],[11,2],[14,4]],4.5,.66,.4);
    for(const at of bare?[0]:[0,6,12])put('drum',at,at===6?48:38,3,at===0?.85:.54);
    if(!bare)for(const at of [4,10,14])put('brush',at,86,1.8,.61);
    for(const at of i%2?[1,3,7,11,13]:[1,5,7,9,13,15])put('block',at,at%4===1?76:82,.85,.55,.52-at*.067);
  },
});

// 07 · 水下第七盏星 / The Seventh Light Below — C minor, 6/8.
// Chalumeau register. Two low breaths to a bar, then three handpan strokes
// against the rocking metre. A sounding returns from the far bank twice.
const ship=movement('ship',{
  steps:6,rate:123,signature:'~BEA',
  mix:{clarinet:1,pan:1,cello:.86,harp:.65,ping:.86,bass:.79},
  chords:`Cm Ab Eb Gm Fm Cm Gm Cm   Eb Bb Fm Cm Ab Eb Gm G7
          Fm Eb Ab Gm Fm Cm Gs G7   Cm Ab Eb Bb Fm CGm G7 Cm`,
  melody:`G--c-d|e-d-c-|B--G-F|D---..|F-G-A-|G-E-D-|,B-D-F-|E---..|
          G-B-e-|d--B-A|G-F--C|E-D-C-|,A-C-E-|G--FE-|D-F-B-|!B----.|
          A--GF-|G-B-e-|c---BA|G-F-D-|F-A-c-|G---ED|C-D-F-|D---..|
          G--c-d|e---c-|B-G-F-|D-F-B-|A-c-GF|E--D-C|,!B-D--G|C----.`,
  write({b,section:s,lap,chord:c,put,sing,figure}){
    sing(s===2?'cello':'clarinet',.99,{oct:-1,gate:.98,pan:-.19});
    if(s===2)put('clarinet',b%2?1.93:.06,c[2],b===7?2:3.38,.61,.16);
    else if(b%2===0||s===3)put('cello',.1,c[1],5.24,.65,.19);
    put('bass',0,c[0],6.8,.72);
    if(b!==7){
      figure('pan',s===2||lap?[[.02,2],[2,4,.87],[4,3,.77]]:[[1,3],[3,4,.75],[5,2,.4]],5,.68);
      figure('harp',b%2?[[.06,2],[2,3],[4,4]]:[[.06,1],[2,2],[4,3]],5.5,.62);
    }
    if(b===3||b===7)put('ping',3.45,c[4]+12,3.94,.42,-.46);
  },
  accent(put,c){
    const tone=c[4]+12;
    put('ping',0,tone,2.4,1,.02);put('ping',1.42,tone,2.9,.53,-.63);
    put('ping',2.91,tone-12,4.1,.36,.61);
  },
});

// 08 · 经纬之间 / Warp and Weft — D pentatonic, 4/4.
// The xiao follows the long edge of a diamond. The plucked weft folds
// around its midpoint; four dyes expose different threads in the brocade.
const culture=movement('culture',{
  steps:8,rate:135,trim:1.12,signature:'F',
  mix:{xiao:.96,zheng:1,pick:.38,bow:.62,block:.35},
  variants:{gold:{zheng:1.24,xiao:.51,pick:.82},jade:{xiao:1.12,pick:.1,bow:1,zheng:.53},
    indigo:{pick:1.1,xiao:.67,bow:.48,block:.74}},
  chords:`D5 D Bm D5 G D5 As D5   Bm D DA Bm G D As D5
          G D5 Bm DA G D As D5   D5 Bm D DA G D5 As D5`,
  melody:`.D-EF--A|B--A-F-E|D-,B-D--E|A----...|B-d-B--A|F--ED--,B|,A-D-E--F|E-D--...|
          .F-AB--d|e--d-BA-|F-A-d--e|f----.ed|B-d-B--A|.F-ED-,B-|,A--D-E-A|D----...|
          B---d-B-|A-F-E--D|F--A-B-d|e--d-A--|B-A-F--E|D-E-F--A|B--AE--D|,A----...|
          .D-EF--A|B--d-BA-|F--ED--F|A--.d-e-|d-B-AF-E|D-,B-D--F|E--D-,A-,B|D----...`,
  write({i,b,section:s,lap,chord:c,put,sing}){
    const exchange=s===1||(lap&&s===3);
    sing(exchange?'zheng':'xiao',.94,{tail:exchange?3:0,bend:exchange?64:0,pan:exchange?.1:-.14});
    put('bow',0,c[0]+12,9,.83,-.3);
    // A brief yao-zhi tremolo at the top of the woven diamond.
    if(exchange&&b===3)for(let k=1;k<=6;k++)put('zheng',k*.29,78,2.9,.42-k*.035,.18);
    if(exchange)put('xiao',b%2?.18:2.07,c[3],b===7?2:4.48,.68,-.34);
    const thread=[[1,2,3,4],[1,3,4,7],[2,3,4,8],[0,1,2,3]][b%4];
    const motif=[...thread,...thread.slice().reverse()];
    for(let j=0;j<8;j++){
      const col=motif[j],pitch=c[col%5]+(col>4?12:0);
      if(b===7&&j>2)break;
      if(j!==4&&(!exchange||j%2===0))put('zheng',j+.02,pitch,5.7,j===0?.85:j===3?.66:.47,.38,j===3&&i%2?77:0);
      if(j===1||j===4||j===6)put('pick',j+.12,pitch+12,2.84,.81,-.46);
    }
    if(b!==7){put('block',0,72,.64,.41);put('block',s===2?3:4,79,.54,.35,-.39);}
  },
});

// 09 · 空着的第八键 / The Eighth Key — C, swung 4/4. No black keys.
// The square wave and electric piano trade two-bar solos, then swap hands
// on the repeat. Let the player take their place without losing the bass.
const piano=movement('piano',{
  steps:8,rate:196,swing:.27,
  mix:{chip:1.12,rhodes:.92,pizz:1,brush:.91,kalimba:.73},
  variants:{duet:{chip:.09,rhodes:.28,pizz:.68,brush:.44,kalimba:.08}},
  chords:`C Am Dm G7 Em7 Am Dm G7   C CE F G7 Am Dm Gs G7
          F Em7 Dm C Am F Dm G7   C Am Dm G7 Em7 Am Dm G7
          F CE Dm G7 C F G7 C`,
  melody:`.E-G.AGc|B-A--.E-|.F-AD-FG|B--A.G--|.G-Be-dB|c--AGE--|D-F-A.GE|D--...CD|
          E-.G-c-B|.G-ED-C-|.A-cA-FE|D-.GB-d-|e-c-.A-G|F--D.E-F|G-AG.c-A|G---..E-|
          A--.c--A|G-E-.D-E|F--.A-GF|E--D.C--|,A-C-E--G|A-.G.F-E|D-EF.A-c|B----.GD|
          .E-G.AGc|B-A--.G-|.F-A.d-c|B-GD.G--|.G-Be-g-|e-cA.G-E|F-AD.E-F|G--..GAB|
          c---.A-F|E-G-.c-G|A-FD.E-F|G--B.G-D|E--.G--E|F-Ac.G-F|D-GB.A-G|C----...`,
  write({i,b,section:s,lap,chord:c,put,sing,figure}){
    const chip=(Math.floor(i/2)+lap)%2===0;
    sing(chip?'chip':'rhodes',chip?1.25:.97,{gate:chip?1.24:.91,tail:chip?.68:3.3,pan:chip?.23:-.11});
    if(chip)figure('rhodes',b===7?[[1,2]]:[[1,2],[1.06,4],[4,3],[6,2]],4,.52,-.33);
    else figure('chip',b===7?[[0,1]]:[[.02,2],[3,1],[5,3]],1.53,.91,.27);
    const walk=s===2?[[0,0],[2,1],[4,2],[6,1]]:[[0,0],[4,1],[6,2,.61]];
    figure('pizz',b===7?walk.slice(0,2):walk,4.7,.91);
    if(i%2&&b!==7)figure('kalimba',[[2,7],[3,8],[5,7]],3.3,.7,-.51);
    if(s!==2||b>3)for(const at of [2,6])put('brush',at,91,1.61,.69);
    if(b===6)put('brush',7,95,.65,.54,.45);
  },
});

// 10 · 信的背面是天空 / Sky on the Reverse — G, 6/4.
// 3+3 in the left hand opens out to 2+2+2. The last verse borrows the
// opening island's wide leap, now unfolded in the opposite direction.
const web=movement('web',{
  steps:12,rate:171,signature:'F',
  mix:{felt:.94,viola:1,harp:.78,horn:.8,flute:.83,bass:.87,glass:.5},
  chords:`G GB C D7 Em Bm C Ds   CM G Am Bm C Em Am D7
          Em D C GB Am Em C Ds   G D Em Bm CM Am Ds G5`,
  melody:`.D-G---B-A-G|D----.G--AD-|E-G-c---B--G|A----F--E-D-|E--G-B--d--e|d---B--A-F--|G--E-D--C--E|D-------..,B-|
          C--E-G---A-B|d----B--G---|A--c-B--A-G-|F--A-d--F---|E--G-c--e--d|B---G--.BAG-|E-A-c---BA-G|F-------..D-|
          B---e---d--B|A--d-c--A--F|G--c-e--d-c-|B-----G--D--|E---A--c-B-A|G--B-e--B---|c--G-E--G--A|D--------...|
          d-D-B--G-A-B|A---F-D--E-F|G--B-e--d-B-|F--d-B--A-F-|E-G-c--B-A-G|E--C-A--G-E-|D--G--A--F--|G-------....`,
  write({b,section:s,lap,chord:c,put,sing,figure}){
    const high=s===2;
    sing(high?'flute':s===1?'viola':'felt',high?1.07:.94,{tail:s===0||s===3?4.6:0,pan:.04});
    put('bass',0,c[0],12.7,.82);
    if(s!==1){
      put('viola',.21,c[2],5.57,.55,.39);
      if(b!==7)put('viola',6.03,c[3],5.18,.58,.43);
    }
    if(s===1||s===2||s===3&&b<5)put('horn',.18,c[1],b===7?5.88:10.55,.71,-.37);
    if(!high&&b%2&&b!==7)put('flute',7.94,c[4]+12,3.76,.48,-.4);
    const pattern=high||lap?[[0,1],[2,3],[4,4],[6,7],[8,4],[10,3]]:
      [[0,1],[1,2],[2,3],[4,4],[6,2],[7,3],[8,4],[10,7]];
    figure('harp',b===7?pattern.slice(0,3):pattern,5.8,.61,-.42);
    if(s===1||high)figure('felt',[[.06,2],[3,3],[6.07,4],[9,3]],5.6,.43,.31);
    if(b%4===0||b===6)put('glass',8.03,c[3]+12,6,.69,.46);
  },
  accent(put,c){
    [1,2,3,4,7,8,9,8].forEach((n,j)=>put('harp',j*(.23+.02*j),c[n%5]+(n>4?12:0),6,.88-j*.037,-.68+j*.17));
    put('glass',3.18,c[4]+12,8,.94,.69);
  },
});

export const islandScores=[signal,pcb,knowledge,clock,drone,laser,ship,culture,piano,web];

// The suffix is a fader position, never a new playhead. Sonar, paper planes
// and take-off have a separate one-shot answer on the live audio clock.
export function islandCue(id,s,now){
  switch(id){
    case 'signal':return s.kd>=2.8?'signal-still':s.kd>=1.25?'signal-brake':id;
    case 'pcb':return s.spread?'pcb-open':id;
    case 'knowledge':return s.entry?'knowledge-ink':s.entry===''?'knowledge-blank':id;
    case 'clock':return s.sky.hour>=6&&s.sky.hour<18?'clock-day':id;
    case 'drone':return s.fly?'drone-sky':id;
    case 'laser':return s.fast?'laser-fast':id;
    case 'culture':return [id,'culture-gold','culture-jade','culture-indigo'][s.dye]??id;
    case 'piano':return now<s.soloUntil?'piano-duet':id;
    default:return id;
  }
}
