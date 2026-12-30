// 本文件只供自动走查和含剧透的制作资料使用，绝不打进游戏。
export const titles=['空座的车票','水下的灯','风里少了一拍','第三道影子','最后一班邮差'];
const steps=(seat,key,actions)=>actions.split(' ').map(a=>[seat,key,a]);
export const paths=[null,
  [...steps(0,'signal','west middle east'),...steps(1,'roll','turn turn depart'),[0,'car','unseal']],
  [[1,'vent','prime'],[0,'gauge','adjust'],...steps(0,'tanks','ab bc ca bc ab bc ca'),
    [0,'gauge','clamp'],[1,'pool','haul']],
  [...steps(0,'vane','gust gust'),[0,'west','listen'],...steps(1,'east','soft firm rest soft answer listen'),
    ...steps(0,'west','soft soft firm rest answer'),[1,'receiver','release']],
  [...steps(0,'stage','slide slide flip'),...steps(1,'beam','pan pan depth'),
    [1,'hood','filter'],[1,'beam','fix'],[0,'lens','expose']],
  [...steps(0,'map','right up up right right down right up up'),[1,'bridge','pivot'],
    ...steps(1,'motor','wind wind wind run'),[0,'vault','retrieve']]
];
export const consent=[[0,null,'~sign0'],[1,null,'~sign0'],[0,null,'~post']];
export function supply(level,physical=true){
  const c=level.story;
  const take=[0,1,2,3].map(i=>[i%2,c.finds[i].key,`take${i}`]);
  const send=[0,1].map(seat=>physical?[seat,c.relays[seat].key,'relay']:
    [seat,null,`~send${c.jig.rows[1-seat].note.source}`]);
  return [...take,[1,null,'~make01'],[0,c.tool.key,'useKit'],...send];
}
export function walkthrough(level,physical=true){
  return [...supply(level,physical),...paths[level.id],...level.id===1?consent:[]];
}
export function play(level,state,[seat,key,action]){
  key??=level.anchors[seat];
  const allowed=level.inspect(state,key,seat).choices.some(([a])=>a===action);
  if(!allowed)throw Error(`${level.id} ${seat}/${key}/${action} 不可用`);
  return level.apply(state,{key,action,seat});
}
