import {levels as rooms} from '../../core/session.mjs';
import {engine} from '../../core/world.mjs';
import {touch} from '../../core/turns.mjs';
import {newGift} from '../../core/gifts.mjs';
import {station} from '../../core/motion.mjs';
import {investigate,isDesk} from './room.mjs';
import {openings} from '../edition.mjs';
export {number,roles} from '../../core/session.mjs';

export const levels=rooms.map((level,i)=>openings[i]??investigate(level));
export const byId=id=>levels.find(level=>level.id===id);
const base=engine(levels);
function fieldInput(w,seat,cmd){
  const other=w.players[1-seat],read=other?.reaction;
  const {story:c}=byId(w.current),s=w.states[w.current];
  base.input(w,seat,cmd);
  // 伙伴操作会刷新旧机关的反馈，但已经拿到的证词应留到本人合上为止。
  if(!read||other.reaction||!other.item||s.done||s.file.ending)return;
  const paper=c.finds.some(f=>f.key===other.item&&read===`${f.name} · ${f.fact}`);
  if(paper||read===c.tool.effect)other.reaction=read;
}
function input(w,seat,cmd){
  if(cmd?.type!=='act'||![0,1].includes(seat))return base.input(w,seat,cmd);
  if(!isDesk(cmd.action))return fieldInput(w,seat,cmd);
  if(cmd.epoch!==w.epoch||w.request||w.pair)return;
  const level=byId(w.current),s=w.states[level.id],p=w.players[seat];
  // 随身手账沿用双方各自的记录点和原有动作白名单，不移动角色，也不允许从这里代按现场机关。
  if(cmd.key!==level.anchors[seat]||station(s,p)||s.done)return;
  const result=touch({level,s,w},p,cmd);
  if(!result)return;
  const {text}=result;
  if(s.done){
    if(!w.gifts[level.id])w.gifts[level.id]=newGift(level.id);
    w.notice={index:w.notice.index+1,text,gift:level.id};
  }else if(text)w.notice={index:w.notice.index+1,text,seat};
}
export const game={...base,input};
export const simulator={...game,create:()=>game.create(true)};
