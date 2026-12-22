import {samples} from '../chapters/samples.mjs';
import {story} from '../chapters/story.mjs';
import {attic} from '../chapters/attic.mjs';
import {garden} from '../chapters/garden.mjs';
import {shore} from '../chapters/shore.mjs';
import {fair} from '../chapters/fair.mjs';
import {rooftops} from '../chapters/rooftops.mjs';
import {recital} from '../chapters/recital.mjs';
import {post} from '../chapters/post.mjs';
import {train} from '../chapters/train.mjs';
import {stars} from '../chapters/stars.mjs';
import {homeward} from '../chapters/home.mjs';
import {seats,side} from './format.mjs';
export {num,chapters,side,seats} from './format.mjs';

const start={x:0,y:0,z:2.65,span:2.42};
function layout(l){
  const rows=[start];
  for(const r of l.rounds){
    const prev=rows.at(-1);
    rows.push({x:prev.x+r.shift,z:prev.z-r.length,y:prev.y+r.rise,span:r.span});
  }
  const nodes=rows.map((c,k)=>seats.map(i=>({
    x:c.x+side(i)*c.span,y:c.y,z:c.z,row:k,seat:i,
    w:k?Math.min(4.6,c.span*1.94):l.plane==='together'?5.55:4.24,d:k?4.45:5.65
  })));
  const pockets=rows.map((_,k)=>seats.map(i=>({
    ...nodes[k][i],x:nodes[k][i].x+.94*side(i),z:nodes[k][i].z+1.12
  })));
  return {...l,rows,nodes,pockets};
}
const chaptersInOrder=[attic,garden,shore,fair,rooftops,recital,post,train,stars,homeward];
export const levels=[...samples,...story,...chaptersInOrder.flat()].map(layout).sort((a,b)=>a.index-b.index);
const registry=new Map(levels.flatMap(l=>[[l.id,l],[l.index,l]]));
export function level(id){
  const result=registry.get(id);
  if(!result)throw new RangeError('不存在的关卡');
  return result;
}
export const exists=id=>registry.has(id);
export function station(l,stage,i,row){
  const at=l.nodes[row][i];
  return {...at,x:at.x+(stage%2?-.58:.48)*side(i),z:at.z-.97};
}
export function padPoint(l,{row,seat},which){
  const node=l.nodes[row][seat],dx=Math.min(1.274,node.w*.328);
  const [x,z]=[[-dx,1.04],[dx,.59],[-dx,-1.075],[dx,-1.21]][which];
  return {...node,x:node.x+x*side(seat),z:node.z+z};
}
export function endPoint(l,i){
  const at=l.nodes.at(-1)[i];
  return {...at,x:at.x-side(i)*Math.min(.92,at.w*.24),z:at.z-.85};
}
