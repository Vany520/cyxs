import {surroundings as original} from '../../../lanternBox/view/surroundings.mjs';
export function surroundings(root,key){
  if(key==='A'||root.userData.line)return;
  if(key!=='C')return original(root,key);
  original(root,key);
  for(const g of root.children.filter(n=>n.name==='屋架'))g.userData.wall=g.position.z>0?'south':'north';
}
