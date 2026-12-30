import {icon} from '../../../lanternBox/ui/ink.mjs';
import {plates} from '../../ui/images.mjs';
import {titleFor,perChapter,chapter} from '../../core/voyage.mjs';
import {names} from '../../core/gifts.mjs';
import {roles,number} from '../core/session.mjs';
import {marginalia} from '../story/margins.mjs';
import {reverseNote} from '../story/tools.mjs';
import {reading} from '../view/underprint.mjs';
import {codaActions} from '../core/folio.mjs';
import {outcome,onwardOptions,scrapButton} from './book.mjs';
import {stamp} from './woodcuts.mjs';
import {ready,solved} from '../core/plates.mjs';
import {badge,cmd,count,simple} from './pieces.mjs';
import {relic} from './relics.mjs';
import {act,table} from './press.mjs';
import {solution} from './diagrams.mjs';
import {contents} from './order.mjs';
import {letter,words} from './mail.mjs';

const siteName=(ctx,key)=>ctx.level.sites.find(site=>site.key===key).name;
function illustration({id,c,level}){
  return `<figure class="snapshot"><img src="${plates[id]}" alt="${level.place}"><figcaption>
    <span>${titleFor(id)} · ${level.place}</span><b>${number(id)}</b></figcaption></figure>
    <p class="inkLine">${c.opening}</p>`;
}
function findings(ctx){
  const {file,c}=ctx;
  if(!count(file))return `<p class="initial">${ctx.id===1&&!c.field?'怡怡：“信上是我的字。可我怎么不记得……写过这封信？”':'还没有留下调查笔记。'}</p>`;
  const names=contents(ctx.id,file.found).map(i=>`<button data-act="inspectFind" data-item="${i}">${icon('feather')}
    ${c.finds[i].name}<small>${roles[file.found[i]]}</small></button>`);
  return `<div class="findings">${names.join('')}</div>`;
}
function margins(ctx){
  const notes=roles.map((_,seat)=>{
    const {key,ask}=marginalia(ctx.id,seat);
    return `<div><small>${badge(seat)}${siteName(ctx,key)}</small><p>${ask}</p></div>`;
  });
  return `<aside class="oldPencil" aria-label="两人的页边字">${notes.join('')}</aside>`;
}
function story(ctx){
  const {c,file,s}=ctx;
  if(s.done)return complete(ctx);
  const solvedScene=solved(file),label=file.ending?'未寄出的回信':solvedScene?(c.field?'两人的推断':'合印推断'):'共同发现';
  const text=solvedScene?`<p class="deduction">${c.deduction}</p>`:findings(ctx);
  const pencil=solvedScene&&!file.ending?margins(ctx):'';
  const next=file.ending?cmd('folio','回到信箱','mail'):cmd('embark','继续调查','compass');
  return `<div class="bookSpread"><section>${illustration(ctx)}</section>
    <section><small>房间里的疑问</small><h3>${c.question}</h3><small>${label}</small>${text}${pencil}
    <div class="pageFoot">${next}${cmd('oldBook','拾光手账','images','flat')}</div></section></div>`;
}
function farewell(ctx){
  const {file,id,seat,online,other}=ctx;
  const sign=codaActions(id,file,seat).map(([action,label])=>act(action.slice(1),label,{
    cls:`choice ${action==='~post'?'warm':''}`,shape:action==='~post'?'send':id===1?'star':action==='~sign1'?'feather':'message-circle'}));
  const marks=file.signed.map((n,i)=>`<div class="signature ${n<0?'bare':''}">${badge(i)}<b>${n<0?'尚未落笔':id===1?'星印':n?'写进信里':'当面说'}</b></div>`);
  const turn=online?'':cmd('turnOver',`换${roles[other]}`,'repeat-2','flat');
  const {note,message}=words(id);
  return `<section class="farewell"><p>${note}</p><div class="letterText">${message}<div class="marks">${marks.join('')}</div></div>
    <div class="pageFoot">${sign.join('')}${turn}</div></section>`;
}
function complete(ctx){
  const {c,id,s,w}=ctx,personal=outcome(id,s);
  const detail=personal?`<p>${personal}</p>`:'';
  const next=onwardOptions(w);
  const depart=next?`<nav class="nextClips" aria-label="沿信出发">${next}</nav>`:cmd('album','五十幕相册','images');
  const last=id===50?'七月十七日 · 灯港':'这一幕的真相';
  const plate=id%perChapter===0?stamp(chapter(id)):`<img src="${plates[id]}" alt="${ctx.level.place}">`;
  return `<div class="bookSpread finished"><section><figure class="snapshot">${plate}
    <figcaption>${titleFor(id)} · ${ctx.level.place}<b>${number(id)}</b></figcaption></figure>${scrapButton(id,'caseStory')}
    <button class="smallGift" data-act="gift" data-id="${id}">${icon('gem')} ${names[id]}${icon('chevron-right')}</button></section>
    <section><small>${last}</small><h3>${c.truth}</h3>${detail}<p class="inkLine">${c.after}</p>
    <div class="pageFoot">${depart}${cmd('embark','再留一会儿','moon','flat')}${cmd('oldBook','拾光手账','book-open','flat')}</div></section></div>`;
}
function showTo(i){
  return `<button class="lend" data-act="giveClue" data-item="${i}">${icon('share-2')}给伙伴看</button>`;
}
function reverse(ctx,i){
  const {sample,title,text}=reading(ctx,i);
  return sample?`「${title}」${text}`:text;
}
function card(ctx,i,single){
  const {c,file,id}=ctx,f=c.finds[i];
  const head=`<div class="pressHead"><small>${siteName(ctx,f.key)} · ${roles[file.found[i]]}发现</small>${showTo(i)}</div>`;
  if(!single)return `<div class="reading">${head}
    <div class="objectTitle">${relic(id,f.name,i)}<h3>${f.name}</h3></div><p>${f.fact}</p></div>`;
  return `<div class="reading instrument sample" data-index="${i}">${head}
    <div class="pressHead"><h3>${f.name}</h3><button class="lend" data-act="flipKit" title="翻看物证">${icon('rotate-3d')}<span>看背面</span></button></div>
    <div class="lens">${relic(id,f.name,i)}</div><div class="kitNote" aria-live="polite">
    <p class="frontLabel">${f.fact}</p><p class="reverseLabel" hidden>${reverse(ctx,i)}</p></div></div>`;
}
function kit(ctx){
  const {file,c,id}=ctx,t=c.tool;
  const what=file.used>=0?`${roles[file.used]} · ${siteName(ctx,t.key)}`:`${roles[file.maker]}制成 · 随身携带`;
  const fact=file.used>=0?t.effect:`${c.finds[0].name} ＋ ${c.finds[1].name}`;
  const action=ready(file)?cmd('toPress',c.field?'两人对证':'合看印迹','puzzle'):cmd('embark','回到现场','compass');
  return `<div class="instrument"><div class="pressHead"><div><small>${what}</small><h3>${t.name}</h3></div>
    <button class="lend" data-act="flipKit" title="翻看器具">${icon('rotate-3d')}<span>看背面</span></button></div>
    <div class="lens">${relic(id,t.name,4)}</div><div class="kitNote" aria-live="polite">
    <p class="frontLabel">${fact}</p><p class="reverseLabel" hidden>${reverseNote(id)}</p></div>${action}</div>`;
}
function objectGrid({id,c,file},selection){
  const order=contents(id,file.found);
  const cards=order.map(i=>{
    const f=c.finds[i];
    return `<button data-act="pickFind" data-find="${i}" aria-pressed="${selection.includes(i)}">
      ${relic(id,f.name,i)}<b>${f.name}</b><small>${roles[file.found[i]]}</small></button>`;
  });
  return `<div class="caseObjects">${cards.join('')}</div>`;
}
function bag(ctx,ui){
  const {file}=ctx;
  if(!count(file))return `<section class="unfinished">${relic(ctx.id,'信笺')}<h3>空空的随身袋</h3><p>${ctx.c.question}</p>${cmd('embark','去现场看看','compass')}</section>`;
  const chosen=ui.selection.filter(i=>file.found[i]>=0);
  const made=file.maker>=0;
  const shown=chosen.length||made?chosen:[contents(ctx.id,file.found)[0]];
  let action='';
  if(file.maker<0&&chosen.length===2)action=act(`make${chosen.slice().sort().join('')}`,'试着组合',{shape:'puzzle',cls:'choice warm'});
  if(file.maker<0&&chosen.length<2)action=`<small class="benchLabel">组合材料 · ${chosen.length} / 2</small>`;
  if(made&&chosen.length)action=`<button class="lend" data-act="viewKit">${icon('rotate-3d')}${ctx.c.tool.name}</button>`;
  const right=shown.length?shown.map(i=>card(ctx,i,shown.length===1)).join(''):kit(ctx);
  return `<div class="bagLayout"><section><div class="pressHead"><b>随身物 · ${count(file)} / 4</b>${action}</div>
    ${objectGrid(ctx,chosen)}</section><section class="readings">${right}</section></div>`;
}
function room(ctx){
  const {id,level,c}=ctx;
  const sites=level.sites.map(t=>`<button data-act="walk" data-walk="${t.key}">${icon('footprints')}<span>${t.name}</span>
    <small>${t.operator==null?'':roles[t.operator]}</small>${icon('chevron-right')}</button>`);
  const reprise=solved(ctx.file)&&!ctx.file.ending&&!ctx.s.done;
  const picture=`<figure class="snapshot"><img src="${plates[id]}" alt="${level.place}">
    <figcaption>${level.place}</figcaption></figure>`;
  return `<div class="bookSpread"><section>${reprise?margins(ctx):picture+`<h3>${c.question}</h3>`}</section>
    <section><small>走近看看</small><div class="locations">${sites.join('')}</div></section></div>`;
}
function hints(ctx,n){
  const {c,file}=ctx;
  const missing=c.finds.filter((_,i)=>file.found[i]<0).map(f=>siteName(ctx,f.key));
  const seen=missing.length?`还有没查清的地方：${[...new Set(missing)].join('、')}。`:'四件东西都在桌上了。';
  const pair=`${c.finds[0].name}和${c.finds[1].name}能配成${c.tool.name}。在${siteName(ctx,c.tool.key)}试试。`;
  const trace=c.field?'找到四件东西、用过器具后，在对证页回答彼此的疑问。':
    '两人各自握着另一面需要的原样。先递出能解答对方疑问的证据。旧痕旁若有批注，先按批注还原，再压印。';
  const [a,b]=c.jig.rows.map(row=>c.finds[row.note.source].name);
  const samples=c.field?'':c.jig.rows.map((row,i)=>`${roles[i]}的${row.name}：${solution(c.jig.kind,row)}。<br>`).join('');
  const help=[seen,`${pair}${trace}`,`怡怡递出${b}，月月递出${a}。<br>${samples}${c.help}`];
  const evidence=c.field?'器具与对证':'器具与印样';
  return `<section class="assistance"><small>留给走不下去的我们</small><h3>${c.question}</h3>
    ${help.slice(0,n).map((v,i)=>`<p><b>${['观察',evidence,'机关解法'][i]}</b>${v}</p>`).join('')}
    <div class="pageFoot">${n<help.length?cmd('moreHint',['看一条观察',`看${evidence}方法`,'揭开完整机关解法'][n],'eye','warm'):''}
    ${cmd('embark','回到现场','compass','flat')}</div></section>`;
}
const sections={story:'案情',bag:'随身物',press:'合印台',room:'现场',letter:'回信'};
export function notebook(ctx,ui){
  const {tab}=ui;
  if(tab==='letter'&&ui.inEyes)return letter(ctx);
  const tabs=Object.entries(sections).filter(([k])=>k!=='letter'||ctx.file.ending).map(([k,label])=>
    `<button data-act="tab" data-tab="${k}" aria-pressed="${k===tab}">${k==='press'&&ctx.c.field?'对证':label}</button>`);
  const content={story,bag,press:table,room,letter:farewell,help:()=>hints(ctx,ui.hint)}[tab];
  return `<nav class="caseTabs" aria-label="调查页">${tabs.join('')}${simple('caseHelp','主动求助','circle-help')}</nav>
    <div id="deskResult" role="status" hidden></div><div class="caseInside">${content(ctx,ui)}</div>`;
}
