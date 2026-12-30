import {team as original} from '../../ui/paper.mjs';
import {mobileApp,roomServer} from '../android/addresses.mjs';
import {version,port} from '../edition.mjs';
export * from '../../ui/paper.mjs';

export function serverField(){
  const group=document.createElement('label');group.className='serverField';
  group.innerHTML=`<span>${version} 房间服务器</span><input id="roomServer" inputmode="url" autocomplete="off"
    autocapitalize="off" spellcheck="false" maxlength="240" placeholder="192.168.1.8:${port}" aria-describedby="serverNotice">
    <small id="serverNotice" role="status">同一 Wi-Fi 的电脑地址或 HTTPS 地址</small>`;
  const field=group.querySelector('input');field.value=roomServer();
  field.oninput=()=>field.removeAttribute('aria-invalid');
  return group;
}
export function team(session){
  original(session);
  if(!mobileApp)return;
  const host=document.getElementById('roomHost');
  if(host){host.textContent=roomServer();return}
  const intro=document.querySelector('#content p');
  if(!intro)return;
  intro.replaceWith(serverField());
}
export function chooseHost(name){
  if(!mobileApp||!['createRoom','joinRoom','confirmHost'].includes(name))return true;
  const content=document.getElementById('content');
  if(!content.querySelector('#roomServer'))content.prepend(serverField());
  const field=content.querySelector('#roomServer');
  if(roomServer(field.value))return true;
  field.setAttribute('aria-invalid','true');field.focus();
  document.getElementById('serverNotice').textContent='需要局域网 IP 或完整的 HTTPS 根地址。';
  return false;
}
