import {bloom,box,brass,drum,flat,honey,jade,milk,oak,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {azure,bench,drip,green,handle,longLeaf,moving,rivet,setPiece,wheel} from './studio.mjs';
import {garden} from './garden.mjs';
import {volume} from './l014.mjs';

function cup(g,[x,y,z,n,r]){
  const h=.347*n;
  drum(g,green,[[x,y,z],r+.053,r+.064,.235,14]);
  for(const d of sides)rod(g,honey,[[x+d*r,y,z],[x+d*r,y+h+.136,z],.047]);
  torus(g,brass,[[x,y+h+.147,z],r,.061,flat]);
  const bars=[];
  for(let i=0;i<n;i++){
    const level=y+i*.347+.277;
    box(g,oak,[[x,level,z-.16],[r*1.86,.303,.204],.058]);
    const liquid=moving(g,'一格水');bars.push(liquid);
    drum(liquid,azure,[[x,level,z],r-.077,r-.085,.314,18]);
    box(liquid,0x9ff1ed,[[x-.162,level+.053,z+r-.081],[.163,.046,.048],.022]);
    rivet(g,milk,[x+r,level,z+.045,.053]);
  }
  return v=>bars.forEach((h,i)=>{h.visible=v>i});
}
function basin(g){
  bench(g,[2.223,.477,1.61]);
  const bin=handle(g,'pour',[-.322,.519,0]);
  const draw=cup(bin,[0,0,0,5,.619]);
  const crank=wheel(g,'recover',[.729,.965,.472,.384]);
  const spill=moving(g,'溢流');drip(spill,[.757,1.877,.144,.193]);
  return s=>{draw(volume(s));bin.rotation.z=volume(s)===0?.206:0;crank.rotation.z=s.pool;spill.visible=s.pool>0};
}
function canal(g){
  bench(g,[2.632,.617,1.688]);
  const plug=handle(g,'plug',[0,2.19,-.17]);
  box(g,green,[[0,1.506,-.363],[.847,1.934,.667],.124]);
  torus(plug,brass,[[0,0,.36],.279,.066]);
  const cork=moving(plug,'木塞');rivet(cork,honey,[0,0,.379,.233]);
  const drop=moving(plug,'漏水');drip(drop,[0,-.505,.494,.135]);
  const straight=handle(g,'straight',[-.69,.813,.187]);
  rod(straight,oak,[[0,0,0],[0,1.038,0],.135]);rod(straight,honey,[[-.39,1.084,0],[.19,1.084,0],.122]);
  const bend=handle(g,'bend',[.746,.817,.315]);
  thread(bend,jade,[[[.341,0,0],[0,.33,0],[0,.806,0],[-.309,.792,0]],.149]);
  return s=>{
    cork.visible=s.plug;drop.visible=!s.plug;straight.rotation.z=s.channel===1?-.397:0;bend.rotation.z=s.channel===2?.346:0;
  };
}
function buds(g){
  const flowers=sides.map(d=>{
    const h=d===1?handle(g,'rise',[0,0,0]):moving(g,'西瓣');
    thread(h,jade,[[[0,0,0],[d*.341,.796,-.1],[d*.957,2.43,-.19]],.089]);
    const head=moving(h,'花蕊',[d*.947,2.478,-.19]);
    bloom(head,d===1?0xff9262:0xff6188,[0,0,0,.875,-.724]);return head;
  });
  const roll=handle(g,'tip',[0,1.468,.385]);
  box(roll,green,[[0,0,0],[1.286,.216,.609],.121]);
  const dew=moving(roll,'余水');
  for(const d of sides){
    const end=handle(roll,d<0?'west':'center',[d*.692,0,0]);
    longLeaf(end,jade,[0,0,0,.735,d*-.796]);drip(dew,[d*.192,.271,0,.16]);
  }
  const draw=cup(g,[.739,.244,-.039,3,.368]);
  return s=>{
    draw(s.east);dew.visible=s.curl>0;roll.rotation.z=[0,.337,-.339][s.direction];
    flowers[0].scale.setScalar(s.west?1:.422);flowers[1].scale.setScalar(s.east?1:.406);
  };
}
function root(g){
  const draw=cup(g,[0,.346,0,2,.62]);
  const sheath=handle(g,'unveil',[0,.114,.635]);longLeaf(sheath,green,[0,0,0,1.733,-.217]);
  const flower=handle(g,'bloom',[0,1.453,-.31]);bloom(flower,0xff6188,[0,0,0,.873,-.665]);
  return s=>{draw(s.west);sheath.rotation.z=s.sheath?1.474:0;flower.scale.setScalar(s.west?1:.341)};
}
function pose(s,p){
  if(s.stood&&p.item==='buds')return {x:.98,y:2.481,z:-3.077,face:-1.445,motion:'Carry'};
}
export const build=({level})=>setPiece(level,garden,{parts:{canal,basin,buds,root},pose});
