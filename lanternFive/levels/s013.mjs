import {blob,bloom,brass,drum,flat,honey,jade,milk,oak,rod,sides,torus} from '../../lantern100/view/craft.js';
import {bench,cog,green,handle,leafPad,moving,rivet,setPiece,tilt,walnut,wheel} from './studio.mjs';
import {garden} from './garden.mjs';

function dock(g){
  bench(g,[2.596,.823,1.567,walnut]);
  const cranks=sides.map(d=>wheel(g,d<0?'west':'east',[d*.648,1.361,.163,.466,d<0?green:jade]));
  const latch=handle(g,'catch',[0,1.741,-.242]);
  rod(latch,oak,[[-.327,0,0],[.327,0,0],.107]);
  torus(latch,brass,[[0,.155,0],.259,.057]);
  const board=handle(g,'step',[0,.733,.88]);leafPad(board,jade,[0,0,0,.567]);
  return s=>{
    cranks[0].rotation.z=s.top*tilt;cranks[1].rotation.z=s.bottom*tilt;
    latch.position.y=s.catch?2.013:1.749;board.visible=s.catch;board.position.y=s.passenger?.46:.748;
  };
}
function pad(g){
  const leaves=['top','bottom'].map((key,i)=>{
    const leaf=handle(g,i?'':'ride reach',[0,i?.467:.883,0]);
    const c=i?0x308b70:0x89bd53;
    rod(leaf,green,[[0,0,0],[0,0,.871],.107]);
    leafPad(leaf,c,[0,0,1.056,i?1.022:.961]);
    rod(leaf,milk,[[0,.103,.328],[0,.104,1.864],.042]);
    for(const d of sides)blob(leaf,green,[[d*.178,.097,1.279],[.107,.037,.223],[0,d*.21,0]]);
    return leaf;
  });
  drum(g,oak,[[0,.678,0],.243,.235,1.067,14]);
  torus(g,brass,[[0,1.119,0],.264,.057,flat]);
  const ring=moving(g,'离合销');bloom(ring,0xff8080,[0,1.344,0,.415,-.924]);
  return s=>{
    leaves[0].rotation.y=-s.top*tilt;leaves[1].rotation.y=-s.bottom*tilt;
    leaves[0].position.y=s.board?.781:.913;leaves[1].position.y=s.passenger?.343:.467;
    ring.position.y=s.pin?.226:0;
  };
}
function fork(g){
  bench(g,[2.432,.643,1.548]);
  const base=handle(g,'release',[0,1.123,0]);
  cog(base,walnut,[0,0,0,.718]);rivet(base,brass,[0,0,.149,.224]);
  const yoke=moving(g,'木叉',[0,1.217,.382]);
  for(const d of sides){
    const tine=handle(yoke,d<0?'forward':'reverse',[0,0,0]);
    rod(tine,oak,[[0,0,0],[d*.637,.573,0],.115]);
    rod(tine,honey,[[d*.637,.573,0],[d*.637,1.027,0],.131]);
    torus(tine,brass,[[d*.637,.913,0],.143,.048,flat]);
  }
  return s=>{yoke.rotation.z=s.pin?(s.bottom-1)*.162:s.forked?.479:0;base.rotation.z=s.bottom*tilt};
}
function outlet(g){
  bench(g,[2.267,.594,1.522,walnut]);
  const ring=wheel(g,'sluice',[0,1.46,.115,.651,green]);
  const clasp=handle(g,'tie',[0,.854,.685]);
  for(const d of sides)rod(clasp,brass,[[0,0,0],[d*.462,.389,0],.083]);
  const stem=moving(g,'东叶柄');rod(stem,jade,[[-1.062,1.237,.544],[0,.916,.54],.093]);
  return s=>{ring.rotation.z=s.done?1.334:0;stem.visible=s.passenger&&s.bottom===3;clasp.rotation.x=s.lash?-.473:.134};
}
function pose(s,p){
  const top=p.item==='pad'&&s.board,bottom=p.item==='dock'&&s.passenger;
  if(!top&&!bottom)return;
  const a=-(top?s.top:s.bottom)*tilt;
  return {x:1.064*Math.sin(a),z:-2.67+1.064*Math.cos(a),y:top?.854:.416,face:a+.264,motion:'Carry'};
}
export const build=({level})=>setPiece(level,garden,{parts:{dock,pad,fork,outlet},pose});
