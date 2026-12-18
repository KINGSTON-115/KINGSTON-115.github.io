// A didactic lateral servo, not a calibration for physical hardware. The car
// measures the trace under its axle; it doesn't know the path ahead.
export const length=258,period=1/120;
export const presets={
  gentle:[3,.15,3.8],hunt:[23,2,.6],balanced:[13,2.5,5],
};
export function trace(d){
  const v=Math.max(0,Math.min(1,d/28,(length-d)/20));
  return v*v*(3-2*v)*(4*Math.sin(d*.113)+2.4*Math.sin(d*.196)+1.2*Math.sin(d*.317));
}
export function resetCar(c,params=presets.gentle){
  Object.assign(c,{gains:params.slice(),speed:9,velocity:0,motor:0,integral:0,derivative:0,
    error:0,sum:0,samples:0,delay:0,miss:0,peak:0,plot:[],rms:0});
}
const clamp=(v,m)=>Math.min(m,Math.max(-m,v));
export function drive(c,dt){
  if(c.phase!=='play')return;
  const [kp,ki,kd]=c.gains;
  c.delay+=dt;
  while(c.delay+1e-10>=period){
    c.delay-=period;
    const error=trace(c.d)-c.x;
    c.integral=clamp(c.integral+error*period,2.25);
    c.derivative+=.22*((error-c.error)/period-c.derivative);
    const u=kp*error+ki*c.integral+kd*c.derivative;
    // Actuator saturation, a short motor lag and a slight rightward bias.
    c.motor+=(clamp(u,32)-c.motor)*.1;
    c.velocity+=(c.motor+1.9-.42*c.velocity)*period;
    c.x+=c.velocity*period;
    c.bank=clamp(c.velocity/c.speed,1);
    c.speed=10-Math.min(4,Math.abs(error)*1.21);
    c.d=Math.min(length,c.d+c.speed*period);c.time+=period;
    c.error=error;c.peak=Math.max(c.peak,Math.abs(error));
    c.sum+=error*error;c.rms=Math.sqrt(c.sum/++c.samples);
    if(c.samples%5===0){c.plot.push(error);if(c.plot.length>160)c.plot.shift();}
    c.miss=Math.abs(error)>5?c.miss+period:0;
    c.bad=Math.abs(error)>2;c.flash=c.bad?.2:0;
    c.score=Math.round(1000*(c.d/length)/(1+.42*c.rms+.07*(c.time-c.d/10)));
    if(c.miss>.28||c.d===length){c.phase='done';break;}
  }
}
