import {box,brass,drum,front,oak,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {handle,moving,pearl,rivet,setPiece} from './studio.mjs';
import {cobalt,denim,lagoon,linen,peg,pole,poppy,sheet} from './linen.mjs';
import {transfer} from './travel.mjs';
import {terrace} from './terrace.mjs';

function sleeve(g){
  pole(g,[0,-.345,2.481]);
  const tube=handle(g,'turn release',[0,1.57,0]);
  for(let j=-3;j<=3;j++)drum(tube,j%2?linen:denim,[[0,0,j*.271],.478+j*.028,.49+j*.031,.294,19,front]);
  drum(tube,cobalt,[[0,0,.958],.473,.466,.055,21,front]);
  torus(tube,pearl,[[0,0,1],.521,.071]);
  const stream=moving(tube,'袖口细带',[0,-.461,1]);
  for(const d of sides)thread(stream,poppy,[[[d*.116,0,0],[d*.147,-.39,.231],[d*.223,-.587,.176]],.042]);
  const aim=transfer(.522);
  return (s,f)=>{tube.rotation.y=aim([-.893,0,.987][s.wind],f);stream.rotation.x=-.521+.247*Math.sin(f.time*4.872);
    tube.scale.y=s.done?.333:s.returning?1.113:.792};
}
function clips(g){
  for(const d of sides)pole(g,[d*1.52,0,2.993]);
  rod(g,oak,[[-1.617,2.616,0],[1.618,2.616,0],.041]);
  const cloth=sheet(g,[0,2.597,-.127,2.478,1.879,linen,cobalt]);
  const pegs=sides.map(d=>{
    const h=handle(g,d<0?'peg1':'peg2',[d*.761,2.593,.155]);
    peg(h,[0,-.182,0,d<0?1.628:1.061,d<0?poppy:lagoon]);
    box(h,d<0?poppy:lagoon,[[0,-.69,.082],[.214,d<0?.852:.248,.103],.023]);return h;
  });
  return (s,f)=>{
    pegs.forEach((n,i)=>{n.rotation.z=s.clips&1<<i?0:sides[i]*(.622+.143*Math.sin(3.119*f.time+i))});
    cloth.wind(f.time,s.returning?-.654:s.wind===2?1.163:.238);
  };
}
function seam(g){
  for(const d of sides)pole(g,[d*1.098,0,2.961]);
  const fold=handle(g,'reverse',[0,1.526,0]);
  for(const d of sides){
    box(fold,d<0?lagoon:linen,[[d*.471,0,0],[.941,2.347,.109],.051]);
    for(let j=-5;j<=5;j++)box(fold,poppy,[[d*.084,j*.188,d*.067],[.056,.103,.038],.018]);
  }
  const bow=handle(g,'return',[0,1.55,.284]);
  for(const d of sides)torus(bow,cobalt,[[d*.231,0,0],.238,.051]);
  rivet(bow,brass,[0,0,.057,.156]);
  return s=>{fold.rotation.y=s.reverse?Math.PI:0;bow.rotation.z=s.returning?.914:0};
}
function loop(g){
  pole(g,[0,-.116,2.51]);
  const ring=handle(g,'catch',[0,.971,.086]);torus(ring,brass,[[0,0,0],.577,.082]);
  const clasp=handle(g,'latch',[0,1.794,.196]);
  thread(clasp,cobalt,[[[0,.539,0],[-.141,.016,0],[-.119,-.311,0],[.196,-.297,0],[.259,-.075,0]],.084]);
  return s=>{ring.position.y=s.loop?1.161:.737;clasp.rotation.z=s.steady?-.537:.297};
}
function set(g){
  const curtains=sides.map(d=>{
    const fold=moving(g,'布帘',[d*1.313,0,-4.814]);
    const hanging=sheet(fold,[0,4.337,0,2.723,3.946,d>0?linen:denim,poppy]);
    return (s,f)=>{fold.position.x=d*(s.returning?2.893:1.325);hanging.wind(f.time,s.done?.497:1.384)};
  });
  rod(g,oak,[[-3.756,4.312,-4.778],[3.738,4.312,-4.778],.053]);
  return (s,f)=>curtains.forEach(draw=>draw(s,f));
}
export const build=({level})=>setPiece(level,terrace,{parts:{sleeve,clips,seam,loop},set});
