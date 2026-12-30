import {loft as original} from '../../levels/loft.mjs';
export function loft(root,id){
  if(id===1||root.userData.line)return;
  original(root,id);
  if(![3,4,9].includes(id))root.getObjectByName('阁楼剖面').userData.wall='north';
}
