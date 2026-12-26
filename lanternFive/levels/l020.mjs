const sites = [
  {key:'rack',name:'轮背的运苗架',seat:0,peer:'socket',at:[-5.5,-.35],focus:[-4.35,1.55,-2],range:6.25,pitch:.26},
  {key:'socket',name:'塔内的苗座',seat:1,peer:'rack',at:[-1.55,-.35],focus:[-2.25,1.27,-1.96],range:5.4,pitch:.57},
  {key:'basket',name:'石堤吊篮',seat:0,peer:'winch',at:[.1,-.35],focus:[1.13,3.05,-2],range:10.2,pitch:.22},
  {key:'winch',name:'塔内绞盘',seat:1,peer:'basket',at:[4.98,-.35],focus:[4.1,1.4,-2.04],range:5.3,pitch:.37},
];

const initial=()=>({height:'low',tested:false,bruise:'',tray:'rack',roundSea:false,open:false,
  sea:0,pool:-1,mark:'',pull:0,handle:'',aboard:false,top:false,upper:false,done:false,leaf:0});
const page=(text,clue,moves=[])=>({text,clue,moves});
const tiers={low:'下层',middle:'中层',high:'上层'};

function push(s){
  if(s.height==='low')return ['push','推出苗盘',{bruise:'stone'},'木架磕在石坎上，前轮弹了回来。'];
  if(s.height==='high')return ['push','推出苗盘',{bruise:'wind'},'叶尖被吹得蜷起来，水珠滚回叶心。'];
  return ['push','推出苗盘',{tray:'through',bruise:''},'苗盘穿过风口，底下传来两声轻响。'];
}

function rack(s){
  if(s.tray==='through')return page('木叉仍压着盘沿，底下两排铜齿已经竖起。','托齿与叉背之间有一道细缝。',[
    ['release','松开木叉',{tray:'teeth'},'铜齿咬住盘沿，木叉独自退了回来。'],
    ['back','拉回苗盘',{tray:'rack'},'铜齿倒伏下去，水珠还在。']]);
  if(s.tray!=='rack')return page('木叉空了，盘沿露在塔内。','叶尖的小水珠稳稳的。');
  const moves=Object.entries(tiers).filter(([key])=>key!==s.height).map(([id,name])=>
    [id,`移到${name}`,{height:id,bruise:''},`木叉在${name}停稳。`]);
  moves.push(['test','探出空叉',{tested:true},'最低的叉尖碰石，中段细根垂直，上头的草屑横飞。'],push(s));
  const wind=s.tested?'下沿有石粉，中段的根须没动，顶上挂着吹乱的草丝。':'一滴水在叶尖发颤。';
  return page(`苗盘在${tiers[s.height]}。${wind}`,'轮背有三道叉槽。最上头灌进来的风，把小穗都梳向一边。',moves);
}

function socket(s){
  const clue='朝海的蓝漆边是圆窝，朝池的绿漆边只容得下一道扁片。';
  if(s.open)return page('嫩叶立在槽里。绳闸敞开了。',clue);
  if(s.tray==='planted')return page('两只盘脚都落了底，压杆抵住绳闸。',clue,[
    ['brake','压下铜杆',{open:true},'闸齿退开，空篮歪歪地挂在石堤上。'],
    ['lift','抬起苗盘',{tray:'teeth'},'托齿重新吃住了重量。']]);
  if(s.tray!=='teeth')return page('塔口的托齿伸在半空。苗座下面压着一只绳闸。',clue);
  const plant=s.roundSea?['plant','按下苗盘',{tray:'planted'},'两只脚一齐落进窝里。']:
    ['plant','按下苗盘',{},'圆脚顶住窄槽，另一边跷起来了。'];
  return page(`圆脚朝${s.roundSea?'海':'池'}，另一头是扁脚。`,clue,[
    ['turn','掉转苗盘',{roundSea:!s.roundSea},'托齿托着苗盘转了半圈。'],plant]);
}

function board(s){
  const name=['board','踩上踏板'];
  if(s.sea!==s.pool)return [...name,{},'篮底是斜的，踏板只挂上了一边。'];
  if(s.sea!==0)return [...name,{},s.sea>0?'篮底比石坎高了一格。':'篮底沉在石坎下。'];
  return [...name,{aboard:true},'踏板两端一齐扣住了。怡怡进了吊篮。'];
}

const heightText=['低一格','齐平','高一格'];
function basket(s){
  if(s.top)return page(s.upper?'上瓣迎风张开，底下的花轴露出来了。':'两片花冠叠着，海风吹起最上面的一角。',
    '蓝漆这一片的边缘压在绿漆上。',s.upper?[]:[['upperPetal','推开临海瓣',{upper:true},'花瓣翻过檐口，露出半片海。']]);
  if(s.aboard)return page('护栏扣好了。两股绳都绷紧了。','双绳各自绕过塔尖的滑轮。',[
    ['exit','退回石堤',{aboard:false},'踏板搭回了堤岸。']]);
  const moves=[];
  if(!s.leaf)moves.push(['leaf','放一片落叶',{leaf:1},'一片落叶在篮口打转。']);
  if(!s.open)return page('两道闸销还穿在绳股里。','篮底的踏板要同时搭上两块平石。',moves);
  moves.push(['markSea','夹海侧绳',{mark:'sea'},'草茎穿过海侧绳股。'],
    ['markPool','夹池侧绳',{mark:'pool'},'草茎穿过池侧绳股。'],board(s));
  return page(`对着堤上的旧刻线，海侧绳结${heightText[s.sea+1]}，池侧绳结${heightText[s.pool+1]}。`,
    '堤上两圈旧痕一样高，绳股从这里一直穿到塔内。',moves);
}

function shortHandles(s){
  const moves=[];
  for(const [key,side,slack] of [['sea','海','slackSea'],['pool','池','slackPool']]){
    const pull=s.pull+1;
    moves.push([key,`收${side}侧短把`,{[key]:Math.min(1,s[key]+1),pull,handle:key},
      s[key]<1?'棘轮往里吃了一齿。':'碰到止挡，短把弹了回来。']);
    moves.push([slack,`松${side}侧短把`,{[key]:Math.max(-1,s[key]-1),pull,handle:slack},
      s[key]>-1?'绳子吐出一格。':'碰到止挡，短把弹了回来。']);
  }
  return moves;
}

function winch(s){
  if(s.top)return page('绞盘上有一道花形的锁槽。','靠池的花轴从下方接着这根长把。',[
    ['lowerPetal','旋开临池瓣',s.upper?{done:true}:{},s.upper?'花冠舒展开了。浅湾那边，一排木桩露出水面。':'上瓣压着花沿，绞盘只动了半寸。']]);
  const moves=s.open&&!s.aboard?shortHandles(s):[];
  if(s.leaf===1&&!s.aboard)moves.push(['catch','兜住落叶',{leaf:2},'叶子翻了个面，白生生的叶脉朝上。']);
  if(s.aboard)moves.push(['haul','摇长把',{top:true},'双绳一齐收紧，篮底在塔顶轻轻一顿。']);
  const grass=s.mark?`${s.mark==='pool'?'池':'海'}侧绳里夹着一截草茎。`:'';
  const text=s.aboard?'踏板扣上了，两只短把都锁住了。':s.open?'塔壁挡住了堤上的绳结。':'绳闸一动不动。';
  return page(text+grass,'短把各咬一根绳，长把连着两只卷筒。蓝漆靠海，绿漆靠池。',moves);
}

const stations={rack,socket,basket,winch};
function panel(s,key,seat){
  if(!sites.some(site=>site.key===key&&site.seat===seat))return page('隔着塔柱，只听得见风声。');
  if(s.done)return page('海风把一片小叶送到了回信的封套上。','外圈的灯光映在两片花瓣上，内芯还暗着。');
  return stations[key](s);
}
function inspect(s,key,seat){
  const {text,clue,moves}=panel(s,key,seat);
  return {text,clue,choices:moves.map(([id,label])=>[id,label])};
}
function apply(s,{key,seat,action}){
  const move=panel(s,key,seat).moves.find(([id])=>id===action);
  if(!move)return '';
  Object.assign(s,move[2]);
  return move[3];
}

export const level={id:20,title:'花冠下护苗',place:'风车水塔',size:[14,9],spawn:[[-1.1,1.45],[1.1,1.45]],
  blocks:[[-.35,-2.83,12.2,3.14]],sites,initial,inspect,apply};

export const route=[
  [0,'rack','test'],[0,'rack','middle'],[0,'rack','push'],[0,'rack','release'],
  [1,'socket','turn'],[1,'socket','plant'],[1,'socket','brake'],[0,'basket','markPool'],
  [1,'winch','pool'],[0,'basket','board'],[1,'winch','haul'],
  [0,'basket','upperPetal'],[1,'winch','lowerPetal']
];
