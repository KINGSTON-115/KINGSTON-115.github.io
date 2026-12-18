// Cut through a growing motif in the last real frame. The new landscape is
// already being drawn below the transparent centre of the iris.
export function segue(world,kind){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const still=document.createElement('canvas'),layer=document.createElement('canvas');world.imprint(still);
  const w=layer.width=still.width,h=layer.height=still.height,c=layer.getContext('2d'),start=performance.now();
  layer.id='iris';document.getElementById('iris')?.remove();document.body.append(layer);
  const tau=Math.PI*2,extent=Math.hypot(w,h)*.69;
  function draw(now){
    const u=Math.min(1,(now-start)/2020),v=u*u*(3-2*u),r=extent*v*v;
    if(u===1||!layer.isConnected){layer.remove();return;}
    c.clearRect(0,0,w,h);c.save();c.translate(w/2,h*(.68-.34*v));c.drawImage(still,-w/2,-h*(.68-.34*v));
    c.globalCompositeOperation='destination-out';c.beginPath();c.arc(0,0,r+1,0,tau);c.fill();c.globalCompositeOperation='source-over';
    c.globalAlpha=Math.min(1,(1-u)*6);c.shadowBlur=12;c.shadowColor='#ffab56';
    if(kind==='copper'){
      for(let j=0;j<8;j++){
        c.strokeStyle=j%2?'#acffdc':'#ffc789';c.lineWidth=2.3;c.beginPath();c.arc(0,0,r*.61+j*17,0,tau);c.stroke();
        c.rotate(tau/8);c.beginPath();c.moveTo(r,0);c.lineTo(r+74,0);c.lineTo(r+177,103);c.lineTo(r+239,103);c.stroke();c.beginPath();c.arc(r+239,103,7,0,tau);c.stroke();
      }
    }else if(kind==='garden'){
      for(let j=0;j<18;j++){
        c.rotate(tau/18);c.fillStyle=j%2?'#f8bfc4':'#fffbe6';c.beginPath();c.roundRect(-17,r-7,34,94-v*28,3+v*14);c.fill();
        if(j%3!==0){c.fillStyle='#22444a';c.fillRect(10,r-25,13,55);}
      }
    }else{
      for(let i=0;i<52;i++){
        c.rotate(.49);c.lineWidth=2+i%8;c.strokeStyle=['#ffd86d','#fffcce','#66c0dc','#3870b0'][i%4];
        c.beginPath();c.arc(0,0,r*.86+3+i*2,v*6,v*6+.37+i*.012);c.stroke();
      }
    }
    c.restore();requestAnimationFrame(draw);
  }
  draw(start);
}
