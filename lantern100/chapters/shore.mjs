import {scene,pair} from '../core/format.mjs';
import {dial,steps,balance,tune,rings,weight,course} from '../core/devices.mjs';
import {fork,reply} from '../core/choices.mjs';

const shallows=fork('木桩反光',[
  ['西滩','涟漪 · 走浅滩','wet'],['中礁','水太深'],['东滩','木桩 · 跳上岸','jump']
],'浮标系在哪边？');
const crab=fork('钳印',[
  ['洞口','它会沿原路回来'],['外礁','留下低阶','stairs'],['潮池','留下石面','floor']
],'让台阶空出来');
export const shore=[
  scene([21,'marked-shallows','退潮的木桩','传讯',2],[
    pair([1,['wet','floor'],.674,2.91,.048,7.462],
      ['buoy','系上浮标','flag',reply(null,steps(['第一桩','浅滩','末桩'],[0,2]),null,steps(['岸边','东桩','末桩'],[1,2]))],
      ['flag','指明浅滩',null,shallows])
  ],{event:'shoal',line:'潮水一退，木桩就露头了。你在高处挥了挥手，我把红旗系在了最近的那一根上。',goal:'走到落潮线'}),
  scene([22,'shell-detour','螃蟹借道','诱导',2],[
    pair([0,['rope','stairs'],-1.377,2.291,.197,6.721],
      ['crab','摆空壳引路','shell',crab],['net','提起蟹笼边网',null,dial(['横挡','半开','直立'],2,'边网')])
  ],{event:'crab',line:'小螃蟹没钻进空壳。它抱着壳，横着给我们让了路。',goal:'沿礁石走'}),
  scene([23,'wind-in-glass','瓶子里的风','控风',2],[
    pair([1,['raft','sail'],.85,2.457,.08,7.942],
      ['bottle','把漏口塞好','cork',dial(['帆顶','瓶口','帆底'],2,'漏风口')],
      ['bottle','开瓶送纸船',null,balance(2,4,'风量')])
  ],{event:'bottle',line:'瓶口有一小股海风，嘘地一下，把你的帆吹得好圆。',goal:'收起风帆'}),
  scene([25,'castle-keystone','沙堡的门','支撑',2],[
    pair([1,['shade','floor'],-.54,2.339,.173,7.304],
      ['brace','插入横梁','pole',steps(['门洞','横梁','支点'],[0,1,2])],
      ['arch','撑住拱顶','bucket',dial(['门边','裂缝','墙角'],1,'沙桶位置')])
  ],{event:'castle',line:'门洞窄得只容一个人。你抽走沙桶的时候，沙堡还好好站着。',goal:'穿过沙堡'}),
  scene([26,'mail-in-shadow','海鸟来取信','遮挡',3],[
    pair([0,['shade','jump'],.49,3.171,.298,8.148],
      ['sail','举帆遮住鸟影','pole',dial(['向岸','向海','向上','向礁'],2,'遮帆')],
      ['slot','盖好信箱','letter',course(['接盘','箱盖','遮棚'],[0,1,2],'接信')])
  ],{event:'gull',line:'你把回信压在箱盖底下。那只绕了三圈的海鸟终于肯在帆顶歇脚。',goal:'到帆下等候'}),
  scene([27,'untie-the-pier','码头解缆','牵引',3],[
    pair([1,['rope','raft'],-.862,2.97,.12,7.58],
      ['spool','绕过木桩拉住船尾','hook',steps(['内绳','外桩','船尾','船舷'],[0,3,2])],
      ['winch','放松外绳',null,rings([2,1],4,'解交叉绳')])
  ],{event:'mooring',line:'船头轻轻撞了两下码头。我们一人捡起一支桨，天快黄了。',goal:'登船'}),
  scene([28,'river-post','水上邮差','操船',3],[],
    {event:'boat',line:'数到第六盏灯，我们已经划过了整条河。信封没有湿，鞋尖全湿了。',goal:'驶入邮局'}),
  scene([29,'shell-echo','贝壳留声机','转向',2],[
    pair([0,['beam','wet'],1.338,2.109,.158,6.558],
      ['horn','转动大螺壳',null,dial(['双圈','细纹','同心','岔口'],2,'螺壳')],
      ['shell','把回声送到锁扣','shell',tune(['长波','短波'],[0,1,1],'波纹')])
  ],{event:'gramophone',line:'我听见你昨天说的那句“慢一点”。原来贝壳也会替人留话。',goal:'听海'}),
  scene([30,'harbor-ballast','灯船进坞','配重',3],[
    pair([1,['floor','stairs'],-.447,2.799,.693,7.226],
      ['track','把港灯推上岸','lamp',steps(['船舷','轨端','岸上'],[0,1,2])],
      ['scale','挪动压舱石','bag',weight([2,3,4],7,'吃水线')])
  ],{event:'dock',line:'港灯上岸，空船浮起来了。岸边卖票的人说，游园会刚刚开始。',goal:'去检票口'})
];
