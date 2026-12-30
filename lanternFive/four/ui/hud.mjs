import {el,icon,flash} from '../../../lanternBox/ui/ink.mjs';
import {edition} from '../edition.mjs';
import {portrait} from '../../ui/images.mjs';
import {number,roles} from '../core/session.mjs';
import {names} from '../../core/gifts.mjs';
import {titleFor} from '../../core/voyage.mjs';
import {onwards} from '../../ui/book.mjs';
import {isDesk,isField,isFind} from '../core/room.mjs';
import {ready,solved} from '../core/plates.mjs';
import {relic} from './relics.mjs';
import {traceTools} from '../view/examination.mjs';
import {badge,bookName,cmd,context,count,keepFocus,safe} from './pieces.mjs';

// 场景提示是同行邀请的定位锚点。对话打开时只把同一条文字排进消息区，避免挡住通话和输入。
function chatStatus(){
  const chat=el('chat'),banner=el('feedback'),thread=el('thread');
  const status=document.createElement('div');
  status.id='chatStatus';status.setAttribute('role','status');status.hidden=true;thread.after(status);
  return ()=>{
    if(chat.hidden)return;
    const text=banner.hidden?'':banner.textContent;
    if(status.textContent===text)return;
    const follow=thread.scrollHeight-thread.scrollTop-thread.clientHeight<2;
    status.hidden=!text;status.textContent=text;
    if(follow)thread.scrollTop=thread.scrollHeight;
  };
}
function mounts(){
  el('tools').insertAdjacentHTML('afterbegin',`
    <button id="mouseLook" class="round" title="鼠标跟随视线" aria-label="鼠标跟随视线" aria-pressed="false">${icon('focus')}</button>
    <button id="perspective" class="round" title="切换到第一人称" aria-label="切换到第一人称" aria-pressed="false">${icon('eye')}</button>`);
  el('boot').insertAdjacentHTML('beforebegin',`
    <section id="arrival" aria-labelledby="episode" hidden></section>
    <div id="lettermark" aria-hidden="true">${icon('moon-star')}${edition}</div>
    <i id="sightLine" aria-hidden="true"></i>
    ${traceTools()}
    <button id="backToField" data-act="shut" title="离开近景" aria-label="离开近景">${icon('arrow-left')}</button>
    <button id="clearLens" title="收起物件面板" aria-label="收起物件面板" aria-expanded="true" aria-controls="puzzle">${icon('expand')}</button>
    <button id="chapterName" data-act="caseStory" hidden></button>
    <button id="fieldBook" data-act="folio" hidden></button>`);
}
function opening({id,c,level,online}){
  const duo=online||location.protocol==='file:'?'':cmd('team','双人同行','users-round','flat');
  const first=el('game').classList.contains('firstPerson');
  const modes=`<div class="viewMode" role="group" aria-label="调查视角">
    <button data-act="viewAs" data-view="orbit" aria-pressed="${!first}">第三人称</button>
    <button data-act="viewAs" data-view="eye" aria-pressed="${first}">第一人称</button></div>`;
  return `<div class="postText"><div class="postMeta"><span>${number(id)}</span><i></i>${titleFor(id)} ${icon('sparkles')} ${level.place}</div>
    <h1 id="episode">${c.title}</h1><p>${c.opening}</p><strong>${c.question}</strong></div>
    <div class="postChoices">${modes}<button class="choice" data-act="embark">开始调查${icon('move-right')}</button>${duo}</div>`;
}
function portraits({seat,other,online}){
  el('face').innerHTML=portrait(seat);el('partner').innerHTML=portrait(other);
  const swap=el('swap'),label=online?'向同行者招手':`换为${roles[other]}`;
  swap.title=label;swap.setAttribute('aria-label',label);
  swap.querySelector('.switch').innerHTML=icon(online?'send':'repeat-2');
}
function tools({w,p,seat,site},clue){
  const read=clue&&w.notes.some(n=>n.id===w.current&&n.seat===seat&&n.key===p.item&&n.text===clue);
  const shape=read?'share-2':'flag',active=clue&&clue===p.reaction;
  const title=read?'出示这条观察':'请伙伴来看',eye=active?'回看物件':read?'再看细节':'细看并记下';
  const mark=`<button id="${read?'shareClue':'markSite'}" class="simple" title="${title}" aria-label="${title}">${icon(shape)}</button>`;
  const zoom=clue?`<button id="peek" class="simple observe${read?' recorded':''}" aria-pressed="${!!active}" title="${eye}" aria-label="${eye}">${icon(active?'arrow-left':'eye')}</button>`:'';
  return `<header><h2>${site.name}</h2><div class="desk-actions">${mark}${zoom}
    <button id="shut" class="simple" title="收起" aria-label="收起">${icon('x')}</button></div></header>`;
}
function option({w,p,c},[action,label]){
  const f=isField(action),discovery=isFind(action);
  const shape=discovery?'eye':f?'hand':action==='brace'?'hand-helping':'';
  const attrs=`data-key="${p.item}" data-rev="${w.rev}" data-epoch="${w.epoch}"`;
  const tag=f?' warm investigate':'';
  const note=action===c.lock.action&&c.lock.key===p.item?' data-lock="true"':'';
  const grip=action==='useKit'?` title="${c.tool.name} · 拖至实物或点按试用"`:'';
  return `<button class="choice${tag}" data-act="option" data-option="${action}" ${attrs}${note}${grip}>${shape?icon(shape):''}${label}</button>`;
}
function otherSide({online,site,other,seat,level,s}){
  if(site.operator==null||site.operator===seat)return '';
  const page=level.inspect(s,site.key,site.operator);
  if(!page.choices.some(([action])=>!isDesk(action)&&!isField(action)))return '';
  const whom=roles[other];
  return online?`<button class="askPeer" data-act="markSite">${icon('flag')}请${whom}来接手</button>`:
    `<button class="askPeer" data-act="changeHere">${icon('footprints')}让${whom}来这里操作</button>`;
}
function choices(ctx,page){
  const {s,site,id,file}=ctx;
  if(s.done&&!site.extra)return `${cmd('caseStory','回看真相','book-open')}
    <button class="gift" data-act="gift" data-id="${id}">${icon('gem')}${names[id]}${icon('chevron-right')}</button>${onwards(ctx.w)}`;
  if(file.ending&&!site.extra)return cmd('folio','打开回信','mail-open','warm');
  const available=page.choices.filter(([action])=>!isDesk(action));
  const items=available.filter(([action])=>isField(action)).map(pair=>option(ctx,pair));
  const moves=available.filter(([action])=>!isField(action)).map(pair=>option(ctx,pair));
  if(available.some(([a])=>a==='reprise'))moves.unshift(cmd('postcard','读回信','mail','warm'));
  const actions=moves.length?`<div class="buttons">${moves.join('')}</div>`:'';
  return items.join('')+otherSide(ctx)+actions;
}
function receipt({c,site,p,id,file}){
  const n=c.finds.findIndex((f,i)=>f.key===site.key&&file.found[i]>=0&&p.reaction?.includes(f.fact));
  if(n<0)return '';
  const f=c.finds[n];
  return `<div class="newClue">${relic(id,f.name,n)}<div><small>${roles[file.found[n]]} · 新发现</small><b>${f.name}</b></div>
    <button data-act="giveClue" data-item="${n}" class="simple" aria-label="给伙伴看" title="给伙伴看">${icon('share-2')}</button>
    </div><p class="action-text">${f.fact}</p>`;
}
function desk(ctx){
  const {p,seat,level,s,online,file,other}=ctx,page=level.inspect(s,p.item,seat);
  const text=receipt(ctx)||`<p class="action-text${p.reaction?' reaction':''}" aria-live="polite">${safe(p.reaction||page.text)}</p>`;
  const book=ready(file)||file.ending||s.done?'folio':'bag';
  const switcher=online?`${icon('hand')}招手`:`${icon('repeat-2')}${roles[other]}视角`;
  return tools(ctx,page.clue)+text+choices(ctx,page)+`<div class="rail">${badge(seat)}
    <button class="jotLink" data-act="${book}">${icon('book-open')}${bookName(ctx)}</button>
    <button data-act="swap">${switcher}</button></div>`;
}
function arrival(ctx){
  const {id,w,level,c,s,p,file}=ctx;
  const panel=el('arrival');
  el('game').classList.toggle('onLine',!!c.field);
  panel.hidden=!ctx.open||s.done||!!p.item||!!w.rev||count(file)>0||file.ending;
  panel.innerHTML=opening(ctx);
  el('world').setAttribute('aria-label',`${c.title} · ${level.place}`);
  el('chapterName').innerHTML=`<span>${number(id)}</span><b>${c.title}</b>`;
}
function dock(ctx){
  const {file,s,open,p,w}=ctx,arrive=el('arrival'),game=el('game');
  if(!arrive.hidden&&(p.item||p.walking||p.path.length||!open||w.pair||s.done))arrive.hidden=true;
  const shown=open&&!p.item&&arrive.hidden&&!w.pair&&!w.offer;
  game.classList.toggle('entering',!arrive.hidden);
  game.classList.toggle('cleared',s.done);
  el('fieldBook').hidden=!shown;el('chapterName').hidden=!shown;
  el('fieldBook').innerHTML=`${icon(s.done?'mail-open':ready(file)&&!solved(file)?'puzzle':'book-open')}${bookName(ctx)}`;
  const counter=el('journal');counter.dataset.total=count(file);
  const lift=el('liftTrace');lift.hidden=!count(file);
  if((lift.dataset.letter==='true')!==file.ending){
    lift.dataset.letter=String(file.ending);lift.innerHTML=icon(file.ending?'mail':'rotate-3d');
    lift.title=file.ending?'取回信':'举起物证';lift.setAttribute('aria-label',lift.title);
  }
  counter.classList.toggle('pairedSeal',solved(file));
}
export function hud(){
  mounts();let prior='',previous='',room='',item='',reaction='';
  const game=el('game'),panel=el('puzzle'),syncNotice=chatStatus();
  return session=>{
    syncNotice();
    const ctx=context(session),{mode,seat,w,p,id,file}=ctx;
    const current=`${mode}:${w.epoch}:${id}`,who=`${seat}:${mode}`;
    const signature=[current,seat,w.rev,p.item,w.notes.length,p.reaction,w.pair?.serial,w.offer?.serial,p.walking,el('arrival').hidden].join(':');
    if(signature===prior)return;
    prior=signature;
    if(room!==current){room=current;arrival(ctx)}
    if(previous!==who){previous=who;portraits(ctx)}
    dock(ctx);
    const done=Object.keys(w.states).filter(k=>w.states[k].done).join(',');
    Object.assign(game.dataset,{seat,room:id,done,mode,epoch:w.epoch,rev:w.rev,count:count(file),proof:solved(file)});
    game.classList.toggle('studying',!!p.item);
    panel.hidden=!p.item;panel.dataset.site=p.item;
    const next=p.item?desk(ctx):'';
    keepFocus(panel,()=>{panel.innerHTML=next});
    if(p.item===item&&p.reaction&&p.reaction!==reaction&&game.classList.contains('clearLens'))flash(p.reaction);
    if(item!==p.item||reaction!==p.reaction)panel.scrollTop=0;
    item=p.item;reaction=p.reaction;
  };
}
