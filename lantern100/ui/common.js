import {level,exists,levels,chapters,num} from '../core/book.mjs';
import {score,FPS} from '../core/game.mjs';
export const $=id=>document.getElementById(id);
export const panel=$('panel'),icons=LUCIDE,online=!!window.travel.engine;
export const icon=name=>icons[name]||'';
export const src=name=>window.travel.files[name];
export const button=(cmd,text,attr='')=>`<button data-do="${cmd}" ${attr}>${text}</button>`;
export function write(id,value){const el=$(id);if(el.textContent!==value)el.textContent=value}
const saveKey='lantern-voyage-100-v2';
function load(){
  let data={};
  try{data=JSON.parse(localStorage.getItem(saveKey))||{}}catch{}
  const selected=typeof data.selected==='string'&&exists(data.selected)?data.selected:levels[0].id;
  const won={};
  for(const l of levels){
    const {ms,stars,total}=data.won?.[l.id]||{};
    if(![ms,stars,total].every(Number.isSafeInteger)||ms<0||stars<0||stars>total||total>100)continue;
    won[l.id]={ms,stars,total};
  }
  const memories=levels.filter(l=>Array.isArray(data.memories)&&data.memories.includes(l.id)).map(l=>l.id);
  return {selected,won,memories,mute:data.mute===true,nickname:String(data.nickname||'')};
}
export const profile=load();
export const selected=()=>level(profile.selected);
export function save(){try{localStorage.setItem(saveKey,JSON.stringify(profile))}catch{toast('本次进度仅保留在当前页面')}}
export function select(id){
  const l=level(id);profile.selected=l.id;
  $('selection').innerHTML=`<b>${num(l.index)} / ${levels.length}</b>${l.name}`;save();
}
export function best(s,elapsed){
  const [stars,total]=score(s),prev=profile.won[s.id];
  const ms=elapsed??Math.ceil((s.finishAt??s.t)*1000/FPS);
  profile.won[s.id]={stars:Math.max(prev?.stars||0,stars),total,ms:Math.min(ms,prev?.ms??Infinity)};
  const l=level(s.id),next=exists(l.index+1)?l.index+1:l.index;
  select(Math.max(next,selected().index));
}
export function clock(ms,exact=false){
  const t=Math.floor(ms/1000),short=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
  return exact?short+'.'+num(Math.floor(ms%1000)):short;
}
export function frame(title,content,style=''){
  const close=button('close',icon('x'),'aria-label="关闭" class="bare close"');
  panel.innerHTML=title?`<header><h2>${title}</h2>${close}</header>${content}`:content;
  panel.className=style;panel.scrollTop=0;if(!panel.open)panel.showModal();
}
export function close(){if(panel.open)panel.close()}
let timer;
export function toast(text){
  write('toast',text);$('toast').hidden=false;clearTimeout(timer);
  timer=setTimeout(()=>$('toast').hidden=true,2140);
}
let pending;
export function engine(){
  if(window.Journey3D)return Promise.resolve(window.Journey3D);
  if(!pending)pending=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=window.travel.engine;
    script.onload=()=>resolve(window.Journey3D);script.onerror=()=>{pending=null;reject(Error('三维资源加载失败，请重新进入'))};
    document.head.appendChild(script);
  });
  return pending;
}
