import {box,brass,drum,honey,milk,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,knob,moving,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {aqua,canopy,cherry,lemon} from './midway.mjs';
import {post} from './marina.mjs';
import {transfer} from './travel.mjs';
import {fairground} from './fairground.mjs';

function fork(g){
  for(const d of sides)post(g,[d*.94,-.228,2.847,.133,green]);
  for(let i=0;i<3;i++){
    const y=i*.559+1.214;
    thread(g,[milk,cherry,lemon][i],[[[-.936,y,-.119],[0,y-.204,-.133],[.946,y,-.119]],.068]);
  }
  const tines=handle(g,'pick');
  rod(tines,honey,[[0,-.728,.211],[0,-.161,.048],.09]);
  for(const d of sides)thread(tines,brass,[[[0,-.229,.069],[d*.219,-.082,.061],[d*.241,.284,-.156]],.058]);
  const crank=wheel(g,'up',[-.752,.657,.359,.342]);
  return s=>{tines.position.y=1.032+s.level*.551+(s.picked?.323:0);crank.rotation.z=s.level*1.145};
}
function loom(g){
  for(const d of sides)post(g,[d*1.457,0,3.19,.151,green]);
  for(let j=0;j<8;j++){
    const y=.641+j*.329;
    thread(g,j%2?milk:cherry,[[[-1.462,y,0],[0,y-.31,-.214],[1.466,y,0]],.028]);
  }
  const strands=sides.map(d=>{
    const bunch=handle(g,'split',[d*.417,1.563,.211]);
    for(let i=-2;i<=2;i++)thread(bunch,d<0?cherry:pearl,[[[i*.178,-1.328,0],[i*.116+d*.22,0,.067],[i*.159,1.426,0]],.052]);
    return bunch;
  });
  const clamp=handle(g,'tension',[0,1.52,.363]);box(clamp,brass,[[0,0,0],[.52,1.091,.169],.072]);
  for(let j=-1;j<=1;j++)rivet(clamp,j?cherry:milk,[0,-j*.289,.085,.086]);
  return s=>{
    strands.forEach((n,i)=>{n.position.x=sides[i]*(s.split?.749:.254);n.scale.y=s.held?.543:1});
    clamp.position.y=s.held?.639:s.picked?1.899:1.52;
  };
}
function spool(g){
  bench(g,[2.536,.478,1.486]);
  const reel=moving(g,'糖筒',[0,1.436,-.019]);
  drum(reel,aqua,[[0,0,0],.451,.453,1.549,18,[0,0,Math.PI/2]]);
  const loops=[];
  for(let i=0;i<3;i++)for(const c of ['w','r']){
    const band=moving(reel,'绵糖');
    for(let k=-1;k<=1;k++)torus(band,c==='r'?cherry:milk,[[(i-1)*.429+k*.121,0,0],.53,.08,[0,Math.PI/2,0]]);
    loops.push(s=>{band.visible=s.strand[i]===c;band.rotation.y=s.jam?.197:0});
  }
  const cranks=sides.map(d=>wheel(g,d<0?'back':'front',[d*.957,1.43,.432,.374,d<0?cherry:green]));
  knob(g,'undo',[0,.581,.822,lemon,.232]);
  return s=>{loops.forEach(t=>t(s));cranks.forEach((c,i)=>{c.rotation.z=sides[i]*s.strand.length*.793})};
}
function zip(g){
  for(const d of sides)post(g,[d*.716,-.237,2.817,.165,green]);
  rod(g,brass,[[-.898,2.612,-.218],[.918,2.612,-.217],.109]);
  const ring=handle(g,'clip fly',[0,2.371,.052]);
  torus(ring,cherry,[[0,0,0],.396,.108]);rod(ring,honey,[[0,-.358,0],[0,-1.014,0],.066]);
  rod(ring,green,[[-.533,-1.028,0],[.531,-1.028,0],.099]);
  return s=>{ring.visible=!s.done;ring.position.y=s.clipped?2.478:2.049};
}
export function build({level}){
  const travel=transfer(1.124);let t=0;
  function set(g){
    const rope=moving(g,'空中索道');
    rod(rope,lemon,[[3.873,2.715,1.796],[-4.122,2.263,-1.663],.062]);
    const ring=moving(rope,'滑钩');torus(ring,cherry,[[0,0,0],.317,.074]);
    for(const d of sides)canopy(g,[d*3.433,3.534,-5.192,2.195,d<0?cherry:aqua]);
    return (s,f)=>{
      rope.visible=s.held;t=travel(s.done?1:0,f);ring.visible=s.done;
      ring.position.set(3.872-7.989*t,2.487-.442*t,1.794-3.458*t);
    };
  }
  function pose(s,p){
    if(s.clipped&&p.item==='zip')return {x:3.87-7.992*t,y:.621-.492*t,z:2.124-3.465*t,face:-1.986,motion:'Paddle'};
  }
  return setPiece(level,fairground,{parts:{fork,loom,spool,zip},set,pose});
}
