import {T,blob,brass,drum,flat,honey,milk,oak,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {arch,green,handle,knob,longLeaf,moving,navy,pearl,setPiece,wheel} from './studio.mjs';
import {aqua,basket as seat,cherry,lemon,mint} from './midway.mjs';
import {pool} from './marina.mjs';
import {transfer} from './travel.mjs';
import {fairground} from './fairground.mjs';

function bubble(g,[x,y,z,r,n]){
  const shell=moving(g,'肥皂膜',[x,y,z]);shell.scale.setScalar(r);
  const film=new T.MeshStandardMaterial({color:0x9ee7f9,transparent:true,opacity:.34,roughness:.203,depthWrite:false});
  film.userData.local=true;blob(shell,film,[[0,0,0],[1,1,1],null,22]);
  const gap=n===1?.674:0;
  torus(shell,pearl,[[0,0,0],.974,.048,[0,0,.128],Math.PI*2-gap]);
  if(n>0)torus(shell,aqua,[[0,0,.309],.854,.048,[0,0,.128],Math.PI*2-gap]);
  if(gap)thread(shell,navy,[[[.949,.139,.326],[.675,.024,.533],[.816,-.113,.562],[.723,-.329,.394]],.044]);
  blob(shell,milk,[[-.426,.606,.672],[.112,.207,.047],[0,0,-.711]]);
  blob(shell,mint,[[-.663,.356,.635],[.085,.079,.059]]);return shell;
}
function dish(g){
  drum(g,green,[[0,.423,0],.27,.723,.804,16]);
  const pan=handle(g,'scoop release',[0,.843,-.061]);
  drum(pan,lemon,[[0,0,0],.911,.356,.259,23]);torus(pan,cherry,[[0,.126,0],.926,.063,flat]);
  const stack=[0,1,2].map(i=>bubble(pan,[0,.915,0,.795,i]));
  const crank=wheel(g,'next',[-.738,.624,.491,.303]);
  return (s,f)=>{
    stack.forEach((n,i)=>{n.visible=i===s.slot&&s.caught!==2;n.scale.y=s.caught?.153:.795;n.position.y=s.caught?.303:.989+.067*Math.sin(f.time*2.44)});
    crank.rotation.z=s.slot*1.179;pan.rotation.x=s.caught===2?-.168:0;
  };
}
function bubbles(g){
  pool(g,[3.316,2.081,.508]);
  const skin=handle(g,'step');
  const thick=bubble(skin,[0,1.421,0,.854,2]);
  for(const d of sides)bubble(skin,[d*1.161,.909,.062,.377,d<0?1:0]);
  const lock=handle(g,'clip',[.894,.477,.968]);
  rod(lock,brass,[[-.201,0,0],[.201,.413,0],.07]);blob(lock,cherry,[[.221,.446,0],[.18,.16,.124]]);
  return s=>{thick.visible=s.caught===2;thick.scale.y=s.stepped?.524:.854;thick.position.y=s.stepped?1.087:1.421;lock.rotation.z=s.lock?-1.082:0};
}
function bag(g){
  drum(g,green,[[0,.215,0],.871,.924,.411,18]);
  const bellows=handle(g,'push',[0,.384,0]);
  for(let i=0;i<5;i++)drum(bellows,i%2?pearl:cherry,[[0,.106+i*.166,0],.74,i%2?.759:.64,.177,15]);
  drum(bellows,honey,[[0,.857,0],.787,.782,.12,15]);
  const valve=handle(g,'valve',[0,.315,.929]);
  rod(valve,brass,[[-.293,0,0],[.463,0,0],.077]);blob(valve,mint,[[.396,0,0],[.224,.155,.098]]);
  longLeaf(g,milk,[-.881,.482,.494,.588,.353]);knob(g,'vent',[.856,.501,.49,red,.207]);
  return s=>{bellows.scale.y=1-s.air*.251;valve.rotation.z=Math.PI*s.vent};
}
export function build({level}){
  const lift=transfer(.749);let y=.203;
  function basket(g){
    arch(g,[0,3.826,-.116,1.119,green]);
    const gondola=handle(g,'board view');seat(gondola,[0,0,0,1.265,cherry]);
    const ropes=moving(g,'吊绳');
    for(const d of sides)rod(ropes,oak,[[d*.611,0,-.116],[d*.611,1,-.116],.044]);
    const gas=bubble(g,[0,4.577,-.11,.764,2]);
    return (s,f)=>{
      y=.189+lift(s.air*1.173,f);gondola.position.y=y;ropes.position.y=y+1.58;ropes.scale.y=4.261-ropes.position.y;
      gas.scale.setScalar(.423+s.air*.211);
    };
  }
  function pose(s,p){
    if(p.item==='basket'&&s.riding)return {x:4.212,y:y+.301,z:-2.081,face:-.416,motion:'Paddle'};
    if(p.item==='bubbles'&&s.stepped)return {x:-.114,y:1.533,z:-2.824,face:1.225,motion:'Carry'};
  }
  return setPiece(level,fairground,{parts:{dish,bubbles,basket,bag},pose});
}
