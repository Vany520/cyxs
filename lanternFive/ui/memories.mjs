import {el,icon,flash} from '../../lanternBox/ui/ink.mjs';
import {byId,roles,levels} from '../core/session.mjs';
import {gestures} from '../core/bond.mjs';
import {letterLength,mailLimit} from '../core/diary.mjs';
import {line} from '../core/conversation.mjs';
import {choice,gold,group,kind,show} from './paper.mjs';
import {locker} from './storage.mjs';
import {photographer} from './photos.mjs';
import {outings} from '../core/outings.mjs';
import {plates,portrait} from './images.mjs';

function elapsed(seconds){
  const total=Math.floor(seconds/60);
  if(!total)return `${Math.floor(seconds)} 秒`;
  return total<60?`${total} 分钟`:`${Math.floor(total/60)} 小时 ${total%60} 分`;
}
function memories({world:w,photos}){
  const m=Object.entries(w.firsts).map(([key,{id}])=>{
    const {title,icon:shape}=gestures[key];
    return `<li data-first="${key}">${icon(shape)}<b>第一次${title}</b><span>${byId(id).place}</span></li>`;
  });
  const l=byId(w.current),entry=`<section class="memoryPage">
    <img alt="${l.place}" src="${plates[l.id]}"><strong>${l.place}</strong><span>${elapsed(w.elapsed)}</span></section>`;
  const counts=`<p class="totals">足迹 ${w.visited.length} / ${levels.length}　纪念物 ${Object.keys(w.gifts).length}　合影 ${photos.length}</p>`;
  const actions=group(gold('takePhoto','拍合照','camera'),choice('shots','同行相册','images'),
    choice('inbox','往来书信','mail'),choice('storage','旅程存档','save'));
  const stamps=Object.entries(w.played).map(([id,{rounds}])=>{
    const def=outings[id];
    return `<li data-stamp="${id}">${icon(def.icon)}<b>${def.stamp}</b><span>${def.title} × ${rounds}</span></li>`;
  });
  const list=stamps.length?`<h3 class="stampTitle">同游印记 · ${stamps.length} / ${levels.length}</h3><ol class="moments">${stamps.join('')}</ol>`:'';
  show('同行回忆',entry+counts+actions+`<ol class="moments">${m.join('')}</ol>`+list,'memories');
}
function inbox({world:w,seat}){
  const letters=w.mail.slice().reverse().map(note=>{
    const mine=note.seat===seat,who=roles[1-seat],state=note.opened?'已读':mine?'未拆':'新信';
    return `<button class="envelope" data-act="readLetter" data-seq="${note.seq}">
      ${icon(note.opened?'mail-open':'mail')}<span>${mine?'寄给':''}${who}${mine?'':'的信'}</span>
      <span>${byId(note.id).place}</span><small>${state}</small></button>`;
  });
  const empty='<p class="quiet">信箱里还没有来信。</p>';
  show(`往来书信 · ${letters.length} / ${mailLimit}`,group(gold('write','留一封信','feather'),choice('memories','同行回忆','heart'))+
    `<section class="envelopes">${letters.join('')||empty}</section>`,'inbox');
}
function write({world:w,seat},drafts){
  const msg=w.mail.length>=mailLimit?'<p class="quiet">新信将替换最早的一封信。</p>':'';
  show(`写给${roles[1-seat]}`,`<p class="quiet">${byId(w.current).place} · ${roles[seat]}</p>
    <textarea id="stationery" maxlength="${letterLength}" aria-label="信的内容" placeholder="见字如面…"></textarea>
    <p class="quiet" id="letterCount"></p>${msg}`+group(choice('inbox','返回','arrow-left'),gold('postLetter','封好寄出','send')),'write');
  const field=el('stationery');field.value=drafts[seat];field.focus();
  field.oninput=()=>{
    drafts[seat]=field.value;
    el('letterCount').textContent=`${Array.from(field.value).length} / ${letterLength}`;
  };
  field.oninput();
}
function readLetter({world:w,seat},io,d){
  const note=w.mail.find(n=>n.seq===Number(d.seq));if(!note)return;
  if(!note.opened&&seat!==note.seat)io.send({type:'openLetter',seq:note.seq});
  const letter=`<div class="row who">${portrait(note.seat)}${roles[note.seat]} · ${byId(note.id).place}</div>
    <p id="letterBody"></p>`;
  show(`给${roles[1-note.seat]}`,letter+group(choice('inbox','回信箱','arrow-left'),gold('write','写信','feather')),'letter');
  el('letterBody').textContent=note.text;
}
function correspondence(session,io){
  const drafts=['',''],timeout=4500;
  let pending;
  function postLetter(){
    const {world:w,seat}=session,text=line(el('stationery').value,letterLength);
    if(pending)return;
    if(!text){el('letterCount').textContent='还没有写下内容。';return}
    pending={text,seat,after:w.mail.at(-1)?.seq||0,until:performance.now()+timeout};
    el('letterCount').textContent='正在寄出…';io.send({type:'letter',text});
  }
  function deliver(){
    if(!pending)return;
    const {text,seat,after,until}=pending;
    const sent=session.world.mail.some(m=>m.seq>after&&m.seat===seat&&m.text===text);
    if(!sent&&performance.now()<until)return;
    pending=null;
    if(line(drafts[seat],letterLength)!==text)return;
    const same=kind()==='write'&&session.seat===seat;
    if(sent){drafts[seat]='';if(same)inbox(session)}
    else if(same)el('letterCount').textContent='还没有收到回执，请稍后再试。';
  }
  function reset(){pending=null;drafts.fill('')}
  return {deliver,reset,actions:{postLetter,write:()=>write(session,drafts)}};
}
export function keepsakes(session,io){
  const camera=photographer(session,io),post=correspondence(session,io);
  let last='';
  function refresh(){
    post.deliver();
    const {world:w,seat}=session,latest=w.mail.at(-1);
    const unread=w.mail.filter(n=>n.seat!==seat&&!n.opened).length;
    const now=[latest?.seq,seat,unread,w.mail.filter(n=>n.opened).length].join(':');
    if(now===last)return;
    if(last&&latest&&latest.seat!==seat&&unread&&kind()!=='inbox')flash(`${roles[latest.seat]}寄来了一封信。`);
    last=now;
    for(const id of ['journal','letters'])el(id).toggleAttribute('data-mail',!!unread);
    if(kind()==='inbox')inbox(session);
  }
  return {refresh,reset:()=>{camera.reset();post.reset();last=''},frame:camera.frame,actions:{...locker(session,io),...camera.actions,...post.actions,
    memories:()=>memories(session),inbox:()=>inbox(session),letters:()=>inbox(session),
    readLetter:d=>readLetter(session,io,d)}};
}
