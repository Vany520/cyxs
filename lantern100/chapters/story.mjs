import {scene,pair} from '../core/format.mjs';
import {dial,balance,tune,duet,rings,weight} from '../core/devices.mjs';
import {fork,reply,circuit,water,carryOver} from '../core/choices.mjs';

const keys=['圆','三角','方'];
const music=(pattern,label)=>tune(keys,pattern,label);
const play=(patterns,label)=>duet(keys,patterns,label);
const answer=(a,b)=>reply(null,music(a,'回声谱'),music(b,'回声谱'));
const bridge=fork('回奏',[
  ['低低','两枚空心键 · 走回旧港'],['低高','实心键 · 伸到灯塔','key'],['高高','第二枚键还悬空']
],'寻找灯塔实心键');
const descending=fork('回奏',[
  ['高低','实心键 · 通往灯塔','key'],['低高','倒影中的空心键'],['低低','末尾的音还在海面']
],'星光从高键落到低键');
const frame=fork('留出操作面',[
  ['左钉','右侧有路 · 稳轨','gear'],['中钉','卷边盖住闸口'],['右钉','左侧有路 · 稳闸','fold']
],'稳轨或稳闸');
const propWeight=reply(weight([2,3,5],7,'窗框'),balance(5,3,'稳轨配平'),null,weight([1,3,4],5,'稳闸配平'));
const brace=carryOver(0,[rings([3,1],4,'轨侧锁环'),null,rings([1,3],4,'闸侧锁环')]);
const latch=carryOver(0,[circuit(9,15,4,'轨侧联扣'),null,circuit(11,15,4,'闸侧联扣')]);
export const story=[
  scene([54,'piano-seat','钢琴旁留个座','合奏',3],[
    pair([0,'key',.58,2.78,.56,6.82],
      ['ivory','弹出低音',null,play([[0,2],[2,0]],'低音谱'),'chord'],['ebony','踏响高音',null,answer([2,0],[0,2]),'chord']),
    pair([1,'key',-.79,1.95,.37,6.32],
      ['ebony','接住尾音',null,answer([1,2,0],[0,1,2]),'chord'],['ivory','换你领奏',null,play([[0,2,1],[2,1,0]],'新句'),'chord'])
  ],{event:'piano',line:'我让了半张琴凳给你。换你先弹的时候，手指在同一枚白键上碰了一下。',goal:'坐到琴边'}),
  scene([68,'borrow-tide','把潮水借过来','引流',4],[
    pair([0,['wet','raft'],-.89,3.24,.83,7.63],
      ['sluice','沿沙沟引潮','shovel',water([2,5],3,'浮台水位'),'flood'],
      ['valve','开回水闸',null,circuit(5,7,3,'联动相邻闸'),'drain'])
  ],{event:'flood',line:'你说，海水也有想去的地方。我把那条沙沟倒过来，潮水就托起了你的船。',goal:'登上石堤'}),
  scene([78,'two-departures','没来得及说的话','接力',2],[
    pair([0,['floor','floor'],0,2.76,.03,6.12],['slot','把信递进车窗','letter'],['slot','把半张星图夹回灯里','map'])
  ],{event:'farewell',plane:'twin',line:'“下一站见。”隔着汽笛，你只听见了最后一个字。窗槽里还有一角蓝色的纸。',goal:'走向车门'}),
  scene([79,'tap-twice','隔窗的两声','传讯',2],[
    pair([0,'beam',.14,2.99,.04,7.12],['pane','轻敲车窗',null,null,'knock'],['pane','敲回第二声',null,null,'knock'])
  ],{event:'windowKnock',plane:'twin',line:'咚。车轮的声音隔了好久才停。咚。第二声轻一点，我知道是你。',goal:'去车尾看灯'}),
  scene([80,'borrowed-shadow','借来的影子','照明',3],[
    pair([1,['beam','shade'],-.38,3.32,.32,7.24],
      ['prism','补亮缺口','lamp',circuit(2,7,3,'点亮相邻窗')],
      ['lamp','移灯映出缺口',null,dial(['雾中','车顶','脚边','远山'],2,'灯影')])
  ],{plane:'echo',event:'veil',line:'玻璃那边的夜变成了蓝色。我看不清你的脸，脚边却多了一小块光。',goal:'随光痕离站'}),
  scene([84,'echo-reply','这次你弹给我听','合奏',4],[
    pair([1,'key',.16,3.45,.32,7.69],
      ['ebony','选出灯塔回奏',null,reply(bridge,bridge,descending),'chord'],
      ['ivory','留下低音轮廓',null,play([[0,0,2,1],[2,1,2,0]],'隔岸的音'),'chord'])
  ],{event:'echoPiano',plane:'echo',line:'那把琴凳大概还在。你弹出了我没弹完的后半句，这一次，中间隔了一片海。',goal:'眺望灯塔'}),
  scene([86,'empty-cabin','只送一辆空缆车','牵引',4],[
    pair([0,['stairs','rope'],.85,3.25,1.11,6.73],
      ['winch','沿副索送空车',null,balance(1,4,'副索张力'),'emptyCar'],
      ['track','将空车拨到转辙位',null,dial(['旧站','侧轨','上行','回头'],2,'转辙位')]),
    pair([0,['beam','ride'],-1.15,2.88,.63,7.98],
      ['bolt','登梯锁轨','pin',rings([2,1],3,'接轨')],['signal','到站点亮梯口'])
  ],{event:'emptyCar',plane:'echo',line:'这一次送过去的只有一辆空车。它回来的时候，座椅上多了一点星砂。',goal:'到自己的上站'}),
  scene([99,'one-window-away','只差一扇窗','支撑',5],[
    pair([2,['stairs','gear'],1.22,3.17,.64,7.7],
      ['board','挪动图钉','pin',frame],['scale','滑动窗框配重','bag',propWeight]),
    pair([0,['fold','stairs'],-1.03,2.49,.63,7.01],
      ['brace','送去备用撑杆','pole',brace],['bolt','扣紧另一侧',null,latch])
  ],{event:'lastBrace',plane:'echo',line:'你在窗那一边也伸出了手。中间只有一层玻璃的距离。两张星图，还是两张。',goal:'走到窗前'}),
  scene([100,'home-at-last','这次，碰到了','合奏',2],[
    pair([0,'beam',0,2.36,.17,6.04],
      ['chart','旋正半张星图','map',dial(['潮汐','北辰','港口'],1,'星点')],
      ['chart','嵌入另一半','map',dial(['潮汐','港口','北辰'],2,'星点')]),
    pair([0,'key',0,1.65,.23,6.06],
      ['ivory','放好小猪，敲第一音','pig',null,'chord'],['ebony','放好鲨鱼，敲第二音','shark',null,'chord'])
  ],{event:'reunion',plane:'echo',ground:'piano',line:'咚。咚。这一次，第二声就在身边。窗外是两串脚印。我们抱着转了一圈，没有松手。',goal:'回到同一扇窗'})
];
