import {scene,pair} from '../core/format.mjs';
import {dial,steps,balance,tune,unfold,course,rings,weight} from '../core/devices.mjs';
import {fork,reply,circuit} from '../core/choices.mjs';

const locker=fork('相通的柜道',[
  ['左柜','抽屉遇到隔板'],['中柜','钥匙到上锁的木柜','stairs'],['右柜','钥匙到下层的铁柜','shade']
],'选择没有挡板纹的柜底');
const flags=fork('前车旗语',[
  ['方旗','左边避让 · 过短轨','dash'],['三角旗','右边避让 · 走慢道','rope'],['收旗','站牌被隧道遮住']
],'给后车留一个方向');
const planks=fork('拆下末段',[
  ['长板','伸到高架','stairs'],['短板','悬空半截'],['折板','弯向岔线','fold']
],'看板长的影子');
export const train=[
  scene([71,'two-tickets','两张车票','分流',3],[
    pair([0,['gear','floor'],.683,2.785,.136,7.817],
      ['slot','把进站票送到站内','ticket',course(['票口','候票','站内'],[0,1,2],'避开回收孔')],
      ['lever','移开回收挡板',null,circuit(2,5,3,'联动相邻挡板')])
  ],{event:'platform',line:'你接住车票，替我拨开回收挡板。两张票正面的字一模一样。',goal:'进站台'}),
  scene([72,'hall-reflection','候车厅的倒影','导光',3],[
    pair([1,['beam','shade'],-.921,2.193,.438,6.651],
      ['signal','把站牌转向玻璃',null,dial(['重影','竖直','近镜','玻璃'],3,'站牌朝向')],
      ['mirror','抬镜照出站牌','torch',rings([2,3],4,'遮住近镜')])
  ],{event:'glass',line:'站牌在玻璃里写着反字。低头的那一刻，我们才看见脚下还有一条通道。',goal:'去地下通道'}),
  scene([73,'shared-locker','寄存柜的另一面','接力',4],[
    pair([0,['gear','stairs'],1.274,2.416,.489,7.163],
      ['shelf','用柜底送钥匙','key',locker],
      ['bolt','打开相邻柜子','key',reply(null,null,circuit(9,6,4,'木柜联动锁'),rings([3,2],4,'铁柜锁环'))]),
    pair([1,['shade','floor'],-.858,2.162,.168,6.97],
      ['base','取出港灯','lamp',steps(['柜口','内侧','托架'],[1,2,0])],['tile','折起贯通隔板',null,unfold([1,3,2],'隔板')])
  ],{event:'lockers',line:'柜子的背后也有一扇小门。灯从你那边不见了，又从我这边冒了出来。',goal:'合上寄存柜'}),
  scene([74,'window-seat','鲨鱼坐靠窗','配重',4],[
    pair([0,['stairs','rope'],.428,2.476,.842,7.988],
      ['spool','把鲨鱼滑到空侧','shark',balance(1,5,'行李架倾角')],
      ['cart','推过灯箱压下折梯','case',weight([1,2,3,5],9,'架上余重')])
  ],{event:'rack',line:'晒得暖暖的鲨鱼坐在靠窗那一头。这一次它帮我们把行李架压平了。',goal:'沿折梯上车'}),
  scene([75,'tunnel-flags','隧道前的旗语','传讯',3],[
    pair([1,['dash','beam'],-1.226,2.628,.277,7.946],
      ['signal','后车换轨升牌',null,reply(null,tune(['方','角'],[0,1,0],'左侧旗'),tune(['方','角'],[1,0,1],'右侧旗'))],
      ['signal','在前车打旗语','flag',flags])
  ],{event:'flag',line:'进隧道后谁也看不见谁。你留在窗角的那面小旗，还在给后面的我指路。',goal:'走出隧道'}),
  scene([76,'moon-on-the-roof','车顶晾着月亮','牵引',4],[
    pair([0,['shade','rope'],1.249,2.425,.328,7.658],
      ['winch','把安全索扣在高架','hook',steps(['低架','副扣','高架'],[0,1,2])],
      ['spool','绕到低杆换锚',null,rings([2,3],5,'绳高线')]),
    pair([1,['shade','jump'],-1.531,3.129,.234,7.139],
      ['bolt','解开身后旧扣',null,circuit(7,4,3,'联动相邻扣')],['winch','挂住备用扣','hook',dial(['横梁','出入口','低杆'],2,'换锚')])
  ],{event:'moonRope',line:'车顶的月亮也像一件刚洗完的衣服。绳子收回来了，月亮还挂在天上。',goal:'穿过横梁'}),
  scene([77,'separate-platforms','两条站台','铺路',4],[
    pair([1,['floor','fold'],.908,2.315,.234,7.62],
      ['tile','把末段接到岔线',null,planks],['tray','推出共用踏板',null,steps(['前端','中线','末段','台边'],[1,0,2,3])]),
    pair([0,['floor','stairs'],-.794,3.33,.226,7.422],
      ['bolt','留住回望的前段','pin',circuit(5,10,4,'相邻板扣')],['track','固定岔线接口',null,unfold([3,1,0],'踏板接头')])
  ],{event:'crossing',line:'翻到车票背面时，我们才发现站台不同。前面那段踏板还留着，够我们再回头看一眼。',goal:'回头望一眼'})
];
