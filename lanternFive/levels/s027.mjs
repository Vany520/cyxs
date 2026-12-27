import {box,brass,drum as cylinder,flat,honey,milk,oak,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,knob,moving,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {flag,lifebelt,post,sail,skiff,steps} from './marina.mjs';
import {transfer} from './travel.mjs';
import {quay} from './quay.mjs';

function drum(g){
  bench(g,[2.322,.466,1.529]);
  cylinder(g,oak,[[0,1.268,0],.729,.729,1.479,16,[0,0,Math.PI/2]]);
  const layers=[];
  for(let i=-5;i<=5;i++){
    const turn=moving(g,'盘索');
    torus(turn,i>2?milk:honey,[[i*.124,1.268,0],.739,.073,[0,Math.PI/2,0]]);
    if(i>2)layers.push(turn);
  }
  const stop=handle(g,'release',[-.871,1.394,.643]);
  box(stop,red,[[0,.32,0],[.188,.866,.202],.045]);rivet(stop,brass,[0,0,.132]);
  const crank=wheel(g,'slack tighten',[.385,1.327,.814,.397]);knob(g,'wind',[-.284,.857,.876,brass,.218]);
  return s=>{stop.rotation.z=s.brake?-.314:.639;crank.rotation.z=s.slack*1.1;layers.forEach((n,i)=>{n.visible=i>=s.slack})};
}
function bollards(g){
  bench(g,[3.298,.391,1.97]);
  const pins=[[-1.053,-.168],[0,.379],[1.059,-.306]],loops=[];
  for(const [i,[x,z]] of pins.entries()){
    const pin=handle(g,'tie'+(i+1),[x,0,z]);post(pin,[0,0,1.26,.276,green]);
    for(let j=0;j<=i;j++)rivet(pin,milk,[(j-i*.5)*.13,.901,.286,.045]);
    const hitch=moving(pin,'绳结');torus(hitch,red,[[0,.708,0],.331,.069,flat]);loops.push(hitch);
  }
  const links=[];
  for(const [a,[x,z]] of pins.entries())for(const [b,[u,v]] of pins.entries()){
    if(a>=b)continue;
    const cord=moving(g,'桩间实绳');
    thread(cord,red,[[[x,.697,z],[.5*(x+u),.63,.5*(z+v)],[u,.697,v]],.064]);
    links.push(s=>{cord.visible=s.includes(`${a+1}${b+1}`)||s.includes(`${b+1}${a+1}`)});
  }
  knob(g,'undo',[.978,.47,1.025,red,.229]);
  return s=>{loops.forEach((t,i)=>{t.visible=s.line.includes(String(i+1))});links.forEach(draw=>draw(s.line))};
}
function stern(g){
  const aft=handle(g,'board');
  skiff(aft,[0,.698,-.055,.904,green]);
  post(aft,[0,-.21,1.993,.152]);flag(aft,[0,2.678,-.208,.571]);
  const ring=handle(g,'catch',[0,1.325,.51]);
  torus(ring,brass,[[0,0,0],.382,.102]);rod(ring,oak,[[0,-.311,0],[0,-.821,0],.116]);
  const line=moving(g,'止漂绳');thread(line,pearl,[[[-1.387,.113,.611],[-.629,.519,.78],[0,1.249,.475],[0,.726,-.082]],.059]);
  return (s,f)=>{ring.rotation.z=s.eye?.019:-.527;line.visible=s.eye;aft.position.y=s.tight?0:.068*Math.sin(f.time*3.283)};
}
function gangway(g){
  for(const d of sides)post(g,[.944*d,-.432,.742,.198]);
  const gang=handle(g,'drop',[0,.431,-.464]);steps(gang,[0,0,0,1.71,6]);
  const lower=transfer(.667);
  return (s,f)=>{gang.rotation.x=lower(s.step?.14:-1.541,f)};
}
function set(g){
  const ship=skiff(g,[0,-.238,-7.329,2.936]);sail(ship,[0,.238,0,.721,0x69ccbb]);
  for(const d of sides)lifebelt(ship,[d*.885,.165,.64,.193]);
  const ramp=steps(g,[2.068,.087,-4.331,1.612,7]);
  const move=transfer(.871);
  return (s,f)=>{
    const x=move(s.tight?1:0,f);
    ship.position.z=-7.81+x*1.37;ship.rotation.y=.339*(1-x);ship.rotation.z=(1-x)*.054*Math.sin(f.time*1.748);
    ramp.rotation.y=Math.PI;ramp.rotation.x=s.step?-.147:-1.523;
  };
}
export const build=({level})=>setPiece(level,quay,{parts:{drum,bollards,stern,gangway},set});
