import {actor as original} from '../../view/actors.mjs';
import {sideBySide} from './stance.mjs';
import {tailor} from '../atelier/tailor.mjs';
import {director} from '../atelier/acting.mjs';

export function actor(scene,seat){
  const render=original(scene,seat);
  const act=director(render.model,seat,tailor(render.model,seat));
  function draw(view,frame){
    const pose=sideBySide(frame,seat,view.pose);
    render(pose?{...view,pose:()=>pose}:view,frame);
    act(frame);
  }
  draw.model=render.model;
  return draw;
}
