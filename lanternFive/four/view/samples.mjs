import {bake} from '../../../lantern100/view/craft.js';
import {hand} from '../../levels/lettercraft.mjs';
import {home} from './sample-home.mjs';
import {harbor} from './sample-harbor.mjs';
import {night} from './sample-night.mjs';

const arrangements={...home,...harbor,...night};
export function placeSample(root,level){
  const spec=arrangements[level.id];
  if(!spec)return;
  const [index,xyz,pitch,roll,draw,pivot]=spec;
  const {key,name}=level.story.finds[index];
  const site=level.sites.find(s=>s.key===key);
  const anchor=site.base?root.children.find(c=>c.userData.site===key):root;
  const parent=pivot?anchor.getObjectByName(pivot):anchor;
  const node=hand(parent,[name,key,`take${index}`],xyz);
  node.rotation.set(pitch,0,roll);
  draw(node);bake(node);
  return ({s})=>{node.visible=s.file.found[index]<0};
}
