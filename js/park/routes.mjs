// One survey per world. Coordinates are shared by the landmarks, compass,
// guided routes, hand-flown approaches and return addresses in the journal.
export const routes={
  metro:{name:['城市没有睡着','The city stays up'],ink:'#87e6ee',path:[[0,10],[0,-6],[0,-28]],verb:['乘高架列车','Ride the night train'],extra:['玻璃电梯','Glass lift']},
  archive:{name:['知识的灯塔','Library of light'],ink:'#f8c573',path:[[-3,10],[3,0],[0,-13]],quiz:[
    ['通知：九点开放。旧答：八点。','Opens at 9. Old answer: 8.',1],['电话簿里有两张相同的卡片。','One contact appears twice.',2],['新增了渡口，目录里却没有。','The new ferry has no entry.',0]]},
  copper:{name:['电路之森','Circuit forest'],ink:'#7af6c8',path:[[0,11],[5,-2],[-4,-16]],quiz:[
    ['发送端 9600，接收端 4800。','TX 9600 · RX 4800',2],['定时器已经到期，CPU 却收不到通知。','Timer expired. CPU received no interrupt.',0],['最后一段铜线断开了。','The final copper trace is open.',1]]},
  delivery:{name:['无人机速递','Airmail'],ink:'#efae71',path:[[0,19,7],[24,-24,14],[-9,-16,4]],verb:['投递包裹','Deliver parcel'],extra:['计时试飞','Time trial']},
  survey:{name:['深蓝航线','Blue soundings'],ink:'#59cbd1',path:[[-6,11],[7,-5],[-9,-24]],verb:['取水检测','Test water'],extra:['切换航点','Plot next buoy']},
  mist:{name:['雾海之上','Above the mist'],ink:'#efc997',path:[[-3,10],[3,-3],[0,-20]],verb:['立下路标','Plant a flag'],extra:['展开滑翔翼','Unfurl glider']},
  shower:{name:['浮世夜雨','Rain over the bridge'],ink:'#ff8e52',path:[[0,11],[0,-4],[0,-23]],verb:['点亮灯笼','Light lantern'],extra:['撑开纸伞','Open parasol']},
  dawnSail:{name:['印象黎明','First light'],ink:'#ffa581',path:[[-4,12],[6,-6],[0,-25]],verb:['收一缕晨光','Catch the light'],extra:['扬帆','Raise sail']},
  scroll:{name:['千里江山','Jade peaks'],ink:'#59c7ad',path:[[0,9],[7,-6],[-5,-24]],verb:['落印','Press seal'],extra:['御风','Ride the wind']},
  stag:{name:['月下松林','Moonlit pines'],ink:'#afdcf8',path:[[-3,8],[4,-6],[0,-22]],verb:['轻唤白鹿','Call the deer'],extra:['等月升起','Raise the moon']},
  codex:{name:['星辰手稿','Celestial codex'],ink:'#ebbc76',path:[[0,11],[-4,-1],[3,-16]],quiz:[['12 齿主动轮 · 减速一半','12 teeth in · half speed out',1],['24 齿主动轮 · 同速','24 teeth in · same speed',1],['36 齿主动轮 · 转速三倍','36 teeth in · triple speed',0]]},
  squall:{name:['神秘的夜航','A voyage in the dark'],ink:'#7bc8de',path:[[6,8],[-8,-7],[4,-26]],verb:['回应灯塔','Signal the beacon'],extra:['迎风满帆','Full sail']},
  dream:{name:['梦的花园','A garden dreaming'],ink:'#b2de76',path:[[-7,11],[7,-3],[-7,-17]],verb:['唤醒遗迹','Wake the ruin'],extra:['点亮萤火','Summon fireflies']}
};
export const cityPrints=['1000040318','1000040334','IMG_6825','1000040337','7CD650E5A1EAB187FB1FAFA272CC7822'];
export const chapterNames=Object.keys(routes);
const options={archive:[['补录','Add'],['改正','Edit'],['删重','Deduplicate']],copper:[['开中断','Enable IRQ'],['接通','Bridge gap'],['同步','Sync baud']],codex:['12','24','36'].map(s=>[s+' 齿',s+' teeth'])};
export const routeWords=Object.fromEntries(chapterNames.map(id=>['game.'+id,routes[id].name]));
export function startChapter(id){
  const r=routes[id];if(!r)return;
  return {id,age:0,done:0,order:0,mask:0,choice:0,auto:false,extra:false,clock:false,score:0,ride:0,lift:0,alt:0,air:false,charge:100,flash:-10,phase:0,
    origin:id==='dream'?{x:-1.7,z:26,angle:-.34,pitch:.064}:{x:0,z:id==='delivery'?29:20,angle:0,pitch:id==='delivery'?.18:id==='metro'?.22:id==='mist'?.12:-.043}};
}
export function landmark(a){
  const path=routes[a.id].path,[x,z,y]=path[a.order%3];
  if(a.id==='delivery'&&a.order===2)return [x+2.7*Math.sin(a.age*.46),z,y];
  return [x,z,y];
}
export function baseHeight(id,x,z){
  if(id==='mist')return Math.max(0,(17-z)*.219)+Math.sin(z*.32)*.24;
  if(id==='shower')return 2.5+2.7*Math.cos((z+3)*.057);
  if(id==='scroll')return 4+(17-z)*.13;
  return 0;
}
export const eyeLevel=(a,p)=>baseHeight(a.id,p.x,p.z)+1.67+a.alt+a.lift*34;
export const maze=[[0,15,-7],[0,5,7],[0,-9,-7],[0,-22,6]];
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
export function reach(a,p){
  const [x,z,y]=landmark(a);return Math.hypot(x-p.x,z-p.z,y?y-eyeLevel(a,p):0);
}
export function afford(a,p,en){
  const e=Number(en),tr=(zh,eng)=>en?eng:zh;
  const r=routes[a.id],q=r.quiz?.[a.order],close=reach(a,p)<3.2;
  if(a.id==='metro'&&!a.ride&&!a.lift&&p.z< -24)return [tr('走进亮灯的窗','Enter the lit window'),r.extra[e],tr('是刚才的灯塔。','The beacon is still lit.')];
  if(a.id==='metro')return [a.ride?tr('在下一站下车','Leave train'):a.lift>.9?a.air?tr('返回天台','Return to roof'):tr('飞越城市','Fly over town'):r.verb[e],a.lift>.5?tr('回到街上','To street'):r.extra[e],tr('雨夜街道 · 高架线 · 天台','Street · elevated line · roof')];
  const next={shower:tr('雨滴化作电路','Follow a signal'),codex:tr('试飞机翼','Test the wings'),survey:tr('返航','Return'),delivery:tr('再飞一次','Fly again')};
  if(a.done===3)return [next[a.id]||tr('下一卷','Next chapter'),tr('重游','Replay'),a.id==='survey'?tr('上游浮标 · 找到模拟污染源','Upstream · simulated source traced'):a.clock?`${a.score.toFixed(1)} s`:tr('纪念物已放进阁楼','A keepsake for the loft')];
  let side=r.extra?.[e]||tr('验证','Verify');
  if(a.extra)side=({dream:tr('让萤火落下','Dim the fireflies'),stag:tr('月落','Lower the moon'),mist:tr('落地','Land'),scroll:tr('落地','Land'),shower:tr('收伞','Close parasol')})[a.id]||tr('收帆','Reef sail');
  if(a.id==='delivery'&&a.clock)side=tr('自由配送','Free flight');
  if(q&&close)return [tr('选择：','Select: ')+options[a.id][a.choice][e]+' ↻',side,q[e]];
  const verb=a.auto?tr('自己掌舵','Take control'):tr('跟随引路灯','Follow the light');
  if(q)side=tr('走近机关','Approach');
  const hint=a.id==='survey'?tr('模拟浊度 ','Turbidity ')+(2+68*Math.exp(-Math.hypot(p.x+9,p.z+24)/10)).toFixed(1)+' NTU':a.id==='delivery'?`${Math.round(a.charge)}%  ·  ${eyeLevel(a,p).toFixed(1)} m`+(a.clock?`  /  ${a.score.toFixed(1)} s`:''):tr('第 '+(a.order+1)+' 站','Station '+(a.order+1));
  return [close?r.verb[e]:verb,side,hint];
}
export function operate(a,p,side=false){
  const id=a.id,r=routes[id];
  if(id==='metro'){
    if(!side&&!a.ride&&!a.lift&&p.z< -24)return 'hearth';
    if(!side&&a.lift!==a.phase)return;
    if(side){if(a.ride)a.mask|=1;a.ride=0;a.extra=false;a.air=false;a.alt=0;a.phase=a.phase?0:1;Object.assign(p,{x:0,z:16,angle:0,pitch:a.phase?.19:.12});}
    else if(a.air){a.air=a.extra=false;a.alt=0;Object.assign(p,{x:0,z:16,pitch:-.1,angle:0});}
    else if(a.lift>.9){a.air=true;a.extra=true;p.z=8;p.pitch=-.37;a.mask|=4;}
    else if(a.ride){a.ride=0;a.mask|=1;}
    else{a.phase=0;a.ride=.01;Object.assign(p,{x:0,z:23,angle:0,pitch:.055});}
    a.done=[1,2,4].filter(k=>a.mask&k).length;return;
  }
  if(a.done===3)return side?'restart':({shower:'copper',codex:'mist',delivery:'restart',survey:'loft'}[id]||chapterNames[chapterNames.indexOf(id)+1]||'loft');
  if(r.quiz&&reach(a,p)<3.2){
    if(!side){a.choice=(a.choice+1)%3;return;}
    if(a.choice!==r.quiz[a.order][2])return 'retry';
  }else if(side&&!r.quiz){
    if(id==='survey'){do{a.order=(a.order+1)%3;}while(a.mask&(1<<a.order));a.auto=false;}
    else if(id==='delivery'){a.clock=!a.clock;a.score=0;a.charge=100;}
    else{a.extra=!a.extra;if(id==='mist'||id==='scroll')a.air=a.extra;}
    return;
  }else if(reach(a,p)>=3.2){a.auto=!a.auto;return;}
  a.auto=false;a.mask|=1<<a.order;a.done++;a.choice=0;a.flash=a.age;
  if(a.done<3)do{a.order=(a.order+1)%3;}while(a.mask&(1<<a.order));
  return a.done===3?'kept':'lit';
}
export function roam(a,p,dt,dx,dy,up,reduced=false){
  a.age+=dt;const id=a.id;
  if(id==='metro'){
    if(a.ride){a.ride+=dt;p.z=23-a.ride*5.6;if(p.z< -28)operate(a,p);return;}
    if(a.lift===1&&!a.air){a.mask|=2;a.done=[1,2,4].filter(k=>a.mask&k).length;}
    if(a.lift!==a.phase){a.lift=reduced?a.phase:clamp(a.lift+dt*(a.phase?1:-1)*.25,0,1);return;}
    if(a.phase&&!a.air){
      const c=Math.cos(p.angle),s=Math.sin(p.angle);
      p.x=clamp(p.x+dt*(c*dx+s*dy)*3,-5.36,5.36);p.z=clamp(p.z+dt*(s*dx-c*dy)*3,10.53,21.46);return;
    }
  }
  if(id==='delivery'&&a.done<3){
    if(a.clock)a.score+=dt;
    a.charge-=dt*(.46+.37*Math.hypot(dx,dy,up));if(a.charge<=0){a.charge=100;a.score+=10;Object.assign(p,a.origin);a.alt=0;return;}
  }
  if(dx||dy||up)a.auto=false;
  if(!a.auto&&id==='squall'&&!reduced)p.x=clamp(p.x+.6*dt*Math.sin(a.age*.71),-12,12);
  const [x,z,y]=landmark(a);let tx=x,tz=z;
  if(id==='dream')for(const [,w,gap] of maze){
    if((p.z-w)*(z-w)<0&&Math.abs(p.z-w)>.04){tx=gap;tz=Math.abs(p.x-gap)>1.29?w+Math.sign(p.z-w)*1.28:w+Math.sign(z-w)*1.81;break;}
  }
  const speed=id==='delivery'||a.air?9:a.extra?6.7:4.91;
  if(a.auto){
    const delta=Math.atan2(tx-p.x,p.z-tz)-p.angle;
    p.angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*4.7);
    const k=Math.min(1,speed*dt/Math.max(.01,Math.hypot(tx-p.x,tz-p.z)));
    p.x+=(tx-p.x)*k;p.z+=(tz-p.z)*k;
    if(y){
      a.alt+=clamp(y-eyeLevel(a,p),-dt*5.4,dt*5.4);
      p.pitch+=(Math.atan2(y-eyeLevel(a,p),Math.max(4,reach(a,p)))-p.pitch)*dt*3;
    }else if(a.alt>0){a.alt=Math.max(0,a.alt-dt*4);a.air=a.extra=false;}
    if(reach(a,p)<(id==='delivery'?1.25:2.74))a.auto=false;
    return;
  }
  const c=Math.cos(p.angle),s=Math.sin(p.angle),k=speed*dt/Math.max(1,Math.hypot(dx,dy));
  const range=id==='shower'?3.22:id==='archive'||id==='copper'?7.44:id==='scroll'&&!a.air?7.26:id==='mist'&&!a.air?7.81:id==='metro'&&!a.air?5.12:id==='delivery'?38:12;
  const nx=clamp(p.x+k*(dx*c+dy*s)+(id==='delivery'&&a.clock?dt*1.35*Math.sin(a.age):0),-range,range),nz=clamp(p.z+k*(dx*s-dy*c),-33,31);
  if(id!=='dream'||!maze.some(([,w,gap])=>Math.abs(nz-w)<.96&&Math.abs(nx-gap)>2.08))p.z=nz;
  if(id!=='dream'||!maze.some(([,w,gap])=>Math.abs(p.z-w)<.96&&Math.abs(nx-gap)>2.08))p.x=nx;
  if(a.air||id==='delivery')a.alt=clamp(a.alt+(up||Math.sin(p.pitch)*dy)*dt*7+(a.air&&a.alt<5?dt*3:0),0,22);
  else if(a.alt>0)a.alt=Math.max(0,a.alt-dt*4);
}
