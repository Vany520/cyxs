import {scene,pair} from '../core/format.mjs';
import {dial,steps,balance,switches,tune,course,rings,weight,unfold} from '../core/devices.mjs';
import {fork,carryOver,circuit,water} from '../core/choices.mjs';

const home=(meta,rounds,event,line,ground='slate')=>scene(meta,rounds,{event,line,ground,goal:'走向灯港',plane:'echo'});
const pools=fork('停靠码头',[
  ['低池','石阶露出水面','wet'],['中池','两岸都够不到'],['高池','浮台停在高位','raft']
],'选择一处保留气室的码头');
const rope=fork('剩余绳长',[
  ['长绕','沿屋脊 · 留一段','rope'],['三绕','绳头太短'],['短接','越过塔楼 · 留三段','dash']
],'留够一段供卷轴用');
const balanceOrder=fork('先升起哪一侧',[
  ['港灯','卸灯后升桥','ride'],['吊桥','过桥后运灯','gear'],['一起','两头都偏重']
],'暂存一件货');
const island=fork('岛上的镜背',[
  ['东岛','港口在左 · 过光桥','beam'],['中岛','镜背没有阴影'],['西岛','绕开浓雾 · 过浮台','raft']
],'寻找有投影的岛');
const dock=carryOver(1,[rings([2,3],4,'低池停靠'),null,rings([3,1],4,'高池停靠')]);
const gate=carryOver(1,[circuit(11,4,4,'低池换闸'),null,circuit(4,10,4,'高池换闸')]);
const spare=carryOver(0,[balance(1,4,'长绕余一'),null,balance(3,4,'短接余三')]);
const coil=carryOver(0,[rings([1,4],5,'单圈收绳'),null,rings([3,2],5,'三圈收绳')]);
const freight=carryOver(0,[balance(5,2,'已卸港灯'),balance(1,4,'吊桥升起')]);
const unload=order=>steps(['左仓','中台','卸货口','右仓'],order);
const order=carryOver(0,[unload([1,3,0,2]),unload([0,1,3,2])]);
const fog=carryOver(1,[rings([4,2],5,'东岛雾线'),null,rings([1,3],5,'西岛雾线')]);
export const homeward=[
  home([91,'homeward-pigeon','回信落在屋顶','诱导',3],[
    pair([1,['jump','rope'],.214,2.411,.487,7.539],
      ['bell','挂起星铃','star',tune(['一声','两声','停'],[0,2,1],'引回信鸽')],
      ['tray','撒纸屑引信鸽','letter',steps(['屋脊','岔架','落脚架'],[0,1,2])])
  ],'pigeon','回信先到了。信鸽嘴里衔着一根我熟悉的绳子，另一头通向阁楼。','tile'),
  home([92,'reverse-galaxy','倒着流的银河','引流',4],[
    pair([0,['raft','wet'],-.813,2.691,.338,7.621],
      ['sluice','截住银河上游',null,water([3,5],4,'留出气室')],['valve','选一池蓄水',null,pools]),
    pair([1,['stairs','beam'],1.112,2.253,.747,7.196],
      ['bolt','固定码头高度','pin',dock],['sluice','换向开闸',null,gate])
  ],'reverseTide','星光沿着水渠倒着流，把我送回了熟悉的码头。岸边的木桩还在。','stars'),
  home([93,'lightline','灯绳穿过城','牵引',4],[
    pair([1,'rope',1.416,2.512,.527,7.872],
      ['spool','选长绕或短接','hook',rope],['winch','绕着屋脊架绳',null,steps(['高檐','钟塔','屋脊','檐口'],[3,1,0,2])]),
    pair([0,['gear','beam'],-1.706,2.835,.557,7.211],
      ['winch','把绳头送到对岸',null,spare],['spool','收起卷轴升城门',null,coil])
  ],'skyline','一根灯绳穿过半座城。每经过一户人家，窗子里就多一盏灯。','tile'),
  home([94,'familiar-arch','哪一扇是家','照明',3],[
    pair([0,['stairs','beam'],-.393,2.471,.682,6.96],
      ['shutter','遮住反光窗',null,switches(['圆窗','方窗','拱窗','天窗'],11,'遮去杂光')],
      ['lamp','点亮窗内小灯','lamp',dial(['倒影','无窗棂','木梯'],2,'窗棂影子')])
  ],'archWindow','有一扇窗的窗棂缺了一小角。我小时候在上面刻过一颗星。','desk'),
  home([95,'opposite-scales','两岸的天平','配重',5],[
    pair([1,['stairs','ride'],1.157,2.331,.735,7.614],
      ['scale','决定先运灯还是先升桥',null,balanceOrder],['scale','把小配重放到指定端','bag',weight([1,3,5,7],9,'左端预重')]),
    pair([0,['ride','gear'],-1.812,2.922,.593,7.792],
      ['tray','安排第二程','lamp',freight],['cart','卸下暂存的货','case',order]),
    pair([0,['fold','stairs'],.481,2.217,.491,6.882],
      ['lever','托起回程台',null,circuit(13,5,4,'联动相邻台')],['bolt','锁住空秤','pin'])
  ],'balanceBridge','卸下最后一件货物，你那边的回程台才慢慢升到了和我一样高的地方。','stars'),
  home([96,'one-address','寄向同一处','分流',4],[
    pair([0,['gear','fold'],-1.261,2.691,.352,7.483],
      ['track','给两股信流各留一轨',null,circuit(12,5,4,'联动相邻轨')],
      ['slot','合并同向信袋','bag',course(['暂扣','东轨','西轨','拱窗'],[0,1,2,3],'交汇处')]),
    pair([1,['beam','floor'],1.435,2.58,.391,7.118],
      ['bolt','接回门栓','key',dial(['斜向','倒转','正放'],2,'门闩方向')],['track','把回轨让空',null,rings([3,2],4,'并线纹')])
  ],'mailMerge','两股信流汇进同一个信箱。信封上，收件人的名字并排写着。'),
  home([97,'folded-constellation','星图的折痕','折叠',4],[
    pair([1,['shade','fold'],1.293,2.318,.264,6.769],
      ['paper','顺折痕压出凹槽','map',steps(['凹口','内折','边缘','谷底'],[2,1,3,0])],
      ['chart','把半图折成山脊','map',unfold([2,0,3,1],'挡风折痕')]),
    pair([0,['stairs','beam'],-.764,2.991,.472,7.709],
      ['track','让星珠滑入定位孔','star',rings([3,1],4,'珠路断口')],['bolt','压牢山脊末端','pin'])
  ],'mapFold','你那半张折成山，我这半张压成河。两边的星珠停在了同一个点上。','book'),
  home([98,'last-night-crossing','最后一段夜航','导光',5],[
    pair([0,['beam','stairs'],-1.371,2.515,.438,7.937],
      ['prism','标出两座安全岛','torch',circuit(13,10,4,'联动相邻镜')],['mirror','选择带影子的岛',null,island]),
    pair([1,['rope','dash'],1.793,3.152,.524,8.354],
      ['lamp','借岛光照回另一岸',null,steps(['近镜','塔影','雾沿','远镜'],[1,0,2,3])],
      ['mirror','转远镜，照出绕行道',null,fog]),
    pair([0,['beam','beam'],-.687,2.304,.216,7.73],
      ['lamp','点亮彼岸的终点','lamp',tune(['近','远','合'],[0,1,0,2],'航标回路')],['signal','把终点光引回来'])
  ],'islands','海面最后一片雾散开了。灯港的拱窗就在前面，只差一点点。','stars')
];
