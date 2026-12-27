import {el,icon,flash} from '../../lanternBox/ui/ink.mjs';
import {roles} from '../core/session.mjs';
import {voicePeer,supported} from '../link/peer.mjs';
import {choice,gold,group,hide,kind,show} from './paper.mjs';

const button=(id,title,symbol,label='')=>`<button id="${id}" aria-label="${title}" title="${title}">${icon(symbol)}${label}</button>`;
function describe(status){
  if(status==='live'||status==='blocked'){
    const play=status==='blocked'?button('listenCall','播放对方声音','volume-2'):'';
    return play+button('ptt','按住说话','audio-lines','按住说话')+button('micToggle','切换常开麦','mic-off');
  }
  if(status==='incoming')return '语音邀请'+button('answerPhone','接听并请求麦克风','phone','接听');
  return status==='calling'?'等待接听…':'连接语音…';
}
function permission(session){
  const name=roles[1-session.seat];
  if(!supported())return show('语音暂不可用','<p>语音需要支持麦克风的安全连接（本机或 HTTPS）。</p>'+
    group(choice('dismiss','返回','arrow-left')),'phone');
  show(`和${name}语音？`,'<p>双方同意后请求麦克风。默认按住说话，语音直连，不录音。</p>'+
    group(choice('dismiss','取消','x'),gold('dial','发起邀请','phone')),'phone');
}
function microphone(bar,getPeer){
  let held=false,open=false;
  function sync(){
    const mic=el('micToggle'),press=el('ptt');
    getPeer()?.enable(held||open);
    if(!mic||!press)return;
    press.setAttribute('aria-pressed',held);mic.setAttribute('aria-pressed',open);
    mic.title=open?'静音':'切换常开麦';mic.setAttribute('aria-label',mic.title);
    mic.innerHTML=icon(open?'mic':'mic-off');
  }
  function release(){if(held){held=false;sync()}}
  function mute(){held=false;open=false;sync()}
  bar.onpointerdown=e=>{
    if(!e.target.closest('#ptt')||e.button!==0)return;
    bar.setPointerCapture(e.pointerId);open=false;held=true;sync();
  };
  bar.onpointerup=bar.onpointercancel=bar.onlostpointercapture=release;
  bar.oncontextmenu=e=>e.preventDefault();
  bar.onkeydown=e=>{
    if(e.target.id!=='ptt'||![' ','Enter'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();if(!e.repeat){open=false;held=true;sync()}
  };
  bar.onkeyup=release;bar.addEventListener('focusout',release);
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)mute()});
  return {mute,sync,toggle:()=>{open=!open;sync()}};
}
export function phone(session,io){
  const bar=el('onAir');let peer,call,accepted=false,dialing=false,blocked=false;
  const mic=microphone(bar,()=>peer);
  const emit=(action,sdp)=>io.signal({action,id:call?.id,sdp});
  function refresh(){
    if(bar.hidden)return;
    const parent=kind()&&kind()!=='wheel'?el('popup'):!el('chat').hidden?el('chat'):el('game');
    if(parent!==bar.parentElement)parent.prepend(bar);
  }
  function paint(state){
    blocked=blocked||state==='blocked';
    bar.dataset.state=state;bar.hidden=false;
    const mode=blocked&&state==='live'?'blocked':state;
    bar.innerHTML=describe(mode)+button('hang',state==='incoming'?'拒接':'挂断','phone-off');
    mic.sync();refresh();
  }
  function reset(){
    mic.mute();peer?.close();peer=call=null;dialing=blocked=accepted=false;
    bar.hidden=true;bar.replaceChildren();delete bar.dataset.state;el('game').append(bar);
  }
  function hang(reason){
    if(call)emit('bye');reset();if(reason)flash(reason);
  }
  function ring(msg){
    call=msg;const caller=msg.by===session.seat;
    if(!supported()||caller&&!dialing)return hang('语音暂不可用。');
    accepted=caller;dialing=false;paint(caller?'calling':'incoming');
  }
  function receive(msg){
    if(msg.action==='ring')return ring(msg);
    if(!call||msg.id!==call.id)return;
    if(msg.action==='ended'){reset();flash('语音已结束。');return}
    if(msg.action==='joined'){
      if(!accepted||peer)return hang();
      paint('connecting');
      try{peer=voicePeer({caller:call.by===session.seat,emit,state:paint,fail:hang})}
      catch{hang('浏览器不支持语音。')}
    }else peer?.receive(msg);
  }
  io.listen(receive);window.addEventListener('pagehide',()=>hang());
  const actions={voice:()=>{if(!call)permission(session)},dial:()=>{hide();dialing=true;emit('ask')},
    hang:()=>hang(),answerPhone:()=>{accepted=true;paint('connecting');emit('accept')},micToggle:mic.toggle,
    listenCall:()=>peer?.play().then(()=>{blocked=false;paint('live')}).catch(()=>flash('无法播放声音。'))};
  return {refresh,reset,actions};
}
