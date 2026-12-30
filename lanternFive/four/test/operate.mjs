import {Box3,Vector3} from 'three';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {studio,sources,eyeCamera,pickEye} from './line-of-sight.mjs';
import {evidence,sight} from '../view/evidence.mjs';
import {prepare,routeOf} from './walk.mjs';
import {levels,game} from '../core/session.mjs';

const screen=[1280,800];
function destinations(nodes){
  const targets=[];
  for(const n of nodes)n.traverseVisible(m=>{
    if(!m.isMesh)return;
    const center=new Box3().setFromObject(m,true).getCenter(new Vector3());
    targets.push(center.toArray());
  });
  return targets;
}
export function check(ctx,goal,size=screen){
  const choices=sources(ctx.root,goal);
  const rings=choices.filter(n=>n.name.endsWith('风绳'));
  const nodes=rings.length?rings:choices;
  if(!nodes.length)return {reason:'no-part'};
  const focus=sight(ctx),places=[focus,...destinations(nodes)];
  for(const [index,to] of places.entries()){
    const camera=eyeCamera(ctx,size,to),spot=pickEye(ctx,goal,{size,camera,nodes});
    if(spot)return {spot,to,turn:index!==0};
  }
  return {reason:'occluded',focus};
}
export function apply(room,[seat,site,action]){
  const {s,level,w}=room,key=site??level.anchors[seat];
  if(site)room.go(seat,key);
  const allowed=level.inspect(s,key,seat).choices.some(([a])=>a===action);
  assert.ok(allowed,`${level.id} ${seat} ${key} ${action}`);
  const {rev,epoch}=w;
  game.input(w,seat,{type:'act',key,action,rev,epoch});
  assert.equal(w.rev,rev+1,`${level.id} ${seat} ${key} ${action} 未生效`);
  return w.players[seat].reaction;
}
export async function audit(id,size=screen){
  const room=await studio(id,evidence),list=[];
  for(const step of prepare(room.level.story))apply(room,step);
  for(const [i,move] of (await routeOf(id)).entries()){
    const [seat,key,action]=move,ctx=room.go(seat,key);
    list.push({id,i,move,...check(ctx,{key,action},size)});
    apply(room,move);
  }
  return list;
}
async function summary(){
  const all=[],ids=process.argv[3]?.split(',').map(Number)??levels.map(l=>l.id);
  for(const id of ids)all.push(...await audit(id,process.argv[4]==='mobile'?[390,844]:screen));
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(all,null,2));
  for(const r of all.filter(r=>r.reason))console.log(r.id,r.i,r.move.join(':'),r.reason);
  const hidden=all.filter(r=>r.reason).length;
  console.log('steps',all.length,'turn',all.filter(r=>r.turn).length,'hidden',hidden);
  assert.equal(hidden,0);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)summary().catch(e=>{console.error(e);process.exitCode=1});
