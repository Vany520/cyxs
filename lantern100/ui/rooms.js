import QRCode from 'qrcode';
import {request} from '../../phone-link.js';
import {nickname,validCode,version} from '../core/rules.mjs';
import {levels,level,num} from '../core/book.mjs';
import {connect} from './link.js';
import {picture} from './memory.js';
import {$,profile,icon,button,frame,toast,online,selected,save,write} from './common.js';

const storage='lantern100-room-v2';
const errors={badcode:'请输入有效的百关房号',missing:'房间已结束或不存在，请另开新房',expired:'席位已失效',full:'两位搭档已经确认',
  absent:'房主暂时离开了',pending:'另一位搭档正在申请',busy:'当前房间已满',version:'请打开相同版本的游戏',
  rate:'请稍后再试',storage:'房号服务暂时不可用',level:'找不到该关卡'};
const leave=button('leave','返回大厅');
function session(){try{return JSON.parse(sessionStorage.getItem(storage))}catch{return null}}
export function forget(){try{sessionStorage.removeItem(storage)}catch{}$('resumeRoom').hidden=true}
const mobile=document.querySelector('meta[name="lantern-invite"]')?.content;
function invite(room){const url=new URL('/',mobile||location.origin);url.searchParams.set('room',room);return url.href}
export async function copy(room){
  const url=invite(room);
  try{await navigator.clipboard.writeText(url);write('copyState','邀请链接已复制')}
  catch{if($('copyState'))write('copyState',url)}
}
function join(code=''){
  const l=selected();
  frame('双人同行',`<div class="stack"><img class="photo joinpic" src="${picture(l)}" alt="">
    <strong>${num(l.index)} · ${l.name}</strong><label for="nick">我的昵称</label>
    <input id="nick" maxlength="64" placeholder="旅人" autocomplete="off"><small>双人通关后，两人的昵称会显示在单关榜上。</small>
    ${button('create',icon('users-round')+' 创建房间','class="primary"')}
    <form id="join" class="row"><input id="code" type="text" inputmode="numeric" pattern="[1-9][0-9]{6,18}" maxlength="19" required autocomplete="off" aria-label="房间号" placeholder="输入房间号"><button type="submit">申请加入</button></form>
    <span id="error" role="status"></span></div>`,'pairing');
  $('nick').value=profile.nickname;$('code').value=validCode(code)?code:'';
}
async function waiting(v){
  frame('',`<div class="stack centered"><h2>等一位搭档</h2><p>${level(v.id).name} · 房间号</p>
    <div class="code"><span id="roomNumber">${v.room}</span>${button('copy',icon('copy'),'title="复制邀请链接"')}</div>
    <img class="qr" id="qr" alt="邀请二维码"><small id="copyState">${mobile?'同一局域网':'本机双窗口'}</small>${leave}</div>`);
  const el=$('qr');
  try{el.src=await QRCode.toDataURL(invite(v.room),{width:260,margin:2})}catch{el.hidden=true}
}
function match(v,me){
  const l=level(v.id),common=v.common&&v.common!==l.index;
  const change=common&&!me?button('common','一起续玩 · '+level(v.common).name):'';
  const ok=button('confirm',v.accepted[me]?'等待对方确认':'确认同行',`class="primary" ${v.accepted[me]?'disabled':''}`);
  frame('',`<div class="stack centered"><h2>确认搭档</h2><strong id="bothNames"></strong>
    <p>${num(l.index)} · ${l.name}</p><h3 id="passphrase"></h3>${change}<div class="row">${button('reject','拒绝')}${ok}</div></div>`);
  write('bothNames',v.names.join(' & '));write('passphrase',v.pair);
}
export function state(v,i){
  if(v.mode==='waiting')return waiting(v);
  if(v.mode==='pair')return match(v,i);
  if(v.mode==='load')return frame('',`<div class="stack centered"><h2>一起出发</h2><p>等待两盏港灯亮起</p>${leave}</div>`);
  if(v.mode!=='away')return;
  const ready=v.present.every(Boolean)&&v.ready.every(Boolean);
  const resume=button('continueRoom',v.back[i]?'等搭档回应':'继续旅程',`class="primary" ${!ready||v.back[i]?'disabled':''}`);
  frame('',`<div class="stack centered"><h2>给搭档留一盏灯</h2><p>${ready?'搭档回来了':'等待搭档重新连接'}</p>${resume}${leave}</div>`);
}
export function rooms({enter,receive,ready,leave:exit}){
  let pending=false;
  function end(code){exit(false);toast(errors[code]||'房间已关闭')}
  async function start(op){
    if(pending)return;
    const current=selected(),saved=session();
    if(op==='resume'&&!saved)return forget();
    if(op!=='resume'){
      profile.nickname=nickname($('nick').value,op==='create'?0:1);save();
    }
    const progress=(levels.find(l=>!profile.won[l.id])||levels.at(-1)).id;
    const args=op==='resume'?saved:{id:current.id,nick:profile.nickname,room:$('code').value.trim(),progress};
    pending=true;
    try{
      await ready();const data=await request({op,...args,version});
      try{sessionStorage.setItem(storage,JSON.stringify({room:data.room,key:data.key}))}catch{}
      enter(connect(data,receive,end),data.id);
    }catch(e){
      if(op==='resume'&&['expired','missing'].includes(e.message))forget();
      const message=errors[e.message]||'未能加入房间，请重试';
      if($('error'))write('error',message);else toast(message);
    }finally{pending=false}
  }
  if(!online)return;
  $('double').hidden=false;$('double').onclick=()=>join();$('resumeRoom').hidden=!session();
  $('resumeRoom').onclick=()=>start('resume');
  document.addEventListener('submit',e=>{if(e.target.id==='join'){e.preventDefault();start('join')}});
  document.addEventListener('click',e=>{if(e.target.closest('[data-do=create]'))start('create')});
  const code=new URLSearchParams(location.search).get('room');if(validCode(code))join(code);
}
