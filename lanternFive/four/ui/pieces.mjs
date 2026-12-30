import {icon} from '../../../lanternBox/ui/ink.mjs';
import {byId,roles} from '../core/session.mjs';
import {portrait} from '../../ui/images.mjs';
import {ready,solved} from '../core/plates.mjs';

export const safe=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const badge=seat=>`<span class="who row">${portrait(seat)}${roles[seat]}</span>`;
export function context({world:w,seat,mode}){
  const id=w.current,s=w.states[id],level=byId(id),c=level.story,file=s.file;
  const p=w.players[seat],site=level.sites.find(t=>t.key===p.item);
  const other=1-seat,online=w.online,open=['solo','playing'].includes(mode);
  return {w,s,id,level,c,seat,file,p,site,mode,other,online,open};
}
export const simple=(act,title,shape)=>`<button class="simple" data-act="${act}" title="${title}" aria-label="${title}">${icon(shape)}</button>`;
export const cmd=(act,label,shape,cls='')=>`<button class="choice ${cls}" data-act="${act}">${shape?icon(shape):''}${label}</button>`;
export const count=file=>file.found.filter(n=>n>=0).length;
export function notebookTab({file,s}){
  if(s.done)return 'story';
  if(file.ending)return 'letter';
  if(solved(file))return 'story';
  if(ready(file))return 'press';
  return count(file)?'bag':'story';
}
export function bookName({file,s,c}){
  if(s.done)return '回看真相';
  if(file.ending)return '两个人的回信';
  if(solved(file))return '重读推断';
  if(ready(file))return c?.field?'两人对证':'合看印迹';
  if(count(file)===file.found.length)return file.maker<0?'比对随身物':'随身器具';
  return `调查手账 · ${count(file)}/4`;
}
export function keepFocus(root,paint){
  const b=document.activeElement;
  const previous=b&&root.contains(b)&&b.tagName==='BUTTON'?b:null;
  const id=previous?.id,attrs=Object.entries(previous?.dataset||{});
  paint();
  if(!previous||(!id&&!attrs.length))return;
  const same=n=>id?id===n.id:attrs.every(([k,v])=>['rev','epoch'].includes(k)||n.dataset[k]===v);
  Array.from(root.querySelectorAll('button')).find(same)?.focus({preventScroll:true});
}
