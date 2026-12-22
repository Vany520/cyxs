import {level,num} from '../core/book.mjs';
import {$,online,icon,clock,selected} from './common.js';

const dialog=$('ranking');
let requestId=0;
function ranking(rows){
  const table=document.createElement('ol');
  for(const [i,{ms,names}] of rows.slice(0,10).entries()){
    const item=document.createElement('li'),rank=document.createElement('b');
    const pair=document.createElement('span'),time=document.createElement('time');
    rank.textContent=i+1;pair.textContent=names.join(' & ');time.textContent=clock(ms,true);
    item.append(rank,pair,time);table.append(item);
  }
  return table;
}
async function read(l){
  const id=++requestId,controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5800);
  const body=$('boardRows');body.textContent='正在查阅…';
  try{
    const response=await fetch('/board?id='+encodeURIComponent(l.id),{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw Error();
    const {rows}=await response.json();if(id!==requestId)return;
    if(!Array.isArray(rows))throw Error();
    body.replaceChildren(rows.length?ranking(rows):'还没有双人通关记录');
  }catch{
    if(id!==requestId)return;
    const retry=document.createElement('button');retry.textContent='榜单暂不可用，点击重试';
    retry.onclick=()=>read(l);body.replaceChildren(retry);
  }finally{clearTimeout(timer)}
}
function show(l){
  dialog.innerHTML=`<header><h2>${icon('trophy')} 单关榜</h2><button class="bare close" data-rank-close aria-label="关闭榜单">${icon('x')}</button></header>
    <strong>${num(l.index)}　${l.name}</strong><section id="boardRows" role="status"></section>`;
  dialog.querySelector('[data-rank-close]').onclick=hideBoard;
  dialog.showModal();dialog.scrollTop=0;read(l);
}
export function hideBoard(){if(dialog.open)dialog.close()}
export function rankings(current){
  if(!online)return;
  $('ranks').hidden=false;$('ranks').onclick=()=>show(selected());
  dialog.onclose=()=>{requestId++};
  document.addEventListener('click',e=>{
    const node=e.target.closest('button');if(!node)return;
    if(node.dataset.rank)show(level(+node.dataset.rank));
    if(node.dataset.do==='leaders')show(level(current()));
  });
}
