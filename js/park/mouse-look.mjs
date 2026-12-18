// A single bad axis must not tilt an otherwise steady pan. A large step
// needs a preceding sample in the same direction, not just *any* movement.
function step(value,previous,onset){
  if(Math.abs(value)<=onset)return value;
  return value*previous>0&&Math.abs(value)<=3*Math.abs(previous)?value:0;
}
export function mouseLook(){
  let yaw=0,pitch=0,prevX=0,prevY=0,last=-Infinity;
  function reset(){yaw=pitch=prevX=prevY=0;last=-Infinity;}
  function add(dx,dy,scale,stamp,vertical=scale){
    if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Number.isFinite(stamp))return;
    if(stamp-last>120||stamp<last)prevX=prevY=0;
    // A warp cannot seed the next sample. Filter before applying the user's
    // sensitivity, so changing it never changes which packets are accepted.
    if(Math.abs(dx)>240||Math.abs(dx*scale)>.52)dx=0;
    if(Math.abs(dy)>160||Math.abs(dy*vertical)>.34)dy=0;
    yaw+=step(dx,prevX,72)*scale;
    pitch+=step(dy,prevY,40)*vertical;
    prevX=dx;prevY=dy;last=stamp;
  }
  function sample(event){
    add(event.movementX,event.movementY,.0018,event.timeStamp,.00135);
  }
  function locked(event){
    // A coalesced pointermove and its compatibility mousemove describe the
    // same motion. Use the samples INSTEAD of their sum, never in addition.
    const samples=event.getCoalescedEvents?.();
    if(samples?.length>1){for(const e of samples)sample(e);}
    else sample(event);
  }
  function apply(dt,rotate,gain=1){
    if(!yaw&&!pitch)return;
    // Even a stalled frame cannot rotate more than 9° across or 4° down.
    // Discard excess rather than coasting after the mouse stops.
    const seconds=Math.min(1/54,Math.max(1/120,dt));
    const factor=Math.max(1,Math.abs(yaw*gain)/(8.4*seconds),Math.abs(pitch*gain)/(3.6*seconds));
    rotate(yaw,pitch,gain/factor);
    yaw=pitch=0;
  }
  return {add,locked,apply,reset};
}

// Ask for unaccelerated input first. A permissions denial is not a reason
// to retry; only fall back when the browser cannot provide raw movement.
export async function requestMouseLock(canvas){
  try{await canvas.requestPointerLock({unadjustedMovement:true});}
  catch(error){
    if(error.name!=='NotSupportedError'&&error.name!=='TypeError')throw error;
    await canvas.requestPointerLock();
  }
}

export function bindMouseSettings(panel){
  const speed=panel.querySelector('#mouse-speed'),drag=panel.querySelector('#drag-only');
  const key='charles-park-mouse-v1';
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Number.isFinite(saved?.speed))speed.value=saved.speed;
    drag.checked=saved?.drag===true;
  }catch{}
  const settings={};
  function update(){
    settings.gain=speed.valueAsNumber/100;
    settings.drag=drag.checked;
    panel.querySelector('output').value=speed.value+'%';
  }
  update();panel.oninput=update;
  panel.onchange=()=>{
    try{localStorage.setItem(key,JSON.stringify({speed:speed.valueAsNumber,drag:drag.checked}));}catch{}
  };
  window.addEventListener('pointerdown',e=>{if(panel.open&&!panel.contains(e.target))panel.open=false;});
  return settings;
}
