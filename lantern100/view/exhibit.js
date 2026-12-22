import {makeGame,FPS} from '../core/game.mjs';
import {seats} from '../core/book.mjs';
import {device,adjust,solution,preview} from '../core/devices.mjs';
import {respond} from '../core/choices.mjs';

function example(s,r,k){
  const first=r.lead===2?0:r.lead;
  for(const i of [first,1-first]){
    const {item,prop,puzzle}=r.tasks[i],p=respond(puzzle,s,k,i),d=device();
    if(p)for(const cmd of solution(p,d))adjust(p,d,cmd);
    const view=p?preview(p,d):null;
    s.places.push({at:0,i,row:k+Number(i!==first),stage:k,item,prop,choice:view?.pos,road:view?.road});
  }
}
// 仅供展台和静态模型。用真实机关的可行解展开路线，无需改动存档或生成结算。
export function showcase(l){
  const s=makeGame(l.id);
  if(!['spin','boat'].includes(l.event)){
    l.rounds.forEach((r,k)=>example(s,r,k));
    s.stage=l.rounds.length;s.open=seats.map(()=>s.stage);
    s.joined=l.event==='reunion';if(l.event==='windowKnock')s.marks=[0,0];
  }
  return s;
}
export function displaySet(root,l,stage){
  const s=showcase(l),draw=stage(root,l),decor=[];
  root.traverse(n=>{if(n.userData.overlay)decor.push(n)});
  return time=>{
    s.t=Math.floor((time+2)*FPS);draw(s,0);
    decor.forEach(n=>n.visible=false);
  };
}
