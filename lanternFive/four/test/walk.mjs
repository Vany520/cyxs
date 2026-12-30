import assert from 'node:assert/strict';
import {number} from '../../core/session.mjs';
import {siteAt} from '../../core/motion.mjs';
import {point} from '../../core/path.mjs';
import {caseAt} from '../story/index.mjs';

export async function routeOf(id){
  const {route}=await import(`../../levels/l${number(id)}.mjs`);
  if(id!==1)return route;
  const full=route.slice();full.splice(8,0,[1,'paper','brace']);return full;
}
const directions={上:'up',右:'right',下:'down',左:'left'};
const beats={轻:'soft',重:'hard',歇:'rest'};
function stamps(trace){
  const [turn,col,row]=[...trace].map(Number);
  const actions=Array(turn).fill('spin');
  if(col!==1)actions.push(col?'right':'left');
  if(row!==1)actions.push(row?'down':'up');
  return actions;
}
export function solveRow(jig,seat){
  const {trace}=jig.rows[seat];
  const recipes={
    print:()=>stamps(trace),path:()=>[...trace].map(d=>directions[d]),
    echo:()=>[...trace].map(d=>beats[d]),sort:()=>trace.map((_,i)=>`piece${i}`),
    load:()=>[...trace].flatMap((d,i)=>Array(d==='左'?1:2).fill(`weight${i}`))
  };
  return [...recipes[jig.kind](),'press'].map(a=>`~${a}`);
}
export const gather=c=>[2,1,3,0].map((i,j)=>[j%2,c.finds[i].key,`take${i}`]);
export const exchange=c=>[0,1].map(seat=>[seat,null,`~send${c.jig.rows[1-seat].note.source}`]);
export function prepare(c){
  return [...gather(c),[0,null,'~make01'],[1,c.tool.key,'useKit'],...exchange(c),
    ...[0,1].flatMap(seat=>solveRow(c.jig,seat).map(a=>[seat,null,a]))];
}
export function closeCase(id,choice=[0,0]){
  return [1,50].includes(id)?[[0,null,`~sign${choice[0]}`],[1,null,`~sign${choice[1]}`],[0,null,'~post']]:[];
}
export function actor(game,w,level){
  const send=(seat,cmd)=>game.input(w,seat,{epoch:w.epoch,rev:w.rev,...cmd});
  function step([seat,site,action],check=true){
    const key=site??level.anchors[seat],rev=w.rev;
    if(site){
      const target=siteAt(level,site,w.states[level.id]);
      Object.assign(w.players[seat],point(target.at),{item:site});
    }
    send(seat,{type:'act',key,action});
    if(check)assert.equal(w.rev,rev+1,`${level.id} ${seat} ${key} ${action} at ${rev}`);
    return w.players[seat].reaction;
  }
  return {step,send,case:caseAt(level.id),state:w.states[level.id]};
}
