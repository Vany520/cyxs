import {ready} from '../core/plates.mjs';
import {secondLook} from '../story/voices.mjs';
import {impression} from '../story/proofs.mjs';
import {description} from '../ui/diagrams.mjs';

const rowLimit=12,closing=/^[。，！？：；、…」”）》]/u,opening=/[“「（《]$/u;
function lineEnd(text){
  const count=Math.ceil(text.length/rowLimit),aim=Math.ceil(text.length/count);
  const min=Math.max(2,aim-3,text.length-(count-1)*rowLimit);
  let cut=aim;
  for(let i=min;i<=Math.min(rowLimit,aim+3);i++){
    if(closing.test(text[i])||opening.test(text[i-1]))continue;
    if(closing.test(text[i-1]))return i;
    if(i<=aim)cut=i;
  }
  return closing.test(text[cut])?cut+1:cut;
}
export function noteLines(text){
  const rows=[];
  while(text.length>rowLimit){
    const cut=lineEnd(text);
    rows.push(text.slice(0,cut));text=text.slice(cut);
  }
  return [...rows,text];
}

export function possessions({c,file,p}){
  const ids=c.finds.flatMap((_,i)=>file.found[i]>=0?[i]:[]);
  function priority(i){
    const f=c.finds[i];
    if(p?.item!==f.key)return 0;
    return p.reaction?.includes(f.fact)?2:1;
  }
  return ids.sort((a,b)=>priority(b)-priority(a));
}

export function originalInk(c,seat){
  const {kind,rows}=c.jig,row=rows[seat],{view,rule}=impression(c,seat);
  const marks={sort:()=>[...view].map(k=>row.trace[+k]).join(' · '),echo:()=>[...view].join(' · ')};
  const text=marks[kind]?.()??description(kind,row,view);
  return {kind,title:row.name,text,view,rule};
}
// 每席持有另一面需要的供样。只画原始墨迹，不把还原后的目标当作线索。
export function reading({c,file,other},index){
  if(!(file.found[index]>=0))return null;
  const row=c.jig.rows[other];
  if(c.field||!ready(file)||row.note.source!==index){
    return {sample:false,title:c.finds[index].name,text:secondLook(c,index)};
  }
  const {kind,title,text,view}=originalInk(c,other);
  return {sample:true,kind,title,text,view};
}
