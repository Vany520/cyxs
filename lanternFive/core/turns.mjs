import {record} from './diary.mjs';

const recent=new WeakMap();
const clone=s=>JSON.parse(JSON.stringify(s));
const allowed=(level,s,m)=>level.inspect(s,m.key,m.seat).choices.some(([id])=>m.action===id);

// 仅合并同一版本、不同席位、先后顺序不影响机关和各自反馈的两次触碰。
function independent({level,w,s},move,rev){
  const last=recent.get(w);
  if(!last||rev!==w.rev-1||last.rev!==rev||last.epoch!==w.epoch)return false;
  if(last.move.seat===move.seat||last.move.key===move.key)return false;
  const other=clone(last.before),current=clone(s);
  if(!allowed(level,other,move)||!allowed(level,current,move))return false;
  if(level.apply(other,move)!==level.apply(current,move)||other.done||current.done)return false;
  if(!allowed(level,other,last.move)||level.apply(other,last.move)!==last.text)return false;
  return JSON.stringify(other)===JSON.stringify(current);
}
export function touch(ctx,p,{key,action,rev}){
  const {w,s,level}=ctx,move={key,seat:p.seat,action};
  const paired=w.rev!==rev;
  if(paired&&(!w.online||!independent(ctx,move,rev))){
    if(w.online&&rev===w.rev-1&&recent.get(w)?.move.seat!==p.seat)p.reaction='手边的东西刚动了一下，两只手错开了。';
    return;
  }
  if(!allowed(level,s,move))return;
  const before=w.online&&!paired?clone(s):null;
  const text=level.apply(s,move);
  record(w,[level.id,p.seat,key,action]);
  if(before)recent.set(w,{before,text,move,rev,epoch:w.epoch});
  w.rev++;
  return {text,paired};
}
