import {el,flash,icon} from '../../lanternBox/ui/ink.mjs';
import {historyLimit,line,moods,phrases,textLimit} from '../core/conversation.mjs';
import {byId,roles} from '../core/session.mjs';
import {siteAt} from '../core/motion.mjs';
import {portrait} from './images.mjs';
import {popup} from './paper.mjs';
import {projectSpeech} from './speech.mjs';

const marks={quick:'message-circle',seen:'check-check',mark:'flag',share:'book-open'};
function append(log,m){
  const entry=document.createElement('li'),shape=m.mood?moods[m.mood][1]:marks[m.kind];
  const where=m.key?` · ${siteAt(byId(m.id),m.key).name}`:'';
  Object.assign(entry.dataset,{kind:m.kind,seat:m.seat,seq:m.seq});
  entry.innerHTML=`<b>${shape?icon(shape):''}${roles[m.seat]}${where}</b><p></p>`;
  entry.querySelector('p').textContent=m.text;
  log.append(entry);
  if(log.childElementCount>historyLimit)log.firstElementChild.remove();
}
function viewport(chat){
  const screen=window.visualViewport;
  if(!screen)return;
  function fit(){
    chat.style.setProperty('--available',`${screen.height}px`);
    chat.style.setProperty('--top',`${screen.offsetTop}px`);
    chat.classList.toggle('short',screen.height<480);
    chat.classList.toggle('keyboard',screen.height<305);
  }
  screen.addEventListener('resize',fit);screen.addEventListener('scroll',fit);fit();
}
function build(){
  el('phrases').innerHTML=Object.entries(phrases).map(([key,label])=>
    `<button data-act="quick" data-phrase="${key}">${label}</button>`).join('');
  el('moods').innerHTML=Object.entries(moods).map(([key,[label,shape]])=>
    `<button data-act="emote" data-mood="${key}">${icon(shape)}${label}</button>`).join('');
  viewport(el('chat'));
}
function toggleMoods(visible){
  el('phrases').hidden=visible;el('moods').hidden=!visible;
  const b=el('express');b.setAttribute('aria-pressed',visible);
  b.title=visible?'快捷语':'表情';b.setAttribute('aria-label',b.title);
  b.innerHTML=icon(visible?'messages-square':'smile');
}
function feed(session){
  const log=el('thread'),button=el('talk');
  let seq=0,unread=0;
  function clear(){unread=0;delete button.dataset.unread}
  function refresh(){
    const {world:w,seat}=session;
    if(seq===(w.thread.at(-1)?.seq||0))return;
    const bottom=log.scrollHeight-log.clientHeight-log.scrollTop<28;
    for(const m of w.thread){
      if(m.seq<=seq)continue;
      append(log,m);seq=m.seq;
      if(m.seat!==seat&&el('chat').hidden)unread++;
    }
    if(unread)button.dataset.unread=unread>9?'9+':unread;
    if(bottom||w.thread.at(-1)?.seat===seat)log.scrollTop=log.scrollHeight;
  }
  function reset(){
    log.replaceChildren();seq=0;refresh();clear();
  }
  return {refresh,reset,clear};
}
function panel(session,io,log){
  const chat=el('chat'),input=el('words');
  function foldTalk(){
    if(chat.hidden)return;
    input.blur();chat.hidden=true;el('talk').setAttribute('aria-expanded',false);
    el('game').classList.remove('talking');toggleMoods(false);
  }
  function compose(focus=true){
    io.ui.release();log.clear();chat.hidden=false;el('talk').setAttribute('aria-expanded',true);
    el('game').classList.add('talking');el('thread').scrollTop=el('thread').scrollHeight;
    if(focus)input.focus({preventScroll:true});
  }
  function say(){
    const text=line(input.value);
    if(text){io.send({type:'chat',text});input.value=''}
    else if(input.value.trim())flash(`最多 ${textLimit} 个字`);
    input.focus({preventScroll:true});
  }
  const key=()=>session.world.players[session.seat].item;
  return {talk:()=>chat.hidden?compose(!matchMedia('(pointer:coarse)').matches):foldTalk(),compose,foldTalk,say,
    express:()=>{input.blur();toggleMoods(el('moods').hidden)},
    quick:({phrase})=>io.send({type:'quick',phrase}),emote:({mood})=>io.send({type:'emote',mood}),
    markSite:()=>io.send({type:'mark',key:key()}),signal:d=>io.send({type:'mark',key:d.key}),
    shareClue:()=>io.send({type:'share',key:key()}),beacon:d=>io.send({type:'seen',seq:Number(d.seq)})};
}
export function conversationDesk(session,io){
  build();const log=feed(session),actions=panel(session,io,log),place=projectSpeech(session,io.rig.camera);
  let identity='',epoch=0;
  function reset(){
    actions.foldTalk();el('words').value='';log.reset();place.reset();
  }
  function refresh(){
    const {world:w,seat,mode}=session;
    if(epoch!==w.epoch||popup().open)actions.foldTalk();
    epoch=w.epoch;log.refresh();
    const next=`${seat}:${mode}`;
    if(identity===next)return;
    identity=next;el('speaker').innerHTML=portrait(seat)+roles[seat];
    el('talkMode').textContent=w.online?`与${roles[1-seat]}同行`:'一人分饰两角';
  }
  return {actions,reset,refresh,place};
}
