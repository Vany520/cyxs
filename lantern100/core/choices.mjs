// 分岔可以有不止一种解；搭档收到的路线和操作台取决于已确认的选择。
export const fork=(label,options,clue)=>({kind:'fork',label,clue,options:options.map(
  ([name,hint,road=null])=>({name,hint,road}))});
export const reply=(fallback,...options)=>({kind:'reply',fallback,options});
export const carryOver=(from,options)=>({...reply(null,...options),from});
export const circuit=(start,goal,count,label)=>({kind:'circuit',start,goal,count,label});
export const water=(capacity,goal,label)=>({kind:'water',capacity,goal,label});

export function partner(s,k,i){return s.places.find(v=>v.stage===k&&v.i!==i)}
export function respond(p,s,k,i){
  if(p?.kind!=='reply')return p;
  const source=p.from==null?partner(s,k,i):s.places.find(v=>v.stage===k-1&&v.i===p.from);
  const choice=source?.choice;
  return p.options[choice]??p.fallback;
}
export function forkView(p,moves){
  const pos=moves.at(-1)??-1,selection=p.options[pos];
  return {pos,labels:p.options.map(v=>v.name),text:selection?.hint??p.clue,bits:pos<0?0:1<<pos,
    road:selection?.road,ok:!!selection?.road};
}
function lights(bits,count){return Array.from({length:count},(_,i)=>bits&(1<<i)?'●':'○').join(' ')}
export function circuitView(p,moves){
  const n=p.count,all=(1<<n)-1;
  const bits=moves.reduce((value,i)=>value^((7<<i>>1)&all),p.start);
  const labels=Array.from({length:n},(_,i)=>String(i+1));
  return {pos:bits,bits,labels,text:`${lights(bits,n)} → ${lights(p.goal,n)}`,ok:bits===p.goal};
}
function pour(volumes,capacity,i){
  const a=i%2,b=1-a,space=capacity[b]-volumes[b],transfer=Math.min(volumes[a],space);
  if(i<2){volumes[a]-=transfer;volumes[b]+=transfer}
  else volumes[a]=volumes[a]===capacity[a]?0:capacity[a];
}
export function waterView(p,moves){
  const v=[0,0];for(const i of moves)pour(v,p.capacity,i);
  const [x,y]=v,[a,b]=p.capacity;
  return {pos:x,outer:y,labels:['左→右','右→左',x===a?'排左':'灌左',y===b?'排右':'灌右'],
    text:`${x}/${a}　${y}/${b}　右槽需 ${p.goal}`,ok:y===p.goal};
}
