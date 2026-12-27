import {button,el,icon} from '../../lanternBox/ui/ink.mjs';
import {byId,number,roles} from '../core/session.mjs';

export const popup=()=>el('popup');
export const kind=()=>popup().open?popup().dataset.kind:'';
export const hide=()=>{if(popup().open)popup().close()};
export const choice=(action,label,name)=>button(action,label,name);
export const gold=(action,label,name)=>button(action,label,{name,cls:'choice warm'});
export const red=(action,label,name)=>button(action,label,{name,cls:'choice red'});
export const group=(...actions)=>`<div class="buttons">${actions.join('')}</div>`;
export function show(title,body,view='dialog'){
  const same=kind()===view&&el('heading').textContent===title;
  const prior=same?popup().scrollTop:0;
  el('heading').textContent=title;el('dismiss').hidden=false;
  el('content').innerHTML=body;popup().dataset.kind=view;
  if(!popup().open)popup().showModal();
  popup().scrollTop=prior;
}
function toneControls(tone){
  const choices=[['air','轻风'],['soft','软踏'],['off','静音']];
  const pick=([value,label])=>`<label><input type="radio" name="jumpTone" data-mix="tone" value="${value}" ${tone===value?'checked':''}><span>${label}</span></label>`;
  return `<div class="tones" role="radiogroup" aria-label="跳跃声"><b>跳跃声</b>${choices.map(pick).join('')}</div>`;
}
function mixer({settings,calm,muted,tone}){
  const row=(key,name,symbol)=>`<label class="fader">${icon(symbol)}<span>${name}</span>
    <input type="range" min="0" max="100" step="1" aria-label="${name}音量" data-mix="${key}" value="${settings[key]}">
    <output>${settings[key]}%</output></label>`;
  return `<fieldset class="mixer" ${muted?'disabled':''}><legend>音量</legend>
    ${row('motion','动作','hand')}${row('space','环境','wind')}${row('ui','界面','book-open')}${toneControls(tone)}</fieldset>
    <label class="calm">${icon('sparkles')}减少动效<input type="checkbox" data-mix="calm" ${calm?'checked':''}></label>`;
}
export function pause({mode,world:w,seat},audio){
  const p=w.players[seat],level=byId(w.current);
  const text=mode==='solo'?'旅途暂停':'同行菜单',muted=audio.muted;
  show(text,`<p class="quiet">${number(level.id)}　${level.title} · ${level.place}</p>`+group(
    gold('resume','继续探索','play'),choice('sound',muted?'开启音效':'关闭音效',muted?'volume-x':'volume-2'),
    choice('look','回正镜头','focus'),choice('home','回到起点','map-pin'),
    choice('wave','招招手','hand'),choice('rest',p.rest?'站起来':'坐一会儿','moon-star'),
    gold('memories','同行回忆','message-circle-heart'),choice('storage','旅程存档','save'),
    choice('team','同行房间','users-round'),choice('reset','重玩这幕','rotate-ccw'))+mixer(audio),'menu');
}
export function team({seat,mode,code}){
  if(mode==='solo'&&location.protocol==='file:'){
    return show('双人同行','<p>此处是一人分饰两角。双人房在联机版中开放。</p>'+
      group(gold('resume','继续探索','play')),'team');
  }
  if(mode==='solo'){
    const form=`<p>双人旅程单独开始，单人进度留在这个窗口。</p>
      ${group(gold('createRoom','创建房间','users-round'))}
      <input inputmode="numeric" maxlength="6" pattern="[0-9]{6}" autocomplete="off" id="joinCode" placeholder="六位房间号" aria-label="六位房间号">
      ${group(choice('joinRoom','加入房间','send'))}`;
    return show('双人同行',form,'team');
  }
  const line={connecting:'正在连接…',waiting:'等待同行者加入',playing:`你是${roles[seat]}`,reconnecting:'正在等原席重连…'};
  const value=code?`<strong id="roomCode">${code}</strong>`:'';
  const copy=code?choice('copy','复制房号','copy'):'';
  show('双人同行',`<p>${line[mode]}</p>${value}<p id="roomHost" class="quiet"></p>`+group(copy,gold('leave','离开房间','log-out')),'team');
  el('roomHost').textContent=(['localhost','127.0.0.1'].includes(location.hostname)?'本机 · ':'')+location.origin;
  el('dismiss').hidden=mode!=='playing';
}
export function confirmLeave(){
  show('离开双人房？','<p>本次双人旅程会结束，两个窗口都将回到各自的单人探索。</p>'+
    group(choice('team','留在房间','arrow-left'),red('confirmLeave','确认离开','log-out')),'leave');
}
export function confirmReplay(w){
  const label=w.online?'提议重玩':'重玩这幕';
  show(`重玩《${byId(w.current).title}》？`,'<p>只重置这幕的机关和观察记录。纪念物与其他场景都保留。</p>'+
    group(choice('resume','再逛逛','arrow-left'),red('replay',label,'rotate-ccw')),'reset');
}
export function consent({world:w,seat}){
  const r=w.request,own=seat===r.by,again=r.type==='replay';
  const ask=own?'等待同行者回应':`${roles[r.by]}想${again?'重玩这一幕':'换个地方'}`;
  const line=again?'这幕的机关和记录将重置，纪念物保留。':'回来时，这里的机关和记录都还在。';
  const read=`<p>${icon(again?'rotate-ccw':'gallery-horizontal-end')} ${number(r.id)}　${byId(r.id).title}</p><p class="quiet">${line}</p>`;
  const no=choice('decline',own?'收回邀请':'留在这里','arrow-left');
  const yes=gold('accept',again?'一起重玩':'一起去','check');
  show(ask,read+group(no,own?'':yes),'consent');
  popup().dataset.serial=r.serial;el('dismiss').hidden=true;
}
