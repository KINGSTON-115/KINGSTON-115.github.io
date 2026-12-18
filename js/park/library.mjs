import {stair} from './spiral.mjs';
import {routes,chapterNames,landmark,afford,reach} from './routes.mjs';
import {brass,pine,walnut} from './joinery.mjs';
import {sign,group,workshop,tau} from './art.mjs';
const $=sel=>document.querySelector(sel);
export function routeHud(a,p,map,t){
  const [main,side,hint]=afford(a,p,document.documentElement.lang.startsWith('en'));
  const note=$('#studio-note'),way=$('#wayfinder');
  $('#use').hidden=false;
  const label=(q,v)=>{const el=$(q);if(el.textContent!==v)el.textContent=v;};
  for(const s of ['#armchair','#calling-card','#rise']){const el=$(s+' span');if(el.dataset.i18n)el.removeAttribute('data-i18n');}
  label('#use span',main);label('#armchair span',side);label('#calling-card span',t('game.folio'));
  label('#rise span',t('game.homePark'));label('#here span',t('game.'+a.id));label('#here b',a.done+' / 3');
  note.hidden=false;label('#studio-note',hint);
  way.hidden=a.id==='metro'||a.done===3||reach(a,p)<3.2;
  if(!way.hidden){const [arrow,title,distance]=way.children,[x,z]=landmark(a);
    arrow.hidden=false;arrow.style.transform=`rotate(${Math.atan2(z-p.z,x-p.x)-p.angle}rad)`;
    title.textContent='';distance.textContent=Math.ceil(reach(a,p))+' m';}
  map.paint();
}
// The local x axis is reversed: looking back from the telescope, the cabinet
// faces north. Picking and modelling use the same miniature positions.
export const shelfPose={x:0,z:.49,angle:Math.PI,pitch:.045};
const shelfZ=4.85,curios=[...chapterNames,'frame34'];
function slot(i){return {x:(i%7-3)*.57,y:i<7?.634:1.53};}
export function pickCurio(room,p){
  if(!room.up||room.eye!=null||room.climb||Math.cos(p.angle)>-.36)return;
  const d=(shelfZ-p.z)/-Math.cos(p.angle),x=-p.x-d*Math.sin(p.angle),y=1.62+d*Math.tan(p.pitch);
  if(d>6.5||Math.abs(x)>2||y<.51||y>2.4)return;
  return curios[Math.round(x/.57)+3+(y>1.41?7:0)];
}
function miniature(b,id,x,y,ink,kept){
  const color=kept?'!'+ink:'#81634f',trim=kept?'!#ffde99':brass;
  const part=(shape,dx,dy,w,h,d,tone=color,a=0)=>b.add(shape,tone,x+dx,y+dy,0,w,h,d,0,0,a);
  const bar=(a,c,u,v,w=.012)=>b.rod(trim,w,[x+a,y+c,.03],[x+u,y+v,.03]);
  if(kept)b.bulb(x,y+.55,0,.023,.55,ink);
  switch(id){
    case 'metro':
      for(let i=-1;i<=1;i++){
        part('box',i*.142,.22,.126,.27+.19*(i===0),.12);
        for(let j=0;j<3;j++)b.add('box',pine,x+i*.142,y+.145+j*.067,.064,.084,.023,.013);
      }break;
    case 'archive':
      for(const s of [-1,1]){part('box',s*.115,.25,.235,.29,.062,color,.27*s);bar(0,.092,.22*s,.15);}
      bar(0,.093,0,.389);break;
    case 'copper':
      part('box',0,.255,.293,.293,.152);
      for(const s of [-1,1])for(let j=-2;j<=2;j++)bar(s*.147,.255+j*.056,s*.211,.255+j*.056);
      break;
    case 'delivery':
      part('leaf',0,.235,.111,.074,.137);bar(-.18,.285,.18,.285);
      for(const s of [-1,1]){bar(.17*s,.28,.17*s,.34);part('post',s*.17,.344,.105,.024,.105);bar(0,.22,.08*s,.1);}break;
    case 'survey':
      part('leaf',0,.16,.254,.092,.13);part('box',-.036,.25,.18,.1,.17,trim);bar(0,.302,0,.46);part('orb',0,.44,.049,.049,.049);break;
    case 'mist':
      for(const s of [-1,1])part('cone',s*.082,s>0?.308:.215,.141,s>0?.45:.28,.14);break;
    case 'shower':
      bar(0,.085,0,.47);part('cone',0,.412,.254,.148,.25);part('post',0,.34,.249,.029,.249,trim);break;
    case 'dawnSail':
      part('leaf',0,.165,.235,.072,.107);bar(0,.145,0,.52);part('cone',.088,.344,.099,.274,.04,color,.28);break;
    case 'scroll':
      for(const s of [-1,1])bar(.115*s,.089,.115*s,.35,.021);
      part('cone',0,.4,.246,.17,.2);part('cone',0,.504,.148,.13,.14,trim);break;
    case 'stag':
      part('leaf',0,.235,.077,.13,.101);
      for(const s of [-1,1]){bar(.046*s,.3,.2*s,.49);bar(.13*s,.399,.114*s,.55);bar(.07*s,.322,.2*s,.358);}break;
    case 'codex':
      for(let j=0;j<16;j++){
        const a=tau*j/16,u=.181*Math.sin(a),v=.181*Math.cos(a);
        part('box',u,.301+v,.063,j%2?.068:.114,.062,color,-a);if(j%4===0)bar(0,.301,u,.301+v);
      }break;
    case 'squall':
      part('post',0,.243,.089,.322,.089);part('orb',0,.451,.064,.062,.064,trim);part('cone',0,.542,.125,.101,.125);break;
    case 'dream':
      for(let j=0;j<7;j++){const a=tau*j/7;part('leaf',.12*Math.cos(a),.307+.12*Math.sin(a),.102,.061,.059,color,a);}
      part('orb',0,.307,.068,.068,.079,trim);break;
    case 'frame34':
      for(let j=0;j<30;j++){
        const a=tau*j/30;part('orb',.193*Math.sin(a)**3,.326+.012*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),.028,.028,.028);
      }break;
  }
}
export function cabinet(scene,kept){
  const g=group(scene,0,stair.h,shelfZ,Math.PI),b=workshop(g);
  for(const y of [.54,1.44,2.34]){
    b.add('box',walnut,0,y,0,4.28,.11,.78);b.add('box',brass,0,y,.4,4.28,.03,.026);
  }
  for(const x of [-2.07,2.07]){
    b.add('post',brass,x,1.2,0,.051,2.4,.051);b.bulb(x,2.416,0,.054,1.1);
    b.rod(brass,.022,[x,2.36,0],[0,2.812,0]);
  }
  b.add('box',pine,0,1.41,-.28,4.12,1.82,.091);
  for(const [i,id] of curios.entries()){
    const {x,y}=slot(i);b.add('post',pine,x,y,0,.24,.09,.24);b.add('post',brass,x,y+.052,0,.22,.02,.22);
    miniature(b,id,x,y,routes[id]?.ink??'#ffe388',id==='frame34'?kept.length===chapterNames.length:kept.includes(id));
  }
  sign(g,0,2.61,.042,2.21,.413,(c,w,h)=>{
    c.fillStyle='#123034';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#f5cf86';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12);
    c.textAlign='center';c.font='italic 56px Georgia';c.fillText('Charles   ✧   '+String(kept.length).padStart(2,'0')+'  /  13',w/2,h*.64);
  });
  const marker=group(g),pin=workshop(marker);pin.bulb(0,0,0,.036,.68);pin.finish();b.finish();
  return (p,room,t)=>{
    g.visible=room.up||!!room.climb;if(!g.visible)return;
    const id=pickCurio(room,p);marker.visible=!!id;
    if(id){const {x,y}=slot(curios.indexOf(id));marker.position.set(x,y-.086+.015*Math.sin(3*t),.433);}
  };
}
