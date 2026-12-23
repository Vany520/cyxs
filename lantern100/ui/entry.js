import {setupDisplay,viewport,localPoint} from '../../display.js';
import {controls} from './input.js';
import {music} from './music.js';
import {level} from '../core/book.mjs';
import {objective,names} from '../core/game.mjs';
import {choices} from '../core/devices.mjs';
import {$,src,icon,select,selected,save,profile,panel,engine,close,toast,best} from './common.js';
import {atlas,album,paused,loadingError} from './screens.js';
import {result} from './finish.js';
import {identify,hud,help} from './hud.js';
import {practice} from './solo.js';
import {rooms,copy,forget,state} from './rooms.js';
import {chat} from './chat.js';
import {puzzle,invite,collection} from './memory.js';
import {rankings,hideBoard} from './board.js';
import {gallery} from './gallery.js';
import {pictures,sky} from './images.js';

const canvas=$('world'),sound=music();
let view=null,link=null,frame=null,me=0,last=0,stamp='',round=0,busy=false;
let eventId=0,loadedAt=-Infinity,finished=0,studio=null;
const notified=new Set();
const can=()=>frame?.mode==='play'&&!panel.open&&!$('viewPicker')?.open;
const send=(op,data={})=>link?.send(op,data);
const row=id=>frame.solo?send('row',{id}):link.move(0,0,false,'row');
function move([x,z,held],cmd){
  if(frame.s.boat){
    if(cmd==='jump'||cmd==='dash')return row(cmd==='jump'?0:1);
    if(!cmd)return;
  }
  link.move(x,z,held,cmd);
}
const input=controls({can,row,move,yaw:()=>view?.orbit.yaw||0,stop:()=>link?.move(0,0,false),
  turn:(x,y)=>view.turn(x,y),center:()=>view.center(),zoom:k=>view.zoom(k)});
const talk=chat(send,input.keyboardOff);
function resize(){view?.resize(viewport.width,viewport.height);studio?.resize()}
function volume(){
  sound.mute(profile.mute);$('audio').innerHTML=icon(profile.mute?'volume-x':'volume-2');
  $('audio').title=profile.mute?'开启声音':'关闭声音';$('audio').setAttribute('aria-pressed',String(!profile.mute));
}
function cue(key,i){
  sound.cue(({adjust:'note',ready:'note',spin:'duet',toss:'jump',rejoin:'solved',wave:'call',chord:'duet',
    packed:'pick',emptyCar:'thread',drain:'open',flood:'flower',ride:'lantern',memory:'solved'})[key]||key,i);
  if(key==='fall')toast(names[i]+'回到了落脚点');
  if(key==='miss')toast('这一步没对上，前面还在');
  if(key==='call'&&i!==me)toast(names[i]+'在等你');
}
function receive(v){
  frame=v;
  if(round!==v.round){
    round=v.round;if(v.solo)me=0;eventId=0;loadedAt=-Infinity;input.cancel();view.center();identify(v,me);
  }
  if(!v.solo)sync(v);
  if(v.s)invite(v,me);
  const next=[v.round,v.mode,v.pair,v.record,...v.paused,...(v.votes||[]),...(v.accepted||[]),
    ...(v.ready||[]),...(v.back||[]),...v.present||[],...(v.side?.tiles||[]),JSON.stringify(v.notes)].join(':');
  if(stamp===next)return;stamp=next;
  if(v.mode!=='won')hideBoard();
  if(v.mode!=='play'){input.cancel();talk.hide();$('latest').hidden=true}
  $('hud').hidden=$('pause').hidden=v.mode!=='play';
  if(v.mode==='play'){talk.hide();close();return}
  if(v.mode==='side')return puzzle(v,me);
  if(v.mode==='pause')return paused(v,me);
  if(v.mode==='won'){
    if(finished!==v.round){best(v.s,v.ms);finished=v.round}
    result(v,me,{view,send});return;
  }
  if(!v.solo)state(v,me);
}
function sync(v){
  talk.update(v,me);
  if(v.mode==='play')for(const old of v.previous||[]){
    if(old.state==='pending'||notified.has(old.round))continue;
    notified.add(old.round);toast(level(old.id).name+(old.state==='saved'?' · 成绩已同步':' · 本次未能记榜'));
  }
  if(!v.present[me])loadedAt=-Infinity;
  for(const [id,event,who] of v.events||[]){
    if(id<=eventId)continue;eventId=id;cue(event,who);
  }
}
async function ready(){
  if(view)return true;
  const lib=await engine();view=lib.world(canvas,src,sky);resize();return true;
}
function enter(session,id=0){
  close();talk.reset();notified.clear();sound.live();round=0;stamp='';finished=0;me=id;link=session;
  $('home').hidden=true;canvas.hidden=false;link.begin();
}
async function visit(exhibit=false){
  if(busy)return;busy=true;$('home').inert=true;
  try{
    await ready();
    if(exhibit)studio=gallery(view.studio(),()=>studio=null);
    else enter(practice(selected().id,receive,cue));
  }
  catch(e){console.error(e);loadingError(e.message)}
  finally{busy=false;$('home').inert=false}
}
function leave(quit=true){
  input.cancel();if(quit)link?.leave?.();else link?.stop?.();if(frame&&!frame.solo)forget();
  talk.reset();link=frame=null;hideBoard();close();view?.release();
  $('pause').hidden=$('hud').hidden=canvas.hidden=$('conversation').hidden=true;$('home').hidden=false;
}
function draw(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;requestAnimationFrame(draw);
  if(document.hidden)return;
  if(studio)return studio.draw(dt);
  if(!frame?.s)return;
  if(can())input.move();link?.tick?.(dt);if(!frame)return;
  view.draw(frame.s,me,dt);
  if(!frame.solo&&!frame.ready[me]&&frame.present[me]&&now-loadedAt>750){loadedAt=now;send('loaded')}
  if(frame.mode==='play'){hud(frame,me,view);if(frame.solo)invite(frame,me);sound.play(level(frame.s.id).ch)}
}
function click(e){
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset,key=d.do;
  if(d.level){select(+d.level);close()}
  if(d.tile!=null)return send('turn',{tile:+d.tile});
  if(d.ch)atlas(+d.ch);
  if(d.act&&can())input.move(d.act);
  if(d.fork&&can())input.move(d.fork);
  if(!key)return;
  if(key.startsWith('book'))return album(+key.slice(4));
  const match=op=>send(op,{pair:frame.pair});
  const actions={close,leave,continue:()=>send('pause',{value:false}),copy:()=>copy(frame.room),
    quest:()=>send('quest'),dismiss:()=>send('dismiss'),return:()=>send('return'),rest:()=>send('pause',{value:true}),
    collection:()=>collection(Number(d.page||0)),
    confirm:()=>match('confirm'),common:()=>match('common'),reject:()=>match('reject'),continueRoom:()=>send('continue'),
    rescue:()=>{send('pause',{value:false});link?.move(0,0,false,'rescue')},
    next:()=>send('next'),again:()=>send('again')};
  actions[key]?.();
}
function mapInputs(){
  $('swap').onclick=()=>{if(link?.swap){input.cancel();me=link.swap();identify(frame,me);sound.cue('note',me)}};
  $('center').onclick=()=>view.center();$('goal').onclick=()=>input.move('walk');
  $('pause').onclick=()=>send('pause',{value:true});$('clue').onclick=()=>{input.move('help');help(frame.s,me)};
  $('quest').onclick=()=>send('quest');
  document.addEventListener('keydown',e=>{
    if(!can()||e.target.tagName==='INPUT'||e.repeat||e.isComposing)return;
    const cmd=e.code==='Backspace'?'undo':choices[['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code)];
    if(cmd){e.preventDefault();input.move(cmd)}
  });
  let start;
  canvas.addEventListener('pointerdown',e=>{start=localPoint(e)});
  canvas.addEventListener('pointerup',e=>{
    if(!start||!can())return;
    const [x,y]=localPoint(e),job=objective(frame.s,me);
    if(!job.target||Math.hypot(x-start[0],y-start[1])>9)return;
    const [u,v]=view.project(job.target);
    if(Math.hypot(x-u*viewport.width,y-v*viewport.height)<98)input.move(job.near?'call':'walk');
  });
  document.addEventListener('visibilitychange',()=>{input.cancel();link?.visibility(document.hidden)});
  document.addEventListener('pointerdown',sound.live,{passive:true});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();input.cancel();toast('正在恢复画面')});
}
function home(){
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  pictures();
  setupDisplay(input.cancel,resize);$('displayMode').innerHTML=icon('smartphone');
  $('single').onclick=()=>visit();$('gallery').onclick=()=>visit(true);
  $('atlas').onclick=()=>atlas();$('album').onclick=()=>album();
  rankings(()=>frame.s.id);
  $('audio').onclick=()=>{profile.mute=!profile.mute;volume();save()};
  panel.addEventListener('cancel',e=>{
    e.preventDefault();if(!frame)return close();
    if(frame.mode==='side')send('return');
    if(frame.mode==='pause'&&frame.paused[me])send('pause',{value:false});
  });
  document.addEventListener('click',click);
}
function exhibition(){
  if(link||frame||panel.open||$('viewPicker')?.open)return;
  if(location.hash.split('/')[0]!=='#studio')return studio?.close();
  if(studio)studio.navigate();else visit(true);
}
home();mapInputs();select(profile.selected);volume();rooms({enter,receive,ready,leave});requestAnimationFrame(draw);
window.addEventListener('hashchange',exhibition);exhibition();
