import {scene,pair} from '../core/format.mjs';
import {dial,steps,balance,switches,tune,course,rings,weight} from '../core/devices.mjs';
import {fork,reply,circuit,water,carryOver} from '../core/choices.mjs';

const coast=(meta,rounds,event,line,goal='点亮彼岸')=>scene(meta,rounds,{event,line,goal,plane:'echo'});
const wind=fork('影帆预览',[
  ['高廊','风纹绕向侧墙'],['中廊','斜风拂过云台','shade'],['低廊','顺风滑过底部','sail']
],'避开侧风');
const locks=fork('锁住一段弧',[
  ['北弧','空出西、南出口','gear'],['东弧','两个出口相邻'],['西弧','空出北、东出口','beam']
],'保留不相邻的齿');
const relay=fork('中继塔',[
  ['远塔','塔影无回环纹'],['白塔','短路 · 经近镜','beam'],['双塔','绕行 · 经星台','jump']
],'找有回环纹的塔');
const gears=carryOver(0,[circuit(13,2,4,'北弧固定'),null,circuit(7,9,4,'西弧固定')]);
const exit=carryOver(0,[rings([4,1],5,'南侧出口'),null,rings([1,3],5,'东侧出口')]);
const echo=carryOver(1,[null,tune(['近','远','双'],[0,2,1,2],'白塔回环'),tune(['近','远','双'],[2,1,1,0],'双塔回环')]);
const mirror=carryOver(1,[null,rings([4,3],5,'白塔近镜'),rings([2,4],5,'星台远镜')]);
export const stars=[
  coast([81,'lasting-traces','影子走过以后','铺路',3],[
    pair([0,['fold','jump'],.477,2.85,.386,7.43],
      ['tile','踏出三枚足印',null,steps(['左','右','前'],[0,1,2])],['tile','加固两块踏石','pin',switches(['实印','薄印','双印'],5,'留下实心印')])
  ],'traces','没有人答话，脚下却多了一块石头。你走过的地方，竟然成了我的路。','踏上最后一枚印'),
  coast([82,'cloud-anchor','云锚空港','配重',4],[
    pair([1,['ride','stairs'],-1.234,2.472,.857,8.54],
      ['tray','拿走压在云台的箱子','case',steps(['近端','锚链','侧仓'],[1,0,2])],
      ['scale','给空锚灌星砂','bag',weight([1,3,4,7],8,'锚链水线')]),
    pair([0,['beam','ride'],1.316,3.039,.663,6.921],
      ['winch','把余砂退到副仓',null,balance(5,2,'副仓')],['bolt','让锚浮出水面','hook',rings([2,3],4,'松锚')])
  ],'anchor','有人往看不见的锚里添了一小袋星砂。我取下灯箱，另一岸有东西破水而出。','到云台靠岸'),
  coast([83,'sliver-of-light','一条发亮的缝','遮挡',3],[
    pair([0,['shade','beam'],1.163,2.479,.543,7.617],
      ['screen','推开一条窄光',null,dial(['全开','重叠','一指宽','闭合'],2,'影幕')],
      ['spool','沿光收起外幕','hook',steps(['窄缝','扣环','外幕'],[0,2,1])])
  ],'curtain','一线光从幕布里漏进来。细得只能放下一根手指，刚好够我勾住你留的环。','穿过栈道'),
  coast([85,'pole-shift','磁极环带','推拉',4],[
    pair([0,['gear','beam'],-.941,3.237,.318,7.854],
      ['magnet','把浮石吸离出口',null,course(['吸引','中性','推开'],[0,0,1],'两格后停')],
      ['magnet','把浮石推进侧槽',null,course(['吸引','中性','推开'],[2,2,2,1],'三格后停')]),
    pair([1,['dash','floor'],.743,2.352,.293,7.957],
      ['bolt','卡住环带内圈','pin',circuit(3,12,4,'联动相邻极')],['lever','切到中性',null,dial(['推','吸','停'],2,'末端磁力')])
  ],'magnet','浮石在两股力之间停了一下，然后恰好填进我的缺口。','离开磁环'),
  coast([87,'stardust-inn','星屑借宿','分流',4],[
    pair([1,['beam','gear'],.492,2.43,.251,7.391],
      ['valve','留一格接回流',null,water([2,5],4,'空仓预留')],
      ['track','给对岸送星屑','star',circuit(7,12,4,'联动相邻管')]),
    pair([0,['stairs','beam'],-1.148,2.797,.713,6.806],
      ['slot','暂存旁罐',null,weight([1,2,4,6],9,'旁罐')],['sluice','让溢流门打开',null,balance(2,4,'满格线')])
  ],'reservoir','给回来的星屑留了一小格空仓。它在这边住了一晚，天亮就要回去了。','送星屑回家'),
  coast([88,'leeward-sail','月背风廊','控风',4],[
    pair([0,['sail','shade'],1.219,2.846,.451,8.794],
      ['fan','选一条背风带',null,wind],
      ['sail','把尾风折到另一岸','kite',reply(null,null,rings([3,1],5,'斜风帆角'),balance(1,5,'顺风帆角'))])
  ],'nightSail','帆从月亮背面穿过，兜住一小口风。再回来时，它托着我飞了好远。','停在云台'),
  coast([89,'broken-orbit','星环缺了一角','转向',5],[
    pair([1,'gear',-1.522,2.971,.569,7.395],
      ['gear','先锁住一段弧','pin',locks],['wheel','转动外环露出内轴',null,rings([3,2],5,'外环与内轴')]),
    pair([0,['dash','jump'],1.967,2.212,.815,7.914],
      ['gear','反转余段',null,gears],['track','接上另一出口',null,exit])
  ],'orbit','星环转过一整圈，只有钉住的那一段留在原地。我们从不同的出口望向同一座塔。','到达外环出口'),
  coast([90,'beacon-circuit','远方的灯塔','导光',5],[
    pair([0,['beam','stairs'],1.191,2.557,.617,7.414],
      ['prism','把光分成两束','torch',circuit(14,5,4,'联动相邻镜')],['lamp','选一座中继塔',null,relay]),
    pair([1,['beam','gear'],-1.316,3.093,.449,7.19],
      ['mirror','让两束光合在一起',null,mirror],['signal','回送航标轮廓',null,echo]),
    pair([0,['key','beam'],.335,2.618,.536,6.839],
      ['lamp','点亮归航线','lamp',steps(['近镜','回环','灯台'],[1,0,2])],['bolt','留住真航标','pin'])
  ],'lighthouse','雾里的塔有好几座。只有一座会把光折回来，就像你在窗上敲回来的第二声。','循灯回港')
];
