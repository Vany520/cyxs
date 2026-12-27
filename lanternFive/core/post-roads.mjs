import {chapter,nearRoutes,optional,paths} from './voyage.mjs';

// 主路保留两个位置。旧近道可折返，未完成的小径优先展示本章。
export function roads(w){
  if(!w.gifts[w.current])return [];
  const next=paths(w),near=nearRoutes(w),here=chapter(w.current);
  const main=next.filter(id=>!optional.includes(id));
  const local=next.filter(id=>chapter(id)===here);
  const choices=new Set([...main.slice(0,2),...near,...local,...next]);
  if(!next.length&&w.current!==1)choices.add(1);
  choices.delete(w.current);
  return [...choices];
}
