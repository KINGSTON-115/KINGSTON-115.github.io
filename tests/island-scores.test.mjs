import {test} from 'node:test';
import assert from 'node:assert/strict';
import {messages} from '../js/locales.mjs';
import {ensemble} from '../js/ensemble.mjs';
import {arrival,audibleIsland,polar,projects,turn,entrance,plaza,gallery} from '../js/park/plan.mjs';
import {islandCue,islandScores} from '../js/park/island-scores.mjs';
import {movement} from '../js/park/chamber.mjs';
import {paintCue,paintScores,paintTitle} from '../js/park/paint-scores.mjs';
import {regions,starts} from '../js/park/regions.mjs';
import {legSize} from '../js/park/course.mjs';
import {dawnRun} from '../js/park/tideway.mjs';
import {scenes} from '../js/tides.mjs';

for(const [album,scores,ids,bars] of [
  ['islands',islandScores,projects.map(p=>p.id),32],
  ['paintings',paintScores,[...regions,'gallery'],24],
])test(`${album}: bilingual scores with independent melodic and rhythmic identities`,()=>{
  assert.deepEqual(scores.map(s=>s.id),ids);
  const contours=new Set(),rhythms=new Set(),parts=new Set();
  for(const s of scores){
    for(const key of ['track_'+s.id,'liner_'+s.id,...['Play','Pause','Label'].map(k=>'track_'+s.id+k)]){
      assert.ok(messages['game.'+key]?.every(Boolean),key);
    }
    assert.ok(s.length>=bars&&s.length*s.phrase>70);
    assert.equal(s.changes.length,s.length);
    const head=s.rows.slice(0,8).flat();
    const pitches=head.filter(Number.isFinite);
    contours.add(pitches.map(p=>p-pitches[0]).join(','));
    rhythms.add(head.map(p=>Number.isFinite(p)?'x':p).join(''));
    const heard=new Set();let varied=false;
    for(let i=0;i<s.length;i++){
      assert.equal(s.rows[i].length,s.steps,`${s.id} bar ${i+1}`);
      assert.equal(s.changes[i].length,5);
      const events=s.notes(i),second=s.notes(i+s.length);
      assert.deepEqual(s.notes(i+2*s.length),events);
      if(JSON.stringify(events)!==JSON.stringify(second))varied=true;
      for(const e of [...events,...second,...s.accent?.(i)??[]]){
        const {part,at,hz,duration,level,pan}=e;
        assert.ok(at>=0&&at<s.phrase&&hz>30&&hz<5000&&Math.abs(pan)<=1,`${s.id} ${i} ${part}`);
        assert.ok(duration>0&&duration<10&&level>0&&level<2);
        if(part==='bow')assert.ok(duration>1.14);
        for(const mix of Object.values(s.mixes))assert.ok(mix[part]>=0&&mix[part]<1.5,part);
        heard.add(part);parts.add(part);
      }
    }
    assert.ok(varied&&heard.size>=5,s.id);
  }
  assert.equal(contours.size,10);assert.equal(rhythms.size,10);assert.ok(parts.size>=24);
});

test('turning away and walking the ring keep the music, with no plaza blip at a shared boundary',()=>{
  for(const site of projects){
    const pose=arrival(site);
    assert.equal(audibleIsland(pose),site);
    assert.equal(audibleIsland({...pose,angle:pose.angle+Math.PI},site),site);
    assert.equal(audibleIsland({...pose,realm:'garden'},site),null);
    assert.equal(audibleIsland(polar(site.angle,19.4),site),null);
    for(const p of [entrance,plaza,gallery])assert.equal(audibleIsland(arrival(p),site),null);
  }
  for(const r of [21.53,24.2,26.67])for(const a of projects){
    const b=projects.find(p=>Math.abs(p.angle-a.angle-turn)<1e-6);if(!b)continue;
    let island=a,changes=0;
    for(let k=0;k<=100;k++){
      const next=audibleIsland(polar(a.angle+turn*k/100,r),island);
      assert.ok(next);if(next!==island)changes++;island=next;
    }
    assert.equal(changes,1);assert.equal(island,b);
    for(const side of [-.001,.001]){
      const p=polar(a.angle+turn/2+side,r);
      assert.equal(audibleIsland(p,a),a);assert.equal(audibleIsland(p,b),b);
    }
  }
});

test('each control changes its own arrangement, and the keyboard gives the solo back',()=>{
  const actions={signal:[{kd:1.5},{kd:4}],pcb:[{spread:true}],knowledge:[{entry:'test'},{entry:''}],
    clock:[{sky:{hour:12}}],drone:[{fly:true}],laser:[{fast:true}],culture:[{dye:1},{dye:2},{dye:3}],piano:[{soloUntil:2000}]};
  for(const {id,mixes,accent} of islandScores){
    assert.equal(islandCue(id,{sky:{hour:23}},0),id);
    const variants=actions[id]??[];
    assert.ok(variants.length||accent,id);
    const cues=variants.map(s=>islandCue(id,s,1000));
    assert.deepEqual(new Set([id,...cues]),new Set(Object.keys(mixes)));
    for(const cue of cues)assert.notDeepEqual(mixes[cue],mixes[id]);
  }
  assert.equal(islandCue('piano',{soloUntil:2000},2001),'piano');
  const ping=islandScores.find(s=>s.id==='ship').accent(0);
  assert.equal(ping.length,3);assert.ok(ping[1].pan<0&&ping[2].pan>0&&ping[1].level>ping[2].level);
});

test('a live accent follows the sounding chord, not the queued one; a fader change keeps the bar',()=>{
  const node=()=>({gain:{setTargetAtTime(){}},frequency:{},delayTime:{},Q:{},pan:{},connect(dest){return dest;}});
  const ctx={sampleRate:2000,currentTime:0,createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),createPeriodicWave(){},
    createGain:node,createAnalyser:node,createBiquadFilter:node,createDelay:node,createConvolver:node,createStereoPanner:node};
  const heard=[],note=i=>[{part:'solo',pan:0,at:0,i}];
  const band=ensemble(ctx,{id:'test',mixes:{test:{solo:1},open:{solo:.6}},notes:note,accent:i=>note('answer '+i),voices:()=>n=>heard.push(n.i)});
  band.arrange('test');band.playPhrase(0,0);assert.equal(band.arrange('open'),false);band.playPhrase(1,3);
  ctx.currentTime=2.6;band.accent('test');band.accent('test');band.accent('other');
  ctx.currentTime=3.4;band.accent('test');band.arrange('opening');band.accent('test');
  assert.deepEqual(heard,[0,1,'answer 0','answer 1']);
});

test('the shared notation catches a dropped subdivision, an unknown mark or an extra chord',()=>{
  const bar={steps:3,rate:120,chords:'G',melody:'G-B'};
  for(const [change,error] of [[{melody:'G-'},/bar 1/],[{melody:'G?B'},/Unknown note/],
    [{chords:'G D'},/2 chords/],[{chords:'XX'},/unknown chord XX/]]){
    assert.throws(()=>movement('test',{...bar,...change}),error);
  }
});

test('the sky returns on the gallery piano in a different metre; all cues name the right piece',()=>{
  const [night,...rest]=paintScores,gallery=rest.at(-1);
  const motif=s=>s.rows[0].filter(Number.isFinite);
  assert.deepEqual(motif(night),[64,71,66,67]);assert.deepEqual(motif(gallery),motif(night));
  assert.equal(night.steps,9);assert.equal(gallery.steps,8);
  const registered=new Set([...Object.keys(scenes),...islandScores.flatMap(s=>Object.keys(s.mixes))]);
  for(const s of paintScores)for(const cue of Object.keys(s.mixes)){
    assert.ok(!registered.has(cue));registered.add(cue);
    assert.equal(paintTitle(cue),s.id);
    if(cue!==s.id)assert.notDeepEqual(s.mixes[cue],s.mixes[s.id]);
  }
  assert.equal(paintTitle('cafe'),'cafe');assert.equal(paintTitle('duet'),undefined);
});

test('each painting opens on its base arrangement and responds to the actual walk',()=>{
  for(const realm of regions)assert.equal(paintCue({...starts[realm],realm},{stride:{index:0}}),realm);
  const cue=(realm,state={},pose={})=>paintCue({realm,...pose},state);
  assert.equal(cue('night',{},{air:true}),'night-air');assert.equal(cue('jade',{},{sailing:true}),'jade-boat');
  for(const [stride,name] of [[{index:legSize},'ridge'],[{tour:0},'wind'],[{sunrise:0},'sun']]){
    assert.equal(cue('fuji',{stride}),'fuji-'+name);
  }
  assert.equal(cue('garden',{},{x:0}),'garden-arch');
  assert.equal(cue('garden',{contest:{id:'garden'}},{x:0}),'duet');
  assert.equal(cue('gold',{contest:{id:'gold'}}),'gold-glide');
  for(const phase of ['waiting','bite','caught','lantern']){
    assert.equal(cue('snow',{seated:{phase}}),['waiting','bite'].includes(phase)?'snow-wait':'snow-light');
  }
  assert.equal(cue('arles',{},{x:15}),'arles-square');
  assert.equal(cue('arles',{seated:{phase:'listening'}},{x:15}),'cafe');
  for(const [leg,name] of [['train','paper'],['river','water'],['ascent','flight']]){
    assert.equal(cue('night',{},{trip:{leg}}),name);
  }
  assert.equal(cue('rouge',{harbor:dawnRun()}),'rouge-rail');
  const harbor=dawnRun(false);
  for(const i of [2,0,1]){
    harbor.notes.push(i);
    assert.equal(cue('rouge',{harbor}),'rouge-'+['fog','tide','dawn'][harbor.notes.length-1]);
  }
});

test('a lantern climbs through the current chord; the lacquer drum answers immediately',()=>{
  const bian=paintScores.find(s=>s.id==='bian'),fuji=paintScores.find(s=>s.id==='fuji');
  for(let i=0;i<bian.length;i++){
    const lights=bian.accent(i),chord=bian.changes[i];
    assert.equal(lights.at(-1).part,'dizi');assert.equal(lights.at(-1).hz,lights.at(-2).hz);
    for(let j=0;j<5;j++){
      assert.equal(lights[j].part,'zheng');
      assert.ok(chord.includes(Math.round(69+12*Math.log2(lights[j].hz/440))-(j>=3?12:0)));
      if(j)for(const k of ['at','hz','pan'])assert.ok(lights[j][k]>lights[j-1][k]);
    }
  }
  const beat=fuji.accent(0);assert.equal(beat[0].part,'taiko');assert.equal(beat[0].at,0);
  assert.equal(beat[1].part,'koto');assert.ok(beat[1].at>0);
});
