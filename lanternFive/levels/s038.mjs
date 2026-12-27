import {blob,box,brass,drum,honey,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,cog,green,handle,knob,rivet,setPiece,wheel} from './studio.mjs';
import {aqua,basket,canopy,cherry,lemon} from './midway.mjs';
import {flag,post,steps} from './marina.mjs';
import {transfer} from './travel.mjs';
import {fairground} from './fairground.mjs';

function passenger(g){
  bench(g,[2.448,.696,1.331]);
  const strap=handle(g,'strap',[0,1.151,-.166]);
  for(const d of sides)torus(strap,green,[[d*.381,.344,0],.411,.081]);
  box(strap,honey,[[0,0,0],[1.613,.272,.329],.066]);rivet(strap,brass,[0,0,.179,.156]);
  const clip=handle(g,'agree',[-.774,.969,.569]);
  rod(clip,aqua,[[0,0,0],[.502,.827,0],.093]);torus(clip,lemon,[[.504,.83,0],.146,.052]);
  const seat=handle(g,'basket',[.641,.894,.571]);basket(seat,[0,0,0,.507,cherry]);
  const stop=knob(g,'decline wait',[0,.741,.789,red,.246]);
  return s=>{strap.position.y=s.belt?.879:1.178;clip.rotation.z=s.mode==='arm'?.512:0;
    seat.position.y=s.mode==='basket'?1.326:.894;stop.position.z=s.mode==='no'?.963:.789};
}
function hook(g){
  post(g,[0,-.064,2.923,.188,green]);
  const cords=sides.map(d=>{
    const rope=handle(g,d<0?'red':'blue',[d*.774,.376,.105]);
    thread(rope,d<0?cherry:0x4399d9,[[[0,0,0],[d*.077,1.271,.014],[-d*.191,1.783,0]],.079]);
    torus(rope,brass,[[-d*.261,1.914,0],.191,.06]);return rope;
  });
  const grip=handle(g,'catch',[0,2.193,.232]);
  for(const d of sides)thread(grip,brass,[[[0,.416,0],[d*.249,.124,0],[d*.274,-.319,0],[d*.561,-.362,0],[d*.654,-.188,0]],.085]);
  return s=>{cords.forEach((n,i)=>{n.rotation.z=s.line===i+1?sides[i]*.164:0});grip.position.y=s.catch?2.429:2.193};
}
function ropeway(g){
  for(const d of sides)post(g,[d*.826,-.095,1.627,.173,green]);
  const draw=handle(g,'walk',[0,.345,-.558]);steps(draw,[0,0,0,1.469,6]);
  const drum=wheel(g,'pull',[0,1.394,.354,.546,cherry]);
  return s=>{draw.rotation.x=-(2-s.ratchet)*.749;drum.rotation.z=s.ratchet*1.419};
}
function pivot(g){
  for(const d of sides)rod(g,green,[[d*1.366,0,0],[0,2.514,0],.126]);
  const beam=handle(g,'launch',[0,2.323,.011]);
  box(beam,cherry,[[-1.366,0,0],[5.611,.257,.437],.077]);
  for(let i=0;i<6;i++)rivet(beam,lemon,[-3.934+i*.997,0,.228,.094]);
  torus(beam,brass,[[-4.122,0,0],.374,.095]);cog(beam,honey,[0,0,.305,.711]);
  const catchArm=wheel(g,'set launch',[0,1.059,.674,.467]);
  const bell=handle(g,'offer',[-.926,1.683,.471]);
  drum(bell,brass,[[0,0,0],.133,.379,.556,18]);blob(bell,red,[[0,-.316,0],[.145,.149,.137]]);
  const crank=wheel(g,'lift',[1.041,1.709,.474,.376,cherry]);
  return (s,t)=>{beam.rotation.z=s.mode==='arm'?-Math.PI*t:s.set?0:.36;crank.rotation.z=t*4.421;
    catchArm.rotation.z=s.set?1.221:0;bell.rotation.z=s.offer?.418:0};
}
export function build({level}){
  const send=transfer(1.289);let t=0;
  function arm(g){
    const update=pivot(g);
    return s=>update(s,t);
  }
  function set(g){
    canopy(g,[0,4.061,-7.141,3.824,cherry,2.554]);
    for(const d of sides){
      post(g,[d*4.178,-3.127,3.778,.144,green]);
      flag(g,[d*4.178,4.542,-3.147,.901]);
      box(g,green,[[d*4.127,1.233,-2.892],[1.683,.371,1.184],.111]);
    }
    rod(g,brass,[[-4.187,3.144,-2.947],[4.178,3.144,-2.947],.048]);
    const car=basket(g,[-4.125,1.473,-2.831,1.091,aqua]);
    const bridge=steps(g,[4.164,.272,-.709,1.163,26]);bridge.rotation.y=-Math.PI/2;
    return (s,f)=>{
      t=send(s.across?1:0,f);car.position.x=s.mode==='basket'?8.244*t-4.122:-4.132;
      car.visible=s.mode!=='arm';bridge.visible=!!s.ratchet;bridge.scale.z=s.ratchet/2;
    };
  }
  function pose(s,p){
    if(p.item!=='passenger'||!['arm','basket'].includes(s.mode))return;
    const arc=s.mode==='arm'?Math.sin(Math.PI*t):0;
    return {x:-4.122+t*8.244,y:1.679+arc*2.019,z:-2.68,face:1.258,motion:arc>.03?'Jump':'Paddle'};
  }
  return setPiece(level,fairground,{parts:{passenger,arm,hook,ropeway},set,pose});
}
