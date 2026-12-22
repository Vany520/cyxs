import {chapters,level,levels,num} from '../core/book.mjs';
import {$,button,frame,src,icon,profile,save,toast,write,panel} from './common.js';

export function picture(l){return src('scene'+num(l.index))||src(chapters[l.ch].art)||src('01')}
export function invite(v,i){
  if(v.memory&&!profile.memories.includes(v.s.id)){
    profile.memories.push(v.s.id);save();toast('已收入灯港手记 · '+level(v.s.id).name);
  }
  const hidden=v.memory||v.s.finishAt!=null||!!v.s.flight;
  $('quest').hidden=hidden;$('offer').hidden=hidden||v.offer==null;
  if($('offer').hidden)return;
  const sent=v.offer===i;
  write('invite',sent?'已邀请搭档':'搭档想拼张照片');
  $('offer').querySelector('[data-do=quest]').hidden=sent;
}
function tile(j,yours){
  const role=j%2?'月月':'怡怡',label=`${role} · 第 ${j+1} 片`;
  return `<button data-tile="${j}" ${yours?'':'disabled'} title="${label}" aria-label="${label}">
    <span style="background-position:${j%2*100}% ${Math.floor(j/2)*100}%"></span>
    <i>${icon(j%2?'moon':'sun')}</i><em>${yours?icon('rotate-ccw'):''}</em></button>`;
}
function assemble(l,v,i){
  const parts=v.side.tiles.map((_,j)=>tile(j,v.solo||j%2===i));
  const role=v.solo?'两人的拾光':i?'月月 · 右半幅':'怡怡 · 左半幅';
  frame('',`<div class="pieces" id="pieces">${parts.join('')}</div>
    <div class="stack"><h2>${l.name}</h2><strong>${role}</strong><small>拾光 · 主线已停表</small>
    <span id="pieceState" class="subtle" aria-live="polite"></span>
    <div class="row">${button('return',icon('arrow-left')+' 返回主线')}${button('rest',icon('pause'),'title="暂停" aria-label="暂停"')}</div></div>`,'mosaic');
  const board=$('pieces'),image=new Image();
  image.onload=()=>{
    const ratio=image.width/image.height,w=Math.max(1,ratio),h=Math.max(1,1/ratio);
    const offset=(span,b)=>100*(span-1+b)/(span*2-1);
    board.style.setProperty('--image',`url("${image.src}")`);
    board.querySelectorAll('span').forEach((el,j)=>{
      el.style.backgroundSize=`${200*w}% ${200*h}%`;
      el.style.backgroundPosition=`${offset(w,j%2)}% ${offset(h,Math.floor(j/2))}%`;
    });
  };
  const fallback=src(chapters[l.ch].art);
  image.onerror=()=>{
    if(!board.isConnected)return;
    if(image.src!==new URL(fallback,document.baseURI).href){image.src=fallback;return}
    const retry=document.createElement('button');retry.textContent='重试照片';
    retry.onclick=()=>{retry.remove();image.src=picture(l)};board.nextElementSibling.append(retry);
  };
  image.src=picture(l);
}
export function puzzle(v,i){
  if(!panel.open||!$('pieces'))assemble(level(v.s.id),v,i);
  const tiles=v.side.tiles;
  tiles.forEach((angle,j)=>{
    const part=$('pieces').children[j],spin=part.children[0];
    if(+part.dataset.angle===angle)return;
    const turns=part.dataset.angle==null?angle:+part.dataset.turns+((angle-part.dataset.angle+4)%4);
    part.dataset.turns=turns;part.dataset.angle=angle;spin.style.transform=`rotate(${turns*90}deg)`;
    if(!part.disabled)part.querySelector('em').innerHTML=icon(angle?'rotate-ccw':'check');
  });
  write('pieceState',`已拼合 ${tiles.filter(n=>!n).length} / 4`);
}
export function collection(index=0){
  const list=levels.filter(l=>profile.memories.includes(l.id)),l=list[index];
  const back=button('book0',icon('book-open'),'title="灯港手记"');
  const prev=button('collection',icon('chevron-left'),`title="上一张" data-page="${index-1}" ${index?'':'disabled'}`);
  const next=button('collection',icon('chevron-right'),`title="下一张" data-page="${index+1}" ${index+1<list.length?'':'disabled'}`);
  const body=l?`<img class="photo" src="${picture(l)}" data-memory="${l.id}" alt="${l.name}">
    <h3>${num(l.index)}　${l.name}</h3><p>${l.line}</p>`:'<p>还没有拼好的照片。</p>';
  frame(`拾光相簿　<small>${list.length} / ${levels.length}</small>`,`<div class="stack">${body}
    <div class="row">${back}${prev}<span>${l?index+1:0} / ${list.length}</span>${next}</div></div>`,'memory');
}
