import {mobileApp} from './addresses.mjs';

function back(){
  const active=document.activeElement;
  if(active?.matches('input,textarea')){active.blur();return true}
  const dialog=document.querySelector('#popup[open]');
  if(dialog){
    const close=document.getElementById('dismiss');
    if(!close.hidden)close.click();else dialog.querySelector('[data-act=leave],[data-act=decline]')?.click();
    return true;
  }
  if(!document.getElementById('chat').hidden){document.getElementById('foldTalk').click();return true}
  if(document.querySelector('#game.examining')){document.getElementById('lowerTrace').click();return true}
  if(!document.getElementById('puzzle').hidden){document.getElementById('shut')?.click();return true}
  if(!document.getElementById('arrival')?.hidden)return false;
  document.getElementById('menu').click();return true;
}
if(mobileApp){
  document.documentElement.classList.add('android');
  globalThis.letterBack=back;
}
