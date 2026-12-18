import test from 'node:test';
import assert from 'node:assert/strict';
import {course,mooring,launchSite,islets,castOff,signal,helm,advanceVoyage,afloat,
  busy,range,bearing,radius,clearShore} from '../js/park/navigation.mjs';
import {messages} from '../js/locales.mjs';

function until(v,p,stop,dt=.05){
  for(let i=0;i<Math.ceil(40/dt)&&!stop();i++)advanceVoyage(v,p,dt,0,0,0,false);
  assert.ok(stop(),`lost at ${v.count}: ${JSON.stringify(p)}`);
}
test('the three kites, transfer and three simulated readings form a single voyage',()=>{
  for(const dt of [1/60,.084]){
    const p={...launchSite},v=castOff();
    assert.equal(helm(v,p),'followWind');signal(v,p);
    until(v,p,()=>helm(v,p)==='passChart',dt);
    assert.equal(v.count,3);assert.equal(afloat(v),false);
    signal(v,p);const before=v.change;signal(v,p);
    assert.equal(v.change,before);assert.equal(helm(v,p),'');
    until(v,p,()=>afloat(v),dt);
    assert.equal(v.count,4);assert.equal(range(mooring,p),0);assert.equal(v.y,0);
    for(let i=0;i<3;i++){
      assert.equal(helm(v,p),'autoSail');signal(v,p);
      until(v,p,()=>helm(v,p)==='soundWater',dt);
      assert.ok(range(p,course[i+4])<6.6);signal(v,p);signal(v,p);
      const {x,z}=p;advanceVoyage(v,p,.02,1,1,1,false);
      assert.equal(range(p,{x,z}),0);assert.equal(v.samples.length,i);
      until(v,p,()=>!busy(v),dt);assert.equal(v.samples.length,i+1);
      assert.match(v.samples[i].ph,/^\d\.\d\d$/);assert.ok(+v.samples[i].ntu>0);
    }
    assert.equal(v.count,7);assert.ok(v.whale);assert.equal(helm(v,p),'');
    until(v,p,()=>helm(v,p)==='singAgain',dt);
    const last=v.whale,log=structuredClone(v.line);
    advanceVoyage(v,p,.08,1,1,0,false);signal(v,p);
    assert.notEqual(v.whale,last);assert.equal(v.samples.length,3);assert.deepEqual(v.line,log);
  }
});
test('manual steering and altitude take priority, and a high overflight does not claim a kite',()=>{
  const v=castOff(),p={...launchSite};signal(v,p);
  for(let i=0;i<80;i++)advanceVoyage(v,p,.05,0,0,1,false);
  assert.equal(v.y,38);assert.ok(!v.auto);
  for(let i=0;i<60;i++)advanceVoyage(v,p,.05,0,1,0,false);
  assert.equal(v.count,0);
  signal(v,p);until(v,p,()=>v.count===1);
  advanceVoyage(v,p,.05,1,-1,0,false);assert.equal(v.auto,false);
  for(let i=0;i<600;i++)advanceVoyage(v,p,.05,0,-1,-1,false);
  assert.ok(Math.hypot(p.x,p.z)<=radius+1e-6);assert.equal(v.y,3.4);
  assert.ok(islets.every(([x,z,r])=>range({x,z},p)>=r+2));
});
test('pilot reacquires every bearing from around the rim without running aground',()=>{
  for(let i=0;i<course.length;i++)for(let k=0;k<50;k++){
    const a=2*Math.PI*k/50,p={x:Math.sin(a)*110,z:Math.cos(a)*110,angle:a,pitch:0};
    clearShore(p,2.2);
    const v=castOff();v.count=i;v.y=afloat(v)?0:38;
    signal(v,p);
    until(v,p,()=>i<3?v.count>i:['passChart','soundWater'].includes(helm(v,p)));
    assert.ok(v.line.every(pt=>islets.every(([x,z,r])=>range({x,z},pt)>r+2)));
  }
});
test('reduced motion keeps handoffs and samples explicit; reversing never crosses a buoy',()=>{
  const p={...mooring,pitch:.3,angle:1},v=castOff();v.count=3;
  signal(v,p,true);assert.ok(afloat(v)&&!busy(v));
  Object.assign(p,{...course[4],z:course[4].z-5,angle:0});
  for(let i=0;i<30;i++)advanceVoyage(v,p,.08,0,-1,1,true);
  assert.ok(range(p,course[4])>=2.17);assert.equal(v.y,0);assert.equal(v.count,4);
  signal(v,p,true);assert.equal(v.samples.length,1);assert.equal(v.count,5);
  assert.equal(bearing(mooring,course[4])>0,true);
});
test('long detours keep the launch point and bound the track and twin wake',()=>{
  const p={x:0,z:0,pitch:0,angle:0},v=castOff();v.count=4;v.y=0;
  for(let i=0;i<6000;i++)advanceVoyage(v,p,.084,.64,1,0,false);
  assert.ok(v.line.length<=640);assert.ok(v.wake.length<=52);assert.ok(range(v.line[0],{x:0,z:0})<1);
});
test('chart, controls and simulated telemetry are available in both languages',()=>{
  for(const k of [...course.map(s=>s.key),'voyage','keepChart','mockLog','pilotHelp','followWind','passChart','autoSail','soundWater','singAgain']){
    const label=messages['game.'+k];assert.ok(label[0]&&label[1],k);
  }
});
