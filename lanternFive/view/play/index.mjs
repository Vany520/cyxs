import {group,burst,brass,side} from './kit.mjs';
import {stageSpot,outings} from '../../core/outings.mjs';
import {catchSet,duel,hide} from './toss.mjs';
import {race,aim,echo} from './arcade.mjs';
import {ride,balance} from './ride.mjs';
import {build,style} from './craft.mjs';

const makers={duel,hide,catch:catchSet,aim,echo,race,style,build,ride,balance};
function prepare(view,id){
  const spot=stageSpot(id),def=outings[id];
  const root=group(view.root,def.title,[spot.x,.06,spot.z]);
  const update=makers[def.type](root,id),spark=burst(root,brass);
  return {root,spot,update,spark};
}
function poses(frame,g,age){
  return frame.players.map(p=>{
    const d=side(p.seat),front=['style','echo','balance'].includes(g.type);
    const active=g.last?.seat===p.seat&&age<.69;
    const thrown=g.type==='duel'&&g.last?.answer!=null;
    const jump=thrown&&active&&!frame.calm?Math.max(0,Math.sin(age*4.55))*.369:0;
    const dodge=thrown&&active?side(g.last.slot)*jump*1.44:0;
    const motion=active?'Knock':g.type==='style'?'Carry':'Idle';
    return {x:p.x,y:jump,z:p.z+dodge,face:front?0:-d*.694,motion};
  });
}
export function activity(view,frame){
  const {id,pair,time,calm}=frame,g=pair?.play;
  if(!g){if(view.activity)view.activity.root.visible=false;return}
  const set=view.activity??=prepare(view,id),{root,spot}=set;
  root.visible=true;
  const age=g.last?time-g.last.at:Infinity;
  const scene=set.update({g,time,age,calm,spot});
  const focus=scene?.focus||[spot.x,1.012,spot.z+.23];
  set.spark(g.done&&!calm?age/1.52:1,[focus[0]-spot.x,focus[1]-.56,focus[2]-spot.z]);
  frame.arrangement={focus,poses:scene?.poses||poses(frame,g,age),hidden:root.userData.hiddenSeat};
  return root;
}
