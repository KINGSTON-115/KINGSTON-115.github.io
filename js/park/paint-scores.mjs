import {movement} from './chamber.mjs';
import {legSize} from './course.mjs';
import {aboard} from './tideway.mjs';

// Painted Wind / 画外来风. The gallery closes the cycle by developing the
// opening spiral E–B–F♯–G in the relative major, now in four rather than nine.
// I · 星旋未眠 — three overlapping turns in 9/8, with the second displaced
// one eighth. In flight the glass line is heard from above the woodwinds.
const night=movement('night',{
  steps:9,rate:174,signature:'F',
  mix:{clarinet:1,crystal:.32,harp:.9,viola:.8,flute:.53,bass:.67},
  variants:{air:{crystal:1.1,flute:1,clarinet:.65,viola:.44,bass:.32}},
  chords:`Em CM G D GB Am9 Em B  G D Em CM Am G2 As B
          CM Em Am9 GD G2 D7 CM B  Em CM G D Am9 Bm Em7 Ep`,
  melody:`E--B-FG--|.E-G--B--|d--BA-G--|F--.A-d--|B--D--A-G|E--G-Bc--|B-GF--E--|#D----..,B-|
          G--d-AB--|.A-F--D--|E-Bd--e--|G---B-c--|A--.G-E--|D--GB-d--|A-FE--D--|#D----.EF-|
          G--E-.G-B|e--d-BG--|c--B--A--|B---.AG-D|A--G-Bd--|c--.A-F--|E-Gc--B--|F----.#D--|
          E--B-FG--|c--B-GE--|D-GA--B--|A--.F-D--|E--G-Bc--|d--B-AF--|G-FE--,B--|E-----...`,
  write({section:s,b,lap,chord:c,sing,put,figure}){
    const turn=s===2||(lap&&s===1);
    sing(turn?'flute':'clarinet',.97,{gate:.96});
    sing('crystal',.74,{only:n=>n<5,delay:3,oct:s===1?0:1,gate:.8,pan:.47});
    put('bass',0,c[0],9,.76);
    put('viola',b%2?1:.03,c[b%2?3:2],b===7?4:6.6,.62);
    if(!turn&&b!==7)put('flute',6.12,c[3]+12,2.5,.62,.25);
    if(turn)put('clarinet',2.86,c[3],4.9,.56);
    if(b!==7)figure('harp',lap?[[0,1],[2,3],[3,4],[5,8],[7,4],[8,2]]:
      [[0,0],[1,2],[2,4],[4,3],[5,7],[6,8,.76],[8,4]],5,.56);
    else figure('harp',[[0,1],[.34,2],[.71,3]],6,.62);
  },
});

// II · 山有回音 — the qin's pressed string reaches for the note that the
// xiao holds across the water. The boat brings out the second, distant bank.
const jade=movement('jade',{
  steps:8,rate:109,signature:'FC',trim:1.06,
  mix:{qin:1.05,xiao:.94,zheng:.41,sheng:.44,pizz:.55},
  variants:{boat:{qin:.78,zheng:1,sheng:.83,pizz:.24}},
  chords:`D5 GD Dp Bp G5 As D5 Dp  Bp As GD Dp Em7 G5 As D5  Dp Bp G5 As GD D5 As D5`,
  melody:`D---.A-B|G---D-..|.E-D-,B--|,A----...|,B-DG--A-|B--A-E--|D--.,A-,B-|D----...|
          B---.d-B|A-E--.,B-|D-G-A-B-|d---A-..|e-dB--G-|A--G-D--|.E-,B-,A--|,D-----..|
          D--.A-B-|d---B--A|G-D-,B-D-|E---.,A--|,B--DG-A-|D---,A-,B-|.A-E--,B-|D-----..`,
  write({section:s,b,lap,chord:c,sing,put,figure}){
    const wind=s===1||b===4||lap&&b<2;
    sing(wind?'xiao':'qin',wind?.99:1.16,{oct:wind&&b===7?1:0,tail:wind?0:3.6,bend:wind?0:b%2?-37:65});
    if(wind)figure('qin',b===7?[[0,0]]:[[0,1],[2.15,2],[5.81,3]],5,.74);
    else if(b%2===0)put('xiao',3.25,c[3]+12,4.41,.75,.26);
    put('pizz',.04,c[0],5.1,.79);
    if(b!==3&&b!==7){
      put('sheng',1.7,c[2],5.46,.67);
      put('zheng',lap?2.4:3,c[3]+12,4.3,.88,.53,47);
      if(b%2)figure('zheng',[[5.92,4],[6.31,3],[7,2]],3.9,.64,.48);
    }
  },
});

// III · 一灯过虹桥 — paired sticks on the yangqin, a little ahead of
// the boatmen's 2/4. A lantern is an ascending answer in the current chord.
const bian=movement('bian',{
  steps:8,rate:208,signature:'F',trim:1.12,
  mix:{dizi:.91,yangqin:.94,sheng:.73,pizz:.9,block:.48,zheng:.68},
  chords:`G5 Dp Em7 G5 C G Dp G  Em7 G5 C Dp G Em7 D5 Dp
          C G Em7 Dp G5 Am G5 Dp  G Dp Em7 G5 C Dp G5 G`,
  melody:`G.ABd--B|A-D-.E-D|E-GEB-A-|G---.D-E|G-AG.E-D|B-G-ABd-|A-D.E-GA|G---..D.|
          B-dBe-d-|.B-AG-D-|E-G-A.GE|D--.E-DA|B-Gd--BA|G-EB--AG|A-D-.EG-|A---..AB|
          c--BA-GE|D-GB--d-|e-d-B.GE|A--.D-ED|G-AB.d-B|c-A-G-ED|.G-DB-AG|A---.D-E|
          G.ABd--B|A-ED.A-D|B-dBAG-E|D--.G-AB|c-BAG-ED|A--.ED,A-|,B-DG--A-|G----...`,
  write({section:s,b,lap,chord:c,sing,put,figure}){
    const hammers=s===1||lap&&s===3;
    sing(hammers?'yangqin':'dizi',1,{tail:hammers?2.5:0,gate:.82});
    if(hammers)put('dizi',b%2?1:4,c[3]+12,2.75,.71);
    else figure('yangqin',b===7?[[0,2],[.24,4]]:[[.04,2],[1.48,3],[2,4],[4,3],[5.58,2],[6,4]],3.3,.62);
    put('pizz',0,c[0],4.4,1.06);
    if(b!==7){
      put('pizz',4,c[1],3.86,.89);
      put('sheng',b%2?2:1,c[2],5.17,.76,-.34);
      if(s===2||b===6)put('sheng',2,c[3],4.85,.56,-.28);
      put('block',lap?3:2,79,.83,.63);
      if(b%2)put('block',6,74,.71,.49);
    }
  },
  accent(put,c){
    [c[2],c[3],c[4],c[3]+12,c[4]+12].forEach((p,i)=>put('zheng',i*.46,p,4.9,1.26-i*.09,-.65+.31*i,i===4?43:0));
    put('dizi',2.22,c[4]+12,2.87,.71,.58);
  },
});

// IV · 浪尖的朱印 — D E♭ G A B♭. The drums mark space, not a steady
// beat: the player supplies the moving downbeat by landing on a new pad.
const fuji=movement('fuji',{
  steps:8,rate:164,signature:'~BE',
  mix:{koto:1,shakuhachi:.97,taiko:.93,block:.7,viola:.34,flute:.14},
  variants:{ridge:{viola:.88,flute:.49},sun:{flute:1,viola:1.05,block:.12,taiko:.58},wind:{flute:.95,taiko:.31,block:.22}},
  chords:`D5 Kd Kg Ka D5 Kg Kd D5  Kg D5 Ka Kg Kd D5 Kg Ka
          D5 Kd Kg Ka Kg D5 Kd D5  Kg Ka D5 Kg Kd D5 Ka D5`,
  melody:`D-.E-D,A-|.D--AG--|B-A.G--D|E----...|D-.AD-AG|B--d-BG-|E-D.A--G|D---...,A|
          G.B-d--B|A-G.D--A|B--AE-D-|G---.DB-|A-GE--D-|.A-d--AG|B-A.G--D|E--.A---|
          d--A.G-A|E-D-.,A-D|G--B-d-B|A---..G-|B-d-BAG-|A--.D-,A-|E---D--E|D-----..|
          G-.B-dG-|A-B.A--G|D-.E-D,A-|,G----.D-|A-GE--D-|.A-d--AG|E--D-,A--|,D-----..`,
  write({section:s,b,lap,chord:c,sing,put,figure}){
    const reed=s===2||b%4===3||lap&&s===0;
    sing(reed?'shakuhachi':'koto',1.08,{oct:reed&&s===3&&b===7?1:0,tail:reed?0:3,bend:b%2?-61:77});
    if(reed)figure('koto',b===7?[[0,0],[.32,1]]:[[0,1],[2.92,2],[4,3],[6.5,4]],4.4,.75);
    else if(b%2)put('shakuhachi',.18,c[2]+12,4.52,.84);
    put('viola',.04,c[1]+12,7.7,.7);
    // A separate descant crests just after the second torii.
    const crest=[[69,74,70,69,67,62,63,62],[67,69,70,74,75,74,70,69],
      [74,75,79,81,82,81,75,74],[79,81,74,70,69,67,63,62]][s];
    put('flute',b%2?.12:4,crest[b],b%2?4.9:3.7,.84,.42);
    if(b%2===0)put('taiko',0,38,4,.76);
    if(b===3||b===6)put('taiko',5,45,2.61,.61);
    if(b!==7)put('block',lap?2.52:3,75,.78,.61);
  },
  accent(put,c){put('taiko',0,38,3.4,1.24);put('koto',.16,c[4],4,.97,.21,64);},
});
// V · 水面以下的花 — 6/8. In the central eight a second reed inverts
// the moving intervals of the oboe around the waterline of each bar.
const garden=movement('garden',{
  steps:6,rate:131,signature:'~BE',
  mix:{oboe:.95,clarinet:.37,harp:.94,viola:.72,cello:.81,crystal:.33},
  variants:{arch:{clarinet:.98,crystal:.89,oboe:.74,cello:.54}},
  chords:`Bb6 F6 Gm Ebs BD Cm F7 Bb  Eb Bb6 Cm F6 Gm BD Ebs F7
          Gm F6 Ebs BD Cm Gm F7 Fs  Bb6 F6 Gm Ebs Cm BF F7 Bb`,
  melody:`D--F-G|A--G.F|D-B-A-|G---..|F--.DB|G-E--D|C-.E-A|B----.|
          G--B-c|d-B-G-|E--G-B|A--.F-|B-d-c-|B--F-D|E-F-G-|A---..|
          B--AG-|A-F--D|G--B-A|F-D--.|E--GC-|D-B-G-|A--GE-|F----.|
          D--F-G|A--c-A|B-AG-D|G---.F|E-G-c-|d--B-F|A-GE-C|D----.`,
  write({section:s,b,lap,chord:c,line,sing,put,figure}){
    const shade=s===1&&lap;
    sing(shade?'clarinet':'oboe',1,{gate:.97});
    put('cello',0,c[0]+(b%4===2?0:12),5.87,.8,-.37);
    put('viola',b%2?.06:1.5,c[2],b%2?4.76:4.2,.61);
    figure('harp',b===7?[[0,0],[.19,2],[.37,4]]:lap?[[0,0],[1,2],[2,4],[3.5,8],[5,4]]:
      [[0,0],[1,1],[2,3],[3,4],[4,7],[5,3]],4,.61);
    if(s===2){
      // Reflect diatonically in B-flat, keeping the answer below the oboe.
      const scale=[60,62,63,65,67,69,70,72,74],mirror=[62,60,58,57,55,53,51,50,48];
      line.forEach((p,n)=>{if(Number.isFinite(p))put('clarinet',n+.17,mirror[scale.indexOf(p)],1.7,.74,.28);});
    }else if(b!==7)put(shade?'oboe':'clarinet',2.48,c[3]+(shade?12:0),3.36,.69,.33);
    if(b%2===0)put('crystal',.57,c[4]+12,5.13,.74);
  },
});

// VI · 风把麦浪折了七次 — 7/8, 2+2+3 out and 3+2+2 home. A fiddle
// takes over from the harmonica as the paper plane clears the tree line.
const gold=movement('gold',{
  steps:7,rate:183,signature:'FC',trim:1.07,
  mix:{harmonica:1,fiddle:.56,nylon:.94,pizz:.96,brush:.62,block:.46},
  variants:{glide:{fiddle:1.09,harmonica:.64,brush:1,block:.76}},
  chords:`D G D As Bm G Em A  Bm DF G D Em G A7 A
          G D Bm Fsm G D Em As  D G D A Bm G A7 D`,
  melody:`A-F-.ED|G-B-A--|F-DA-B-|E--..,A-|D-F-BAF|G--.B-A|G-EB--G|A---.EF|
          B--d-BA|D--A-F-|G-AB-d-|A--..FD|E-GB--A|B--AG-D|C-EG--F|E---.A-|
          d-B-AGF|A-F-D--|B-AF--D|C--.F-A|B-d-GAB|A-F-.ED|E-G-BAG|A----..|
          A--F-ED|G--B-d-|A-FD-EF|E--..,A-|D-FB--A|G--.B-G|E-C-A-,A|D----..`,
  write({section:s,b,lap,chord:c,line,put,sing,figure}){
    const home=s%2,solo=s===1||lap&&s===3,mid=home?3:2,end=mid+2;
    sing(solo?'fiddle':'harmonica',1,{gate:.91});
    const reply=solo?'harmonica':'fiddle';
    if(b!==7){
      put(reply,.09,c[3],mid-.14,.77);
      put(reply,end+.05,c[4]+(line[0]<68?12:0),6.81-end,.81);
      figure('nylon',[[.04,1],[mid,2],[mid+.11,3],[mid+.22,4],[end,3],[end+.53,4]],3.11,.63);
      put('brush',mid,87,1.15,.83);
      if(s!==0||lap)put('block',end,78,.67,.76);
    }else figure('nylon',[[.04,1],[.21,2],[.39,4]],4.7,.8);
    put('pizz',0,c[0],4.9,1.09);
    if(b!==7)put('pizz',end,c[1],2.82,.79);
  },
});

// VII · 雪落无声处 — a long rest after each four-bar line. No high
// struck notes under the float: F♯5 and A5 belong to the fishing cue.
const snow=movement('snow',{
  steps:8,rate:98,signature:'FC',
  mix:{erhu:.95,qin:1,xiao:.67,cello:.66,crystal:.4},
  variants:{wait:{erhu:.45,xiao:.2,crystal:.15,cello:.46},light:{erhu:.87,crystal:1,xiao:1}},
  chords:`Bp D5 GD Bp Em7 Dp As Bp   GD As Bp D5 G5 Bp As D5   Bp D5 GD Bp Em7 As D5 D5`,
  melody:`.B--AF--|D---.,B--|,A--D-E--|,B----...|.E--G-B-|A--.D--E|F-E--,A--|,B----...|
          D---G-A-|B---.d-A|F-B--AF-|D----...|d--B-A-G|F--.D-,B-|,A---E--F|D----...|
          .B--AF--|A-D--.,A-|,B--D-E--|,B----...|G--E-D,B-|,A---.E--|D-,B-,A---|,D----...`,
  write({section:s,b,lap,chord:c,line,sing,put,figure}){
    const solo=(s===1||lap&&b>=4)?'xiao':'erhu';
    // The lowest line is handed to the seven-string zither.
    if(s===2&&b>=6)sing('qin',1.19,{tail:3.3,bend:-49});
    else{
      const low=solo==='erhu'?62:55;
      sing(solo,1.02,{gate:.962,only:n=>line[n]>=low,bend:b%2?31:-24});
      sing('qin',1.08,{tail:3.2,only:n=>line[n]<low,bend:-34});
    }
    put('cello',0,c[0]+12,b%4===3?4.1:7.5,.66);
    if(b%4===3){put('qin',0,c[0],6.14,1.06);return;}
    figure('qin',lap?[[.07,1],[3.1,2],[4.98,3]]:[[0,0],[2.71,2],[5.32,3]],5.1,.83);
    if(b===2||b===4)put(solo==='xiao'?'erhu':'xiao',3.77,c[3]+(solo==='xiao'?12:0),3.52,.67,.39);
    if(b%2===0)put('crystal',1.3,c[4]+12,5.37,.69,.52);
  },
});

// VIII · 转角有一张空桌 — street waltz in D minor. The mandolin's
// measured tremolo dissolves into the existing café music on sitting down.
const arles=movement('arles',{
  steps:6,rate:156,signature:'~B',
  mix:{mandolin:.92,accordion:1,pizz:.96,nylon:.85,clarinet:.41,brush:.53},
  variants:{square:{clarinet:1,mandolin:.7,brush:.3}},
  chords:`Dm A7 Dm F7 Bb Gm A7 A  F C7 Dm Am Bb Gm C7 F
          Gm Dm Gm Dm Bb Gm A7 A  Dm A7 Dm F7 Bb Gm A7 Dm`,
  melody:`.A-D-F|E--.#C-|D-FA--|c-BA-G|F--D-B|A-G-.D|E-GF-E|#C---.,A|
          C-F-A-|G--.EC|D-FA-d|c--.A-|B-AG-F|D-G-B-|c--B-G|A---..|
          B--d-B|A-FA--|G--.DB|A--D--|F-Bd-c|B-G-.F|E-GF-E|#C---.A|
          .A-D-F|E--.#C-|D-FA-d|c-BA-G|F--D-B|G-B-AG|E-#C-,A-|D----.`,
  write({section:s,b,lap,chord:c,line,sing,put,figure}){
    const hand=s===1||lap&&s===0;
    sing(hand?'accordion':'mandolin',1.06,{tail:hand?0:2.82,gate:.9});
    if(hand)figure('mandolin',[[1,3],[3,4],[5,3]],2.43,.59);
    else{
      for(let n=0;n<5;n++)if(Number.isFinite(line[n])&&line[n+1]==='-'){
        for(let k=1;k<4;k++)put('mandolin',n+.45*k,line[n],1.4,.6-k*.074,.31);
      }
      put('accordion',0,c[2],b===7?3.58:5.71,.61);
    }
    put('pizz',0,c[0],4.9,1.12);
    if(b!==7){
      figure('nylon',lap?[[2,2],[2.12,4],[4,1],[4.11,3]]:[[2,1],[2.09,3],[4,2],[4.09,4]],2.68,.72);
      if(s!==2)put('brush',4,85,.83,.72);
      put('clarinet',b%2?2:.21,c[3],3.4,.7,-.42);
    }
  },
});
// IX · 雾港醒来之前 — E minor clears to E major. The sounds of the
// actual bells (E4, B4, E5) complete the open fifths in the horn parts.
const rouge=movement('rouge',{
  steps:8,rate:134,signature:'FC',trim:.85,
  mix:{cornet:.84,cello:.98,horn:.42,viola:.56,harp:.52,crystal:.19},
  variants:{rail:{cornet:.51,horn:.28,harp:.19,crystal:.1},fog:{horn:.82},tide:{horn:.82,harp:.96,viola:.78},
    dawn:{cornet:1,horn:.87,harp:.93,viola:.86,crystal:.98}},
  chords:`Ep EG6 Em7 Bp CM GM As B   Em7 Dp G2 Bm CM Em As B
          E Csm A E Fsm A B Ep   AE E A Csm Fsm As B E`,
  melody:`,B---E---|G----.FE|D--E-G--|F---.,B--|E-G--B--|A---G-F-|E--.D-,B-|#D----...|
          E---B--G|A--F-D--|G-B--d--|B---.AG-|E--G-BA-|G-F--E-D|E---A--F|#D----.,B-|
          E---#G--B|c---B-#G-|A-E--C--|,B----...|C--E-F-A|B--A-E--|F-#D-,B--#D|E-----..|
          A--.E-C-|,B---E-#G-|A-c--B-A|#G---.E--|F--A-E-C|,B---F-E-|#D--F-,B--|E-----..`,
  write({section:s,b,lap,chord:c,sing,put,figure}){
    const mist=s===0||lap&&s===1;
    sing(mist?'cello':'cornet',1.08,{oct:mist?-1:0,gate:.97});
    if(mist)put('cornet',b%2?3:1,c[3]+12,b%2?3.93:5.12,.66);
    else put('cello',.04,c[0]+12,7.65,.86);
    put('horn',.15,c[0]+12,7.53,.7,-.2);
    put('viola',b%2?.16:2,c[2]<48?c[3]:c[2],b%2?7:5.66,.79);
    if(b!==7){
      figure('harp',lap?[[0,0],[2,2],[3,3],[5,4],[6,7]]:[[0,0],[3.07,1],[4,3],[6.03,4]],5.9,.73,.41);
      put('crystal',b%2?2.61:.17,c[4]+12,b%2?5:6.19,.79,-.52);
    }else figure('harp',[[0,0],[.22,1],[.46,2],[.73,3]],6,.76);
  },
});

// X · 底片上的星河 — 4/4. The opening spiral, the boat call and the
// harbor fifth return as fragments on felt piano, then fade into glass.
const gallery=movement('gallery',{
  steps:8,rate:118,signature:'F',trim:.94,
  mix:{felt:1,crystal:.62,viola:.61,cello:.79,harp:.53,clarinet:.35},
  variants:{silver:{crystal:1,harp:.96,clarinet:.8,felt:.82},negative:{felt:.52,clarinet:.98,crystal:.93,viola:.85}},
  chords:`G Em CM GD Am9 Em7 Dp G  Dp GD CM G Em Am9 As Dp   Em7 CM G Dp CM Am9 D7 G5`,
  melody:`E--B-FG-|.E-D--,B-|C-E--G--|B----...|.A-GE--D|,B--D-E--|F--E-D,A-|,B-----..|
          D---.A-B|G---D-..|E--G-c--|B---.A-G|,B---E---|A--B-c--|B-A--E--|D----...|
          E-B-FG--|c--B-GE-|D--G-A-B|A---.F-D|E-G--B-c|A---E--D|F-E-D-,A-|,G-----..`,
  write({section:s,b,lap,chord:c,line,sing,put,figure}){
    const glass=lap&&s===0||s===1&&b===4;
    sing(glass?'crystal':'felt',glass?1.12:.96,{tail:glass?0:4.4});
    sing('clarinet',.83,{delay:1.9,only:n=>n<5&&line[n]>=62,oct:-1,pan:.17});
    put('cello',.03,c[0]+12,b===7?5.36:7.65,.67);
    if(b!==7){
      put('viola',2.89,c[2],4.78,.77);
      if(!glass)put('crystal',b%2?1.33:.33,c[3]+12,5.29,.81,.36);
      figure('harp',lap?[[1,1],[3,3],[5,4],[6.93,8]]:[[2,2],[4.08,4],[6.3,3]],5.36,.57,-.51);
    }
    figure('felt',b===7?[[0,0],[.21,2],[.45,4]]:[[0,0],[.15,2],[4.06,3]],6.44,.54,.29);
  },
});

export const paintScores=[night,jade,bian,fuji,garden,gold,snow,arles,rouge,gallery];
const titles=new Map(paintScores.flatMap(s=>Object.keys(s.mixes).map(cue=>[cue,s.id])));
titles.set('cafe','cafe');
export const paintTitle=cue=>titles.get(cue);

// Same score, different balance. Only the train transfers, the listening
// game and the café table leave the score entirely.
export function paintCue(p,s){
  if(s.contest?.id==='garden')return 'duet';
  if(p.trip)return p.trip.leg==='ascent'?'flight':p.trip.leg==='train'?'paper':'water';
  switch(p.realm){
    case 'night':return p.air?'night-air':'night';
    case 'jade':return p.sailing?'jade-boat':'jade';
    case 'bian':return 'bian';
    case 'fuji':{
      const {tour,sunrise,index}=s.stride;
      return tour!=null?'fuji-wind':sunrise!=null?'fuji-sun':index>=legSize?'fuji-ridge':'fuji';
    }
    case 'garden':return Math.abs(p.x)<9?'garden-arch':'garden';
    case 'gold':return s.contest?.id==='gold'?'gold-glide':'gold';
    case 'snow':return !s.seated?'snow':['caught','lantern'].includes(s.seated.phase)?'snow-light':'snow-wait';
    case 'arles':return s.seated?'cafe':p.x>8?'arles-square':'arles';
    case 'rouge':{
      const r=s.harbor;
      if(!r)return 'rouge';
      if(aboard(r))return 'rouge-rail';
      return ['rouge','rouge-fog','rouge-tide','rouge-dawn'][r.notes.length];
    }
  }
}
