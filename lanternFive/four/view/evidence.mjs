import {Vector3,Box3} from 'three';
import {group,bake,box,drum,brass,sides,front} from '../../../lantern100/view/craft.js';
import {siteAt} from '../../core/motion.mjs';
import {specimen} from './specimens.mjs';
import {mailSight} from './mailbox.mjs';
import positions from './positions.json' with {type:'json'};

const records=new WeakMap(),width=.646;
function brushCase(part){
  const sleeve=group(part,'麻刷皮套',[0,0,-.106]);
  box(sleeve,0x5c2e25,[[0,0,0],[.903,.494,.084],.043]);
  box(sleeve,0x964e37,[[0,0,.031],[.859,.454,.043],.032]);
  for(const side of sides){
    for(let i=-4;i<=4;i++)box(sleeve,0xffcd86,[[i*.078,side*.198,.059],[.042,.011,.018],.004]);
    box(sleeve,0x317871,[[-.209,side*.109,.089],[.103,.166,.107],.019]);
    drum(sleeve,brass,[[-.209,side*.151,.151],.026,.026,.027,10,front]);
  }
  box(sleeve,0x317871,[[-.209,0,.182],[.104,.231,.047],.019]);bake(sleeve);
}
function mount(root,{id,story},i){
  const coords=positions[id][i],{key}=story.finds[i];
  if(!coords)return;
  const part=specimen(id,i);
  Object.assign(part.userData,{site:key,action:`take${i}`});
  part.scale.setScalar(width/Math.max(...part.userData.dimensions));
  part.position.fromArray(coords);part.rotation.set(...coords.slice(3));
  if(id===27&&key==='stern'){
    const stern=root.children.find(n=>n.userData.site===key);
    brushCase(part);part.position.z+=.087;
    part.position.sub(stern.position);stern.getObjectByName('board').add(part);
  }else root.add(part);
  return part;
}
export function evidence(root,level){
  const items=level.story.finds.map((_,i)=>mount(root,level,i));
  const nodes=new Map();
  root.traverse(n=>{
    const {site,action}=n.userData;
    if(!site||!/^take[0-3]$/.test(action))return;
    if(!nodes.has(site))nodes.set(site,[]);
    nodes.get(site).push({node:n,index:Number(action.at(-1))});
  });
  records.set(root,nodes);
  return ({s})=>items.forEach((part,i)=>{if(part)part.visible=s.file.found[i]<0});
}
function openingShot(key,p,s){
  if(key==='lamp'&&s.file.found[0]>=0)return [-1.58,1.19,-3.64];
  if(key!=='steps')return;
  if(p.seat===0&&s.climb===1)return [4.14,1.004,-3.951];
  if(p.seat===0&&s.climb===2)return [4.259,2.044,-4.208];
  if(s.file.found[1]<0)return [2.873,.208,-3.339];
}
function raisedView({root,level,p,s}){
  if(level.id===1)return openingShot(p.item,p,s);
  if(level.id===5&&p.item==='bags'&&s.file.found[0]<0&&s.file.found[3]<0)return [-4.219,1.16,-1.55];
  if(level.id===15&&p.item==='coat'&&s.hung&&p.seat)return [-.056,2.242,-2.339];
  if(level.id===12&&p.item==='path'&&s.crossed===1)return [0,.128,-.491];
  if(level.id===40&&p.item==='wheel'&&s.board&&!p.seat){
    return root.getObjectByName('吊舱双向棘轮')?.getWorldPosition(new Vector3()).toArray();
  }
}
// 入座、登高或主动复位时才取注视点。伙伴拾取物证不打断本席转头。
export function sight({root,level,p,s}){
  const site=siteAt(level,p.item,s),key=p.item;
  const special=mailSight({root,level,p,s})||raisedView({root,level,p,s});
  const fixed=special||root.userData.gaze?.[key];
  if(fixed)return fixed;
  const group=records.get(root)?.get(key)||[],bounds=new Box3();
  for(const {node,index} of group){
    if(s.file.found[index]>=0||!node.visible)continue;
    node.updateWorldMatrix(true,true);bounds.expandByObject(node,true);
  }
  if(bounds.isEmpty())return site.focus;
  const middle=bounds.getCenter(new Vector3());
  return middle.lerp(new Vector3(...site.focus),.18).toArray();
}
