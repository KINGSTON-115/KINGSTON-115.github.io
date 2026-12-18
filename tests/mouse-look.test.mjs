import test from 'node:test';
import assert from 'node:assert/strict';
import {mouseLook,requestMouseLock} from '../js/park/mouse-look.mjs';

const xScale=.0018,yScale=.00135;
const packet=(movementX,movementY,timeStamp)=>({movementX,movementY,timeStamp});
function camera(){
  const mouse=mouseLook(),turns=[];
  const move=(...args)=>mouse.locked(packet(...args));
  const frame=(dt=1/60,gain=1)=>mouse.apply(dt,(x,y,k)=>turns.push([x*k,y*k]),gain);
  return {mouse,move,frame,turns};
}
function near(a,b){assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);}

test('small motions preserve sensitivity and a net zero frame leaves auto navigation alone',()=>{
  const {move,frame,turns}=camera();
  move(5,1,0);move(8,-4,2);frame();
  move(-3,2,20);move(3,-2,23);frame();frame();
  assert.equal(turns.length,1);
  near(turns[0][0],13*xScale);near(turns[0][1],-3*yScale);
});

test('pointer warps and invalid packets do not swallow adjacent real input',()=>{
  const {move,frame,turns}=camera();
  move(960,740,0);frame();
  move(6,-3,12);move(-960,740,13);move(0,-1380,14);move(0,1380,15);
  move(NaN,7,16);move(8,Infinity,17);move(9,9,NaN);move(-2,7,18);frame();
  assert.equal(turns.length,1);
  near(turns[0][0],4*xScale);near(turns[0][1],4*yScale);
});

test('an isolated cross-axis jump on a steady pan cannot accumulate into a dive',()=>{
  for(const gain of [.2,1,1.8]){
    const {move,frame,turns}=camera();
    for(let i=0;i<30;i++){
      move(4,0,32*i);frame(1/60,gain);move(4,74,32*i+16);frame(1/60,gain);
    }
    assert.equal(turns.length,60);
    for(const [yaw,pitch] of turns){near(yaw,4*xScale*gain);near(pitch,0);}
    move(-90,5,960);frame(1/60,gain);
    near(turns.at(-1)[0],0);near(turns.at(-1)[1],5*yScale*gain);
  }
});

test('coalesced pointer samples replace the total, retaining the good axes',()=>{
  const {mouse,frame,turns}=camera();
  mouse.locked({...packet(12,78,3),getCoalescedEvents:()=>[packet(5,2,1),packet(4,74,2),packet(3,2,3)]});
  frame();near(turns[0][0],12*xScale);near(turns[0][1],4*yScale);
  mouse.locked({...packet(5,-1,20),getCoalescedEvents:()=>[]});
  frame();near(turns[1][0],5*xScale);near(turns[1][1],-yScale);
});

test('only recent movement in the same direction can confirm a large step',()=>{
  const {mouse,move,frame,turns}=camera();
  move(90,0,0);frame();assert.equal(turns.length,0);
  move(90,0,12);frame(1/60,.4);near(turns[0][0],90*xScale*.4);
  move(-90,0,25);frame();
  move(-90,0,200);frame();
  move(-90,0,1);frame();
  move(-46,4,7);mouse.reset();move(-90,0,12);frame();
  assert.equal(turns.length,1);
});

test('frame bursts respect both speed limits even after stalls and stop without coasting',()=>{
  for(const fps of [12,30,60,120,240]){
    for(const [x,y] of [[27,34],[-42,7],[0,-38]]){
      const {move,frame,turns}=camera();
      for(let i=0;i<40;i++)move(x,y,i);
      frame(1/fps,1.8);frame(1/fps);
      assert.equal(turns.length,1);
      const [yaw,pitch]=turns[0];
      near(yaw*y*yScale,pitch*x*xScale);
      near(Math.max(Math.abs(yaw)/8.4,Math.abs(pitch)/3.6),1/Math.max(54,Math.min(fps,120)));
      assert.ok(Math.abs(yaw)<Math.PI/20&&Math.abs(pitch)<Math.PI/45&&pitch*y>0);
    }
  }
});

test('continuous quick pans and unlocked mouse drags respond on each frame',()=>{
  for(const drag of [false,true]){
    const {mouse,move,frame,turns}=camera();
    const scale=2.72/760;
    for(let i=0;i<8;i++){
      if(drag)mouse.add(35,-10,scale,i*16);else move(55,-10,i*16);
      frame();assert.equal(turns.length,i+1);
      near(turns[i][0],drag?35*scale:55*xScale);near(turns[i][1],-10*(drag?scale:yScale));
    }
    mouse.add(580,-370,scale,130);frame();assert.equal(turns.length,8);
  }
});

test('request raw input, retry unsupported options, never retry a denied lock',async()=>{
  for(const name of [null,'NotSupportedError','TypeError','NotAllowedError']){
    const calls=[];
    const lock=requestMouseLock({requestPointerLock(options){
      calls.push(options);
      if(options&&name)return Promise.reject(Object.assign(new Error(),{name}));
    }});
    if(name==='NotAllowedError')await assert.rejects(lock,{name});else await lock;
    const expected=[{unadjustedMovement:true}];
    if(name==='NotSupportedError'||name==='TypeError')expected.push(undefined);
    assert.deepEqual(calls,expected);
  }
});
