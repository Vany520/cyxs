import {stage as original} from '../../view/stage.mjs';
import {scenes} from './traces.mjs';
import {keepField} from './field-view.mjs';
import {placeSample} from './samples.mjs';
import {delivery} from './delivery.mjs';
import {immersion} from './perspective.mjs';
import {cutaway,prepareRoom} from './theatre.mjs';
import {environment} from '../levels/panorama.mjs';
import {grip} from './grip.mjs';
import {evidence} from './evidence.mjs';
import {examination} from './examination.mjs';
import {handLetter} from './handletter.mjs';
import {openings} from '../edition.mjs';

// 木销已经拔出、回信还没签时，渲染打开的门，通关判定仍由两人的落款决定。
function preview(session){
  const {world:w}=session,id=w.current,s=w.states[id];
  if(id!==1||!s.file.ending||openings.length)return session;
  const states={...w.states,[id]:{...s,done:true}};
  return {...session,world:{...w,states}};
}
export function stage(canvas,panel){
  const {rig,draw}=original(canvas,panel),cache=new WeakMap();
  let epoch;
  keepField(rig,canvas,panel);
  immersion(rig);
  const track=rig.track,apply=delivery(rig,canvas,panel),hands=grip(rig,canvas,panel);
  const glass=examination(rig,canvas),read=handLetter(rig.camera,canvas);
  rig.track=(ctx,dt)=>{
    if(!ctx.level.story.field&&!cache.has(ctx.root)){
      const scene=scenes[ctx.level.id]?.(ctx.root),pickup=placeSample(ctx.root,ctx.level);
      cache.set(ctx.root,{scene,pickup,items:evidence(ctx.root,ctx.level),animate:environment(ctx.root,ctx.level)});
    }
    const {scene,pickup,items,animate}=cache.get(ctx.root)??{};
    ctx.epoch=epoch;
    animate?.(ctx);items?.(ctx);
    scene?.(ctx,ctx.calm?0:dt);pickup?.(ctx);
    track(ctx,dt);cutaway(ctx,rig.camera);apply(ctx);glass.prepare(ctx);read(ctx);hands(ctx);glass.draw(ctx);
    prepareRoom(ctx.root);
  };
  return {rig,draw(session,dt,feedback){
    epoch=session.world.epoch;
    const ctx=draw(preview(session),dt,feedback);
    ctx.s=session.world.states[ctx.level.id];
    return ctx;
  }};
}
