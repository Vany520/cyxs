import {localPoint,viewport} from '../../display.js';
import {items} from '../core/format.mjs';
import {levels,num} from '../core/book.mjs';
import {$,icon,selected} from './common.js';

const modes={pair:'同行',0:'怡怡',1:'月月',prop:'道具',map:'场景'};
const labels=['待机','奔跑','起跳','敲窗','重逢','划桨','冲刺','搬运'];
const tool=(id,name,title)=>`<button id="${id}" title="${title}" aria-label="${title}">${icon(name)}</button>`;
function menus(panel,moves){
  const tabs=['pair','0','1','prop','map'].map(key=>`<button data-show="${key}">${modes[key]}</button>`);
  panel.innerHTML=`<header>${tool('modelExit','arrow-left','返回大厅')}
    <nav aria-label="展品">${tabs.join('')}</nav></header>
    <div class="inspect">${tool('former','chevron-left','上一件')}
      <select id="motions" aria-label="动作"></select><select id="inventory" aria-label="道具"></select>
      <select id="landscapes" aria-label="关卡布景"></select>${tool('latter','chevron-right','下一件')}</div>
    <div class="orbitBar">${tool('front','focus','回正')}${tool('rear','switch-camera','背面')}
      ${tool('rotate','rotate-3d','自动旋转')}${tool('wire','gem','线框')}${tool('animation','pause','暂停动作')}
      ${tool('panorama','expand','远景')}</div>
    <input aria-label="缩放" id="magnify" type="range" min="-100" max="100" value="0">`;
  moves.forEach((id,i)=>$('motions').add(new Option(labels[i],id)));
  for(const [id,name] of Object.entries(items))$('inventory').add(new Option(name,id));
  levels.forEach(l=>$('landscapes').add(new Option(num(l.index)+' · '+l.name,l.index)));
  $('landscapes').value=String(selected().index);
}
function drag(canvas,studio,signal){
  const touches=new Map();
  function distance(){
    const [a,b]=touches.values();return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]));
  }
  function zoom(k){
    const slider=$('magnify'),was=+slider.value;
    slider.value=was-Math.log(k)*100;
    studio.zoom(Math.exp((was-slider.value)*.01));
  }
  canvas.addEventListener('pointerdown',e=>{
    if(touches.size>1)return;
    touches.set(e.pointerId,localPoint(e));canvas.setPointerCapture(e.pointerId);
  },{signal});
  canvas.addEventListener('pointermove',e=>{
    const old=touches.get(e.pointerId);if(!old)return;
    const before=touches.size>1?distance():0,[x,y]=localPoint(e);touches.set(e.pointerId,[x,y]);
    if(before)zoom(before/distance());else studio.turn(x-old[0],y-old[1]);
  },{signal});
  canvas.addEventListener('lostpointercapture',e=>touches.delete(e.pointerId),{signal});
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{signal,passive:false});
}
function tools(studio){
  const {state}=studio,slider=$('magnify');
  const reset=(rear,full)=>{slider.value=0;studio.reset(rear,full)};
  $('front').onclick=()=>reset(false,false);$('rear').onclick=()=>reset(true,false);
  $('panorama').onclick=()=>reset(false,true);
  for(const [id,key] of [['rotate','turn'],['wire','wire'],['animation','playing']]){
    const b=$(id);b.setAttribute('aria-pressed',state[key]);
    b.onclick=()=>{
      state[key]=!state[key];b.setAttribute('aria-pressed',state[key]);
      if(id!=='animation')return;
      b.innerHTML=icon(state.playing?'pause':'play');b.title=state.playing?'暂停动作':'播放动作';
      b.setAttribute('aria-label',b.title);
    };
  }
  slider.oninput=()=>studio.setZoom(Math.exp(-slider.value*.01));
}
export function gallery(studio,exit){
  const panel=$('atelier'),controller=new AbortController(),{signal}=controller;
  menus(panel,studio.moves);tools(studio);drag($('world'),studio,signal);
  let mode='pair',list;
  function choose(value){
    mode=value;list=$(mode==='map'?'landscapes':mode==='prop'?'inventory':'motions');
    panel.querySelectorAll('[data-show]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.show===mode));
    panel.querySelectorAll('select').forEach(s=>s.hidden=s!==list);
    $('panorama').hidden=mode!=='map';$('animation').hidden=mode==='prop';
    $('magnify').value=0;studio.show(mode,list.value);
  }
  function change(){if(list===$('motions'))studio.state.motion=list.value;else choose(mode)}
  function next(n){list.selectedIndex=(list.selectedIndex+n+list.length)%list.length;change()}
  const resize=()=>{studio.resize(viewport.width,viewport.height);$('magnify').value=0};
  function close(){
    controller.abort();studio.release();panel.hidden=$('world').hidden=true;panel.replaceChildren();
    $('tools').hidden=$('home').hidden=false;exit();$('gallery').focus();
  }
  panel.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>choose(b.dataset.show));
  panel.querySelectorAll('select').forEach(s=>s.onchange=change);
  $('former').onclick=()=>next(-1);$('latter').onclick=()=>next(1);$('modelExit').onclick=close;
  document.addEventListener('keydown',e=>{if(e.code==='Escape')close()},{signal});
  $('home').hidden=$('tools').hidden=true;panel.hidden=$('world').hidden=false;
  resize();
  const target=location.hash.split('/');
  if(target[0]==='#studio'&&levels.some(l=>String(l.index)===target[1])){
    $('landscapes').value=target[1];mode='map';
  }
  choose(mode);studio.draw(0);
  return {draw:studio.draw,resize};
}
