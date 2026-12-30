const contacts={west:3,middle:7,east:6},through=5,lit=7,home=2;
export const destinations=['码头','山顶','昨天','明天'];
export const switches=(lights,lever)=>lights^contacts[lever];
export const lamps=lights=>[1,2,4].map(bit=>lights&bit?'亮':'暗').join(' · ');
const handles=[['west','左柄'],['middle','中柄'],['east','右柄']];
// 三组触点可逆；按当前灯号还原独立杆位，联机和读档无需另存三只开关。
const leverStates=new Map([[lit,0]]);
for(const [i,[key]] of handles.entries()){
  for(const [state,bits] of [...leverStates])leverStates.set(switches(state,key),bits|(1<<i));
}
export const lowered=(lights,index)=>!!(leverStates.get(lights)&(1<<index));
const boards=[['turn','翻下一站'],['depart','敲发车铃']];
const initial=()=>({lights:lit,board:0,arrived:false});
function panel(s,key){
  const sign=destinations[s.board];
  if(s.arrived)return key==='car'?['邮袋落进车门。封口处竟然是我们的笔迹。',[['unseal','挑开封蜡']]]:
    ['汽笛响了两短一长。红车的侧门开了。',[]];
  const pages={
    signal:[`从左到右，${lamps(s.lights)}。左柄牵着左和中，右柄牵着中和右。`,handles],
    roll:[`站牌翻到「${sign}」。只有一只铃，敲下去就会试走这条线。`,boards],
    car:['车上没人。司机帽下压着一封回信，信角敲了两下玻璃。',[]],
    punch:['打孔钳下面压了两张票。空座那一张，比我们的票窄一指。',[]]
  };
  return pages[key];
}
function depart(s){
  if(s.lights!==through)return `车轮响了一下就停了。玻璃反光里，三盏灯是${lamps(s.lights)}。`;
  if(s.board!==home)return `轨道已经接通，可「${destinations[s.board]}」站退回了邮袋。看一眼收件戳。`;
  s.arrived=true;
  return '信号沿着高架一路点亮。邮袋滑进了红车的侧门。';
}
function apply(s,a){
  if(a==='depart')return depart(s);
  if(a==='turn'){
    s.board=(s.board+1)%destinations.length;
    return `翻出了「${destinations[s.board]}」。寄件和收件不是同一天。`;
  }
  if(a==='unseal'){
    s.file.ending=true;
    return '“给昨天的我们。要是天黑得太快……”信角空着两枚星印。';
  }
  s.lights=switches(s.lights,a);
  return `左中右：${lamps(s.lights)}。${a==='middle'?'中柄把三盏一起翻了个面。':'两盏灯同时换了明暗。'}`;
}
export const station={initial,panel,apply};
