import {icon} from '../../../lanternBox/ui/ink.mjs';
import {album,postmark as roads} from '../../ui/book.mjs';
import {popup,show} from '../../ui/paper.mjs';
import {plates} from '../../ui/images.mjs';
import {letterStamp} from '../../ui/reply.mjs';
import {isLetter} from '../../levels/letters.mjs';
import {chapter,chapters,optional,perChapter} from '../../core/voyage.mjs';
import {names} from '../../core/gifts.mjs';
import {siteAt} from '../../core/motion.mjs';
import {byId,levels,roles,number} from '../core/session.mjs';
import {solved} from '../core/plates.mjs';
import {codaText,hasCoda} from '../core/folio.mjs';
import {clipping,departures,excerpt,letters} from '../story/letters.mjs';
import {badge,safe} from './pieces.mjs';
import {stamp} from './woodcuts.mjs';

export {album};

export function outcome(id,s){
  if(id===1&&byId(id).story.field)return '“等等，信呢？”车窗外驶过一片绿荫，邮袋里已经空了。';
  if(hasCoda(id))return codaText(id,s.file.signed);
  if(id===38)return s.mode==='basket'?'这一次，月月选了吊篮，怡怡留在原地摇动手柄。':'这一次，月月自己点了头，沿转臂的弧线抵达对岸。';
  if(id===44)return s.people?'今天这张照片，有两个人的剪影。':'今天这张照片，只印下窗景和云。';
  return '';
}
export function onwardOptions(w){
  return departures(w).map(id=>{
    const prefix=optional.includes(id)?'小径 · ':'';
    return `<button data-act="depart" data-id="${id}"><small>${prefix}${number(id)}</small>${byId(id).title}${icon('chevron-right')}</button>`;
  }).join('');
}
export function onwards(w){
  const choices=onwardOptions(w);
  return choices?`<nav class="departures" aria-label="沿信出发">${choices}</nav>`:'';
}
export function postmark(w){
  roads(w);
  const line=popup().querySelector('.postscript');
  if(line)line.textContent=byId(w.current).story.after;
}
export function scrapButton(id,back='page'){
  const {seat,text}=clipping(id);
  return `<button class="scrap" data-act="readFold" data-id="${id}" data-back="${back}">
    <span><small>${icon('mail-open')} ${roles[seat]}的笔迹 · 展开原信</small>${text}</span>${icon('chevron-right')}</button>`;
}
function handwriting({seat,text,id},current){
  const label=optional.includes(id)?'页边字':'信纸';
  if(!text)return `<div class="missingLeaf"><small>${number(id)} · ${label}</small><i></i></div>`;
  return `<p class="handLine" data-seat="${seat}" aria-current="${id===current}">
    <small>${number(id)} · ${roles[seat]}</small>${text}</p>`;
}
export function folded(w,{id,back}){
  const n=+id,i=chapter(n),letter=letters[i],leaves=excerpt(w,n);
  const count=leaves.filter(p=>p.text).length;
  const returnTo=back==='caseStory'?'caseStory':'page';
  const go=`<button class="backFold" data-act="${returnTo}" data-id="${n}">${icon('arrow-left')}${returnTo==='page'?'拾光手账':'回看真相'}</button>`;
  const paper=leaves.map(p=>handwriting(p,n)).join('');
  show(`${chapters[i]} · 原信`,`${go}<div class="foldedNote"><section>${stamp(i)}
    <small>${letter.from}</small><h3>${letter.title}</h3><b>${count} / ${perChapter} 页</b></section>
    <article>${paper}</article></div>`,'fold');
  popup().scrollTop=0;
}
function index(w,id){
  const i=chapter(id),list=levels.filter(l=>chapter(l.id)===i);
  const starts=chapters.map((label,k)=>`<button data-act="page" data-id="${k*perChapter+1}" aria-pressed="${i===k}">${label}</button>`);
  const pages=list.map(({id:n,title})=>`<button data-act="page" data-id="${n}" title="${title}" aria-current="${n===id}"
    class="${w.gifts[n]?'inked':''}">${number(n)}</button>`);
  return `<nav class="chapters leaves" aria-label="手账分章">${starts.join('')}</nav><nav class="indices" aria-label="手账页码">${pages.join('')}</nav>`;
}
function archive(w,id){
  const {story:c,place}=byId(id),s=w.states[id],pinned=w.gifts[4]?.page===id;
  const bellName=byId(4).story.field?names[4]:'书铃';
  const bell=w.gifts[4]?`<button class="bookmark${pinned?' pinned':''}" data-act="pin" data-id="${id}">${icon('book-open')}${pinned?bellName:'夹在此页'}</button>`:'';
  const gifts=levels.filter(l=>chapter(l.id)===chapter(id)&&w.gifts[l.id]).map(l=>
    `<button data-act="gift" data-id="${l.id}">${icon('gem')}${names[l.id]}</button>`);
  const branch=s.done?outcome(id,s):'';
  return `<section class="verso"><img class="plate" alt="${place}" src="${plates[id]}">
    <div class="trailing"><h3>${c.title}</h3>${bell}</div><p>${s.done?c.truth:c.opening}</p>
    ${branch?`<p>${branch}</p>`:''}<p class="echo">${s.done?c.after:c.question}</p>
    ${gifts.length?`<div class="keepsakes">${gifts.join('')}</div>`:''}</section>`;
}
function observation(note){
  if(isLetter(note))return letterStamp(note.id);
  const {name}=siteAt(byId(note.id),note.key);
  return `<section class="jot"><b>${roles[note.seat]} · ${name}</b><p>${safe(note.text)}</p></section>`;
}
function facing(w,id){
  const {file}=w.states[id],c=byId(id).story;
  const list=w.notes.filter(n=>n.id===id).reverse().map(observation);
  const entries=file.found.flatMap((seat,i)=>seat<0?[]:[`<section class="jot"><div class="caseWho">${badge(seat)}
    <b>${c.finds[i].name}</b></div><p>${c.finds[i].fact}</p></section>`]);
  if(file.used>=0)entries.unshift(`<section class="jot"><b>${c.tool.name}</b><p>${c.tool.effect}</p></section>`);
  if(solved(file))entries.unshift(`<section class="jot"><b>${c.jig.title}</b><p>${c.deduction}</p></section>`);
  if(w.gifts[id])entries.unshift(scrapButton(id));
  const content=entries.join('')+list.join('');
  return `<section class="recto">${content||'<p class="quiet untouched">这页还没有留下笔迹。</p>'}</section>`;
}
export function journal(w,id){
  const past=popup().querySelector('.indices [aria-current=true]')?.dataset.id===String(id);
  const y=past?popup().querySelector('.recto').scrollTop:0;
  const memories=`<button id="toMemories" data-act="memories">${icon('message-circle-heart')}同行回忆${icon('chevron-right')}</button>`;
  const body=memories+index(w,id)+`<div class="spread">${archive(w,id)}${facing(w,id)}</div>`;
  show(`${chapters[chapter(id)]} · 拾光手账`,body,'journal');
  popup().querySelector('.recto').scrollTop=y;
}
