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
      ${tool('detailFace','eye','面部特写')}${tool('moveFocus','hand','平移镜头')}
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
    slider.oninput();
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
  const pressed=(id,key)=>$(id).setAttribute('aria-pressed',String(state[key]));
  function sync(){
    const focused=+slider.value>=studio.faceStop,b=$('detailFace');
    b.setAttribute('aria-pressed',String(focused));b.title=focused?'全身':'面部特写';
    b.setAttribute('aria-label',b.title);pressed('rotate','turn');pressed('moveFocus','pan');
  }
  function reset(rear,full){
    state.turn=false;slider.value=0;studio.reset(rear,full);sync();
  }
  $('front').onclick=()=>reset(false,false);$('rear').onclick=()=>reset(true,false);
  $('panorama').onclick=()=>reset(false,true);
  $('detailFace').onclick=()=>{
    const value=+slider.value>=studio.faceStop?0:studio.faceStop;
    reset(false,false);slider.value=value;slider.oninput();
  };
  for(const [id,key] of [['rotate','turn'],['wire','wire'],['animation','playing'],['moveFocus','pan']]){
    const b=$(id);pressed(id,key);
    b.onclick=()=>{
      state[key]=!state[key];pressed(id,key);
      if(id!=='animation')return;
      b.innerHTML=icon(state.playing?'pause':'play');b.title=state.playing?'暂停动作':'播放动作';
      b.setAttribute('aria-label',b.title);
    };
  }
  slider.oninput=()=>{studio.setZoom(+slider.value);sync()};return sync;
}
function margins(panel){
  const controls=[...panel.querySelectorAll('header,.inspect,.orbitBar,#magnify')];
  let top=0,bottom=0;
  for(const el of controls){
    if(el.offsetTop<viewport.height*.5)top=Math.max(top,el.offsetTop+el.offsetHeight);
    else bottom=Math.max(bottom,viewport.height-el.offsetTop);
  }
  return {top,bottom};
}
function target(){
  const [prefix,id,part]=location.hash.split('/');
  if(prefix!=='#studio')return {show:'pair'};
  if(levels.some(l=>String(l.index)===id))return {show:'map',map:id};
  if(id==='prop'&&Object.hasOwn(items,part))return {show:'prop',item:part};
  const show=id==='yiyi'?'0':id==='yueyue'?'1':'pair';
  return {show,face:part==='face'};
}
function replaceHash(next){
  if(location.hash===next)return;
  history.replaceState(history.state,'',location.href.split('#')[0]+next);
}
function route(mode){
  const face=$('detailFace').getAttribute('aria-pressed')==='true'?'/face':'';
  if(mode==='map')return '#studio/'+$('landscapes').value;
  if(mode==='prop')return '#studio/prop/'+$('inventory').value;
  return '#studio'+({0:'/yiyi',1:'/yueyue',pair:''})[mode]+face;
}
export function gallery(studio,exit){
  const panel=$('atelier'),controller=new AbortController(),{signal}=controller;
  menus(panel,studio.moves);const sync=tools(studio);drag($('world'),studio,signal);
  let mode='pair',list;
  const remember=()=>replaceHash(route(mode));
  function choose(value){
    mode=value;list=$(mode==='map'?'landscapes':mode==='prop'?'inventory':'motions');
    panel.querySelectorAll('[data-show]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.show===mode));
    panel.querySelectorAll('select').forEach(s=>s.hidden=s!==list);
    $('panorama').hidden=mode!=='map';$('animation').hidden=mode==='prop';
    $('detailFace').hidden=$('moveFocus').hidden=list!==$('motions');
    $('magnify').value=0;studio.show(mode,list.value);sync();
  }
  function change(){if(list===$('motions'))studio.state.motion=list.value;else choose(mode)}
  function next(n){list.selectedIndex=(list.selectedIndex+n+list.length)%list.length;change()}
  const resize=()=>{
    studio.resize(viewport.width,viewport.height,margins(panel));
    if(list!==$('motions'))$('magnify').value=0;sync();
  };
  function close(){
    if(location.hash.split('/')[0]==='#studio')replaceHash('');
    controller.abort();studio.release();panel.hidden=$('world').hidden=true;panel.replaceChildren();
    $('tools').hidden=$('home').hidden=false;exit();$('gallery').focus();
  }
  function navigate(){
    const {show,map,face,item}=target();
    if(map)$('landscapes').value=map;
    if(item)$('inventory').value=item;
    choose(show);if(face)$('detailFace').click();studio.draw(0);
  }
  panel.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{choose(b.dataset.show);remember()});
  panel.querySelectorAll('select').forEach(s=>s.onchange=change);
  $('former').onclick=()=>next(-1);$('latter').onclick=()=>next(1);$('modelExit').onclick=close;
  document.addEventListener('keydown',e=>{if(e.code==='Escape')close()},{signal});
  $('home').hidden=$('tools').hidden=true;panel.hidden=$('world').hidden=false;
  for(const id of ['front','rear','detailFace','former','latter'])$(id).addEventListener('click',remember,{signal});
  panel.addEventListener('change',remember,{signal});
  resize();navigate();
  return {draw:studio.draw,resize,navigate,close};
}
