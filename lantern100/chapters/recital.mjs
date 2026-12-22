import {scene,pair} from '../core/format.mjs';
import {dial,steps,balance,tune,unfold,course,rings,weight} from '../core/devices.mjs';
import {fork,reply,circuit,carryOver} from '../core/choices.mjs';

const drum=fork('鼓面落点',[
  ['鼓心','雨水沿鼓面打滑'],['东缘','外侧低边下沉','jump'],['西缘','靠近鼓架','stairs']
],'选择干燥扇区');
const bow=fork('琴弦间距',[
  ['一二','短弦并肩','rope'],['一三','第三根绷得太紧'],['二三','长弦铺成低桥','key']
],'先绷紧两根邻弦');
const clef=fork('和弦支路',[
  ['低阶','弱音被盖住'],['中阶','先黑键后白键','key'],['上阶','先白键后黑键','beam']
],'避开谱线上重叠的音');
const notes=['圆','菱','三角','方'];
const chord=carryOver(1,[null,weight([1,2,4,5],8,'中阶和声'),weight([1,2,4,5],7,'上阶和声')]);
const finale=carryOver(1,[null,tune(notes,[3,1,2,0],'黑键收尾'),tune(notes,[0,2,1,3],'白键收尾')]);
export const recital=[
  scene([51,'door-chime','门铃醒了','传讯',2],[
    pair([0,['stairs','beam'],-.746,2.685,.186,6.344],
      ['bell','拉铃投出锁舌'],['bolt','按住实心门闩',null,fork('门闩',[
        ['虚影','影子慢半圈'],['实线','门把弹出','stairs']
      ],'铃影落在实线上')])
  ],{event:'chime',ground:'desk',line:'门铃打了个哈欠，慢了半圈才响。门把在你那边弹了出来。',goal:'推门进厅'}),
  scene([52,'breathing-pipes','风琴的呼吸','控风',3],[
    pair([1,['sail','ride'],.537,2.122,.539,8.936],
      ['horn','换到回风管口',null,circuit(5,2,3,'联动相邻管')],
      ['fan','展开风箱',null,balance(2,5,'限位环')])
  ],{event:'bellows',line:'好长的一口气。我们两个踩在同一架风琴的呼吸上。',goal:'到风箱上沿'}),
  scene([53,'folding-stand','会弯腰的谱架','支撑',3],[
    pair([0,['gear','stairs'],1.127,2.738,.827,6.885],
      ['shelf','卡住低谱架','pin',dial(['上档','中档','支点','倾斜'],2,'卡销')],
      ['brace','把高架搭成斜撑','pole',steps(['架背','下沿','撑位'],[0,1,2])])
  ],{event:'stand',ground:'book',line:'谱架弯了弯腰。我把卡销拔出来时，压在下面的一页曲子飞了起来。',goal:'收起曲谱'}),
  scene([55,'comb-in-a-box','八音盒小巷','转向',3],[
    pair([1,'gear',-.627,3.218,.428,7.307],
      ['gear','拉出短梳齿',null,course(['凹槽','短齿','转角'],[1,0,2,1],'音锤过弯')],
      ['spool','拨动圆筒',null,rings([2,3],4,'对齐凹口')])
  ],{event:'musicBox',ground:'desk',line:'八音盒里藏着一条小巷。转过最窄的那个弯，就听见你走过来的声音。',goal:'绕过音锤'}),
  scene([56,'pocket-melody','装进口袋的旋律','接力',3],[
    pair([0,['beam','shade'],.126,2.613,.27,6.931],
      ['horn','把短句封进纸筒','note',unfold([2,3,0],'密合封口')],
      ['horn','隔墙放出回声','note',tune(notes,[1,0,3],'震松窗栓'),'chord'])
  ],{event:'soundTube',line:'我们把一小段旋律装进口袋，走过厚厚的墙，再把它放出来。',goal:'翻到窗外'}),
  scene([57,'drum-drops','鼓皮上的雨点','落点',4],[
    pair([1,['jump','stairs'],-1.265,2.38,.42,7.878],
      ['drum','压出低边',null,reply(null,null,steps(['东沿','低边','内侧'],[0,2,1]),steps(['鼓架','西沿','低边'],[1,0,2]))],
      ['drum','标出重落点','flag',drum]),
    pair([1,['jump','key'],1.145,2.165,.892,7.131],
      ['ivory','收住尾音',null,tune(notes,[2,1,0],'鼓边回音'),'chord'],['drum','踩住低边绷平鼓面',null,balance(1,4,'鼓皮')])
  ],{event:'drums',ground:'circus',line:'雨点把鼓面敲得乱七八糟。你在边上踩住它，我才站稳了。',goal:'踩回琴台'}),
  scene([58,'bridge-of-strings','琴弦织桥','牵引',4],[
    pair([0,'rope',.971,3.112,.597,8.251],
      ['harp','选两根邻弦',null,bow],['winch','挪琴码升扶索','hook',reply(null,rings([1,3],4,'短弦'),null,balance(5,1,'长弦'))])
  ],{event:'lyre',line:'脚下织着两根弦，手里还有一根。每多走一步，你便替我把琴码往前挪一点。',goal:'拨动最后一弦'}),
  scene([59,'quiet-page','安静的一页','遮挡',2],[
    pair([1,['shade','floor'],.318,2.238,.326,6.521],
      ['base','合上共鸣盖',null,dial(['半开','贴合','偏斜'],1,'共鸣盖')],['screen','推屏挡住杂音',null,steps(['墙根','振纹'],[1,0])])
  ],{event:'quiet',ground:'book',line:'这一页没有音符。安静下来，我听见你不自觉地哼了一句。',goal:'翻过空白页'}),
  scene([60,'held-note','没弹完的后半句','合奏',4],[
    pair([0,'key',-1.274,2.021,.51,7.102],
      ['ivory','留住延音',null,tune(notes,[0,2,1,3],'前半句'),'chord'],['ebony','选择接句层',null,clef,'chord']),
    pair([0,['key','stairs'],1.511,2.715,.776,7.27],
      ['ebony','拼出和弦','note',chord],['ivory','弹出后半句',null,finale,'chord'])
  ],{event:'coda',line:'你留了最后一个延音，说先别弹完。那时我还不知道，它会等我们那么久。',goal:'关上琴盖'})
];
