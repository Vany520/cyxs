import {scene,pair} from '../core/format.mjs';
import {dial,steps,balance,switches,unfold,course,rings,weight} from '../core/devices.mjs';
import {fork,reply,circuit} from '../core/choices.mjs';

const shortGap=fork('夹子滑槽',[
  ['直槽','长夹滑到对面','rope'],['弯槽','长夹卡在弯角'],['下槽','长夹落进衣篮','stairs']
],'给搭档送一枚长夹');
const support=fork('滑轮支点',[
  ['外窗','外绳靠近窗沿','ride'],['晾杆','两股绳将交叉'],['内窗','副绳沿着屋檐','rope']
],'避开另一股绳');
const groove=fork('线团去向',[
  ['内沟','滚向内侧线轴','fold'],['斜沟','撞回原地'],['外沟','沿外线轴上坡','stairs']
],'滚向空线轴');
export const rooftops=[
  scene([41,'drying-rack','晾衣架开张','支撑',2],[
    pair([1,['floor','stairs'],.606,2.673,.562,6.439],
      ['brace','插好横杆','pole',steps(['近端','远端','扣环'],[0,2])],['brace','撑开折脚',null,dial(['滑动','站稳','倾斜'],1,'架脚')])
  ],{event:'rackLegs',line:'把衣架撑起来的时候，整条街的窗户都在晒太阳。我们也挤出了一点位置。',goal:'登上小梯'}),
  scene([42,'breezy-cuffs','风从袖口钻进来','控风',3],[
    pair([0,['shade','sail'],-1.11,2.92,.32,7.715],
      ['pocket','束起迎风袖口','peg',switches(['领口','左袖','右袖'],5,'迎风扣')],
      ['fan','打开背面气孔',null,circuit(4,7,3,'相邻排气孔')])
  ],{event:'sleeve',line:'风把一排空袖子吹得鼓鼓的，像许多双伸过来帮忙的手。',goal:'穿过衣墙'}),
  scene([43,'sliding-pegs','衣夹排排站','分流',3],[
    pair([1,'rope',.894,2.138,.631,6.964],
      ['spool','夹合两截绳轨','peg',reply(null,steps(['左轨','右轨','接口'],[0,1]),null,steps(['衣篮','右轨','接口'],[0,2,1]))],
      ['track','把长夹送过去',null,shortGap])
  ],{event:'pegs',line:'一排衣夹排得整整齐齐，唯独有两枚夹在了一起。',goal:'到绳轨尽头'}),
  scene([44,'roof-photo','屋顶照相馆','遮挡',2],[
    pair([0,['beam','shade'],.263,1.926,.236,6.263],
      ['screen','把床单挪到右边',null,steps(['西挂点','东挂点'],[1])],['camera','转动遮光罩',null,dial(['反光','阴影','暗阶'],2,'取景框')])
  ],{event:'photo',line:'咔嚓。照片刚好拍到一片床单飞起来，露出身后半个灯港。',goal:'到取景位'}),
  scene([45,'runaway-yarn','会跑的线团','诱导',3],[
    pair([1,['fold','gear'],-.779,2.411,.576,7.419],
      ['spool','收线解开脚边的结',null,reply(null,course(['内','外','绕'],[0,2,1],'内轴'),null,course(['内','外','绕'],[1,2,0],'外轴'))],
      ['track','铺好凹槽','ball',groove])
  ],{event:'yarn',line:'一只跑掉的线团，从楼这头跑到楼那头，把我们绕进同一个结。',goal:'拾起线头'}),
  scene([47,'linen-alley','床单里的巷子','折叠',3],[
    pair([1,['shade','fold'],1.393,2.866,.351,7.094],
      ['pocket','扣稳帐篷一角','peg',steps(['布边','侧缝','内角'],[1,2])],['screen','沿下摆折出侧门',null,unfold([3,0,1,2],'错开两层')])
  ],{event:'canopy',line:'床单下的小巷里很安静，只有你在另一头捏着衣角等我。',goal:'钻出帐篷'}),
  scene([48,'window-basket','窗外收衣篮','牵引',4],[
    pair([0,['rope','ride'],-1.429,2.47,.643,7.85],
      ['winch','更换滑轮支点','hook',support],
      ['basket','把篮子拉进窗',null,reply(null,balance(1,4,'外索'),null,rings([1,3],4,'内索'))]),
    pair([1,['stairs','shade'],1.741,2.211,.716,6.57],
      ['bolt','锁好窗梯',null,circuit(0,5,3,'联动相邻扣')],['winch','挂住篮底副绳','hook',steps(['下沿','窗台','篮底'],[1,2,0])])
  ],{event:'pulley',line:'收衣篮在半空停了一站，等你把另一头的梯子系好。',goal:'爬进窗里'}),
  scene([49,'moving-sun','跟着日影走','照明',3],[
    pair([1,['beam','stairs'],.901,2.269,.197,7.02],
      ['mirror','扣紧反光布','hook',dial(['分散','偏亮','聚焦','斜照'],2,'光斑')],
      ['sail','把日影移开',null,rings([2,3],4,'晾衣杆')])
  ],{event:'sundial',line:'我们把最后一点日光折到楼梯上。等走到门口，天就暗了。',goal:'去下楼口'}),
  scene([50,'across-the-ridge','灯箱过屋脊','搬运',4],[
    pair([0,['gear','floor'],1.167,2.938,.594,7.43],
      ['cart','推到中间站','case',steps(['宽轨','转角','中台','坡口'],[0,1,3,2])],
      ['track','拆后轨接前轨',null,circuit(1,14,4,'联动相邻轨')]),
    pair([1,['stairs','fold'],-1.556,2.073,-.425,6.673],
      ['tile','抽出底板搭斜坡',null,unfold([3,1,2],'下坡板')],['tray','接住灯箱','case',weight([1,2,4,5],8,'余重')])
  ],{event:'ridge',line:'灯箱平平稳稳地下了坡。隔着墙传来一段没有结尾的旋律。',goal:'进音乐厅'})
];
