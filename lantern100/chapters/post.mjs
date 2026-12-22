import {scene,pair} from '../core/format.mjs';
import {dial,steps,balance,switches,unfold,course,rings,weight} from '../core/devices.mjs';
import {fork,reply,circuit,water} from '../core/choices.mjs';

const pinMap=fork('保留哪条铁路',[
  ['压左翼','露出右岔 · 高架','stairs'],['正中','卷边遮住两岔'],['压右翼','露出左岔 · 隧道','shade']
],'留出能钉住的交点');
const express=fork('分开上下行',[
  ['一号','会与空筒相撞'],['二号','先让空筒进旁袋','ride'],['三号','余轨绕楼一圈','gear']
],'找一条空轨');
const anchor=fork('避开塔尖',[
  ['高桩','绳影扫过塔尖'],['外桩','大半径 · 内索缩两格','rope'],['短桩','先在塔台停靠','ride']
],'让绳影绕开塔尖');
export const post=[
  scene([61,'stamp-print','邮票印刷厂','折叠',3],[
    pair([1,['fold','gear'],1.29,2.328,.541,7.962],
      ['stamp','把凸印折到纸背','ticket',unfold([1,0,3],'反面印边')],['paper','翻起版纸',null,rings([1,2],4,'印框')])
  ],{event:'press',ground:'book',line:'背面的印纹凸了起来，是我们住的那条街。第一张邮票，还是寄给明天。',goal:'从出纸口滑出'}),
  scene([62,'flying-post','风筝邮差','控风',3],[
    pair([0,['rope','sail'],-.868,2.985,.672,8.591],
      ['fan','横风绕塔','kite',dial(['逆风','上升','横风','顺风'],2,'尾穗')],
      ['spool','收短风筝尾线',null,balance(5,2,'扣信高度')])
  ],{event:'kite',line:'风筝绕开钟塔，把线垂到我身边。邮票贴好了，这封信也有了翅膀。',goal:'扣好信封'}),
  scene([63,'capsule-lift','把信送上二楼','分流',4],[
    pair([1,['ride','gear'],.55,2.577,1.42,7.64],
      ['track','引空筒走下行槽','note',reply(null,null,course(['旁袋','上行','下行'],[0,2,1],'临停空筒'),rings([3,2],4,'回环轨'))],
      ['slot','腾出上行邮筒',null,express]),
    pair([0,['floor','stairs'],-1.23,2.052,.39,6.38],
      ['lever','压进检修门',null,circuit(0,14,4,'联动相邻闩')],['bolt','拨回信筒','key'])
  ],{event:'capsule',line:'满筒上楼，空筒下楼。检修门弹开，里面塞着一大把寄给未来的信。',goal:'登上二楼'}),
  scene([64,'map-paperweight','小猪按住这一页','支撑',3],[
    pair([0,['gear','stairs'],-.298,2.869,.557,7.364],
      ['board','用小猪压住地图','pig',pinMap],
      ['track','钉住铁轨交点','pin',reply(null,steps(['右岔','北桥','高架'],[0,2]),null,steps(['左岔','洞口','内轨'],[1,0,2]))])
  ],{event:'mapPin',ground:'book',line:'压过被角的小猪又帮了我们一次。这回它一动不动地坐在地图上，替你留出一条路。',goal:'切换道岔'}),
  scene([65,'perforated-letter','邮戳下的暗路','导光',4],[
    pair([1,['beam','shade'],.839,2.281,.237,7.899],
      ['prism','叠好上下透孔','letter',rings([3,2],5,'平移上层')],
      ['lamp','照亮信纸水印','torch',circuit(10,6,4,'联动相邻孔')])
  ],{event:'watermark',line:'光穿过薄薄一张纸，在暗门背面照出一小片月牙。再挪一点，就成了满月。',goal:'打开暗门'}),
  scene([66,'one-open-gutter','连廊里的雨','引流',3],[
    pair([2,['wet','shade'],.044,3.193,.127,7.263],
      ['sluice','开左槽，保右廊',null,water([2,3],1,'左槽水位')],
      ['valve','开右槽，保左廊',null,water([3,4],1,'右槽水位')])
  ],{event:'gutter',line:'“你先走。”我们同时说了一句。等其中一个人站稳，再把水引向另一边。',goal:'到干燥的回廊'}),
  scene([67,'around-the-tower','挂号信绕塔','牵引',4],[
    pair([1,['rope','gear'],-1.436,2.318,.731,7.798],
      ['winch','接住内索缩短半径','hook',reply(null,null,balance(5,3,'收短两格'),weight([1,3,4],7,'塔台配重'))],
      ['spool','挂信袋绕塔','bag',anchor]),
    pair([0,['stairs','rope'],.91,2.667,.821,7.06],
      ['bolt','扣住内环支点',null,steps(['塔底','低环','内环','副环'],[1,3,2])],['winch','从外圈接回信袋',null,rings([3,1],4,'绳影')])
  ],{event:'spire',line:'挂号信绕了钟塔一整圈。你把手指放到收件人那一栏，问我：明天住在哪一站？',goal:'回到外圈'}),
  scene([69,'postcard-return','退回来的明信片','传讯',3],[
    pair([1,['stairs','fold'],1.19,2.118,.571,6.969],
      ['screen','沿坡拨开挡片',null,course(['左','右','上'],[1,2,0],'反印倒读')],
      ['stamp','印出斜坡方向','letter',dial(['反面','边缘','正面'],2,'印面')])
  ],{event:'postcard',ground:'book',line:'退回来的明信片上多了一枚戳。翻到正面，是通往午夜车站的路。',goal:'看清回印'}),
  scene([70,'mail-cart','归港信上车','搬运',4],[
    pair([0,['gear','stairs'],1.157,2.253,.844,7.97],
      ['cart','推邮车跨短轨','letter',steps(['入口','中段','轨口','车边'],[0,2,3,1])],
      ['tray','固定信袋','bag',switches(['轮锁','袋扣','边栏','活板'],7,'固定处')]),
    pair([1,['fold','floor'],-.938,2.806,.177,6.814],
      ['lever','收车靠站',null,balance(2,5,'站台高度')],['tile','伸出车尾板',null,unfold([3,0,2,1],'跨过车缝')])
  ],{event:'mailCart',line:'最后一袋信放好了。站务员递过来两张车票，我们谁也没看背面。',goal:'赶上夜车'})
];
