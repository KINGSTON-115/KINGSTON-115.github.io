import {byMusic,frequencies} from './paper-song.mjs';
import {eighth} from '../tides.mjs';
import {poolNote,performing,ringKeys} from './water-clock.mjs';
import {crossing,ports} from './king-route.mjs';
import {bells} from './wind-song.mjs';
import {beacons,fullSail} from './star-sail.mjs';
import {starNotes,starBeat} from './again.mjs';
import {weatherAt,inBedroom} from './evening.mjs';
import {aboard} from './tideway.mjs';
import {survey} from './phenology.mjs';
import {onFilm} from '../exhibition.mjs';
// Procedural Foley. Use the already unlocked soundtrack context; no samples,
// no extra clock, and no sound while the score is muted or the page is hidden.
function instruments(ctx){
  const bus=ctx.createGain();bus.gain.value=.38;bus.connect(ctx.destination);
  const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*3.7),ctx.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  function pipe(freq,pan=0){
    const filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.65;
    gain.gain.value=0;filter.connect(gain);
    const panner=ctx.createStereoPanner?.();
    if(panner){panner.pan.value=pan;gain.connect(panner).connect(bus);}else gain.connect(bus);
    return {filter,gain:gain.gain,pan:panner?.pan};
  }
  const wind=pipe(330),rain=pipe(3600),water=pipe(1200),motor=pipe(198);
  const source=ctx.createBufferSource();source.buffer=noise;source.loop=true;
  for(const v of [wind,rain,water])source.connect(v.filter);source.start();
  const engine=ctx.createOscillator();engine.type='triangle';engine.connect(motor.filter);engine.start();
  function step(hard){
    const now=ctx.currentTime,foot=pipe(hard?420:220,Math.random()*.3-.15);
    const src=ctx.createBufferSource();src.buffer=noise;src.connect(foot.filter);
    foot.gain.setValueAtTime(hard ? .38 : .23,now);foot.gain.exponentialRampToValueAtTime(.0001,now+.145);
    src.start(now,Math.random()*2);src.stop(now+.16);
  }
  // A pair of axles crossing one rail joint. The spacing follows the train,
  // rather than a looping audio sample, so the pulse slows on approach.
  function joint(){
    for(const [delay,freq,pan] of [[0,245,.37],[.119,360,-.27]]){
      const at=ctx.currentTime+delay,hit=pipe(freq,pan),src=ctx.createBufferSource();
      src.buffer=noise;src.connect(hit.filter);hit.filter.Q.value=2;
      hit.gain.setValueAtTime(.27,at);hit.gain.exponentialRampToValueAtTime(.0001,at+.163);
      src.start(at,Math.random()*2);src.stop(at+.17);
    }
  }
  // The same paper plays through two voices: a short square-wave attack
  // in the 8051 room, or a softly detuned pair of reeds at the window.
  function key(k,cafe,at){
    const pan=cafe?-.34:(k-3)*.13;
    const partials=cafe?[['sine',1,.156,1.68],['triangle',2.004,.044,.96],['sine',.5,.057,1.46]]:
      [['triangle',1,.208,1.24],['square',1,.064,.42],['sine',2,.044,.66]];
    for(const [wave,mult,level,tail] of partials){
      const hz=frequencies[k]*mult,osc=ctx.createOscillator(),voice=pipe(hz,pan);
      osc.type=wave;osc.frequency.value=hz;osc.connect(voice.filter);
      voice.gain.setValueAtTime(0,at);voice.gain.linearRampToValueAtTime(level,at+(cafe?.024:.007));
      voice.gain.exponentialRampToValueAtTime(.0001,at+tail);osc.start(at);osc.stop(at+tail+.01);
    }
  }
  function bell(hz,pan,at=ctx.currentTime){
    for(const [multiplier,volume] of [[1,.063],[2.01,.024],[3.96,.009]]){
      const note=ctx.createOscillator(),tone=pipe(hz*multiplier,pan);
      note.frequency.value=hz*multiplier;note.connect(tone.filter);
      tone.gain.setValueAtTime(0,at);tone.gain.linearRampToValueAtTime(volume,at+.018);tone.gain.exponentialRampToValueAtTime(.0001,at+2.8);
      note.start(at);note.stop(at+3);
    }
  }
  // Two short, bent sine notes, like a reply from the other side of the cove.
  function warble(pan){
    for(const [offset,hz] of [[0,1880],[.145,2260]]){
      const at=ctx.currentTime+offset,bird=ctx.createOscillator(),voice=pipe(2300,pan);
      bird.connect(voice.filter);bird.frequency.setValueAtTime(hz,at);
      bird.frequency.exponentialRampToValueAtTime(hz*1.37,at+.067);
      bird.frequency.exponentialRampToValueAtTime(hz*.91,at+.125);
      voice.gain.setValueAtTime(0,at);voice.gain.linearRampToValueAtTime(.018,at+.03);
      voice.gain.exponentialRampToValueAtTime(.0001,at+.128);
      bird.start(at);bird.stop(at+.135);
    }
  }
  // Two answering glissandi with a quiet octave above the fundamental.
  function song(){
    for(const [delay,hz,end,pan] of [[0,138,196,-.45],[2.23,196,146,.29]]){
      const at=ctx.currentTime+delay;
      for(const k of [1,2]){
        const osc=ctx.createOscillator(),voice=pipe(hz*k,pan);
        osc.connect(voice.filter);osc.frequency.setValueAtTime(hz*k,at);
        osc.frequency.exponentialRampToValueAtTime(end*k,at+1.61);
        osc.frequency.exponentialRampToValueAtTime(end*k*.84,at+2.74);
        voice.gain.setValueAtTime(0,at);voice.gain.linearRampToValueAtTime(.17/(k*k),at+.73);
        voice.gain.exponentialRampToValueAtTime(.0001,at+3.66);osc.start(at);osc.stop(at+3.7);
      }
    }
  }
  function crackle(k){
    const at=ctx.currentTime,src=ctx.createBufferSource(),pipelet=pipe(920+2900*Math.random(),Math.random()*.6-.3);
    src.buffer=noise;src.connect(pipelet.filter);pipelet.gain.setValueAtTime(.12*k,at);pipelet.gain.exponentialRampToValueAtTime(.0001,at+.03+Math.random()*.09);src.start(at,Math.random());src.stop(at+.14);
  }
  function rustle(){
    const src=ctx.createBufferSource(),fold=pipe(760),at=ctx.currentTime;
    src.buffer=noise;src.connect(fold.filter);
    fold.filter.frequency.exponentialRampToValueAtTime(1600,at+.38);
    fold.filter.frequency.exponentialRampToValueAtTime(280,at+.99);
    fold.gain.setValueAtTime(0,at);fold.gain.linearRampToValueAtTime(.042,at+.32);
    fold.gain.linearRampToValueAtTime(.016,at+.62);fold.gain.linearRampToValueAtTime(.034,at+.79);
    fold.gain.linearRampToValueAtTime(0,at+1.12);src.start(at,Math.random());src.stop(at+1.13);
  }
  return {rustle,crackle,wind,rain,water,motor,engine,step,bell,key,joint,warble,song,master:bus.gain};
}
export function soundscape(){
  let ctx,fx,last=-1,phase,stepAt=0,bellAt=0,failed=false,muted=false;
  let stars,starAt,soaring,arpeggio,recital,downbeat,course,landed,effect,pulse,chime,sailCall;
  let foldAt,slideAt,signalAt,sparkAt=0,lensAt,chimeAt,petAt,lastCall,reply,birdAt=0,paw,kick,heard,whale,clicked,blossom,chord,rail;
  return (state,p,mode,stride,t)=>{
    if(failed)return;
    const audio=state.music?.(),organ=state.organ;
    const wind=state.rainbow?.ship?.wind;
    if(wind&&(mode!=='play'||!audio&&fx))wind.pending.length=0;
    if(organ&&(mode!=='play'||p.realm||state.drone||!audio&&fx))organ.pending.length=0;
    if(!audio){
      // Keep the first touch briefly while the browser unlocks audio, but
      // never build up a queue behind the mute switch.
      if(byMusic(state.seated)&&fx)state.seated.pending.length=0;
      else if(byMusic(state.seated)&&state.seated.pending.length>8)state.seated.pending.shift();
      if(fx&&!muted){fx.master.setTargetAtTime(0,ctx.currentTime,.02);muted=true;}
      return;
    }
    try{
      if(ctx!==audio){ctx=audio;fx=instruments(ctx);last=-1;}
      const now=ctx.currentTime;
      if(muted){fx.master.setTargetAtTime(.38,now,.12);muted=false;}
      if(wind?.pending.length){
        for(const {i,at} of wind.pending)if(wind.age-at<.45){
          const hz=bells[i].note,pan=(i-2)*.24;
          fx.bell(hz,pan);fx.bell(hz*.5,pan*.57,now+.024);
        }
        wind.pending.length=0;
      }
      if(organ?.pending.length)ringKeys(organ,t,now,fx.bell);
      const seat=state.seated,cafe=seat?.phase==='rainCafe';
      if(byMusic(seat)&&seat.pending.length){
        for(const [k,when] of seat.pending)if(mode==='play'&&seat.t-when<.36)fx.key(k,cafe,now+Math.max(0,when-seat.t));
        seat.pending.length=0;
      }
      if(now-last<.078)return;last=now;
      const race=state.contest?.id==='orbit',lab=state.contest?.id==='lab';
      const playing=mode==='play'||mode==='ride',drive=(race||lab)&&state.contest.phase==='play';
      const eye=state.drone??state.seated??p;
      if(phase!==state.seated?.phase){
        phase=state.seated?.phase;
        if(playing&&phase==='bite')fx.bell(739.99,-.15);
        if(playing&&phase==='caught')fx.bell(880,.15);
      }
      const park=!p.realm&&!race&&!lab,indoor=park&&p.z< -31&&Math.abs(p.x)<7&&!state.drone;
      const outside=!indoor&&!race&&!lab&&(playing||mode==='clock'||mode==='intro'||mode==='card');
      const set=(param,v)=>param?.setTargetAtTime(v,now,.14);
      const gust=.82+.17*Math.sin(now*.67)+.1*Math.sin(now*1.02);
      const v=state.voyage;
      if(playing&&state.rainbow&&!state.rainbow.ship){
        const {shower,flight}=state.rainbow;
        // Land each light on the instrument clock, not on a variable GPU frame.
        if(stars!==shower){stars=shower;starAt=state.music.nextPulse();}
        if(shower&&t-shower.time<6){
          const beat=Math.floor((now+.28-starAt)/starBeat),at=starAt+beat*starBeat;
          if(beat>=0&&beat<starNotes.length&&beat!==shower.beat&&at>=now){
            fx.bell(starNotes[beat],.4*Math.sin(beat-.6),at);shower.beat=beat;
          }
        }
        if(flight&&flight!==soaring){soaring=flight;fx.warble(.23);}
      }
      if(playing&&v?.count&&heard!==v.chime){
        heard=v.chime;
        if(v.age-heard<.4)fx.bell([392,493.88,587.33,659.25,783.99,987.77,1174.66][v.count-1],.2);
      }
      if(playing&&v?.whale&&whale!==v.whale){
        whale=v.whale;if(v.age-whale.start<.65)fx.song();
      }
      const draft=state.drone||p.air||v?.count<4 ? .24 : p.realm==='gold' ? .22 : .09;
      set(fx.wind.gain,outside?gust*draft*(state.study?.seat ? .18 : 1):0);
      set(fx.wind.filter.frequency,300+gust*190);
      set(fx.wind.pan,.42*Math.sin(now*.42));
      const wet=['shower','squall','metro'].includes(p.realm)?.76:state.study?weatherAt(state.study,t).rain:park?state.sky.rain:0;
      set(fx.rain.gain,outside ? .16*wet : 0);set(fx.rain.filter.frequency,cafe?1450:state.study?1840:3600);
      if(playing&&state.cat&&t-state.cat.yarn.kick<.2&&kick!==state.cat.yarn.kick){
        kick=state.cat.yarn.kick;fx.bell(523.25,.13);
      }
      if(playing&&state.cat&&paw!==state.cat.shot){
        paw=state.cat.shot;
        if(paw){
          fx.bell([659.25,987.77,783.99][paw.index],[-.32,.26,-.12][paw.index]);
          if(paw.index===1)fx.warble(-.4);
          if(paw.index===2)fx.step(true);
        }
      }
      if(playing&&state.harbor&&aboard(state.harbor)){
        const sleeper=Math.floor((97+p.x)/4.9);
        if(sleeper!==rail){rail=sleeper;fx.joint();}
      }
      const note=state.harbor?.tone;
      if(playing&&note&&note!==chord){
        chord=note;const f=[329.63,493.88,659.25][note.i];
        fx.bell(f,note.i===1?.42:-.42);fx.bell(f*.5,.13);
        if(state.harbor.notes.length===2)fx.warble(.41);
      }
      if(playing&&state.study){
        const room=state.study,stamp=Math.max(room.turn,room.run??0,room.flipped,room.change);
        if(slideAt!==room.door.changed&&t-room.door.changed<.3){slideAt=room.door.changed;fx.rustle();}
        const bedroom=inBedroom(p);
        if((bedroom?room.bedFire:room.fire)&&!room.up&&!room.climb&&now>sparkAt){
          const distance=bedroom?Math.hypot(p.x-6.9,p.z+1.72):Math.hypot(p.x,p.z-4.6);
          sparkAt=now+.08+Math.random()**2*.84;fx.crackle(1/Math.max(1,distance*.6));
        }
        if(room.eye!=null&&lensAt!==room.focusAt){lensAt=room.focusAt;fx.bell([523,659,784][room.eye],0);}
        if(room.seat){
          const fold=room.seat.quilt?.changed;
          if(fold!=null&&fold!==foldAt&&t-fold<.35){foldAt=fold;fx.rustle();}
          const bell=Math.max(room.seat.since,room.changed);
          if(bell!==chimeAt&&t-bell<.5){chimeAt=bell;fx.bell([392,493.88,659.25][room.weather],-.27);}
          const pet=Math.max(room.seat.call??-10,room.seat.pet);
          if(pet!==petAt&&t-pet<.5){petAt=pet;fx.bell(987.77,.29);}
        }
        if(room.focus&&clicked!==stamp){
          clicked=stamp;fx.bell(room.focus.key==='bench'?392:room.focus.key==='catalog'?523.25:659.25,.16);
        }
        if(room.revealed!=null){
          const k=Math.floor((t-room.revealed)/.73);
          if(k<6&&blossom!==k){blossom=k;fx.bell([392,493.88,587.33,783.99,987.77,1174.66][k],(k-3)*.21);}
        }
      }
      const bench=phase==='lake'&&playing;
      if(bench){
        if(eye.call!==lastCall){
          lastCall=eye.call;reply=false;
          if(t-eye.call<.5)fx.bell(987.77,-.47);
        }
        if(!reply&&t-eye.call>=6.1&&t-eye.call<6.6){fx.bell(659.25,.18);reply=true;}
      }
      if(park&&outside&&state.sky.hour>5&&state.sky.hour<11&&now>birdAt&&state.sky.rain<.1){
        fx.warble(.68*Math.cos(now*.4));birdAt=now+5+Math.random()*6;
      }
      const pier=!!onFilm(p.realm)||p.realm==='rainbow'&&!state.rainbow?.ship||['rouge','squall','survey','shower','dawnSail'].includes(p.realm);
      if(playing&&state.chapter&&state.chapter.flash>=0&&signalAt!==state.chapter.flash){
        signalAt=state.chapter.flash;fx.bell([392,493.88,587.33,783.99][state.chapter.done],.16);
      }
      const playingWater=park&&playing&&!state.drone&&organ&&performing(organ,t);
      if(playingWater&&Math.hypot(eye.x,eye.z)<20){
        // Join the existing eighth-note grid. Rejoin after a pause instead
        // of rushing through notes the visitor missed while reading a map.
        const age=t-organ.since;
        if(recital!==organ.since){recital=organ.since;arpeggio=-1;downbeat=null;}
        if(downbeat==null||Math.abs(now-downbeat-age)>.86)
          downbeat=state.music.nextPulse()-Math.floor(age/eighth)*eighth;
        const note=poolNote(organ,organ.since+now+.29-downbeat);
        if(note&&note.step>arpeggio){
          arpeggio=note.step;
          fx.bell(note.hz,note.pan,Math.max(now,downbeat+note.step*eighth));
        }
      }
      const spray=playingWater?.093*Math.max(0,1-Math.hypot(eye.x,eye.z)/18):0;
      const waves=outside&&(park||pier||v||['jade','bian','garden','fuji','snow'].includes(p.realm));
      const angle=Math.atan2(-eye.x,eye.z)-eye.angle;
      set(fx.water.gain,waves?spray+(.047+.021*Math.cos(now*1.42))*(v?(v.count>=4?2.15:.41):pier?2.5:p.sailing||bench ? 2 : state.drone ? .18 : 1):0);
      set(fx.water.pan,Math.sin(angle)*.65);
      let hum=0,pan=0,speed=0;
      if(playing&&park&&!indoor&&!state.drone&&eye.x>24){
        const ship=survey(t-state.coveStart),dx=ship.x-eye.x,dz=eye.z-ship.z;
        speed=ship.speed;hum=.008*speed*Math.max(0,1-Math.hypot(dx,dz)/18);
        pan=Math.sin(Math.atan2(dx,dz)-eye.angle);
      }
      if(playing&&v){
        speed=Math.abs(v.speed);hum=(v.count<4?.017:.009)+speed*.002;
      }
      const king=state.rainbow?.ship;
      if(playing&&king){
        const i=ports.findIndex(v=>v.id===king.course);
        if(course!==king.course||landed!==king.land||effect!==king.effect){
          const hz=starNotes[i]??starNotes[3]*.75;fx.bell(hz*.5,-.21);
          if(king.land)fx.bell(hz,.21,now+.185);
        }
        if(king.signal!=null&&king.signal!==sailCall){
          // One call from the prow and the answer high over the port wing.
          for(const [i,k] of [0,1,2,2,1,0].entries()){
            const b=beacons[k],reply=i>2;fx.bell(b.note*(reply?1.5:1),reply?-.58:b.x,now+i*.186+(reply?.54:0));
          }
        }
        if(king.chime&&king.chime!==chime){
          const b=beacons[king.chime.i];fx.bell(b.note,b.x);
          if(king.lamps===fullSail)beacons.forEach((v,j)=>fx.bell(v.note*1.5,v.x,now+.34+j*.23));
        }
        if(king.pulse!=null&&king.pulse!==pulse){
          const hz=starNotes[[0,1,3][king.step-1]];
          fx.bell(hz,-.32);fx.bell(hz*1.5,.32,now+.21);
          if(king.step===3)fx.bell(hz*2,0,now+.54);
        }
        if(!king.land){
          const thrust=Math.sin(Math.PI*(king.elapsed??0)/crossing)**2;
          speed=thrust*6.2;hum=.009+.025*thrust;
        }
      }
      course=king?.course;landed=king?.land;effect=king?.effect;pulse=king?.pulse;chime=king?.chime;sailCall=king?.signal;
      set(fx.motor.pan,pan);
      set(fx.motor.gain,drive ? .059 : playing&&(state.drone||p.realm==='delivery'||state.chapter?.air) ? .021 : hum);
      set(fx.engine.frequency,drive?57+4*state.contest.speed:v?.count<4?144+speed*5:hum?85+speed*15:149);
      if(playing&&!p.air&&!p.sailing&&!state.drone&&stride>stepAt+1.65){fx.step(!p.realm||pier||p.realm==='arles'||state.study);stepAt=stride;}
      if(playing&&!indoor&&park&&now>bellAt&&Math.hypot(eye.x-28,eye.z+28)<19){
        fx.bell(587.33,Math.sin(Math.atan2(28-eye.x,eye.z+28)-eye.angle));bellAt=now+13;
      }
    }catch(error){failed=true;if(fx)fx.master.value=0;console.warn('Park ambience unavailable',error);}
  };
}
