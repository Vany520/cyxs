import {$,write} from './common.js';

export function chat(send,keyboardOff){
  let latest=0,composing=false;
  const pane=$('conversation'),words=$('words'),feed=$('messages'),preview=$('latest');
  function height(){
    const v=window.visualViewport,keyboard=v?innerHeight-v.height-v.offsetTop:0;
    document.documentElement.style.setProperty('--keyboard',`${Math.max(0,keyboard)}px`);
    document.body.classList.toggle('typing',keyboard>80&&document.activeElement===words);
  }
  function hide(){pane.hidden=true;words.blur();composing=false;preview.hidden=!latest;height()}
  function reset(){latest=0;words.value='';feed.replaceChildren();hide();$('chat').classList.remove('unread')}
  function update(v,i){
    for(const m of v.chat||[]){
      if(m.id<=latest)continue;latest=m.id;
      const p=document.createElement('p'),b=document.createElement('b');b.textContent=v.names[m.from]+'　';
      if(m.from!==i)b.className='other';p.append(b,m.text);feed.append(p);
      while(feed.children.length>60)feed.firstElementChild.remove();feed.scrollTop=feed.scrollHeight;
      write('latest',v.names[m.from]+'：'+m.text);preview.hidden=!pane.hidden;
      if(m.from!==i&&pane.hidden)$('chat').classList.add('unread');
    }
  }
  function toggle(){
    if(!pane.hidden)return hide();
    $('chat').classList.remove('unread');pane.hidden=false;preview.hidden=true;feed.scrollTop=feed.scrollHeight;
  }
  // 移动中的第二指不会合成 click；触屏只在松开时处理一次。
  $('chat').onpointerup=e=>{if(e.pointerType==='touch')toggle()};
  $('chat').onclick=e=>{if(e.pointerType!=='touch')toggle()};
  $('hideChat').onclick=hide;words.onfocus=()=>{keyboardOff();height()};words.onblur=height;
  words.addEventListener('compositionstart',()=>composing=true);
  words.addEventListener('compositionend',()=>composing=false);
  words.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Enter'&&(composing||e.isComposing||e.keyCode===229))e.preventDefault();
    if(e.key==='Escape'&&!composing){e.preventDefault();words.blur()}
  };
  $('chatForm').onsubmit=e=>{
    e.preventDefault();if(composing||!words.value.trim())return;
    send('chat',{text:words.value});words.value='';
  };
  $('phrases').onclick=e=>{if(e.target.matches('button'))send('chat',{text:e.target.textContent})};
  window.addEventListener('keydown',e=>{
    if(pane.hidden||e.key!=='Escape'||e.target===words)return;
    e.preventDefault();e.stopImmediatePropagation();hide();
  },true);
  window.visualViewport?.addEventListener('resize',height);
  window.visualViewport?.addEventListener('scroll',height);
  return {hide,reset,update};
}
