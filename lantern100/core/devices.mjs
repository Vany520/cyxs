import {forkView,circuitView,waterView} from './choices.mjs';
// 离散机构共用撤销与预览。每一步的按钮都关联场景实际变化，不以计时或听觉判定。
export const dial=(names,target,label='转向')=>({kind:'dial',names,target,label});
export const weight=(weights,target,label='配平')=>({kind:'weight',weights,target,label});
export const tune=(notes,pattern,label='接句')=>({kind:'tune',notes,pattern,label});
export const duet=(notes,patterns,label)=>({kind:'duet',notes,patterns,label});
export const switches=(names,bits,label='接通')=>({kind:'switch',names,bits,label});
export const course=(lanes,route,label='引流')=>({kind:'course',lanes,route,label});
export const steps=(lanes,route,label='脚印')=>({kind:'steps',lanes,route,label});
export const rings=(target,count,label='对齐')=>({kind:'rings',target,count,label});
export const balance=(start,goal,label='转移')=>({kind:'balance',start,goal,label});
export const unfold=(order,label='展开')=>({kind:'fold',order,label});
export const device=()=>({moves:[],error:false});
export const choices=['one','two','three','four'];
const offsets=['左端','右端'];
const sum=list=>list.reduce((a,b)=>a+b,0);
const mask=moves=>moves.reduce((m,x)=>m^(1<<x),0);
function dialView(p,moves){
  const n=p.names.length,pos=(sum(moves.map(x=>x===0?-1:1))%n+n)%n;
  return {labels:['左转','右转'],text:`${p.names[pos]} → ${p.names[p.target]}`,pos,ok:pos===p.target};
}
function weightView(p,moves){
  const bits=mask(moves),pos=sum(p.weights.filter((_,i)=>bits&(1<<i)));
  return {labels:p.weights.map(v=>`${v}`),bits,pos,text:`${pos} / ${p.target} 格`,ok:pos===p.target};
}
function switchView(p,moves){
  const bits=mask(moves),need=p.names.filter((_,i)=>p.bits&(1<<i)).join('、');
  return {labels:p.names,bits,pos:bits,text:`接通 ${need}`,ok:bits===p.bits};
}
function sequenceView(p,moves){
  const route=p.pattern??p.route,labels=p.notes??p.lanes;
  const next=route.map((x,i)=>i<moves.length?'✓':labels[x]).join(' · ');
  return {labels,pos:moves.at(-1)??-1,text:next,ok:moves.length===route.length,expected:route[moves.length]};
}
function duetView(p,moves){
  const options=p.patterns.filter(row=>moves.every((v,i)=>row[i]===v));
  const allowed=options.map(row=>row[moves.length]).filter(Number.isInteger);
  const pos=p.patterns.findIndex(row=>row.length===moves.length&&options.includes(row));
  const line=row=>row.map((n,j)=>j<moves.length?'✓':p.notes[n]).join('');
  const bits=moves.length?1<<moves.at(-1):0;
  return {pos,allowed,text:options.map(line).join(' / '),ok:pos>=0,labels:p.notes,bits};
}
function foldView(p,moves){
  const folds=['左角','右角','上沿','下沿'];
  return sequenceView({notes:folds,pattern:p.order},moves);
}
function ringView(p,moves){
  const rot=[0,0];
  for(const j of moves){if(j!==1)rot[0]++;if(j!==0)rot[1]++}
  const [a,b]=rot.map(n=>n%p.count),[x,y]=p.target;
  return {labels:['内环','外环','联动'],pos:a,outer:b,text:`内 ${a} → ${x}　外 ${b} → ${y}`,ok:a===x&&b===y};
}
function balanceView(p,moves){
  const pos=p.start+sum(moves.map(x=>x?-1:1));
  return {labels:offsets,pos,text:`${pos} : ${6-pos} → ${p.goal} : ${6-p.goal}`,ok:pos===p.goal};
}
const views={dial:dialView,weight:weightView,switch:switchView,tune:sequenceView,duet:duetView,course:sequenceView,
  fold:foldView,steps:sequenceView,rings:ringView,balance:balanceView,fork:forkView,circuit:circuitView,water:waterView};
export function preview(p,d){
  const view=views[p.kind](p,d.moves);
  return {...view,label:p.label,undo:d.moves.length>0,error:d.error};
}
export function adjust(p,d,cmd){
  if(cmd==='undo'){d.moves.pop();d.error=false;return 'adjust'}
  const before=preview(p,d),index=choices.indexOf(cmd);
  if(cmd==='call'){
    d.error=!before.ok;return before.ok?'lock':'miss';
  }
  if(index<0||index>=before.labels.length||d.moves.length>=36)return 'none';
  if(before.allowed&&!before.allowed.includes(index)){
    if(before.ok)return 'none';
    d.error=true;return 'miss';
  }
  if(before.expected!=null&&index!==before.expected){d.error=true;return 'miss'}
  if(before.expected==null&&before.ok&&['course','steps','tune','fold'].includes(p.kind))return 'none';
  const next=preview(p,{moves:[...d.moves,index]});
  if(p.kind==='balance'&&(next.pos<0||next.pos>6))return 'miss';
  d.moves.push(index);d.error=false;return 'adjust';
}

// 给测试及按需提示共用的有限状态搜索；不会直接修改运行中的机关。
export function solution(p,d){
  const queue=[[]],seen=new Set();
  for(const path of queue){
    const test={moves:[...d.moves,...path]},v=preview(p,test);
    if(v.ok)return [...path.map(i=>choices[i]),'call'];
    const key=v.allowed?path.join('.'): [v.pos,v.bits,v.outer,v.expected==null?0:path.length].join('/');
    if(seen.has(key))continue;seen.add(key);
    v.labels.forEach((_,i)=>{
      const copy={moves:test.moves.slice()};
      if(adjust(p,copy,choices[i])==='adjust')queue.push([...path,i]);
    });
  }
  return ['undo'];
}
