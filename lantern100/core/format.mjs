export const chapters=[
  ['灯港阁楼','拱窗下的约定','001','那盏港灯一直没亮。我们说好，要在明天之前寄出一封信。'],
  ['雨后花园','空出枕边的位置','016','雨刚停，路过花房的小屋。你说，被角要给它留一个位置。'],
  ['贝壳浅湾','鞋里的沙','024','鞋里的沙抖不干净。你在浪边画了一条河，我在尽头等你。'],
  ['发条游园会','我在这边接你','038','一张两人票换了一整个傍晚。摩天轮又升起来了。'],
  ['风吹晒台','把鲨鱼晒得暖暖的','046','晒过的棉花有太阳的味道。晚风把楼与楼之间的线拉直。'],
  ['七声音廊','你弹前半句','054','一架旧钢琴，只有一半的键出声。你坐到了另一边。'],
  ['风暴邮路','寄给明天的信','068','暴雨封了邮路。你把旧地图摊开，说我们在海边挖过这样的沟。'],
  ['午夜列车','没来得及说的话','079','末班车朝两个方向开。敲两下窗，第二下轻一点，是我们的暗号。'],
  ['星海两岸','看不见你，路还在变','084','没有人答话，脚下却多了一块石头。你在另一岸。'],
  ['灯港归航','同一扇窗','100','星图的两半都指向那扇拱窗。第一声琴音还在等它的下一句。']
].map(([name,title,art,story],ch)=>({name,title,art,story,ch}));
export const num=n=>String(n).padStart(3,'0');
export const side=i=>i?1:-1;
export const seats=[0,1];
export const paths={
  floor:'沿路前行',stairs:'沿台阶上行',beam:'沿光带走',rope:'顺着绳桥走',
  jump:'跃过缺口',sail:'乘风滑翔',bounce:'踩弹板起跳',raft:'乘浮台渡过',
  ride:'登上缆车',key:'循琴键前进',spin:'空中接力',dash:'冲刺穿环',fold:'踏上折面',
  flower:'沿花瓣走',wet:'趁水位降低通过',gear:'踏过齿轮',shade:'穿过背风带'
};
export const items={
  pig:'小猪玩偶',shark:'鲨鱼玩偶',shell:'贝壳',hook:'绳钩',bag:'星砂袋',lamp:'港灯',
  letter:'信封',umbrella:'雨伞',pillow:'枕头',shovel:'沙铲',peg:'衣夹',plane:'纸飞机',
  key:'发条钥匙',bucket:'沙桶',torch:'手电筒',leaf:'荷叶',pin:'图钉',star:'星屑',
  ball:'线团',flag:'信号旗',seed:'花苗',map:'半张星图',case:'灯箱',pole:'撑杆',
  ticket:'车票',cork:'瓶塞',basket:'吊篮',book:'书本',berry:'草莓',note:'音筒',kite:'风筝'
};

// 每一行是实体操作台。先手留在本岸，搭档通过后从另一侧接回；2 表示任选先手。
export function pair([lead,path,shift=0,span=2.55,rise=.32,length=6.2],left,right){
  const tasks=[left,right].map(([prop,title,item=null,puzzle=null,effect='open'])=>({prop,title,item,puzzle,effect}));
  const trail=Array.isArray(path)?path:[path,path];
  return {lead,trail,shift,span,rise,length,tasks};
}
export function scene([index,id,name,kind,rank],rounds,opts={}){
  const ch=Math.floor((index-1)/10),chapter=chapters[ch];
  const {event='',ground='',line=chapter.story,goal='点亮港灯',plane='together'}=opts;
  return {index,id,name,kind,rank,ch,event,plane,ground,line,goal,rounds};
}
