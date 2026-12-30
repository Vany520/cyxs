import {character as cast,clipFor as animate,moves as travel} from '../../../lantern100/cast/index.js';
import {tailor} from './tailor.mjs';
import {gestures,lengths,performance} from './acting.mjs';

export const moves=[...travel,...gestures];
export function character(id){
  const actor=cast(id),wardrobe=tailor(actor.root,id),act=performance(actor.root,id,wardrobe);
  function pose(time,mode='Idle'){
    actor.pose(time,mode);wardrobe.animate(time,mode==='Run',false);act(null,0);
  }
  function loop(t,mode,phase){
    const base=gestures.includes(mode)?'Idle':mode;
    actor.loop(t,base,phase);wardrobe.animate(t,base==='Run',false);
    act(gestures.includes(mode)?mode:null,phase/(Math.PI*2));actor.dress();
  }
  // 先挂好随手器具。静息时保留其变换轨道，GLB 播放才会随手心重新出现。
  act('Apply',.5);pose(.76);
  return {...actor,pose,loop};
}
export function clipFor(actor,mode){
  const clip=animate(actor,mode),seconds=lengths[mode];
  if(seconds){
    for(const track of clip.tracks)track.scale(seconds/clip.duration);
    clip.duration=seconds;
  }
  return clip;
}
