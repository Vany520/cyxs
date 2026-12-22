import {scene,pair} from '../core/format.mjs';
import {dial,steps,balance,switches,unfold,course,weight} from '../core/devices.mjs';
import {fork,reply} from '../core/choices.mjs';

const shade=fork('伞影',[
  ['迎雨','檐槽漫水'],['倾左','影子连到花盆','shade'],['倾右','影子遮住水沟','flower']
],'看雨点落在哪里');
const petals=['花房','池边','泥盆'];
export const garden=[
  scene([11,'dew-net','露珠小径','牵引',1],[
    pair([0,['flower','rope'],.59,2.44,.237,6.231],['net','把网边挂低'],['net','抬起网尾'])
  ],{event:'dew',line:'一颗露珠在网心滚了两圈，掉进你脚边的泥盆。第一片叶子展开了。',goal:'走进小径'}),
  scene([12,'rain-for-two','为你撑伞','遮挡',2],[
    pair([1,['shade','wet'],-1.01,2.178,.11,7.041],
      ['valve','扳开檐槽',null,reply(null,null,dial(['外檐','内檐'],1,'花盆边'),dial(['内檐','外檐'],1,'水沟边'))],
      ['base','倾斜伞沿','umbrella',shade])
  ],{event:'parasol',line:'伞只够一个人走。你把它一直往我这边斜，自己的袖口湿了一截。',goal:'收伞等雨停'}),
  scene([13,'lotus-ferry','叶子渡口','转向',2],[
    pair([0,'raft',1.272,2.74,-.135,8.14],
      ['leaf','推莲叶靠岸',null,dial(['池心','浮萍','渡口'],2,'叶尖')],
      ['oar','叶柄作舵',null,balance(4,2,'偏舵')])
  ],{event:'lotus',line:'一片叶子坐不下两个人。你划回来的第二片，叶尖正好碰到我的鞋。',goal:'靠到岸边'}),
  scene([14,'two-blooms','并蒂花开','引流',2],[
    pair([1,['flower','stairs'],.524,2.157,.825,6.93],
      ['leaf','拨叶引余水',null,course(petals,[0,1,2],'余水')],['sluice','接通细水',null,switches(['侧孔','根须','泉眼'],6,'花梯')])
  ],{event:'petals',line:'最先开的那朵把水留给了另一朵。我们抬头，才发现它们长在同一根枝上。',goal:'踏过花瓣'}),
  scene([15,'pocket-stair','雨衣口袋','折叠',2],[
    pair([0,['fold','jump'],-.62,2.735,.479,6.799],
      ['pocket','翻出口袋',null,unfold([3,1],'口袋边')],['peg','垂下袖口','peg',unfold([2,0,3],'外袖')])
  ],{event:'raincoat',ground:'bed',line:'晾在花园里的雨衣里，居然有一片还没淋湿的天空。',goal:'穿过袖口'}),
  scene([17,'glasshouse-ray','花房的镜子','导光',2],[
    pair([1,['beam','flower'],1.25,2.06,.35,6.96],
      ['shutter','集中日光',null,switches(['西窗','东窗'],2,'育苗盘')],['mirror','分光给两扇窗',null,dial(['单束','双束'],1,'镜面')])
  ],{event:'mirror',line:'你把太阳分给两扇窗。我只留了一扇，正好够那一盘幼苗晒个午觉。',goal:'回到暖房'}),
  scene([18,'windmill-bank','风车堤岸','控风',3],[
    pair([0,['sail','shade'],.73,3.037,.469,8.195],
      ['fan','收窄风口',null,balance(5,2,'迎风面')],
      ['windmill','改变叶片挡位',null,fork('飘带指向',[
        ['顺风','斜升风 · 走空路','sail'],['逆风','吹向侧墙'],['背风','风停在堤下','shade']
      ],'留一条到堤岸的路')])
  ],{event:'windmill',line:'风车慢下来，围巾也慢下来。你等我飞得稳了才松开挡风板。',goal:'落在堤上'}),
  scene([19,'borrow-a-leaf','借一片荷叶','铺路',2],[
    pair([1,['raft','flower'],-1.26,2.245,.07,6.882],
      ['net','把短叶补在前面','leaf',steps(['侧边','后沿','缺口'],[1,2])],['leaf','把长叶推到缺口'])
  ],{event:'lily',line:'只借了一片荷叶，走完路却多了一条开满花的桥。',goal:'把叶子送回去'}),
  scene([20,'safe-seedling','花冠下护苗','搬运',3],[
    pair([0,['ride','stairs'],.183,2.76,1.184,7.174],
      ['tray','抬高苗盘','seed',balance(1,4,'越墙高度')],['basket','插入水塔槽',null,weight([1,3,4],5,'吊篮配平')])
  ],{event:'seedling',line:'花苗到了高处。海风带来一点咸味，月月的信封上也长出一片小叶子。',goal:'在花冠下碰头'})
];
