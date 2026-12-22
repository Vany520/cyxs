import {scene,pair} from '../core/format.mjs';
import {dial,weight,steps,unfold,switches,rings} from '../core/devices.mjs';
import {fork,reply} from '../core/choices.mjs';

const footprint=steps(['新瓦','瓦尾'],[0,1]);
const mirrors=fork('入射面',[
  ['近棱','折入近镜','beam'],['平面','光斑偏离圆心'],['远棱','折入远镜','stairs']
],'从哪面折入？');
export const attic=[
  scene([2,'hold-my-bridge','换我托住你','支撑',1],[
    pair([1,['rope','floor'],-.78,2.36,.164,7.2],['bolt','扣住桥头'],['lever','压低吊桥'])
  ],{event:'trestle',ground:'book',line:'你跳下踏板试了试，桥没动。原来我也可以托住你。',goal:'踏过吊桥'}),
  scene([3,'small-steps','两只小脚印','铺路',1],[
    pair([0,['stairs','floor'],.941,2.88,.565,6.53],['tile','踩实瓦片',null,footprint],['tile','压住瓦尾'])
  ],{event:'footprints',ground:'tile',line:'阳光落在屋脊上，两串脚印一深一浅，一直跑到了书房。',goal:'并排留印'}),
  scene([4,'hidden-bell','铃铛藏在书里','传讯',1],[
    pair([1,['beam','stairs'],-.321,2.065,.821,6.157],
      ['bell','敲响书脊',null,fork('找实心铃舌',[['虚铃','缺少铃舌'],['实铃','书梯升起','stairs']],'书签下有一颗实铃')],
      ['book','拨开书签'])
  ],{event:'bell',ground:'book',line:'拉开抽屉时，铃铛响了一下。书签上夹着我们小时候画的地图。',goal:'爬上书梯'}),
  scene([5,'two-satchels','星屑分两袋','配重',2],[
    pair([0,['ride','stairs'],.69,3.241,.73,6.64],
      ['basket','把星屑倒进吊篮','bag',weight([1,2,4],3,'吊篮')],['scale','移一袋到副秤',null,weight([1,2],2,'副秤')])
  ],{event:'scales',ground:'desk',line:'两袋星屑称起来一样重。你偷偷把最亮的一颗塞回了我的口袋。',goal:'提起吊篮'}),
  scene([6,'bookcase-bend','书脊上的捷径','转向',2],[
    pair([0,['gear','fold'],-1.42,2.025,.138,7.283],
      ['shelf','旋转大书架',null,dial(['外环','墙角','内圈','桌边'],2,'大书架')],
      ['shelf','转回短书架',null,rings([1,2],3,'让齿')])
  ],{event:'bookcase',ground:'book',line:'你从书架里面伸出手，把我从厚厚的一卷地图里拉出来。',goal:'回到书桌'}),
  scene([7,'clock-ribbon','书页绕钟行','牵引',2],[
    pair([1,['stairs','rope'],.47,2.401,.921,7.742],
      ['winch','把书签挂上高钩','hook',dial(['低钩','窗钩','高钩'],2,'绳长')],['spool','拉长书签'])
  ],{event:'clock',ground:'desk',line:'分针走了一格，我们就沿着红书签溜到了整点。',goal:'绕过钟盘'}),
  scene([8,'paper-warmth','一封暖信','折叠',2],[
    pair([0,['fold','stairs'],-.16,2.343,.352,6.801],
      ['paper','折出纸阶','letter',unfold([0,3],'纸阶')],['paper','压出纸桥',null,steps(['左角','右角','左沿','右沿'],[1,3])])
  ],{event:'letter',ground:'book',line:'一封还没寄出的信，先把我们两个送过了窗台。',goal:'收好信纸'}),
  scene([9,'split-wicks','错落的灯芯','导光',2],[
    pair([0,['ride','beam'],1.04,2.958,1.012,6.71],
      ['prism','折入棱镜',null,mirrors],
      ['mirror','选择出光口',null,reply(null,switches(['上','下'],1,'近镜'),null,switches(['上','下'],2,'远镜'))])
  ],{event:'prism',ground:'desk',line:'光从你那边拐了两个弯，落在我鞋尖上一动不动。',goal:'登上灯座'}),
  scene([10,'unlit-lantern','最后一盏灯','搬运',2],[
    pair([1,['floor','gear'],.333,1.99,.29,7.23],
      ['base','推进灯芯','lamp',steps(['缺口','灯座','卡槽'],[0,2])],['lever','掀起灯罩'])
  ],{event:'lampcase',ground:'desk',line:'最后一盏港灯还没有亮。我们决定先带它出门，去找那封信的收件人。',goal:'提灯出发'})
];
