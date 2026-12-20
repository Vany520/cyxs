import {names} from './physics.mjs';

export function roomChat(panel,reset,send){
 const main=document.querySelector('main');
 const button=document.createElement('button');button.id='chatOpen';button.type='button';button.hidden=true;main.append(button);
 const dialog=document.createElement('dialog');dialog.id='chatWindow';dialog.setAttribute('aria-labelledby','chatTitle');
 dialog.innerHTML=`<header><strong id="chatTitle">搭档聊天</strong><span id="chatHint" role="status"></span><button type="button" id="chatClose">返回</button></header>
 <div id="chatLog" role="log" aria-label="房间聊天记录"></div>
 <footer><input id="chatInput" type="text" maxlength="160" autocomplete="off" enterkeyhint="send" aria-label="消息" placeholder="说点什么…"><button type="button" id="chatSend">发送</button></footer>`;
 document.body.append(dialog);
 const el=id=>dialog.querySelector('#chat'+id),log=el('Log'),input=el('Input'),hint=el('Hint');
 let room='',last=0,unread=0,composing=false,times=[];
 function badge(){button.textContent='聊天';button.setAttribute('aria-label',unread?`聊天，${unread} 条未读`:'聊天');
  if(unread){const dot=document.createElement('b');dot.textContent=unread>99?'99+':unread;button.append(dot)}
 }
 // The puzzle panel rebuilds its own header on each move. Reuse this button across those renders.
 function place(){const header=panel.querySelector('.riddle header');
  if(panel.open&&header){if(button.parentNode!==header)header.insertBefore(button,header.lastElementChild)}
  else if(button.parentNode!==main)main.append(button)
 }
 new MutationObserver(place).observe(panel,{childList:true,attributes:true,attributeFilter:['open']});
 function fit(){if(!dialog.open)return;
  const v=window.visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight;
  Object.assign(dialog.style,{left:`${(v?.offsetLeft||0)+w/2}px`,top:`${(v?.offsetTop||0)+h/2}px`,width:`${Math.min(410,w-16)}px`,height:`${Math.min(480,h-12)}px`});
  dialog.classList.toggle('tiny',h<200);
 }
 window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);window.visualViewport?.addEventListener('scroll',fit);
 const bottom=()=>{log.scrollTop=log.scrollHeight};
 button.onclick=()=>{reset();unread=0;badge();hint.textContent='仅房间内可见';dialog.showModal();fit();bottom();input.focus({preventScroll:true})};
 el('Close').onclick=()=>dialog.close();
 dialog.onclose=()=>{composing=false;reset()};
 input.addEventListener('compositionstart',()=>{composing=true});
 input.addEventListener('compositionend',()=>{composing=false});
 function submit(){const text=input.value.trim();if(composing||!text||!room)return;
  const now=Date.now();times=times.filter(t=>now-t<5100);
  if(times.length>=5){hint.textContent='稍等一下再发';return}
  times.push(now);send(text);input.value='';hint.textContent='等待送达';input.focus({preventScroll:true})
 }
 input.onkeydown=e=>{if(e.key!=='Enter'||e.isComposing||composing||e.keyCode===229)return;e.preventDefault();if(!e.repeat)submit()};
 el('Send').onclick=submit;
 function clear(){dialog.close();button.hidden=true;room='';last=unread=0;input.value='';log.replaceChildren();times=[];badge()}
 function receive(v,role){
  if(room!==v.room){clear();room=v.room}
  button.hidden=!['play','riddle'].includes(v.mode);
  if(dialog.open&&(button.hidden||v.mode==='riddle'&&!panel.open))dialog.close();
  if(!v.chat?.length)return;
  const stick=log.scrollHeight-log.scrollTop-log.clientHeight<28;
  for(const m of v.chat){if(m.id<=last)continue;last=m.id;
   const mine=m.from===role,row=document.createElement('div'),name=document.createElement('small'),text=document.createElement('span');
   row.className=mine?'own':'partner';name.textContent=names[m.from];text.textContent=m.text;
   row.append(name,text);log.append(row);if(log.childElementCount>40)log.firstElementChild.remove();
   if(!dialog.open&&!mine)unread++;
   if(mine)hint.textContent='已发送';if(stick||mine)bottom()
  }
  badge()
 }
 return {receive,clear,close:()=>dialog.close(),opened:()=>dialog.open};
}
