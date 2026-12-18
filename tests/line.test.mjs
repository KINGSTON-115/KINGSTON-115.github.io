import test from 'node:test';
import assert from 'node:assert/strict';
import {messages} from '../js/locales.mjs';
import {advance,walkable,entrance} from '../js/park/plan.mjs';
import {allowed,cruise,floorAt} from '../js/park/regions.mjs';
import {atStop,stationView,departures,legs,depart,advanceTrip,arrive,mist} from '../js/park/line.mjs';

function walkToStop(p,expected){
  for(let i=0;i<180&&!atStop(p);i++){
    advance(p,.15*Math.sin(p.angle),-.15*Math.cos(p.angle),(x,z)=>allowed(p.realm,x,z));
  }
  assert.equal(atStop(p),expected);
  assert.equal(atStop({...p,air:true}),null);
  assert.equal(atStop({...p,trip:{leg:expected}}),null);
}
function ride(p,leg,dt){
  const {from,to,end,duration}=legs[leg];
  assert.equal(p.realm,from);
  const {snapshot,cut}=legs[leg];
  assert.ok(snapshot>0&&snapshot<duration&&Math.abs(snapshot-cut)>2.5);
  depart(p,leg);
  assert.equal(atStop(p),null);
  let changes=0;
  while(p.trip.t<duration){
    const previous={...p};
    const done=advanceTrip(p,dt);
    for(const k of ['x','eye','z','pitch','angle'])assert.ok(Number.isFinite(p[k]),k);
    assert.ok(mist(p)>=0&&mist(p)<=1);
    if(p.realm!==previous.realm){
      changes++;
      if(leg==='train'){
        // The car is fully inside each vaulted gallery; the murals must align.
        assert.ok(previous.x>48&&p.x< -45);
        assert.ok(Math.abs(p.x+103-previous.x-8*dt)<1e-7);
      }else assert.equal(mist(p),1);
    }
    assert.equal(done,p.trip.t===duration);
  }
  assert.equal(changes,1);
  assert.equal(arrive(p),leg);
  assert.equal(p.trip,null);assert.equal(p.realm,to);
  assert.equal(p.x,end.x);assert.equal(p.z,end.z);
  assert.ok(to?allowed(to,p.x,p.z):walkable(p.x,p.z));
}
for(const dt of [1/60,1/30,.084])test(`all three connections work without the atlas at ${dt.toFixed(3)}s/frame`,()=>{
  const p={...stationView,realm:'night'};
  walkToStop(p,'train');ride(p,'train',dt);
  let last=floorAt('jade',p.x,p.z);assert.equal(last,6);
  for(let i=0;i<48;i++){
    advance(p,0,-.16,(x,z)=>allowed('jade',x,z));
    const height=floorAt('jade',p.x,p.z);
    assert.ok(Math.abs(height-last)<.15);last=height;
  }
  assert.equal(last,0);
  Object.assign(p,{sailing:true,heading:0,angle:0,lateral:0});
  for(let i=0;i<2000;i++)if(cruise(p,dt))break;
  assert.equal(p.z,-64);ride(p,'river',dt);
  walkToStop(p,'ascent');ride(p,'ascent',dt);
  assert.equal(p.x,entrance.x);assert.equal(p.z,entrance.z);
});

test('skipping each leg clears vehicle-only state on both sides of its cut',()=>{
  for(const [leg,{from,to,cut}] of Object.entries(legs))for(const t of [0,cut-.1,cut+.1]){
    const p={x:0,z:-64,...departures[from],realm:from,angle:0,pitch:0};
    depart(p,leg);advanceTrip(p,t);arrive(p);
    assert.equal(p.realm,to);assert.equal(p.air,false);assert.equal(p.sailing,false);
    assert.equal(p.eye,undefined);assert.equal(mist(p),0);
    assert.ok(to?allowed(to,p.x,p.z):walkable(p.x,p.z));
  }
});

test('route and print controls are bilingual',()=>{
  for(const key of ['express','itinerary','ticketReady','ticket','saveTicket','railStop','lampStop','train','ascent','rideAscent','rideTrain','rideRiver','skip','disembark','riverside','arrival','allAboard','downstream']){
    const pair=messages['game.'+key];assert.equal(pair?.length,2,key);assert.ok(pair.every(Boolean),key);
  }
});
