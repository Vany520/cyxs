import {chapters,level,levels,num} from '../core/book.mjs';
import {FPS} from '../core/game.mjs';
import {$,button,frame,src,icon,profile,selected,clock,online} from './common.js';
import {picture} from './memory.js';

const image=key=>`<img class="photo" src="${src(key)||src('01')}" alt="">`;
function card(l){
  const done=profile.won[l.id];
  const top=online?`<button class="rankLink" title="${l.name} · 单关榜" aria-label="${l.name}单关榜" data-rank="${l.index}">${icon('trophy')}</button>`:'';
  return `<article><button data-level="${l.index}" aria-pressed="${l.id===profile.selected}">
    <img alt="" src="${picture(l)}"><b><em>${num(l.index)}</em>${l.name}</b>
    <small>${done?clock(done.ms)+' · '+done.stars+'/'+done.total+' 星屑':l.kind+'　'+'◆'.repeat(l.rank)}</small>
    ${done?'<i>'+icon('check')+'</i>':''}</button>${top}</article>`;
}
export function atlas(ch=selected().ch){
  const tabs=chapters.map((c,j)=>`<button data-ch="${j}" aria-selected="${ch===j}">${num(j+1).slice(1)} ${c.name}</button>`);
  const chapter=chapters[ch],cards=levels.filter(l=>l.ch===ch).map(card);
  const note=`<p class="mapnote"><span>${chapter.title}</span>　${chapter.story}</p>`;
  frame(`灯港航线　<small>${Object.keys(profile.won).length} / ${levels.length}</small>`,
    `<div class="tabs">${tabs.join('')}</div><div class="postcards">${cards.join('')}</div>${note}`,'map');
  const active=document.querySelector('.tabs [aria-selected=true]');active.parentElement.scrollLeft=active.offsetLeft-45;
}
const pages=[['01','给明天的一封信','港灯灭了。怡怡带上修灯的工具，月月背上邮包。天黑之前，两人得把一封信寄去没有门牌的地方。'],
  ['02','怡怡 · 黄昏修灯师','她把螺丝藏在背带裤的小兜里。见到一盏坏灯，就把手心贴上灯罩，听它还记不记得发光的声音。'],
  ['03','月月 · 星夜送信人','大雾会吞掉门牌。他能靠每扇门打开时不同的吱呀声，把信送到该去的那户人家。'],
  ...chapters.map(c=>[c.art,c.name+' · '+c.title,c.story])];
export function album(j=0){
  const [art,title,line]=pages[j];
  const back=button('book'+(j-1),icon('chevron-left'),`title="上一页" ${j?'':'disabled'}`);
  const next=button('book'+(j+1),icon('chevron-right'),`title="下一页" ${j===pages.length-1?'disabled':''}`);
  frame('灯港手记',`<div class="stack">${image(art)}<h3>${title}</h3><p>${line}</p>
    <div class="row">${back}<span>${j+1} / ${pages.length}</span>${next}</div>
    ${button('collection',icon('puzzle')+` 拾光相簿 · ${profile.memories.length} / ${levels.length}`)}</div>`,'memory');
}
const leave=button('leave',icon('door-open')+' 返回大厅');
export function paused(v,i){
  const l=level(v.s.id),own=v.paused[i],title=own?'歇一会儿':'搭档暂停了旅程';
  const resume=button('continue',icon('play')+' 继续旅程','class="primary"');
  const rescue=button('rescue',icon('rotate-ccw')+' 回到落脚点');
  frame('',`<div class="stack"><h2>${title}</h2><strong>${num(l.index)} · ${l.name}</strong><p>${l.line}</p>
    <div class="subtle">${chapters[l.ch].name}　${l.kind}　${clock(v.s.t*1000/FPS)}</div>
    ${own?resume:''}${own&&!v.s.boat&&!v.side?rescue:''}
    <div class="row">${v.solo?button('again','重新开始'):''}${leave}</div></div>`);
}
export function loadingError(text){frame('暂时无法出发','<p id="offlineError"></p>');$('offlineError').textContent=text}
