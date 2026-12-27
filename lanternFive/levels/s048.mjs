import {box,brass,drum,front,honey,oak,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,cog,green,handle,moving,navy,rivet,setPiece,wheel} from './studio.mjs';
import {cobalt,denim,linen,pole,poppy,trunk} from './linen.mjs';
import {transfer} from './travel.mjs';
import {terrace} from './terrace.mjs';

function windlass(g){
  bench(g,[2.439,.58,1.436]);
  for(const d of sides)rod(g,cobalt,[[.76*d,.657,-.317],[.76*d,2.065,-.317],.113]);
  const first=wheel(g,'down',[-.566,1.238,.164,.487,green]);
  const second=wheel(g,'up',[.541,1.651,.12,.478,poppy]);
  const teeth=moving(g,'中间齿轮',[.126,.936,.203]);cog(teeth,honey,[0,0,0,.256]);
  return s=>{first.rotation.z=-s.floor*.89;second.rotation.z=s.floor*.89;teeth.rotation.z=s.floor*1.789};
}
const storey=1.107;
function guide(g){
  box(g,navy,[[0,1.977,-.983],[2.57,3.898,.159],.069]);
  for(const d of sides){
    rod(g,honey,[[d*.935,.069,-.857],[d*.935,3.883,-.857],.038]);
    for(const h of [.128,3.79])rod(g,brass,[[d*1.3,h,-.886],[d*1.3,h,0],.078]);
  }
  for(let i=0;i<3;i++){
    const y=.284+i*storey;
    box(g,denim,[[0,y+.402,-.878],[1.559,.927,.074],.032]);
    box(g,honey,[[0,y,-.799],[1.911,.087,.069],.029]);
    for(const x of i?[0]:[-.146,.146])rivet(g,linen,[x,y+.41,-.812,.102]);
  }
}
function shaft(g){
  guide(g);
  for(const d of sides){
    const x=d*1.311;pole(g,[x,-.18,4.181]);
    for(let i=0;i<3;i++){
      box(g,cobalt,[[x,.284+i*storey,-.117],[.396,.236,.279],.045]);
      rivet(g,brass,[x,.286+i*storey,.038,.079]);
    }
    drum(g,green,[[x,3.937,0],.354,.356,.179,15,front]);torus(g,honey,[[x,3.937,.098],.239,.052]);
  }
  rod(g,cobalt,[[-1.453,3.927,-.187],[1.457,3.927,-.187],.113]);
  const car=handle(g,'roll');box(car,honey,[[0,.121,0],[2.308,.246,1.419],.076]);
  for(const d of sides){
    box(car,oak,[[d*1.056,.438,0],[.167,.723,1.374],.038]);
    for(let j=0;j<7;j++)rod(car,green,[[(j-3)*.314,.137,d*.647],[(j-3)*.314,.448,d*.647],.026]);
    box(car,cobalt,[[0,.454,d*.642],[2.133,.111,.093],.023]);
  }
  const cargo=trunk(car,[0,.237,0,.904]);
  const ropes=moving(g,'升降索');
  for(const d of sides)rod(ropes,honey,[[d*1.087,0,0],[d*1.087,1,0],.044]);
  const bolt=handle(g,'bolt',[1.022,2.401,.684]);
  box(bolt,brass,[[0,0,0],[.943,.168,.176],.051]);rivet(bolt,poppy,[.218,.017,.103,.148]);
  const height=transfer(.701),roll=transfer(.683);
  return (s,f)=>{
    car.position.y=.146+height(s.floor*storey,f);car.rotation.z=s.hook===1?.129:0;
    cargo.trunk.visible=s.loaded;cargo.trunk.position.x=roll(s.done?1.967:0,f);
    ropes.position.y=car.position.y+.653;ropes.scale.y=3.925-ropes.position.y;bolt.position.x=s.latched?.503:1.022;
  };
}
function crate(g){
  bench(g,[2.445,.557,1.613]);
  const casework=handle(g,'load',[0,.548,0]);trunk(casework,[0,0,0,1.119]);
  const straps=sides.map(d=>{
    const grip=handle(g,d<0?'left':'right',[d*.624,1.175,.677]);
    box(grip,poppy,[[0,0,0],[.19,1.276,.116],.025]);
    box(grip,brass,[[0,.106,.101],[.289,.277,.087],.024]);return grip;
  });
  return s=>{casework.visible=!s.loaded;straps.forEach((n,i)=>{n.visible=!s.loaded;n.rotation.z=s.strap&1<<i?0:sides[i]*.393})};
}
function hook(g){
  pole(g,[0,-.192,2.904]);
  const clips=sides.map(d=>{
    const curved=handle(g,d<0?'low':'high',[d*.657,1.472+d*.54,0]);
    rod(curved,oak,[[-d*.676,.379,-.191],[0,.379,0],.065]);
    thread(curved,brass,[[[0,.478,0],[0,-.21,0],[d*.283,-.282,.002],[d*.372,-.073,.067]],.071]);
    const cord=moving(curved,'副索');torus(cord,poppy,[[.268*d,-.197,.084],.241,.049]);return cord;
  });
  const lock=wheel(g,'lock',[0,1.492,.324,.343]);
  return s=>{clips.forEach((n,i)=>{n.visible=s.hook===2-i});lock.rotation.z=s.lock?1.23:0};
}
function set(g){
  for(const d of sides){
    box(g,0xe29474,[[d*2.749,2.058,-4.621],[1.983,4.277,1.033],.063]);
    for(let j=0;j<3;j++){
      const y=.776+j*1.163;
      box(g,linen,[[d*2.749,y,-4.119],[1.223,.986,.21],.058]);
      for(const k of sides)box(g,cobalt,[[d*2.749+k*.265,y,-3.982],[.495,.756,.067],.019]);
    }
    rod(g,brass,[[d*1.26,4.051,-2.831],[d*4.233,2.043,-2.214],.053]);
  }
  box(g,honey,[[2.453,2.426,-2.878],[2.627,.127,1.191],.043]);
}
export const build=({level})=>setPiece(level,terrace,{parts:{windlass,shaft,case:crate,hook},set});
