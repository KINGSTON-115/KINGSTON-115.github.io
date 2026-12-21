import test from 'node:test';
import assert from 'node:assert/strict';
import {advance} from '../js/park/plan.mjs';
import {rainbow} from '../js/park/promise.mjs';
import {bookmark,placeName,validateEntry} from '../js/park/bindings.mjs';
import {ports,embark,helm,bridgePose,captain,changeCourse,crossing,destination,travelTime,walkShip,seaPrint,validSeaPrint} from '../js/park/king-route.mjs';
import {uranus,atHome,snowyBridge,foyer,prints,viewing,homeActions,glideHome,openPrint,interruptHome,windowIndex} from '../js/park/uranus.mjs';
import {soaring} from '../js/park/soaring.mjs';
import {parkWords} from '../js/park/words.mjs';

function visit(land=true){
  const sea=rainbow({},0),p={};
  sea.log=new Set(['drift']);sea.stamps=new Set(['crater']);
  embark(sea,p,uranus.id,land);
  const act=(key,reduced=true)=>helm(sea,p,key,17,reduced);
  const can=(x,z)=>walkShip(sea.ship,x,z);
  return {sea,p,act,can};
}

test('the central star does not alter the seven-port circuit, stamps or first homecoming',()=>{
  assert.equal(ports.length,7);
  assert.equal(changeCourse(uranus.id,1),ports[0].id);
  assert.equal(changeCourse(uranus.id,-1),ports.at(-1).id);
  for(const mode of ['regular','skip','reduced']){
    const {sea,p,act}=visit(false);sea.save=()=>assert.fail('home visits are private');
    assert.equal(destination(sea.ship),uranus);assert.equal(atHome(sea.ship),false);
    captain(sea.ship,p);act('E',false);act('Q');assert.equal(sea.ship.elapsed,null);
    act('E',mode==='reduced');
    if(mode==='regular'){
      assert.equal(travelTime(sea,p,crossing/2,false),false);
      assert.equal(travelTime(sea,p,crossing/2,false),true);
    }else if(mode==='skip')act('E',false);
    assert.ok(atHome(sea.ship)&&!sea.ship.seat);assert.deepEqual(p,snowyBridge);
    act('Q');assert.deepEqual(p,bridgePose);assert.equal(sea.ship.course,uranus.id);
    act('C');assert.equal(sea.ship.course,ports[0].id);act('Q');
    assert.deepEqual([...sea.log],['drift']);assert.deepEqual([...sea.stamps],['crater']);assert.equal(sea.shower,null);
  }
});

test('the bridge, doorway and paths around the desk work in both directions with real collision sliding',()=>{
  const {p,can}=visit();
  for(const [x,z] of [[2.1,12],[1.6,6.48],[0,-2.14],[-1,-3.6],[3.65,-2.69],[-4.5,0],[4.5,0],[0,-5.8]])assert.ok(!can(x,z));
  const route=[[0,4.47],[0,0],[2.48,0],[2.48,-3.76],[1,-4.89],[0,-4.89]];
  for(const [x,z] of [...route,...route.slice().reverse(),[0,18.8]]){
    advance(p,x-p.x,z-p.z,can);assert.ok(Math.hypot(p.x-x,p.z-z)<1e-6,`${x},${z}`);
  }
});

test('automatic strolls clear the jamb even from either railing, and can be interrupted',()=>{
  for(const [x,z] of [[2.03,7.65],[-2.03,8],[2.02,22.5],[-1.35,6.35],[0,18.8]]){
    const {sea,p,act,can}=visit();Object.assign(p,{x,z,angle:39,pitch:-.8});
    assert.equal(act('E',false),'approach');
    for(let i=0;i<240&&sea.ship.arriving;i++){
      glideHome(sea.ship,p,1/60,false);assert.ok(can(p.x,p.z),`${p.x},${p.z}`);
    }
    assert.deepEqual(p,foyer);assert.equal(sea.ship.arriving,undefined);
  }
  const {sea,p,act}=visit();act('E',false);glideHome(sea.ship,p,.15,false);interruptHome(sea.ship);
  const here={...p};glideHome(sea.ship,p,5,false);assert.deepEqual(p,here);act('R');assert.deepEqual(p,snowyBridge);
  act('E');assert.deepEqual(p,foyer);
});

test('a tapped frame, smooth pan, interrupted pan and reduced-motion cycle use the same viewpoints',()=>{
  const {sea,p,act,can}=visit(),s=sea.ship;
  act('E');assert.equal(openPrint(s,p,1,false),'move');assert.deepEqual(p,viewing(1));
  assert.equal(act('E',false),'approach');glideHome(s,p,.24,false);
  assert.ok(p.x>prints[1].x&&p.x<prints[2].x&&can(p.x,p.z));glideHome(s,p,.6,false);
  assert.deepEqual(p,viewing(2));act('E',false);glideHome(s,p,.2,false);interruptHome(s);
  assert.equal(s.memory,undefined);assert.ok(can(p.x,p.z));
  for(const i of [0,1,2,0]){act('E');assert.deepEqual(p,viewing(i));assert.equal(s.arriving,undefined);}
  act('Q');assert.ok(atHome(s)&&s.memory==null);act('R');assert.deepEqual(p,foyer);
});

test('window snow and all three frames survive a journal round trip; impossible poses are rejected',()=>{
  const {sea,p,act}=visit(),s=sea.ship;
  const snap=()=>({...bookmark('rainbow',p,{rainbow:sea,sky:{hour:19,weather:'clear',rain:0,bow:0,opacity:1}}),src:'data:image/jpeg;base64,/9j/abcd'});
  act('G');
  for(let i=0;i<=windowIndex;i++){
    if(i===windowIndex){act('G');assert.equal(homeActions(s,p).use,'snowStars');assert.equal(act('E'),'stars');assert.equal(s.effect,17);}
    else if(i)act('E');
    const q=JSON.parse(JSON.stringify(snap()));assert.ok(validateEntry(q));assert.equal(placeName(q,k=>k),'game.port_uranus');
    assert.equal(q.rainbow.memory,i);assert.deepEqual(q.pose,viewing(i));
    assert.ok(!validSeaPrint(q.rainbow,{...p,x:p.x+.25}));
    for(const change of [{seat:true},{land:false},{course:'crater'},{step:0},{memory:null},{memory:'0'},{memory:-1},{memory:4},{memory:.5}])
      assert.ok(!validSeaPrint({...seaPrint(sea),...change},p));
  }
  act('Q');assert.equal(homeActions(s,p).use,'sitDiya');act('E');act('G');assert.equal(s.memory,0);
  act('Q');act('Q');assert.deepEqual(p,bridgePose);assert.equal(sea.ship.effect,null);
});

test('the snow arrangement rests the drums and the snow bridge does not rename the existing painting',()=>{
  assert.equal(soaring.mixes.snowfall.drums,0);assert.ok(soaring.mixes.snowfall.bass<soaring.mixes.outbound.bass);
  assert.equal(parkWords['game.snowBridge'][0],'卧雪桥');
  for(const [memory,pos] of [[undefined,snowyBridge],[undefined,foyer],[0,viewing(0)],[windowIndex,viewing(windowIndex)]]){
    for(const word of Object.values(homeActions({memory},pos)))assert.equal(parkWords['game.'+word]?.length,2,word);
  }
});
