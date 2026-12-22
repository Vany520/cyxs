import {scene,pair} from '../core/format.mjs';
import {dial,steps,balance,switches,unfold,course,rings,weight} from '../core/devices.mjs';
import {fork,reply,circuit} from '../core/choices.mjs';

const thick=fork('预览接盘',[
  ['薄泡','外圈有裂纹'],['厚泡','稳稳落在接盘','jump'],['连泡','一串泡泡铺成路','flower']
],'寻找没有裂纹的泡泡');
const ticket=fork('投递轨',[
  ['圆窗','圆形回环 · 票退回'],['拱窗','拱形邮戳 · 送到对面','gear'],['方窗','方形回环 · 票退回']
],'票面印着拱窗');
export const fair=[
  scene([31,'cotton-ticket','云糖检票口','折叠',2],[
    pair([0,['fold','stairs'],.774,2.073,.644,6.717],
      ['paper','折出入场孔','ticket',unfold([0,1,3],'对齐票孔')],['stamp','打孔再展开',null,dial(['半圈','整圈'],1,'孔位')])
  ],{event:'ticket',line:'一张两人票，打孔的位置刚好在两颗星星中间。',goal:'一起进园'}),
  scene([32,'carousel-horses','转起来的木马','转向',2],[
    pair([1,['ride','gear'],-.966,2.811,.557,7.684],
      ['gear','把内轴换到出口',null,rings([2,1],3,'内外齿')],
      ['wheel','送来空木马',null,dial(['门口','内圈','空座','长椅'],2,'外圈')])
  ],{event:'carousel',line:'一匹空木马转过来。下次再绕到这里时，你就坐在了旁边。',goal:'在出口下马'}),
  scene([33,'candy-thread','糖丝拦路','牵引',2],[
    pair([0,['floor','shade'],.376,3.158,.24,6.537],
      ['spool','挑起横糖丝','pole',balance(2,4,'横丝高度')],['spool','卷走竖糖丝',null,course(['松开','分丝','卷起'],[0,1,2],'竖糖丝')])
  ],{event:'floss',line:'你嘴边还挂着一缕。说好只是过路的，到底是谁先偷吃的？',goal:'穿过糖丝'}),
  scene([34,'bubble-catcher','泡泡会飞走','落点',2],[
    pair([1,['jump','stairs'],-.46,2.173,.681,7.459],
      ['drum','压低接盘',null,reply(null,null,steps(['左沿','中央'],[1]),steps(['两侧','中央'],[0,1]))],
      ['bubble','挑一颗泡泡',null,thick])
  ],{event:'bubble',line:'有一颗泡泡没破。你低头看它的时候，里面也有两个小小的我们。',goal:'走下接盘'}),
  scene([35,'wings-to-borrow','借你一双翅膀','弹板',3],[
    pair([0,'bounce',.982,2.976,2.217,8.549],
      ['spring','踩实弹板',null,steps(['弹簧','固定栓','踏板'],[0,1,2])],
      ['brace','移动回弹挡块',null,dial(['左偏','右偏','软垫','台外'],2,'预览落点')])
  ],{event:'spring',line:'这回我们各自跳了起来。你帮我把落脚的地方挪近了一点。',goal:'并肩落地'}),
  scene([36,'sorting-loop','分信台大冒险','分流',3],[
    pair([0,['gear','gear'],1.316,2.019,.389,7.315],
      ['track','把拱窗票送过去','ticket',ticket],['stamp','盖印接回程轨',null,circuit(1,7,3,'联动相邻轨')])
  ],{event:'sorter',line:'寄错的票绕了个圈又回来了。这次我们在拱窗旁边多盖了一颗星。',goal:'坐上回程轨'}),
  scene([37,'paper-runway','纸飞机试飞','控风',3],[
    pair([1,['sail','dash'],-.524,3.122,.339,8.729],
      ['plane','把票夹到另一翼','ticket',switches(['左翼','尾舵','右翼'],6,'返航销')],
      ['fan','调出上升风',null,balance(1,5,'进风量')])
  ],{event:'glider',line:'纸飞机绕过最高的栏杆，又回头撞开你面前的门。它认得回来的路。',goal:'到起飞台'}),
  scene([39,'strawberry-parade','草莓巡游','搬运',2],[
    pair([1,['floor','stairs'],.412,2.193,.734,6.804],
      ['tray','装好草莓推车','berry',steps(['车尾','硬地','窄巷'],[0,1,2])],['cart','抽出餐盘'])
  ],{event:'berry',line:'整辆餐车只剩了最后一颗草莓。你把它切得一边大一边小，大的给了我。',goal:'推到坡顶'}),
  scene([40,'wheel-promise','摩天轮顶的约定','配重',3],[
    pair([0,['ride','ride'],-.184,2.58,1.735,8.301],
      ['wheel','移动空座',null,weight([1,2,4,5],7,'吊厢配重')],
      ['basket','放下吊篮接灯箱','case',balance(5,3,'座舱指针')])
  ],{event:'ferris',line:'摩天轮到顶的时候我们约好，不管从哪边回来，都在那扇拱窗下见。',goal:'到观景台'})
];
