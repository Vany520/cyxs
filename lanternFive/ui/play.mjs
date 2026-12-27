import {el,icon} from '../../lanternBox/ui/ink.mjs';
import {choices} from '../core/play.mjs';
import {outings} from '../core/outings.mjs';
import {roles} from '../core/session.mjs';
import {portrait} from './images.mjs';

function completion({world:w,seat},g,def){
  const pressed=g.again.includes(seat),repeat=pressed?'等待回应':g.again.length?'再玩一次':'再来一局';
  const result=g.type==='duel'?` · ${roles[g.wins[0]>g.wins[1]?0:1]}胜` :'';
  return `<div class="won">${icon('trophy')}<strong>${def.stamp}${result}</strong></div>
    <div class="playButtons"><button data-act="memories">${icon('book-open')}查看回忆</button>
    <button data-act="again" data-serial="${w.pair.serial}" ${pressed?'disabled':''}>${icon('refresh-cw')}${repeat}</button></div>`;
}
function indicator(g){
  if(g.type==='duel')return `${g.wins[0]} : ${g.wins[1]}`;
  if(g.type==='echo')return g.phase==='ready'?`敲响 ${g.pattern.length}/3`:`回应 ${g.index}/3`;
  if(g.type==='balance'&&g.tilt)return `${g.tilt>0?'左':'右'}沉 ${Math.abs(g.tilt)}`;
  return `${g.score} / ${g.goal}`;
}
function panel({world:w,seat},g){
  const mine=!w.online||seat===g.turn,attrs=`data-serial="${w.pair.serial}" data-step="${g.step}"`;
  const buttons=choices(g).map((label,index)=>label?`<button data-act="choose" ${attrs} data-slot="${index}" ${mine?'':'disabled'}>${label}</button>`:'');
  const text=g.last?.text||'';
  return `<div class="playMeta"><b>${portrait(g.turn)}${roles[g.turn]}</b><span role="status">${text}</span><strong>${indicator(g)}</strong></div>
    <div class="playButtons">${buttons.join('')}</div>`;
}
export function playDesk(session,io){
  const start=el('playNow'),controls=el('recess');
  let level='',last='';
  function refresh(){
    const {world:w,seat}=session,def=outings[w.current],g=w.pair?.play;
    const stamp=`${w.current}:${!!w.played[w.current]}`;
    if(level!==stamp){
      level=stamp;start.innerHTML=`${icon('gamepad-2')}<span>${def.title}</span>`;
      start.title=def.title;start.setAttribute('aria-label',def.title);
    }
    const hidden=!!(w.offer||w.pair);
    if(start.hidden!==hidden)start.hidden=hidden;
    const key=[w.current,w.pair?.serial,g?.step,g?.again.length,seat,session.mode].join(':');
    if(key===last)return;
    last=key;controls.hidden=!g;
    el('game').classList.toggle('atPlay',!!g);
    if(!g){controls.replaceChildren();return}
    Object.assign(controls.dataset,{step:g.step,turn:g.turn,done:g.done,phase:g.phase});
    controls.innerHTML=g.done?completion(session,g,def):panel(session,g);
  }
  function choose({slot,serial,step}){io.send({type:'choose',slot:+slot,serial:+serial,step:+step})}
  const again=({serial})=>io.send({type:'again',serial:+serial});
  return {refresh,actions:{choose,again}};
}
