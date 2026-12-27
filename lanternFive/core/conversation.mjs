import {exists,siteAt} from './motion.mjs';

export const textLimit=120,historyLimit=48,markerLife=12;
export const phrases={come:'快过来',wait:'等等我',look:'看这里',found:'我发现了！',help:'来帮帮我',ok:'好呀',thanks:'谢谢你',yes:'准备好了'};
export const moods={
  laugh:['开心','laugh'],shy:['害羞','flower-2'],sweet:['撒娇','heart'],hurt:['委屈','frown'],
  angry:['生气','angry'],think:['疑惑','circle-help'],wow:['惊讶','sparkles'],cry:['哭泣','droplets'],
  love:['比心','hand-heart'],kiss:['亲亲','heart-handshake'],miss:['想念','moon-star'],cheer:['鼓掌','party-popper']
};
export function line(text,max=textLimit){
  if(typeof text!=='string')return '';
  const clean=text.normalize('NFC').replace(/[\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'')
    .replace(/[\s\u0000-\u001f\u007f-\u009f]+/gu,' ').trim();
  return Array.from(clean).length<=max?clean:'';
}
export function speak(w,seat,data){
  const seq=(w.thread.at(-1)?.seq||0)+1;
  const message={...data,seq,id:w.current,epoch:w.epoch,at:w.elapsed,seat};
  w.thread.push(message);
  if(w.thread.length>historyLimit)w.thread.shift();
  return message;
}
function text({w},p,cmd){
  const value=line(cmd.text);
  if(value)speak(w,p.seat,{kind:'chat',text:value});
}
function quick({w},p,{phrase}){
  if(typeof phrase==='string'&&Object.hasOwn(phrases,phrase))speak(w,p.seat,{kind:'quick',text:phrases[phrase],phrase});
}
function emote({w},p,{mood}){
  if(typeof mood==='string'&&Object.hasOwn(moods,mood))speak(w,p.seat,{kind:'emote',text:moods[mood][0],mood});
}
function mark({level,s,w},p,{key,type}){
  const site=siteAt(level,key,s);
  if(!exists(site,s))return;
  const note=w.notes.findLast(n=>n.id===level.id&&n.key===key&&n.seat===p.seat&&n.text!==level.letter);
  if(type==='share'&&!note)return;
  const text=type==='share'?note.text:`一起看看${site.name}吧`;
  const {seq}=speak(w,p.seat,{kind:type,key,text});
  w.beacon={key,seq,seat:p.seat,until:w.elapsed+markerLife};
}
function seen({w},p,{seq}){
  if(!w.beacon||w.beacon.seq!==seq||w.beacon.seat===p.seat)return;
  w.beacon=null;speak(w,p.seat,{kind:'seen',text:'我看到了！'});
}
export const conversation={chat:text,quick,emote,mark,share:mark,seen};
