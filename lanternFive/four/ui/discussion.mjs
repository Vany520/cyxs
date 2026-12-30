import {icon,flash} from '../../../lanternBox/ui/ink.mjs';
import {kind,popup} from '../../ui/paper.mjs';
import {line,textLimit} from '../../core/conversation.mjs';
import {roles} from '../core/session.mjs';
import {ready,solved} from '../core/plates.mjs';
import {secondLook,questionFor} from '../story/voices.mjs';
import {marginalia} from '../story/margins.mjs';
import {context} from './pieces.mjs';

function controls(){
  const row=document.createElement('aside');row.className='deskTalk';
  row.innerHTML=`<div class="speaking"><b></b><button data-act="draftQuestion" title="写下疑问">${icon('message-circle')}问伙伴</button></div>
    <ol hidden aria-label="本幕讨论"></ol><p aria-live="polite"></p>
    <div class="composeLine"><button data-act="history" title="本幕讨论" aria-label="本幕讨论" aria-expanded="false">${icon('messages-square')}</button>
    <input aria-label="和伙伴讨论" placeholder="和伙伴讨论…" maxlength="${textLimit*2}" autocomplete="off">
    <button data-act="deskSay" title="发送" aria-label="发送">${icon('send')}</button></div>`;
  return row;
}
function feed(row){
  const list=row.querySelector('ol'),text=row.querySelector('p'),toggle=row.querySelector('[data-act=history]');
  let previous=0;
  function history(open=list.hidden){
    toggle.setAttribute('aria-expanded',String(open));list.hidden=!open;text.hidden=open;
    list.scrollTop=list.scrollHeight;
    if(open)row.querySelector('.composeLine').scrollIntoView({block:'nearest'});
  }
  function refresh(w){
    const last=w.thread.at(-1);
    if(!last||last.epoch!==w.epoch||previous===last.seq)return;
    const follow=list.scrollHeight-list.scrollTop-list.clientHeight<20;
    previous=last.seq;text.textContent=`${roles[last.seat]}：${last.text}`;
    const lines=w.thread.filter(m=>m.epoch===w.epoch).map(m=>{
      const li=document.createElement('li');li.dataset.seat=m.seat;
      li.textContent=`${roles[m.seat]}：${m.text}`;return li;
    });
    list.replaceChildren(...lines);if(follow)list.scrollTop=list.scrollHeight;
    if(document.activeElement===row.querySelector('input'))document.activeElement.scrollIntoView({block:'nearest'});
  }
  return {history:()=>history(),refresh,reset(){previous=0;history(false);text.textContent='';list.replaceChildren()}};
}
function proposal({c,seat,file}){
  if(solved(file))return marginalia(c.id,seat).ask;
  return ready(file)?questionFor(c,seat):c.question;
}
function composer(row,session,send){
  const input=row.querySelector('input'),ask=row.querySelector('[data-act=draftQuestion]');
  function draftQuestion(){
    if(!input.value.trim())input.value=proposal(context(session));
    input.focus();input.setSelectionRange(input.value.length,input.value.length);
    input.scrollIntoView({block:'nearest'});
    input.dispatchEvent(new Event('input'));
  }
  function deskSay(){
    const content=line(input.value);
    if(content){send({type:'chat',text:content});input.value='';input.dispatchEvent(new Event('input'))}
    input.focus({preventScroll:true});
  }
  input.addEventListener('input',()=>{
    const excess=!!input.value.trim()&&!line(input.value);
    input.setAttribute('aria-invalid',String(excess));ask.disabled=!!input.value.trim();
    ask.lastChild.textContent=excess?`最多 ${textLimit} 字`:'问伙伴';
  });
  input.addEventListener('keydown',e=>{
    if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return;
    e.preventDefault();if(!e.repeat)deskSay();
  });
  return {deskSay,draftQuestion,clear(){input.value='';input.dispatchEvent(new Event('input'))}};
}
function companion({w,s,c,seat,file,other,level}){
  const p=w.players[other],name=roles[other],at=level.sites.find(t=>t.key===p.item);
  if(s.done)return `${name} · 已共同破谜`;
  if(file.ending)return `${name} · ${file.signed[other]<0?'还没落笔':'已落笔'}`;
  if(file.shared[other]&&!file.stamps[seat])return `${name}递来了${c.finds[c.jig.rows[seat].note.source].name}`;
  if(file.stamps[other]&&!solved(file))return `${name} · ${c.field?'已对证':'已压印'}`;
  return `${name} · ${at?.name||level.place}`;
}
export function correspondence(session,send){
  const row=controls(),log=feed(row),talk=composer(row,session,send),where=row.querySelector('b');
  const ask=row.querySelector('[data-act=draftQuestion]');let epoch=0;
  function reset(){epoch=0;talk.clear();log.reset();row.remove()}
  function refresh(){
    const {world:w}=session;
    if(kind()!=='casebook'||!w.online){if(row.isConnected)row.remove();return}
    if(epoch!==w.epoch){reset();epoch=w.epoch}
    if(!row.isConnected)popup().append(row);
    const ctx=context(session),text=companion(ctx);
    if(where.textContent!==text)where.textContent=text;
    ask.hidden=ctx.s.done||ctx.file.ending;log.refresh(w);
  }
  return {refresh,reset,commands:{deskSay:talk.deskSay,draftQuestion:talk.draftQuestion,history:log.history}};
}
export function shareFinding(ctx,send,i){
  const {c,file,online,other}=ctx;
  if(file.found[i]<0)return '';
  if(!online)return `${roles[other]}：“${secondLook(c,i)}”`;
  const f=c.finds[i];send({type:'chat',text:`「${f.name}」${f.fact}`});
  return `已出示「${f.name}」`;
}
export function delivered(ctx){
  const {seat,other,c}=ctx;
  if(kind()||!ctx.open||!ctx.online)return;
  flash(`${roles[other]}递来了「${c.finds[c.jig.rows[seat].note.source].name}」。`);
}
