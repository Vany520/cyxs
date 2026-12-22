import {exists,level,num} from '../core/book.mjs';
import {score,names} from '../core/game.mjs';
import {clean,meaningful} from '../core/rules.mjs';
import {$,button,clock,frame,icon,panel,write} from './common.js';

const recorded={saved:'已记录',pending:'通关成功，成绩待同步',failed:'本次未能记榜'};
const leave=button('leave',icon('door-open')+' 返回大厅');
const again=button('again',icon('rotate-ccw')+' 再来一次');
function voteText(v,i){
  if(!v.votes)return '';
  const choice=value=>value==='again'?'再来一次':'下一关';
  const own=v.votes[i],other=v.votes[1-i];
  if(own&&other&&own!==other)return `我选了${choice(own)}，搭档选了${choice(other)}`;
  if(own)return `${choice(own)} · 等搭档确认`;
  return other?`搭档选择了${choice(other)}`:'';
}
function create(v,l){
  const [stars,total]=score(v.s),tally=`星屑 ${stars} / ${total}${v.memory?'　已拾光':''}`;
  const next=exists(l.index+1)?level(l.index+1):null;
  const go=next?button('next','下一关 · '+next.name+icon('arrow-right'),'class="primary"'):'';
  const photo=button('photo',icon('switch-camera')+' 保存合照');
  const note=button('note',icon('mail')+' 留一句话');
  const board=v.solo?'':button('leaders',icon('trophy'),'title="单关榜" aria-label="单关榜"');
  frame('',`<section class="portrait"><canvas id="souvenir" aria-label="本次合照"></canvas>
    <h2>${num(l.index)}　${l.name}</h2><p>${l.line}</p></section>
    <div class="stack"><strong>${next?'一起走过':'百关归途 · 到家了'}</strong>
    <div class="subtle">${clock(v.ms,true)}　${tally}</div><small id="record" role="status"></small>
    <div class="row extras">${photo}${note}${board}</div><div id="notes"></div>
    <form id="letter" class="row" hidden><input id="caption" maxlength="80" autocomplete="off" aria-label="留言"
      placeholder="${v.solo?'写给这段旅程':'写给搭档'}"><button class="secondary" title="送出" aria-label="送出">${icon('send')}</button></form>
    <small id="vote" role="status"></small>${go}<div class="row">${again}${leave}</div></div>`,'final');
}
function messages(v,i){
  const wrap=$('notes');wrap.replaceChildren();
  v.notes?.forEach((text,j)=>{
    if(!text)return;
    const p=document.createElement('p');p.textContent=(v.solo?names[j]:j===i?'我':'搭档')+'：'+text;wrap.append(p);
  });
}
function capture(view,s,i){
  view.center();view.draw(s,i,.2);
  const canvas=$('world'),photo=$('souvenir');photo.width=canvas.width;photo.height=canvas.height;
  photo.getContext('2d').drawImage(canvas,0,0);
}
function download(l){
  const a=document.createElement('a');a.download=`成影相随-${num(l.index)}-${l.name}.png`;
  a.href=$('souvenir').toDataURL('image/png');a.click();
}
function bind(v,i,{send,view}){
  const form=$('letter'),field=$('caption');let composing=false;
  panel.querySelector('[data-do=photo]').onclick=()=>download(level(v.s.id));
  panel.querySelector('[data-do=note]').onclick=()=>{
    form.hidden=!form.hidden;if(!form.hidden){field.value||=v.notes?.[i]||'';field.focus()}
  };
  field.addEventListener('compositionstart',()=>composing=true);field.addEventListener('compositionend',()=>composing=false);
  field.onkeydown=e=>{if(e.key==='Enter'&&(e.isComposing||composing||e.keyCode===229))e.preventDefault()};
  form.onsubmit=e=>{
    e.preventDefault();const text=clean(field.value);
    if(composing||!meaningful(text))return;
    send('note',{text});field.blur();form.hidden=true;
  };
  capture(view,v.s,i);
}
export function result(v,i,api){
  if(!panel.open||!$('souvenir')){create(v,level(v.s.id));bind(v,i,api)}
  write('vote',voteText(v,i));write('record',v.solo?'单人 · 本机记录':recorded[v.record]||'');
  messages(v,i);
}
