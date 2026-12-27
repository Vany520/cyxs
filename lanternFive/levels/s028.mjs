import {blob,box,brass,drum,flat,glow,honey,milk,oak,red,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {green,handle,longLeaf,moving,paper,pearl,rivet,setPiece} from './studio.mjs';
import {coral,flag,pool,post,skiff} from './marina.mjs';
import {transfer} from './travel.mjs';
import {gates,drift} from './l028.mjs';
import {quay} from './quay.mjs';

function oar(g,{seat}){
  const sign=seat?1:-1,c=seat?green:coral;
  post(g,[0,0,1.573,.197]);
  const loom=handle(g,'undo',[0,1.317,.123]);
  rod(loom,oak,[[sign*1.629,-.581,0],[-sign*.992,.451,0],.098]);
  blob(loom,c,[[sign*1.297,-.481,0],[.641,.254,.188],[0,0,-sign*.379]]);
  for(const d of sides)rod(loom,pearl,[[sign*(1.292+d*.118),-.65,.161],[sign*(1.462+d*.091),-.313,.16],.031]);
  torus(loom,brass,[[0,0,.131],.206,.059]);
  const grips=['skim','dig'].map((key,i)=>{
    const hand=handle(g,key,[-sign*.689,1.891-i*.75,.321]);
    rod(hand,oak,[[.315*sign,0,0],[-.215*sign,0,0],.116]);
    for(let j=0;j<=i;j++)rivet(hand,milk,[(j-i*.5)*.151,0,.109,.055]);
    box(hand,c,[[.337*sign,0,0],[.196,.352,.373],.049]);return hand;
  });
  const driftLeaf=moving(g,'象征横流的叶片',[0,.382,.116]);
  longLeaf(driftLeaf,0xa1cc58,[0,0,0,.536,.39]);
  const tilt=transfer(.327);
  return (s,f)=>{
    const selected=s.gate%2===seat?s.oar:0;
    loom.rotation.z=sign*tilt(.289-selected*.313,f);
    grips.forEach((hand,i)=>{hand.position.z=selected===i+1?.558:.324});
    const flow=drift[s.gate]||0;
    driftLeaf.position.x=flow*((f.time*.802)%1-.5)*1.259;
    driftLeaf.rotation.z=flow*-.572;driftLeaf.visible=s.gate<6;
  };
}
function channel(g){
  pool(g,[3.542,2.747,.468]);
  const lamps=gates.map((d,i)=>{
    const x=d*.918,z=.666-i*.34;
    for(const sign of sides){
      drum(g,green,[[x+.333*sign,.71,z],.069,.079,.457,10]);
      blob(g,milk,[[x+.333*sign,.946,z],[.098,.091,.098]]);
    }
    const lit=moving(g,'亮起的灯门',[x,1.022,z]);
    rod(lit,glow,[[-.321,0,0],[.321,0,0],.049]);star(lit,glow,[[0,0,0],.12]);return lit;
  });
  const miniature=handle(g,'push moor');skiff(miniature,[0,.713,0,.303]);
  const postAtEnd=handle(g,'moor',[-1.41,0,-.921]);post(postAtEnd,[0,0,1.436,.158]);
  const chart=moving(g,'信箱礁的弯道图',[1.293,1.311,-.986]);paper(chart,[0,0,0,.859,1.208]);
  const track=gates.map((d,i)=>[d*.219,-.436+i*.177,.063]);
  thread(chart,green,[track,.024]);for(const pos of track)rivet(chart,red,[...pos,.039]);
  const dx=transfer(.467),dz=transfer(.553);
  return (s,f)=>{
    lamps.forEach((gate,i)=>{gate.visible=i<s.gate});chart.visible=!!f.gifts?.[26];
    miniature.position.x=dx(s.miss*.387+.918*(gates[s.gate-1]||0),f);
    miniature.position.z=dz(1.025-.34*s.gate,f);
    miniature.rotation.z=s.miss*.236+.054*Math.sin(f.time*2.761);
  };
}
function mailbag(g){
  const bag=handle(g,'cover');
  blob(bag,honey,[[0,.698,0],[.891,.762,.594]]);
  drum(bag,oak,[[0,1.381,0],.688,.378,.534,15]);
  const cover=moving(bag,'防潮蜡布',[0,1.466,-.225]);
  box(cover,green,[[0,0,.424],[1.516,.227,.999],.087]);
  for(const d of sides)box(cover,brass,[[d*.441,.097,.441],[.103,.061,.911],.03]);
  const cord=handle(g,'reach',[0,.689,.517]);
  for(let i=0;i<3;i++)torus(cord,pearl,[[0,0,i*.079],.397,.064]);
  star(cord,red,[[0,0,.144],.267,5]);
  return s=>{cover.rotation.x=s.dry?.229:-1.496;cord.position.x=s.home?.72:0};
}
function sailPast(pair,index,distance){
  const passed=distance-index,d=gates[index]||sides[index%2];
  if(passed<=0){pair.position.setX(gates[index]*2.72);pair.position.setZ(-10.32+1.113*passed);return}
  // 门先绕开尖船头，再沿对应的船舷向后掠过。
  const spread=Math.min(1,passed/.641),side=Math.min(9.195,2.72+Math.max(0,passed-.44)*3.631);
  pair.position.x=gates[index]*2.72*(1-spread)+d*side*spread;
  pair.position.z=-10.32+1.89*passed;
}
function set(g){
  const lane=moving(g,'迎面而来的航标');
  const lit=gates.map((d,i)=>{
    const pair=moving(lane,'一对浮灯',[d*2.72,0,-10.187-i*1.973]);
    const beam=moving(pair,'浮灯火');
    for(const sign of sides){
      const x=sign*1.088;
      drum(pair,sign<0?red:green,[[x,.361,0],.286,.482,1.193,12]);
      torus(pair,milk,[[x,.432,0],.429,.067,flat]);
      flag(pair,[x,1.981,0,.52,sign<0?red:green]);
      blob(beam,glow,[[x,1.172,0],[.299,.383,.29]]);
    }
    return {pair,beam};
  });
  const advance=transfer(.763);
  return (s,f)=>{
    const dist=advance(s.gate,f);
    lit.forEach(({pair,beam},i)=>{
      beam.visible=i<s.gate;sailPast(pair,i,dist);
      pair.position.y=-1.186+Math.sin(f.time*2.043+i)*.114;
    });
  };
}
function pose(s,p){
  if(!['port','starboard'].includes(p.item))return;
  const d=p.seat?1:-1;
  return {x:d*2.895,y:0,z:-.245,face:d*1.917,motion:s.free&&!s.home?'Paddle':'Carry'};
}
export const build=({level})=>setPiece(level,quay,{parts:{port:oar,starboard:oar,channel,mailbag},pose,set});
