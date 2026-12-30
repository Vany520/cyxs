import {icon} from '../../../lanternBox/ui/ink.mjs';
import {roles} from '../core/session.mjs';
import {badge,cmd} from './pieces.mjs';
import {relic} from './relics.mjs';
import {comparison} from './compare.mjs';
import {offer} from './order.mjs';

function evidence(ctx,i){
  const f=ctx.c.finds[i],partner=roles[ctx.other];
  return `<button class="passSlip" data-act="record" data-record="~send${i}" title="把${f.name}递给${partner}">
    ${relic(ctx.id,f.name,i)}<span><b>${f.name}</b><span>${f.fact}</span></span>${icon('send')}</button>`;
}
export function invitation(ctx){
  const {c,other,id,seat}=ctx,row=c.jig.rows[other];
  const order=offer(id,seat);
  return `<section class="handOff"><div class="questioner">${badge(other)}<b>“${row.note.ask}”</b></div>
    <small>${c.field?'哪件物证能回答':'连同原样，一起递给'}${roles[other]}${c.field?'的疑问？':''}</small>
    <div class="passSlips">${order.map(i=>evidence(ctx,i)).join('')}</div></section>`;
}
export function reply(ctx,seat){
  const {c,id}=ctx,{source,reply}=c.jig.rows[1-seat].note,f=c.finds[source];
  return `<div class="replyLine"><button data-act="inspectFind" data-item="${source}" title="翻看${f.name}" aria-label="翻看${f.name}">${relic(id,f.name,source)}</button>
    <div><small>${roles[seat]} · ${f.name}</small><p>${reply}</p></div></div>`;
}
export function together(ctx){
  const field=ctx.c.field;
  return `<section class="pairedFinds"><small>怡怡与月月 · ${field?'对证':'合印'}</small><h3>${ctx.c.jig.title}</h3>
    ${field?'':comparison(ctx,icon('audio-lines'))}
    ${reply(ctx,0)}${reply(ctx,1)}<p class="deduction">${ctx.c.deduction}</p>
    <div class="pageFoot">${cmd('embark','回到现场','compass')}${cmd('caseStory','两人的页边字','feather','flat')}</div></section>`;
}
