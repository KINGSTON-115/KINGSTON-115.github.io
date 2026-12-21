import {beacons} from './star-sail.mjs';

// Extend the D–F–A from the three telescope stars into a five-note scale.
export const bells=[beacons[0],beacons[1],{note:783.99,color:'#83ffd0'},beacons[2],{note:1046.5,color:'#e6aaff'}];
export const limit=16;
const key='charles-wind-song-v1';
const example=[[0,0],[1,480],[3,310],[4,770],[3,310],[2,470],[0,940],[2,460],[3,490],[1,780],[0,650]];
const isKey=i=>Number.isInteger(i)&&i>=0&&i<bells.length;
// A phrase is just [bell, milliseconds since the previous strike]. No audio,
// wall-clock timestamps or microphone permissions, even for playback at home.
export function validScore(notes){
  return Array.isArray(notes)&&notes.length>0&&notes.length<=limit&&notes.every((pair,j)=>
    Array.isArray(pair)&&pair.length===2&&isKey(pair[0])&&Number.isInteger(pair[1])&&pair[1]>=0&&pair[1]<=(j?3000:0));
}
export function songBook(storage){
  let saved;
  try{const notes=JSON.parse((storage??localStorage).getItem(key));if(validScore(notes))saved=notes;}catch{}
  return {get notes(){return saved;},save(notes){
    if(!validScore(notes))return false;
    saved=notes;
    try{(storage??localStorage).setItem(key,JSON.stringify(saved));return true;}catch{return false;}
  }};
}
export function windSong(book=songBook()){
  return {book,age:0,pending:[],last:[],glints:[]};
}
function sound(w,i){
  w.last[i]=w.age;w.pending.push({i,at:w.age});
  if(w.pending.length>limit)w.pending.shift();
  if(w.play)w.glints[w.play.index]=w.age;
}
export function record(w){
  if(!w.draft){delete w.play;w.draft=[];return 'record';}
  const notes=w.draft;delete w.draft;
  if(!notes.length)return 'cancel';
  return w.book.save(notes)?'saved':'session';
}
export function tapBell(w,i){
  if(!isKey(i))return;
  delete w.play;sound(w,i);
  if(w.draft){
    const gap=w.draft.length?Math.min(3000,Math.round(1000*(w.age-w.previous))):0;
    w.draft.push([i,gap]);w.previous=w.age;
    if(w.draft.length===limit)return record(w);
  }
}
export function listen(w,delay=0){
  if(w.draft){delete w.draft;return 'cancel';}
  if(w.play&&!delay){delete w.play;return;}
  w.glints=[];w.performance=w.book.notes??example;w.play={index:0,due:w.age+delay};
}
export function advanceSong(w,dt){
  w.age+=dt;
  const p=w.play;
  while(p&&p.due<=w.age){
    sound(w,w.performance[p.index][0]);
    if(++p.index===w.performance.length){delete w.play;break;}
    p.due+=w.performance[p.index][1]/1000;
  }
}
export const replayLabel=w=>w.draft?'discardSong':w.play?'hushSong':w.book.notes?'mySong':'sampleSong';

// Coordinates are local to this landing, not to the rail over the fjord.
export const pier={x:0,z:15.6,angle:0,pitch:.124};
export const bench={x:0,z:2.56,angle:0,pitch:0};
export const lookout={x:0,z:-12.48,angle:0,pitch:.155};
export const islandRadius=5.72;
export const posts=[[-3.33,2.32],[3.33,2.32],[-3.33,-2.32],[3.33,-2.32]];
export const paths=[[1,5,17,1.51],[-1,5,12,1.24]];
export function walkIsle(x,z){
  const r=Math.hypot(x,z);
  if(r<islandRadius-.19)return !(Math.abs(x)<2.37&&Math.abs(z)<.61)&&!posts.some(([a,b])=>Math.hypot(x-a,z-b)<.52);
  return paths.some(([sign,,end,w])=>Math.abs(x)<w-.19&&z*sign>0&&z*sign<end-.18)||Math.hypot(x,z+12.5)<2.72;
}
// The camera frames the full row on the short axis, including in portrait.
export const pitchWidth=.818;
export const halfFrame=aspect=>Math.max(1.43,(aspect<1?2.32:2.7)/aspect);
export function bellAt(u,v,aspect){
  const h=halfFrame(aspect),i=Math.round(u*aspect*h/(1.045*pitchWidth))+2;
  return isKey(i)&&Math.abs(v*h)<1.15?i:-1;
}
