import {el,icon} from '../../lanternBox/ui/ink.mjs';
import {gestures} from '../core/bond.mjs';
import {outings} from '../core/outings.mjs';
import {moods} from '../core/conversation.mjs';
import {roles} from '../core/session.mjs';
import {portrait} from './images.mjs';
import {hide,show,kind} from './paper.mjs';

const holdMs=520;
function orbit(seat,options,outing){
  const petals=options.map(([attrs,name,shape],i)=>{
    const angle=i*Math.PI*2/options.length,x=Math.sin(angle),y=-Math.cos(angle);
    return `<button ${attrs} style="--x:${x.toFixed(4)};--y:${y.toFixed(4)}">${icon(shape)}${name}</button>`;
  });
  const button=outing?`data-act="playNow" title="${outing.title}"`:'data-act="dismiss" title="合上"';
  const label=outing?`<span>${icon('gamepad-2')}${outing.title}</span>`:roles[seat]+icon('x');
  const center=`<button class="medallion" ${button}>${portrait(seat)}${label}</button>`;
  const close=outing?`<button class="escapeWheel" data-act="dismiss" aria-label="合上" title="合上">${icon('x')}</button>`:'';
  show(roles[seat],`<div class="orbit">${center}${petals.join('')}${close}</div>`,'wheel');
}
function wheel({seat,world:w}){
  const list=Object.entries(gestures).map(([action,{title,icon}])=>[`data-act="invite" data-action="${action}"`,title,icon]);
  list.push(['data-act="wave"','招招手','hand'],['data-act="emotions"','表情','smile']);
  orbit(1-seat,list,outings[w.current]);
}
function moodsWheel(seat){
  orbit(seat,Object.entries(moods).map(([key,[title,shape]])=>[`data-act="feel" data-mood="${key}"`,title,shape]));
}
function holdPortrait(open){
  const button=el('swap');let timer,fired=false;
  function cancel(){clearTimeout(timer)}
  button.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    cancel();fired=false;timer=setTimeout(()=>{fired=true;open()},holdMs);
  });
  for(const event of ['pointerup','pointerleave','pointercancel'])button.addEventListener(event,cancel);
  button.addEventListener('contextmenu',e=>e.preventDefault());window.addEventListener('blur',cancel);
  button.addEventListener('click',e=>{if(fired){e.stopPropagation();fired=false}});
}
function bar(session,el){
  const {world:w,seat}=session,what=w.offer||w.pair;
  el.hidden=!what;
  if(!what){el.replaceChildren();delete el.dataset.phase;return}
  const {title,icon:shape,mobile}=what.action==='play'?outings[w.current]:gestures[what.action],own=seat===what.by;
  const phase=what.phase||'offer',attrs=`data-serial="${what.serial}"`;
  Object.assign(el.dataset,{phase,action:what.action});
  const button=(id,label,iconName)=>`<button ${attrs} id="${id}" aria-label="${label}" title="${label}">${icon(iconName)}</button>`;
  if(w.offer){
    const text=own?`等${roles[1-seat]}回应 · ${title}`:`${roles[what.by]}邀请你 · ${title}`;
    el.innerHTML=`${icon(shape)}<strong>${text}</strong>`+button('noPair',own?'收回':'婉拒','x')+
      (own?'':button('yesPair','同意','check'));return;
  }
  const text=phase==='meeting'?`走近 · ${title}`:mobile?`${title} · ${roles[what.by]}带路`:title;
  const photo=phase==='active'?button('photo','拍一张合影','camera'):'';
  el.innerHTML=`${icon(shape)}<strong>${text}</strong>`+photo+button('release','结束动作','unlink');
}
function placeOffer(w,strip){
  const modal=kind(),inPanel=w.offer&&modal&&modal!=='wheel';
  const before=inPanel?'content':w.offer&&!el('chat').hidden?'thread':'feedback';
  const anchor=el(before);
  if(strip.parentNode!==anchor.parentNode)anchor.before(strip);
}
export function companions(session,io){
  let last='';
  const strip=el('together'),heart=el('bond'),original=heart.title;
  const begin=cmd=>{io.ui.release();hide();io.send(cmd)};
  const emotions=()=>{io.ui.release();moodsWheel(session.seat)};
  function answer(yes){
    return ({serial})=>{
      if(yes)return begin({type:'answer',serial:+serial,yes});
      io.send({type:'answer',serial:+serial,yes});
    };
  }
  const bond=()=>session.world.pair||session.world.offer?emotions():wheel(session);
  const actions={bond,emotions,feel:d=>begin({type:'emote',mood:d.mood}),
    playNow:()=>begin({type:'invite',action:'play'}),
    invite:d=>begin({type:'invite',action:d.action}),yesPair:answer(true),noPair:answer(false),
    release:({serial})=>begin({type:'release',serial:+serial})};
  holdPortrait(emotions);
  function refresh(){
    const {world:w,seat}=session;
    if(w.offer||strip.parentNode!==el('game'))placeOffer(w,strip);
    const sig=[w.offer?.serial,w.pair?.serial,w.pair?.phase,seat].join(':');
    if(sig===last)return;
    last=sig;bar(session,strip);
    heart.title=w.pair||w.offer?'表情':original;heart.setAttribute('aria-label',heart.title);
    heart.innerHTML=icon(w.pair||w.offer?'smile':'heart-handshake');
    el('game').classList.toggle('paired',!!w.pair);
  }
  return {actions,refresh};
}
