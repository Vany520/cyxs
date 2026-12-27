import {el,icon} from '../../lanternBox/ui/ink.mjs';
import {byId,roles} from '../core/session.mjs';
import {siteAt} from '../core/motion.mjs';
import {names} from '../core/gifts.mjs';
import {portrait} from './images.mjs';
import {onwards} from './book.mjs';

function portraits(w,seat){
  el('face').innerHTML=portrait(seat);el('partner').innerHTML=portrait(1-seat);
  const swap=el('swap'),label=w.online?'向同行者招手':`换为${roles[1-seat]}`;
  swap.title=label;swap.setAttribute('aria-label',label);
  swap.querySelector('.switch').innerHTML=icon(w.online?'send':'repeat-2');
}
function eye(w,p,clue){
  if(!clue)return '';
  const recorded=w.notes.some(n=>n.seat===p.seat&&n.id===w.current&&n.key===p.item&&n.text===clue);
  const reading=p.reaction===clue;
  const label=reading?'回看物件':recorded?'再看物证':'细看并记下';
  return `<button class="simple observe${recorded?' recorded':''}" id="peek" aria-pressed="${reading}" title="${label}" aria-label="${label}">${icon(reading?'arrow-left':'eye')}</button>`;
}
function share(w,p,clue){
  const read=clue&&w.notes.some(n=>n.id===w.current&&n.key===p.item&&n.seat===p.seat&&n.text===clue);
  const [id,label,shape]=read?['shareClue','分享这条线索','share-2']:['markSite','请对方看这里','flag'];
  return `<button id="${id}" class="simple" title="${label}" aria-label="${label}">${icon(shape)}</button>`;
}
function choices(w,p,page){
  if(w.states[w.current].done&&!siteAt(byId(w.current),p.item).extra)return `<button class="gift" data-act="gift" data-id="${w.current}">${icon('gem')}${names[w.current]}${icon('chevron-right')}</button>${onwards(w)}`;
  const options=page.choices.map(([id,label])=>`<button class="choice" data-act="option" data-option="${id}" data-key="${p.item}" data-rev="${w.rev}" data-epoch="${w.epoch}">${label}</button>`);
  if(page.choices.some(([id])=>id==='reprise'))options.unshift(`<button class="choice warm" data-act="postcard">${icon('mail')}读回信</button>`);
  return `<div class="buttons">${options.join('')}</div>`;
}
function desk(w,p){
  const level=byId(w.current),site=siteAt(level,p.item);
  const page=level.inspect(w.states[level.id],p.item,p.seat);
  const swap=w.online?`${icon('hand')}招招手`:`${icon('repeat-2')}换为${roles[1-p.seat]}`;
  const text=p.reaction||page.text;
  return `<header><h2>${site.name}</h2><div class="desk-actions">${share(w,p,page.clue)}${eye(w,p,page.clue)}
    <button id="shut" class="simple" title="收起" aria-label="收起">${icon('x')}</button></div></header>
    <p class="action-text${p.reaction?' reaction':''}" aria-live="polite">${text}</p>
    ${choices(w,p,page)}<div class="rail"><div class="row who">${portrait(p.seat)}${roles[p.seat]}</div>
    <button data-act="swap">${swap}</button></div>`;
}
export function hud(){
  const game=el('game'),puzzle=el('puzzle');
  let signature='',previous='';
  return ({world:w,seat,mode})=>{
    const p=w.players[seat],id=w.current,level=byId(id);
    const done=Object.keys(w.states).filter(k=>w.states[k].done).join(',');
    const key=[mode,seat,id,w.epoch,w.rev,p.item,done,w.notes.length,p.reaction].join(':');
    if(signature===key)return;
    Object.assign(game.dataset,{seat,room:id,done,mode,epoch:w.epoch,rev:w.rev});
    game.classList.toggle('studying',!!p.item);
    if(previous!==`${seat}:${mode}`){portraits(w,seat);previous=`${seat}:${mode}`}
    el('world').setAttribute('aria-label',`${level.title} · ${level.place}`);
    puzzle.hidden=!p.item;puzzle.dataset.site=p.item;
    const focused=puzzle.contains(document.activeElement)?document.activeElement:null;
    puzzle.innerHTML=p.item?desk(w,p):'';
    if(focused&&focused.id)el(focused.id)?.focus({preventScroll:true});
    puzzle.scrollTop=0;signature=key;
  };
}
