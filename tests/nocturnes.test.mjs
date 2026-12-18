import test from 'node:test';
import assert from 'node:assert/strict';
import {sit,skiff,seat,advanceSeat,pull,seatAction,biteLength,leapLength} from '../js/park/interludes.mjs';
import {cafeNotes,phrase,scenes,notes} from '../js/tides.mjs';
import {messages} from '../js/locales.mjs';

const first=()=>0;
function prompt(id,s,expected){
  const key=seatAction(id,s);
  assert.equal(key,expected);
  if(key)assert.ok(messages['game.'+key].every(Boolean));
}
test('the float can be missed and resets without losing the seat',()=>{
  prompt('snow',null,'cast');
  const s=sit('snow',first);
  assert.equal(pull(s),false);
  prompt('snow',s,'watchFloat');
  assert.equal(advanceSeat(s,s.bite+.02),'bite');
  prompt('snow',s,'strike');
  assert.equal(advanceSeat(s,biteLength,first),'missed');
  prompt('snow',s,'watchFloat');
  assert.equal(pull(s),false);
  assert.equal(advanceSeat(s,s.bite),'bite');
  assert.equal(s.t,0);
});
test('one bite, one leap, then a deliberate crossing; looking around never moves the next visitor',()=>{
  const s=sit('snow',first);
  s.pitch=1;s.angle=-1;
  assert.equal(advanceSeat(s,s.bite),'bite');
  advanceSeat(s,0);
  assert.equal(pull(s),true);
  assert.equal(s.pitch,skiff.pitch);assert.equal(s.angle,skiff.angle);
  assert.equal(pull(s),false);
  prompt('snow',s,'');
  advanceSeat(s,leapLength);
  prompt('snow',s,'follow');
  advanceSeat(s,600);
  prompt('snow',s,'follow');
  assert.equal(pull(s),false);
  prompt('snow',sit('snow'),'watchFloat');
});
test('the terrace has no bite timer and uses a fresh camera each time',()=>{
  prompt('arles',null,'sit');
  const s=sit('arles');s.angle+=1;
  advanceSeat(s,99);assert.equal(pull(s),false);
  prompt('arles',s,'stand');
  assert.equal(sit('arles').angle,seat.angle);
});
test('a separate sixteen-bar nocturne loops on the existing 6/8 clock',()=>{
  assert.deepEqual(cafeNotes(8),cafeNotes(0));
  for(let index=0;index<8;index++){
    const line=cafeNotes(index);
    assert.notDeepEqual(line,notes(index));
    assert.deepEqual(line.filter(n=>n.part==='bass').map(n=>n.at),[0,phrase/2]);
    for(const note of line){
      assert.ok(note.hz>=60&&note.hz<1000);
      assert.ok(note.at>=0&&note.at<phrase);
      assert.ok(note.duration>0&&note.duration<phrase);
      assert.ok(note.level>0&&note.level<=1);
      assert.ok(scenes.cafe[note.part]>0);
    }
  }
});
