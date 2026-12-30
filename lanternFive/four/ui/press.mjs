import {icon} from '../../../lanternBox/ui/ink.mjs';
import {roles} from '../core/session.mjs';
import {ready,solved,plateActions,values} from '../core/plates.mjs';
import {impression} from '../story/proofs.mjs';
import {badge,cmd} from './pieces.mjs';
import {diagram,description} from './diagrams.mjs';
import {invitation,reply,together} from './exchange.mjs';
import {shuffled} from './order.mjs';

const glyphs={up:'arrow-up',left:'arrow-left',down:'arrow-down',right:'arrow-right',spin:'rotate-3d'};
const labels={up:'向上',left:'向左',right:'向右',down:'向下',spin:'顺时针转动',soft:'轻敲',hard:'重敲',rest:'停一拍'};
export function act(action,label,options={}){
  const {cls='',shape='',off=false,only=false}=options;
  const attributes=`data-act="record" data-record="~${action}" title="${label}" aria-label="${label}"`;
  return `<button ${attributes} class="${cls}" ${off?'disabled':''}>${shape?icon(shape):''}${only?'':label}</button>`;
}
function dpad(kind,actions){
  const draw=d=>act(d,labels[d],{shape:glyphs[d],only:true,off:!actions.includes(d),cls:`simple ${d}`});
  return `<div class="directions">${['left','up','down','right'].map(draw).join('')}${kind==='print'?draw('spin'):''}</div>`;
}
function pieces({trace},actions,seed){
  const order=shuffled(trace.keys(),seed);
  if(order.every((v,i)=>v===i))order.reverse();
  return order.map(i=>act(`piece${i}`,trace[i],{off:!actions.includes(`piece${i}`)})).join('');
}
function perform({c,file,seat,id}){
  const {kind,rows}=c.jig,row=rows[seat];
  const actions=plateActions(c,file,seat).map(([,key])=>key);
  if(kind==='print'||kind==='path')return dpad(kind,actions);
  if(kind==='sort')return pieces(row,actions,id+seat);
  if(kind==='echo')return ['soft','hard','rest'].map(d=>act(d,labels[d],{off:!actions.includes(d)})).join('');
  return values(row.trace).map((n,i)=>act(`weight${i}`,`${n} · ${file.rows[seat][i]==='·'?'案上':file.rows[seat][i]}`)).join('');
}
function listen(side){
  return `<button class="listen" data-act="listen" data-side="${side}">${icon('audio-lines')}回放声纹</button>`;
}
function reference(ctx){
  const {c,file,other,seat}=ctx;
  const {kind,rows}=c.jig,sent=file.shared[seat];
  const row=rows[other],{view:value}=impression(c,other);
  const lead=`<span>${roles[other]}那面的原样</span>`;
  const share=sent?`<b class="sharedOK">${icon('check-check')}已递给${roles[other]}</b>${reply(ctx,seat)}`:'';
  return `<section class="reference"><div class="pressHead">${lead}${icon('eye')}</div><h3>${row.name}</h3>
    ${diagram(kind,row,value)}<p>${description(kind,row,value)}</p>${kind==='echo'?listen('other'):''}${share}</section>`;
}
function compare({file,other,c,seat}){
  const {kind,rows}=c.jig,row=rows[seat];
  if(!file.shared[other])return `<span class="awaiting">等${roles[other]}递来原样</span>`;
  const {view,rule}=impression(c,seat);
  const image=['echo','sort'].includes(kind)?diagram(kind,row,view):description(kind,row,view);
  const note=rule?`<p class="paperRule">${rule}</p>`:'';
  return `<div class="matchTrace"><b>${roles[other]}递来的${c.finds[row.note.source].name} · 旧痕</b>
    ${image}${kind==='echo'?listen('mine'):''}${note}</div>`;
}
function engraving(ctx){
  const {c,file,seat,other}=ctx,{kind,rows}=c.jig,row=rows[seat];
  const value=file.rows[seat],sealed=file.stamps[seat];
  const {rule,view}=impression(c,seat);
  const aim=file.shared[other]&&!rule?view:'';
  const undo=['echo','sort','path'].includes(kind)?act('back','撤回一笔',{shape:'arrow-left',only:true,off:!value,cls:'simple'}):'';
  const reset=act('clear','重摆这一面',{shape:'rotate-ccw',only:true,cls:'simple'});
  const press=act('press','压印核对',{shape:'check',cls:'choice',off:!file.shared[other]});
  const keys=`<button class="simple" data-act="showKeys" title="辅助按键" aria-label="辅助按键" aria-pressed="false">${icon('gamepad-2')}</button>`;
  const controls=sealed?`<p class="mySeal">${icon('circle-check')}我的这一面已合上</p>`:
    `<div class="punchKeys">${perform(ctx)}</div><div class="punchFoot">${keys}${undo}${reset}${press}</div>`;
  const device=sealed?diagram(kind,row,value,aim):`<div class="device" data-machine="${kind}">${diagram(kind,row,value,aim)}</div>`;
  return `<section class="myPress"><div class="pressHead">${badge(seat)}<h3>${row.name}</h3></div>
    ${compare(ctx)}${device}<p>${rule?'复原 · ':''}${description(kind,row,value)}</p>${controls}</section>`;
}
function fieldNotes(ctx){
  const {c,file,seat,other,online}=ctx;
  if(!ready(file))return `<section class="unfinished"><h3>${c.jig.title}</h3>
    <p>${file.found.includes(-1)?'还缺几件能互相印证的东西。':file.maker<0?'这些东西里，有两件原本在一起。':`手里的${c.tool.name}还没用过。`}</p>
    ${cmd('bag','翻看随身物','book-open')}${cmd('embark','回到现场','compass','flat')}</section>`;
  const swap=online?'':cmd('turnOver',`换${roles[other]}`,'repeat-2','flat');
  const ask=c.jig.rows[seat].note.ask;
  const waiting=`<div class="questioner">${badge(seat)}<b>“${ask}”</b></div><p>等${roles[other]}的证词</p>`;
  const sent=`<section class="handOff"><b>已递给${roles[other]}</b>${reply(ctx,seat)}</section>`;
  const otherNotes=file.shared[other]?reply(ctx,other):waiting;
  return `<div class="benchHead"><b>${c.jig.title}</b><span>${roles[seat]}的视角</span>${swap}</div>
    <div class="worktop">${file.shared[seat]?sent:invitation(ctx)}
    <section class="reference"><h3>${c.jig.rows[seat].name}</h3>${otherNotes}
    <div class="pageFoot">${cmd('embark','回到现场','compass')}</div></section></div>`;
}
export function table(ctx){
  const {c,file,online,seat,other}=ctx;
  if(solved(file))return together(ctx);
  if(c.field)return fieldNotes(ctx);
  if(!ready(file))return `<div class="unfinished"><h3>${c.jig.title}</h3>
    <p>${file.used<0?'纸上还没有留下可以比对的实物印记。':'有几处印迹，还缺能解释它们的物证。'}</p>
    ${cmd('bag','翻看随身物','book-open')}</div>`;
  const status=file.stamps[other]?'已压印':file.shared[other]?'已递证':'正在调查';
  const swap=online?`<span>${roles[other]} · ${status}</span>`:
    `<button class="turnOver" data-act="turnOver">${icon('repeat-2')}换${roles[other]}</button>`;
  return `<div class="benchHead"><b>${c.jig.title}</b><span>${roles[seat]}的视角</span>${swap}</div>
    <div class="worktop">${file.shared[seat]?engraving(ctx):invitation(ctx)}${reference(ctx)}</div>`;
}
