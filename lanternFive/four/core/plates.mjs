const sheets={print:'011',path:'',sort:'',load:'',echo:''};
const weights=['·','左','右'];
const arrows={left:'左',right:'右',up:'上',down:'下'};
const beats={soft:'轻',hard:'重',rest:'歇'};
const gridEnd=2,quarterTurns=4;
export const zero=(kind,trace)=>kind==='load'?weights[0].repeat(trace.length):sheets[kind];
export const solved=file=>file.stamps.every(Boolean);
export const ready=file=>file.used>=0&&file.found.every(seat=>seat>=0);
export const values=sequence=>Array.from(sequence,(_,i)=>2**i);
export const targetOf=(kind,row)=>kind==='sort'?row.trace.map((_,i)=>i).join(''):row.trace;
export function totals(sequence){
  const mass=values(sequence);
  return weights.slice(1).map(side=>mass.reduce((n,k,i)=>n+(sequence[i]===side?k:0),0));
}
export function route(sequence){
  let x=1,y=1;
  const points=[[x,y]];
  for(const dir of sequence){
    x+=Number(dir==='右')-Number(dir==='左');y+=Number(dir==='下')-Number(dir==='上');
    points.push([x,y]);
  }
  return points;
}
function validStep(point,dir){
  const [x,y]=point;
  return {left:x>0,right:x<gridEnd,up:y>0,down:y<gridEnd}[dir];
}
function slide(sequence,d){
  const [turn,x,y]=[...sequence].map(Number);
  if(d==='spin')return `${(turn+1)%quarterTurns}${x}${y}`;
  const [dx,dy]=route(arrows[d]).at(-1);
  return `${turn}${x+dx-1}${y+dy-1}`;
}
function shift(sequence,index){
  const copy=[...sequence],next=(weights.indexOf(copy[index])+1)%weights.length;
  copy[index]=weights[next];return copy.join('');
}
const stepOptions=p=>Object.keys(arrows).filter(d=>validStep(p,d));
function controls(kind,trace,sequence){
  if(kind==='print')return ['spin',...stepOptions([+sequence[1],+sequence[2]])];
  if(kind==='load')return Array.from(trace,(_,i)=>`weight${i}`);
  if(sequence.length>=trace.length)return [];
  if(kind==='path')return stepOptions(route(sequence).at(-1));
  if(kind==='echo')return Object.keys(beats);
  return trace.flatMap((_,i)=>sequence.includes(String(i))?[]:[`piece${i}`]);
}
function append(kind,sequence,d){
  if(kind==='print')return slide(sequence,d);
  if(kind==='load')return shift(sequence,+d.at(-1));
  if(kind==='sort')return sequence+d.at(-1);
  return sequence+(kind==='echo'?beats[d]:arrows[d]);
}
export function plateActions({jig},file,seat){
  if(!ready(file)||solved(file))return [];
  const {kind,rows}=jig,trace=rows[seat].trace,sequence=file.rows[seat];
  const names=file.shared[seat]?[]:['send2','send3'];
  if(!file.stamps[seat]){
    names.push(...controls(kind,trace,sequence),'press','clear');
    if(sequence&&!['print','load'].includes(kind))names.push('back');
  }
  return names.map(name=>[`~${name}`,name]);
}
function mismatch(kind,row,sequence){
  if(sequence.length<row.trace.length)return '还有一段空白，印子没有压全。';
  if(kind==='print')return row.trace[0]===sequence[0]?'角度对了，但两层印子还错着位置。':'削角还没有落到原物的方向，边上露着两道影。';
  if(kind==='load'){
    if(sequence.includes(weights[0]))return '还有砝码留在案上。';
    return totals(sequence)[0]>totals(row.trace)[0]?'左盘低过旧刻线。':'右盘低过旧刻线。';
  }
  const target=targetOf(kind,row),diff=[...sequence].findIndex((v,i)=>target[i]!==v)+1;
  return {path:`从第 ${diff} 步起，笔尖离开了原来的槽。`,sort:`第 ${diff} 片边沿没和原来的断口对上。`,
    echo:`第 ${diff} 拍，还没有还原当时的声音。`}[kind];
}
function exchange({jig,finds},file,{seat,action}){
  const row=jig.rows[1-seat],index=Number(action.at(-1)),f=finds[index];
  if(index!==row.note.source)return `「${f.name}」没法解释这件事。${f.fact}`;
  file.shared[seat]=true;
  return `已把「${f.name}」和「${row.name}」递到另一边。`;
}
export function applyPlate(c,file,{seat,action}){
  const {jig}=c;
  const d=action.slice(1),{kind,rows}=jig,row=rows[seat],sequence=file.rows[seat];
  if(d==='send2'||d==='send3')return exchange(c,file,{seat,action});
  if(d==='press'){
    if(!file.shared[1-seat])return '背面还是空的。等另一边把物证递过来，才有底样可比。';
    if(sequence!==targetOf(kind,row))return mismatch(kind,row,sequence);
    file.stamps[seat]=true;
    // 同时落印时，两种先后次序都要得到相同的个人反馈。合印结论由双方的手账呈现。
    return `「${row.name}」已复原。`;
  }
  if(d==='clear')file.rows[seat]=zero(kind,row.trace);
  else if(d==='back')file.rows[seat]=sequence.slice(0,-1);
  else file.rows[seat]=append(kind,sequence,d);
  return '';
}
