import {zero,applyPlate,plateActions,solved,ready} from './plates.mjs';

const first=1,finale=50;
export const hasCoda=id=>id===first||id===finale;
export function openFile({jig}){
  return {found:[-1,-1,-1,-1],maker:-1,used:-1,shared:[false,false],stamps:[false,false],
    rows:jig.rows.map(row=>zero(jig.kind,row.trace)),ending:false,signed:[-1,-1],brace:false};
}
export function codaActions(id,file,seat){
  const choices=id===first?['按下我的星印']:['当面告诉你','写在信里'];
  const options=choices.flatMap((label,i)=>file.signed[seat]===i?[]:[[`~sign${i}`,label]]);
  if(file.signed.every(n=>n>=0))options.push(['~post',id===first?'投给昨天的我们':'把今天交给彼此']);
  return options;
}
export function codaText(id,signed){
  if(id===first)return '怡怡：“我还没有写地址。”月月把信封翻过来。背面画着一扇歪歪的拱窗。';
  const [a,b]=signed;
  if(!a&&!b)return '“我很怕你不来。”两个人同时说完，都愣住了。接着笑得连箱子都扶不稳。';
  if(a&&b)return '两封信交换了手。一个人在纸上画了码头，另一个画了对面的小屋。把纸拼起来，中间是条航线。';
  if(a)return '怡怡递过去一张折好的纸。月月还没拆开就说：“我想去看你。不是在这盏灯里，是真的坐船去。”';
  return '“别等我回来才写信。”怡怡说。月月把信放到她手上：“第一封，今天就到了。”';
}
function combinations(found){
  const pairs=[];
  for(const [i,owner] of found.entries()){
    if(owner<0)continue;
    for(let j=i+1;j<found.length;j++)if(found[j]>=0)pairs.push([`~make${i}${j}`,'试着组合']);
  }
  return pairs;
}
export function deskActions(c,{file,done},seat){
  if(done)return [];
  if(file.ending)return codaActions(c.id,file,seat);
  if(file.maker<0)return combinations(file.found);
  return plateActions(c,file,seat);
}
function join(c,file,{seat,action}){
  if(action==='~make01'){
    file.maker=seat;
    return `做成了「${c.tool.name}」。${c.finds[0].name}和${c.finds[1].name}正好合在一起。`;
  }
  const [a,b]=action.slice(-2).split('').map(i=>c.finds[+i].name);
  return `「${a}」和「${b}」之间没有合适的接点。都还完好。`;
}
function sign(c,s,{seat,action}){
  if(action==='~post'){
    s.done=true;s.file.ending=false;
    return codaText(c.id,s.file.signed);
  }
  s.file.signed[seat]=+action.at(-1);
  if(c.id===first)return '一颗小小的星，印在了信角。';
  return s.file.signed[seat]?'把今天的话折进了信。':'这回，想亲口说。';
}
export function useDesk(c,s,move){
  if(s.file.ending)return sign(c,s,move);
  if(s.file.maker<0)return join(c,s.file,move);
  return applyPlate(c,s.file,move);
}
export function fieldActions(c,file,key){
  const found=c.finds.flatMap((f,i)=>f.key===key&&file.found[i]<0?[[`take${i}`,f.verb]]:[]);
  if(file.maker>=0&&file.used<0){
    const t=c.tool;
    found.push(['useKit',key===t.key?`${t.name} · ${t.verb}`:`试用${t.name}`]);
  }
  return found;
}
export function discover(c,file,{seat,key,action}){
  if(action==='useKit'){
    if(c.tool.key!==key)return `这里用不上${c.tool.name}。${c.finds[0].fact}`;
    file.used=seat;
    return c.tool.effect;
  }
  const i=+action.at(-1);file.found[i]=seat;
  return `${c.finds[i].name} · ${c.finds[i].fact}`;
}
export function obstacle(c,file){
  if(solved(file))return '';
  if(ready(file))return `${c.lock.reason}两份印样已经能在手账里合看了。`;
  if(file.used>=0)return `${c.lock.reason}还有一部分痕迹没有找到。`;
  if(file.maker>=0)return `${c.lock.reason}手里的${c.tool.name}还没派上用处。`;
  return `${c.lock.reason}手账里能比对刚才找到的东西。`;
}
