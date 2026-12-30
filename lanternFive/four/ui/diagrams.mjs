import {route,totals,values,targetOf} from '../core/plates.mjs';

const box=body=>`<svg class="inkTrace" aria-hidden="true" viewBox="0 0 236 160">${body}</svg>`;
const point=([x,y],side=52)=>`${118+(x-1)*side},${80+(y-1)*side}`;
function grid(size){
  const dots=[];
  const distance=size===3?52:28,mid=(size-1)/2;
  for(let i=0;i<size;i++)for(let j=0;j<size;j++){
    dots.push(`<circle cx="${118+(i-mid)*distance}" cy="${80+(j-mid)*distance}" r="${size===3?5:2}"/>`);
  }
  return `<g fill="currentColor" opacity=".23">${dots.join('')}</g>`;
}
function printShape(value,ghost){
  const [r,x,y]=Array.from(value,Number);
  return `<g transform="translate(${point([x,y],28)}) rotate(${r*90})" class="${ghost?'ghost':'onTop'}">
    <path d="M-32 23V-18L-17 -33H24L33 -24V23Q33 32 24 32H-24Q-32 32 -32 23Z" stroke-width="2" fill="none"/>
    <path d="M-13 -11V12H17V-12M-20 -18H-5M-12 -25V-11" fill="none" stroke-linejoin="round" stroke-width="3"/>
    <circle cx="17" cy="-13" r="5"/><path d="M-13 5L-10 11 -3 12 -8 17 -7 23 -13 20 -19 23 -18 17 -23 12 -16 11Z"/>
    <path d="M-30 -18H-17V-31" fill="none"/></g>`;
}
function course(value,ghost){
  const pts=route(value),dots=pts.map(p=>point(p));
  const labels=dots.map((xy,i)=>{
    const circle=`<circle r="${i===0?9:8}"/>`;
    const text=`<text x="0" y="4" text-anchor="middle" font-size="11" font-weight="bold" stroke="none" fill="white">${i||'起'}</text>`;
    return `<g transform="translate(${xy})">${circle}${text}</g>`;
  });
  return `<g class="${ghost?'ghost':'onTop'}"><polyline points="${dots.join(' ')}" stroke-linejoin="round" stroke-width="4" fill="none"/>${ghost?'':labels.join('')}</g>`;
}
function loads(value){
  const [a,b]=totals(value),tilt=Math.max(-12,Math.min(12,(a-b)*2));
  const pans=[a,b].map((n,i)=>`<g transform="translate(${i?188:48} ${65+(i?-tilt:tilt)})">
    <path d="M-33 35 0 -17 33 35" stroke="currentColor" fill="none" stroke-width="1.5"/>
    <path d="M-35 35H35Q30 52 0 52T-35 35Z" fill="#d39443"/><text y="29" text-anchor="middle" fill="currentColor" font-size="24" font-weight="bold">${n}</text></g>`);
  return box(`<g fill="currentColor"><path d="M110 136L115 49H121L126 136L142 139V144H94V139Z"/>
    <path d="M45 ${48+tilt}L191 ${48-tilt}" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
    <circle cx="118" cy="48" r="9" fill="#f3ba61" stroke="currentColor" stroke-width="3"/>
    <text x="48" y="22" text-anchor="middle" font-size="13">左盘</text><text x="188" y="22" text-anchor="middle" font-size="13">右盘</text></g>${pans.join('')}`);
}
function cells(kind,trace,value){
  const sequence=Array.from(trace,(_,i)=>value[i]??'');
  const cards=sequence.map((el,i)=>{
    const mark=kind==='sort'&&el!==''?trace[+el]:el;
    return `<span data-sound="${el}"><small>${i+1}</small>${mark||'·'}</span>`;
  });
  return `<div class="tokens ${kind}">${cards.join('')}</div>`;
}
export function diagram(kind,row,value,preview=''){
  if(kind==='load')return loads(value);
  if(kind==='sort'||kind==='echo')return cells(kind,row.trace,value);
  const layer=kind==='print'?printShape:course;
  return box(grid(kind==='path'?3:5)+(preview?layer(preview,true):'')+layer(value,false));
}
export function description(kind,row,value){
  if(kind==='print'){
    const [turn,x,y]=[...value].map(Number);
    return `${['左','中','右'][x]}列 · ${['上','中','下'][y]}行 · 削角朝${['左上','右上','右下','左下'][turn]}`;
  }
  if(kind==='load'){
    const [left,right]=totals(value);return `左 ${left} · 右 ${right}`;
  }
  if(kind==='path')return value||'从中间起笔';
  return kind==='echo'?'从左到右 · 深痕重，浅痕轻':'自左至右的印痕';
}
export function solution(kind,row){
  if(kind==='sort')return row.trace.join('、');
  if(kind==='load')return values(row.trace).map((weight,i)=>`${weight} 放${row.trace[i]}`).join('，');
  if(kind==='echo')return [...row.trace].join('、');
  return description(kind,row,targetOf(kind,row));
}
