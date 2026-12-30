import {setPiece as build} from '../../levels/studio.mjs';
import {splitScenery} from './compass.mjs';
export * from '../../levels/studio.mjs';

// 旧布景的左右桨和长短夹以操作席位区分造型。只在搭景时恢复侧别，不限制调查者。
export function setPiece(level,building,options){
  const sites=level.sites.map(t=>t.operator==null?t:{...t,seat:t.operator});
  function surround(room,map){
    const update=building(room,map),detail=options.set?.(room,map);
    splitScenery(room,map);
    return (s,frame)=>{update?.(s,frame);detail?.(s,frame)};
  }
  return build({...level,sites},surround,{...options,set:undefined});
}
