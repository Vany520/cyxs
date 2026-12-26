import {icon} from '../../lanternBox/ui/ink.mjs';
import {byId,levels,number,roles} from '../core/session.mjs';
import {names} from '../core/gifts.mjs';
import {siteAt} from '../core/motion.mjs';
import {plates,portrait} from './images.mjs';
import {show} from './paper.mjs';

const lines={
  1:'玻璃轻轻响了两下。门缝里钻进一封信，落款却是明天。',
  4:'书房里响了一声很闷的铃。怡怡刚凑近，九本书齐齐缩了回去。',
  12:'雨明明停了，檐下还挂着三道水帘。旧伞在空无一人的木轨上慢慢后退。',
  16:'小猪睡得正香，被子却一寸寸往脚底滑，快把它卷走了。',
  20:'从花房一路没洒的那颗水珠，到了塔下，忽然在嫩叶尖上颤了起来。'};

function print(w,level){
  const {id,title,place}=level,here=id===w.current;
  const stamp=w.states[id].done?`<span class="stamp">${icon('check')}留影</span>`:'';
  const suffix=here?'<small>此刻</small>':'';
  return `<button class="print" data-act="visit" data-id="${id}" aria-current="${here}">
    <span class="picture"><img src="${plates[id]}" alt="${place}">${stamp}</span>
    <span class="trailing"><small>${number(id)}</small>${suffix}</span>
    <b>${title}</b><span class="address">${place}</span></button>`;
}
export function album(w){show('场景相册',`<div class="prints">${levels.map(l=>print(w,l)).join('')}</div>`,'album')}

function clipping(n){
  const {name}=siteAt(byId(n.id),n.key);
  return `<section class="jot"><div class="row who">${portrait(n.seat)}<b>${roles[n.seat]} · ${name}</b></div>
    <p>${n.text}</p></section>`;
}
function trinkets(w){
  const items=Object.values(w.gifts);
  if(!items.length)return '';
  return `<div class="keepsakes">${items.map(g=>`<button data-act="gift" data-id="${g.id}">${icon('gem')}${names[g.id]}</button>`).join('')}</div>`;
}
function tab(l,id){
  return `<button data-act="page" data-id="${l.id}" aria-current="${l.id===id}">${number(l.id)}</button>`;
}
function bell(w,id){
  const g=w.gifts[4];
  if(!g)return '';
  const pinned=g.page===id;
  return `<button class="bookmark${pinned?' pinned':''}" data-act="pin" data-id="${id}">${icon('book-open')}${pinned?'书铃':'夹在此页'}</button>`;
}
export function journal(w,id){
  const notes=w.notes.filter(n=>n.id===id).reverse();
  const level=byId(id),entry=notes.length?notes.map(clipping).join(''):'<p class="quiet untouched">这页还没有留下笔迹。</p>';
  const body=`<nav class="indices" aria-label="手账页码">${levels.map(l=>tab(l,id)).join('')}</nav>
    <div class="spread"><section class="verso"><img class="plate" alt="${level.place}" src="${plates[id]}">
    <div class="trailing"><h3>${level.title}</h3>${bell(w,id)}</div>
    <p>${lines[id]}</p>${trinkets(w)}</section><section class="recto">${entry}</section></div>`;
  show('拾光手账',body,'journal');
}
