// Pointer lock reports relative motion. A cursor warp can look like a real
// movement of hundreds of pixels, especially at a lock or focus boundary.
// Use radians so the drag fallback and pointer lock have the same safeguards.
export function mouseLook(){
  let yaw=0,pitch=0,last=-Infinity;
  function reset(){yaw=pitch=0;last=-Infinity;}
  function add(dx,dy,scale,stamp){
    const x=dx*scale,y=dy*scale;
    if(!Number.isFinite(x)||!Number.isFinite(y))return;
    const cold=stamp-last>120||stamp<last;
    if(Math.abs(x)>(cold ? .30 : .52)||Math.abs(y)>(cold ? .20 : .34))return;
    if(x||y)last=stamp;
    yaw+=x;pitch+=y;
  }
  function apply(dt,rotate){
    if(!yaw&&!pitch)return;
    // Bound the combined movement of all packets delivered before one draw.
    // Discard excess rather than letting the camera coast after the mouse stops.
    const seconds=Math.min(1/36,Math.max(1/120,dt));
    const factor=Math.max(1,Math.abs(yaw)/(17*seconds),Math.abs(pitch)/(9*seconds));
    rotate(yaw/factor,pitch/factor,1);
    yaw=pitch=0;
  }
  return {add,apply,reset};
}
