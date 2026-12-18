import test from 'node:test';
import assert from 'node:assert/strict';
import {mouseLook} from '../js/park/mouse-look.mjs';

const sensitivity=.00235;
function camera(scale=sensitivity){
  const mouse=mouseLook(),turns=[];
  const move=(x,y,ms)=>mouse.add(x,y,scale,ms);
  const frame=(dt=1/60)=>mouse.apply(dt,(x,y,k)=>turns.push([x*k,y*k]));
  return {move,frame,turns,reset:mouse.reset};
}
function near(a,b){assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);}

test('small motions preserve sensitivity and a net zero frame leaves auto navigation alone',()=>{
  const {move,frame,turns}=camera();
  move(5,1,0);move(8,-4,2);frame();
  move(-3,2,20);move(3,-2,23);frame();frame();
  assert.equal(turns.length,1);
  near(turns[0][0],13*sensitivity);near(turns[0][1],-3*sensitivity);
});

test('pointer warps and invalid packets do not swallow adjacent real input',()=>{
  const {move,frame,turns}=camera();
  move(960,740,0);frame();
  move(6,-3,12);move(-960,740,13);move(0,-1380,14);move(0,1380,15);
  move(NaN,7,16);move(8,Infinity,17);move(-2,7,18);frame();
  assert.equal(turns.length,1);
  near(turns[0][0],4*sensitivity);near(turns[0][1],4*sensitivity);
});

test('idle, lock changes and clock discontinuities enforce first-packet limits',()=>{
  const {move,frame,turns,reset}=camera();
  move(0,0,1);move(150,0,2);move(0,90,3);frame();
  move(10,1,10);move(150,0,18);frame(.06);
  move(150,0,200);frame();
  move(10,4,210);reset();move(150,0,211);frame();
  move(1,2,219);move(150,0,5);frame();
  assert.equal(turns.length,2);
  near(turns[0][0],160*sensitivity);near(turns[0][1],sensitivity);
  near(turns[1][0],sensitivity);near(turns[1][1],2*sensitivity);
});

test('frame bursts keep their direction, cap both axes and stop without coasting',()=>{
  for(const fps of [12,30,60,120,240]){
    for(const [x,y] of [[27,34],[-42,7],[0,-38]]){
      const {move,frame,turns}=camera();
      for(let i=0;i<40;i++)move(x,y,i);
      frame(1/fps);frame(1/fps);
      assert.equal(turns.length,1);
      const [yaw,pitch]=turns[0];
      near(yaw*y,pitch*x);
      near(Math.max(Math.abs(yaw)/17,Math.abs(pitch)/9),1/Math.max(36,Math.min(fps,120)));
      assert.ok(pitch*y>0);
    }
  }
});

test('continuous quick pans and unlocked mouse drags respond on each frame',()=>{
  for(const scale of [sensitivity,2.72/760]){
    const {move,frame,turns}=camera(scale);
    for(let i=0;i<8;i++){
      move(55,-10,i*16);frame();
      assert.equal(turns.length,i+1);
      near(turns[i][0],55*scale);near(turns[i][1],-10*scale);
    }
    move(580,-370,130);frame();assert.equal(turns.length,8);
  }
});
