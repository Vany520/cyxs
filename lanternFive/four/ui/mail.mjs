import {icon} from '../../../lanternBox/ui/ink.mjs';
import {roles} from '../core/session.mjs';
import {codaActions} from '../core/folio.mjs';
import {cmd,simple} from './pieces.mjs';
import {act} from './press.mjs';
import {openings} from '../edition.mjs';

export function words(id){
  if(id===1&&openings.length)return {title:'致昨天的我们',note:'红车里有只信箱，收件戳只有两个字：「昨天」。信角给两个人各留了一小块。',
    message:'给昨天的我们：\n要是天黑得太快，就把票举到车灯前。\n你一颗星，我一颗星。'};
  const first=id===1;
  return {
    title:first?'致昨天的我们':'致今天的我们',
    note:first?'门后有一只信箱，投递的时间是「昨天」。那张缺角纸上已经有了第一句。':'从檐梯下来，信箱多出一个口：「今天」。我们可以有不同的答案。',
    message:first?'要是天黑得太快，就把被子翻过来。\n你一颗，我一颗，谁也不用摸黑。':'有件事，我一直想让你知道。\n那天我去了，我也在找你。'
  };
}
function signature({id,file,seat},i){
  const n=file.signed[i],first=id===1,mine=seat===i;
  const hint=mine&&first?'按下星印':'尚未落笔';
  const text=n<0?hint:first?'星印':n?'写进信里':'当面说';
  const action=first&&mine&&n<0;
  const attrs=action?'data-act="record" data-record="~sign0" title="按下我的星印" aria-label="按下我的星印"':'';
  const tag=action?'button':'div';
  const seal=n<0?icon(first?'star':'feather'):'';
  return `<${tag} class="postMark" ${attrs} data-own="${mine}"><span id="postStamp${i}">${seal}</span>
    <b>${roles[i]}<small>${text}</small></b></${tag}>`;
}
function controls({online,other,id,file,seat}){
  const turn=online?'':cmd('turnOver',`换${roles[other]}`,'repeat-2','flat');
  const commands=codaActions(id,file,seat).filter(([key])=>id!==1||key==='~post');
  const shapes={'~post':'send','~sign1':'feather','~sign0':'message-circle'};
  const render=([key,text])=>act(key.slice(1),text,{cls:`choice ${key==='~post'?'warm':''}`,shape:shapes[key]});
  return `<div class="postCommands">${commands.map(render).join('')}${turn}</div>`;
}
export function letter(ctx){
  const {title,note,message}=words(ctx.id),read=simple('caseStory','打开调查手账','book-open');
  return `<section class="heldMail" aria-label="两个人的回信">
    <div id="postSheet"><div class="postHead">${read}<b>${title}</b></div>
      <div class="postWriting">${message}</div>
      <div class="postMarks">${signature(ctx,0)}${signature(ctx,1)}</div>
    </div><div class="postAside"><div id="deskResult" role="status" hidden></div><p>${note}</p></div>
    ${controls(ctx)}</section>`;
}
