import {blob,box,brass,drum,honey,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,handle,knob,moving,pearl,setPiece,wheel} from './studio.mjs';
import {cobalt,lagoon,linen,pole,poppy,tile,yarn} from './linen.mjs';
import {turns} from './l045.mjs';
import {transfer} from './travel.mjs';
import {terrace} from './terrace.mjs';

function bobbin(g){
  bench(g,[2.195,.693,1.416]);
  const spool=handle(g,'roll pull',[0,1.349,0]);
  drum(spool,honey,[[0,0,0],.366,.348,1.327,15,[0,0,Math.PI/2]]);
  for(const d of sides)drum(spool,cobalt,[[.651*d,0,0],.653,.648,.14,17,[0,0,Math.PI/2]]);
  const loops=turns.map((_,i)=>{
    const spin=moving(spool,'绕上的线头');
    for(const offset of [-.074,.031])torus(spin,red,[[i*.244-.329+offset,0,0],.431,.064,[0,Math.PI/2,0]]);
    return spin;
  });
  const crank=wheel(g,'pull',[.734,1.143,.633,.302]);knob(g,'back',[-.521,.597,.737,poppy,.198]);
  return s=>{loops.forEach((h,i)=>{h.visible=i<s.pos});crank.rotation.z=-s.pos*1.031;spool.rotation.z=s.snag?.172:0};
}
function tiles(g){
  bench(g,[3.398,.466,2.076]);
  for(let i=-2;i<=2;i++)rod(g,tile,[[-1.742,.47,i*.485],[1.749,.47,i*.485],.164]);
  for(const [i,n] of turns.entries())for(let j=0;j<3;j++){
    const x=1.183-i*.762+j*.05,z=n?.495:-.481;
    rod(g,pearl,[[x,.63,z-.117],[x-.114,.659,z+.118],.028]);
  }
  const switcher=handle(g,'swap',[0,.741,.031]);
  box(switcher,cobalt,[[0,0,0],[.86,.133,.281],.042]);
  rod(switcher,brass,[[0,0,0],[0,.586,0],.058]);blob(switcher,lagoon,[[0,.643,0],[.174,.174,.174]]);
  const ball=yarn(g,[1.451,.96,0,.357]),move=transfer(.632),lane=transfer(.284);
  const catchMark=moving(g,'卡住的毛线');
  thread(catchMark,poppy,[[[0,0,0],[.269,-.45,0],[-.114,-.24,0],[-.341,-.528,0]],.039]);
  return (s,f)=>{
    const t=move(s.pos,f),z=lane(s.track?.493:-.493,f);
    ball.visible=!s.caught;ball.position.set(1.452-t*.719,.949,z);ball.rotation.z=t*2.787;
    switcher.rotation.y=z*1.372;catchMark.visible=s.snag;catchMark.position.copy(ball.position);
  };
}
function eye(g){
  pole(g,[0,-.333,2.339]);
  const hoop=handle(g,'eye',[0,1.555,0]);torus(hoop,linen,[[0,0,0],.664,.134]);
  const tip=handle(g,'catch',[-.124,.427,.357]);
  yarn(tip,[0,0,0,.396]);thread(tip,red,[[[0,0,0],[-.742,.433,.018],[-.681,.874,.013]],.059]);
  return s=>{hoop.rotation.y=s.eye?1.044:.238;tip.position.y=s.caught?1.418:.426};
}
function cord(g){
  for(const d of sides)pole(g,[.747*d,0,2.451]);
  const link=handle(g,'clip');
  for(const d of sides)torus(link,brass,[[d*.267,1.411,0],.347,.081,[0,d*.709,0]]);
  for(const d of sides)thread(g,red,[[[d*.729,.671,.074],[d*.741,1.927,.074],[d*.278,1.524,.074]],.062]);
  return s=>{link.rotation.y=s.done?.639:0};
}
function set(g){
  const tracks=turns.map((side,i)=>{
    const line=moving(g,'沿瓦沟的线');
    thread(line,poppy,[[[4.38-i*2.23,.179,-1.433],[3.273-i*2.23,.165,side?-.606:-2.097],[2.15-i*2.23,.18,-1.433]],.041]);
    return line;
  });
  for(const d of sides){
    const x=d*5.16;
    box(g,cobalt,[[x,1.011,-4.867],[1.431,2.129,.878],.073]);
    yarn(g,[x,2.292,-4.816,.689,d<0?poppy:lagoon]);
  }
  return s=>tracks.forEach((n,i)=>{n.visible=i<s.pos});
}
export const build=({level})=>setPiece(level,terrace,{parts:{bobbin,tiles,thread:eye,cord},set});
