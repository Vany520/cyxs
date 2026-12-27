import {blob,box,brass,drum,flat,honey,oak,red,rod,sides,torus} from '../../lantern100/view/craft.js';
import {bench,cog,green,handle,knob,moving,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {aqua,canopy,cherry,lemon,pony} from './midway.mjs';
import {flag,steps} from './marina.mjs';
import {rotation,transfer} from './travel.mjs';
import {fairground} from './fairground.mjs';

function drive(g){
  drum(g,green,[[0,.591,0],.578,.946,1.112,14]);
  const crank=wheel(g,'next',[0,1.389,.35,.77,cherry]);
  const back=wheel(g,'prev',[-.741,.541,.672,.296]);
  for(let i=0;i<4;i++)rivet(g,brass,[(i-1.5)*.324,.57,.793,.086]);
  return s=>{crank.rotation.z=s.outer*-Math.PI/2;back.rotation.z=s.outer*1.087};
}
function carousel(g){
  drum(g,green,[[0,.303,0],1.951,2.014,.558,26]);
  torus(g,brass,[[0,.551,0],1.979,.076,flat]);
  drum(g,lemon,[[0,2.048,0],.327,.468,3.615,16]);
  const top=handle(g,'brake');canopy(top,[0,3.534,0,2.226,cherry,1.176]);flag(top,[0,5.701,0,1.021,aqua]);
  const ring=handle(g,'mount',[0,.617,0]);
  for(let j=0;j<4;j++){
    const pole=moving(ring,'彩马');pole.rotation.y=j*Math.PI*.5;
    rod(pole,brass,[[0,0,1.376],[0,2.961,1.376],.064]);
    pony(pole,[0,.153,1.371,.736,[lemon,cherry,aqua,pearl][j]]);
    box(pole,honey,[[0,.016,1.362],[1.661,.136,.834],.069]);
  }
  const inside=moving(g,'反转内环',[0,1.964,0]);
  for(let i=0;i<4;i++){
    const a=i*Math.PI*.5;
    box(inside,i===2?pearl:green,[[.636*Math.cos(a),0,.636*Math.sin(a)],[.851,.142,.587],.059,[0,-a,0]]);
  }
  const outer=rotation(.524),inner=rotation(.524);
  return (s,f)=>{
    ring.rotation.y=outer(s.outer*Math.PI*.5,f);inside.rotation.y=inner(s.inner*Math.PI*.5,f);top.rotation.y=ring.rotation.y;
  };
}
function clutch(g){
  bench(g,[2.192,.622,1.613]);
  const gears=sides.map(d=>{
    const gear=handle(g,d<0?'reverse':'follow',[.508*d,1.52,0]);
    cog(gear,d<0?cherry:green,[0,0,0,.551]);return gear;
  });
  const stick=handle(g,'free',[0,.706,.415]);
  rod(stick,honey,[[0,0,0],[0,.768,0],.071]);blob(stick,brass,[[0,.741,0],[.159,.174,.173]]);
  knob(g,'dock',[.638,.513,.914,red,.253]);
  return s=>{gears.forEach((h,i)=>{h.rotation.z=(i?s.outer:s.inner)*.796});stick.rotation.z=-s.gear*.529};
}
function platform(g){
  const mare=handle(g,'ride',[0,0,0]);
  drum(g,green,[[0,.274,0],.938,1.084,.531,17]);
  rod(g,brass,[[0,.412,-.098],[0,2.975,-.098],.067]);
  pony(mare,[0,0,0,1.012,pearl]);
  const stirrup=handle(mare,'reach',[0,.723,.279]);
  rod(stirrup,oak,[[0,0,0],[0,-.52,.133],.063]);torus(stirrup,brass,[[0,-.612,.166],.218,.058]);
  const climb=transfer(.934);
  return (s,f)=>{mare.position.y=.674+climb(s.passenger?1.133:0,f);stirrup.rotation.z=s.stirrup?0:1.515};
}
function set(g){
  const ramp=steps(g,[1.413,1.063,-2.953,1.091,9]);ramp.rotation.order='YXZ';ramp.rotation.y=1.479;
  return s=>{ramp.visible=s.docked;ramp.rotation.x=s.passenger?-.445:-.074};
}
export function build({level}){
  const ride=transfer(.934),turn=rotation(.524);
  let y=0,angle=0;
  function walkway(g){
    const show=set(g);
    return (s,f)=>{show(s);y=ride(s.passenger?1.133:0,f);angle=turn((s.outer-2)*Math.PI*.5,f)};
  }
  function pose(s,p){
    if(s.rider&&p.item==='carousel')return {x:.09+1.37*Math.sin(angle),z:-3.034+1.37*Math.cos(angle),y:1.351,face:angle+1.57,motion:'Paddle'};
    if(s.passenger&&p.item==='platform')return {x:-3.882,y:1.443+y,z:1.831,face:1.47,motion:'Paddle'};
  }
  return setPiece(level,fairground,{parts:{drive,carousel,clutch,platform},set:walkway,pose});
}
