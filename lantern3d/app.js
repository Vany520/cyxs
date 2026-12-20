import {live,request} from '../phone-link.js';
import {practice} from '../practice.js';
import {puzzleScreen} from '../expert-ui.js';
import {setupDisplay,viewport} from '../display.js';
import {world} from './world.js';
import {book} from './campaign.mjs';
import {music} from './music.js';
import {controls} from './controls.js';
import {hud,event,identify,toast,messages,clearChat} from './hud.js';
import {profile,save,icon,online,src,render,atlas,select,album,finish,complete,join,waiting,paused,copyInvite,$} from './screens.js';

let view=null,link=null,me=0,frame=null,prev='',stamp=0,pending=false,since=0,round=0;
const audio=music(),panel=$('panel'),storage='lantern3d-room',canvas=$('world');
const onlineFrame=()=>frame&&!frame.s.trial.solo;
const send=(op,props={})=>link?.send(op,{round:frame.round,version:frame.s.trial.sideVersion,...props});
const riddle=puzzleScreen(panel,send,()=>send('backToTrail'));
const can=()=>frame?.mode==='play'&&!panel.open&&$('conversation').hidden&&!$('viewPicker')?.open;
function row(id){if(frame?.s.boat){if(onlineFrame())link.move(0,0,false,'row');else send('row',{id})}}
const input=controls({can,row,yaw:()=>view?.orbit.yaw||0,stop(){link?.move(0,0,false)},
  turn:(x,y)=>view.turn(x,y),center:()=>view.center(),zoom:k=>view.zoom(k),
  move([x,z,held],act){
    if(frame.s.boat){if(act==='jump')row(onlineFrame()?me:0);if(act==='dash')row(onlineFrame()?me:1);return}
    link.move(x,z,held,act);
  }});
function resize(){view?.resize(viewport.width,viewport.height)}
function volume(){
  audio.mute(profile.mute);$('audio').innerHTML=icon(profile.mute?'volume-x':'volume-2');
  $('audio').title=profile.mute?'开启声音':'关闭声音';$('audio').setAttribute('aria-pressed',String(!profile.mute));
}
function startView(){
  if(view)return true;
  try{view=world(canvas);resize();return true}catch(e){
    render('三维画面未能启动','<p>请在支持 WebGL 2 的浏览器中开启硬件加速。</p>');console.error(e);return false;
  }
}
function close(){if(panel.open)panel.close();riddle.clear()}
function away(){
  render('',`<div class="stack centered"><h2>给搭档留一盏灯</h2><p>等待搭档重新连接</p><button data-do="leave">返回大厅</button></div>`);
}
function modes(v){
  const {s,mode,puzzle:q}=v;
  const token=[mode,v.round,...v.pause,...v.votes,JSON.stringify(q),v.room].join('|');
  if(token===prev)return;prev=token;
  if(mode!=='play'){input.cancel();$('conversation').hidden=true}
  $('hud').hidden=mode!=='play';$('pause').hidden=mode!=='play';
  if(mode==='play'){close();return}
  if(mode==='waiting')waiting(v);
  if(mode==='away')away();
  if(mode==='pause')paused(v,me);
  if(mode==='riddle')riddle.show(v,me,s.trial.solo);
  if(mode==='won'){finish(s);complete(v,me)}
}
function receive(v){
  frame=v;
  if(v.round!==round){
    stamp=0;round=v.round;view.center();select(v.s.level);identify(v,me);input.cancel();
  }
  for(const [n,e,id] of v.events){
    if(n<=stamp)continue;stamp=n;audio.cue(e,id);event(e,id,me);
  }
  messages(v.chat,me);modes(v);
}
function start(session){
  close();audio.live();clearChat();round=0;prev='';me=session?.id||0;
  $('home').hidden=true;canvas.hidden=false;
  if(session){
    const {room,key}=session;
    try{sessionStorage.setItem(storage,JSON.stringify({room,key}))}catch{}
    link=live(session,receive,state=>{if(state==='lost')toast('正在重连')},why=>{leave(false);toast(why==='left'?'搭档已返回大厅':'房间已关闭')});
    receive(session.view);
  }else{link=practice(profile.selected,receive);link.begin()}
}
function solo(){if(startView())start()}
function lastRoom(){try{return JSON.parse(sessionStorage.getItem(storage))}catch{return null}}
function forget(){try{sessionStorage.removeItem(storage)}catch{}$('resumeRoom').hidden=true}
function leave(quit=true){
  input.cancel();if(quit)link?.leave();else link?.stop();if(onlineFrame())forget();
  link=frame=null;close();clearChat();view?.release();$('pause').hidden=$('hud').hidden=canvas.hidden=true;
  $('home').hidden=false;$('resumeRoom').hidden=!online||!lastRoom();
}
const errors={full:'房间已满',missing:'没找到这个房间',badcode:'房间号是六位数字',absent:'房主暂时离开了',expired:'上次的旅程已结束',busy:'房间已满，请稍后再试',rate:'请稍后重试'};
async function connect(data){
  if(pending||!startView())return;pending=true;
  try{const session=await request(data);start(session)}catch(e){
    const text=errors[e.message]||'暂时连不上房间';
    if(data.op==='resume'&&['expired','missing'].includes(e.message))forget();
    if($('error')&&panel.open)$('error').textContent=text;else toast(text);
  }finally{pending=false}
}
function action(key){
  if(pending)return;
  if(key.startsWith('book'))return album(+key.slice(4));
  const actions={close,create:()=>connect({op:'create',level:profile.selected}),copy:()=>copyInvite(frame.room),leave:()=>leave(),
    continue:()=>send('pause',{value:false}),restart:()=>{const n=frame.s.level;leave();select(n);solo()},
    rescue:()=>{send('pause',{value:false});link.move(0,0,false,'rescue')},
    next:()=>send('next'),again:()=>send('again'),quest:()=>send('quest'),dismiss:()=>send('dismiss')};
  actions[key]?.();
}
function animate(now){
  const dt=Math.min(.1,(now-since)/1000);since=now;requestAnimationFrame(animate);
  if(document.hidden||!frame)return;
  if(can())input.move();link?.tick?.(dt);
  if(!frame)return;
  const {s}=frame,job=view.draw(s,me,dt);
  if(frame.mode==='play'){hud(frame,me,{job,view});audio.play(book(s.level).ch)}
}
function bindHome(){
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  document.querySelector('.skyline').style.backgroundImage=`url("${src('01')}")`;
  setupDisplay(input.cancel,resize);$('displayMode').innerHTML=icon('smartphone');
  $('single').onclick=solo;$('atlas').onclick=()=>atlas();$('album').onclick=()=>album();
  $('audio').onclick=()=>{profile.mute=!profile.mute;volume();save()};
  $('double').onclick=()=>join();$('double').hidden=!online;
  $('resumeRoom').onclick=()=>connect({op:'resume',...lastRoom()});$('resumeRoom').hidden=!online||!lastRoom();
  const room=new URLSearchParams(location.search).get('room');
  if(online&&/^\d{6}$/.test(room))join(room);
  panel.addEventListener('cancel',e=>{
    e.preventDefault();if(pending)return;
    if(!frame)return close();
    if(frame.mode==='pause'&&frame.pause[me])action('continue');
    if(frame.mode==='riddle')send('backToTrail');
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const d=b.dataset;
    if(d.level){select(+d.level);close()}
    if(d.ch)atlas(+d.ch);if(d.do)action(d.do);if(d.fork)send('fork',{dir:+d.fork});
  });
  document.addEventListener('submit',e=>{if(e.target.id==='join'){e.preventDefault();connect({op:'join',room:$('code').value.trim()})}});
}
function bindGame(){
  $('swap').onclick=()=>{if(link?.swap){input.cancel();me=link.swap();identify(frame,me);audio.cue('note',me)}};
  $('center').onclick=()=>view.center();$('quest').onclick=()=>send('quest');
  $('pause').onclick=()=>send('pause',{value:true});
  $('chat').onclick=()=>{
    input.cancel();$('chat').classList.remove('unread');$('conversation').hidden=false;$('words').focus();$('messages').scrollTop=$('messages').scrollHeight;
  };
  $('hideChat').onclick=()=>{$('conversation').hidden=true;$('words').blur()};
  $('chatForm').onsubmit=e=>{e.preventDefault();if($('words').value.trim())send('chat',{text:$('words').value});$('words').value=''};
  $('phrases').onclick=e=>{if(e.target.matches('button'))send('chat',{text:e.target.textContent})};
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('conversation').hidden)$('hideChat').click()});
  document.addEventListener('visibilitychange',()=>{input.cancel();link?.visibility(document.hidden)});
  document.addEventListener('pointerdown',audio.live,{passive:true});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();input.cancel();toast('正在恢复画面')});
}
bindHome();bindGame();select(profile.selected);volume();requestAnimationFrame(animate);
