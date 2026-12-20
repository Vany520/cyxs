export const chapters=['灯港阁楼','雨后花园','发条游园会','午夜邮局','星海归途'];
export const num=n=>String(n).padStart(2,'0');
// 每小节由所在岛的协作机关与一段手排的空中路线组成，末尾回到合流岛。
const entries=[
 ['窗台初见','玻璃暖房','house','wood','pair:ab','点亮两盏窗灯，踏过木板，在拱窗下会合。'],
 ['换我托住你','悬灯码头','crane','dock','hold:lr pair:a','月月给吊灯供电，怡怡先到对岸拉下锁扣。'],
 ['两只小脚印','屋顶晒台','chimney','tile','steps:brl','沿晒衣绳下的足迹交替踩点，再跳过瓦脊。'],
 ['铃铛藏在书里','黄铜琴室','bell','key','chime:ls echo:r','两人一起顶铃，接着记住另一人的两次起跳。'],
 ['星屑分两袋','萤石天井','prism','gem','collect:avb pass:l','各自拾起碎光，再把灯芯交到同伴手里。'],
 ['书脊上的捷径','折页工坊','books','book','wheel:lr mirror:sv','绕轴打开书架，让两个身影在页缝对称。'],
 ['书页绕钟行','云梯藏书阁','clock','book','read:vvh signal:llsv','一人看书签，一人落印。转过钟面时交换线索。'],
 ['一封暖信','炉火小屋','stove','wood','pass:mf return:rl','把两封信分别交给对方，跨过移动的壁炉架。'],
 ['错落的灯芯','星盘修造所','dial','brass','beam:lpv chime:fr','调整两面反光镜，再踏醒悬空灯芯。'],
 ['阁楼最后一盏灯','港湾钟楼','tower','tile','hold:lf steps:rs fuse:vb','稳住第一座桥，校准末灯，夜色就会退去。'],
 ['露珠小径','露草溪谷','dew','leaf','net:ml seed:pf','拉起丝线兜住露珠，把水分送给另一朵花。'],
 ['为你撑伞','雨伞浮桥','parasol','parasol','shade:fm pair:vl','一人举伞挡雨，另一人沿阴影找路。'],
 ['水上邮差','流萤水巷','canal','water','river:','各执一桨穿过六道灯门，快慢桨决定航向。'],
 ['并蒂花开','水仙温室','daisy','flower','seed:pfp sync:rl','为搭档催开花瓣，落稳后一起起跳。'],
 ['双生莲开','风铃莲池','lotus','leaf','start:pfm net:rpfv','下砸花苞唤醒对岸的叶片，汇合后捞起花粉。'],
 ['伞下留个位置','小雨市集','kiosk','parasol','carry:mlr shade:fp','一起托着雨伞护送花苗，留一片干燥的地面。'],
 ['花房的镜子','镜面玫园','mirror','gem','mirror:rvh beam:lf','先找镜中的另一半，再把反光转进花心。'],
 ['雨停之前','风车堤岸','windmill','leaf','gust:mlf dash:dr','两人分控风向与高度，冲出雨幕。'],
 ['萤火的渡口','蒲草摆渡','ferry','dock','return:ft hold:mr collect:pb','在漂浮木筏间接力，守住码头，找回岸灯。'],
 ['绣球花之约','花冠水塔','hydrangea','flower','wheel:pf shade:ml duet:vh','拧开花洒，护住花芽，在花冠上轮流奏响水铃。'],
 ['棉花糖入口','云糖检票口','arch','candy','dash:dr sync:hu','冲过彩圈，用同一次起跳唤醒糖霜喷泉。'],
 ['转起来的木马','旋转木马','carousel','brass','wheel:mf duet:rhf','推着对面的木马转一圈，按一来一回的节拍顶铃。'],
 ['借你一双翅膀','云糖弹跳台','wings','candy','spring:pu flip:ul','踩弹板替对方升空，再互换发射手和接应手。'],
 ['空中接力棒','远投索道','pulley','dock','toss: dash:df','月月拿钩，怡怡抛出搭档。落地以后把怡怡拉上来。'],
 ['泡泡会飞走','泡泡浴场','bubble','bubble','pop:ffp gust:mrv','用下砸戳破气泡，再一起驾驭上升气流。'],
 ['逆拍碰碰车','霓虹车场','bumper','key','reverse:hd pulse:lr','从月月起拍，等转盘亮起再按铃。'],
 ['草莓蛋糕巡游','草莓厨房','cake','cake','carry:mr spring:up net:fb','一人一边抬起蛋糕，在弹跳台上捕捉草莓。'],
 ['冰淇淋阶梯','焦糖火山','volcano','cake','start:puh layer:pul','踩实布丁再借力升高，拼出分层冰淇淋。'],
 ['勇气试营业','热气球船坞','balloon','candy','gust:wd dash:mu flip:vl','驾驭热气球，穿越金环，再交换一次蹦床。'],
 ['摩天轮顶的约定','月光巨轮','wheel','brass','wheel:fvu echo:dr sync:mh','转起摩天轮，打出一样的节拍，在顶点合跳。'],
 ['寄给明天','邮票印刷厂','stamp','mail','read:fs pass:dm','怡怡读邮编，月月盖邮戳，别忘了交接信件。'],
 ['回信请盖章','信封仓库','letter','mail','signal:rlp collect:zh','交换读信人，越过折起来的信封，分别归档。'],
 ['倒映的信箱','倒影长廊','box','gem','mirror:fm reverse:vh read:db','先找对称点，再反着敲钟，最后合上密码锁。'],
 ['风筝邮差','纸鸢山城','kite','kite','gust:wlw net:mf','一人管横向、一人管纵向，把纸鸢引进风门。'],
 ['寄存一束星光','月票寄存处','vault','brass','return:zd pulse:fm beam:vs','送回藏起来的灯，按准脉冲，接通镜面光路。'],
 ['分拣台的秘密','自动分信塔','sorter','mail','sort:tv signal:md read:hl','分拣两色信件，再轮流读出分属两侧的暗号。'],
 ['时间的背面','倒转时钟','inverse','key','reverse:flt mirror:zd order:vp','倒着轮奏，在镜面里展开反向足迹。'],
 ['没来得及说的话','暮色站台','station','tile','memory:tvl return:ft knock:tt','一人留下三枚脚印，一人复现。列车门就要关了。'],
 ['越过末班车','流星夜车','express','train','start:tdktdz','隔着两个时刻冲过光圈，敲窗为看不见的对方点灯。'],
 ['借来的影子','镜门大厅','twin','gem','swap:fm shade:dl memory:vh','从镜门换位，借伙伴的影子穿过门厅，重走记忆里的路。'],
 ['云端第一站','云锚空港','airship','cloud','toss: wings:wmv','将搭档抛向空港，收紧钩索，再从云台起飞。'],
 ['牵住流星','织星船厂','spool','star','net:dzf collect:wm beam:hp','让星线中段扫过流星，锁住三道光轨。'],
 ['北斗的回声','七星琴廊','lyre','key','duet:vd signal:mu pulse:wf','把七星变成旋律，读出三位数，听准下一拍。'],
 ['远方的灯塔','雾岸孤灯','beacon','cloud','hold:mw read:dr beam:fl','守住灯塔的光，从另一边回传灯号，转动透镜。'],
 ['迷路的小行星','磁极环带','planet','meteor','magnet:md swap:ph net:wh','一推一吸让行星归位，换到对面重新牵线。'],
 ['星风滑翔','极光浮岛','glider','cloud','wings:wwh gust:wrw','跃起后保持第二跳张翼，沿气流绕过浮岛。'],
 ['星环下的影子','日食瞭望台','eclipse','star','shade:zm flip:ud mirror:fw','移动挡板接住影子，互相弹射，填满日食的两面。'],
 ['第二下','月背音场','drums','meteor','echo:ml memory:wd reverse:puf','用两次起跳传递间隔，复刻足印，倒奏最后一段。'],
 ['窗台上的信','归帆邮亭','quay','mail','sort:vf order:dm pass:hw chime:zv','找出画着拱窗的那封信，一路送到钟楼下。'],
 ['这次，碰到了','极光天文台','orrery','star','fuse:wd wheel:puf echo:fm pair:lr','各自旋转半片星图，让两道影子重合。一起敲响回家的灯。']
];
// 水平弯折、高差、纵深、双路半间距、特殊运动。
const spans={
  a:[0,.15,5,0],b:[.4,.45,4.6,0],l:[-2.3,.58,4.35,0],r:[2.3,.62,4.35,0],
  s:[-1.7,-.47,4.25,0],v:[0,1.3,4.55,2.28],h:[.52,2.36,4.4,2.35],
  m:[-.42,.34,4.82,2.53,'drift'],f:[.57,.28,4.48,2.15,'lift'],
  p:[0,.47,4.8,2.37,'slam'],u:[0,4.7,4.85,2.39,'spring'],
  d:[0,.15,6.81,2.34,'rush'],w:[0,-.72,9.8,2.35,'wind'],
  t:[0,.46,5.22,2.51,'train'],k:[0,.56,4.72,2.6,'knock'],z:[0,-.33,4.55,2.49,'cross']
};
const patch=(pos,kind,span)=>({...pos,kind,split:0,w:span,d:span});
function span(row,code,mirror){
  const [dx,dy,dz,split,kind='step']=spans[code];
  const cross=kind==='cross',side=cross?-row.side:row.side;
  const x=row.x+dx*mirror,z=row.z-dz-(row.big?2.55:0);
  const w=split?3.68:5.35;
  return {x,z,y:row.y+dy,split,w,d:kind==='train'?4.96:3.97,kind,side};
}
function layout(script,index){
  const rows=[],zones=[];
  let cursor={x:0,y:0,z:0,side:1},mirror=index%2?1:-1;
  for(const item of script.split(' ')){
    const [key,line]=item.split(':'),gi=zones.length;
    const start=rows.length;
    cursor={...patch(cursor,key,10.8),big:true,gi};rows.push(cursor);
    for(const code of line){cursor={...span(cursor,code,mirror),gi};rows.push(cursor)}
    zones.push({key,start,stop:rows.length,gi});
    const dz=key==='toss'?14:line?7.25:12;
    cursor={x:cursor.x,y:cursor.y+.14,z:cursor.z-dz,side:cursor.side};mirror=-mirror;
  }
  rows.push({...patch(cursor,'end',10.8),big:true,gi:zones.length});
  return {zones,rows};
}
export const levels=entries.map(([name,place,landmark,deck,script,story],i)=>({
  index:i+1,ch:Math.floor(i/10),name,place,landmark,deck,script,story,...layout(script,i+1)
}));
export const book=n=>levels[n-1]||levels[0];
export const act=s=>book(s.level).zones[s.stage];
export const base=s=>book(s.level).rows[act(s)?.start??book(s.level).rows.length-1];
export const last=s=>book(s.level).rows.length-1;
export const apart=s=>s.level===39;
export const ghost=s=>s.level>=40&&(s.level<50||!s.stage&&!s.gate.fixed);
export const side=i=>i?1:-1;
export function tile(s,i,n,t=s.t){
  const row=book(s.level).rows[n],d=side(i),a=t/110+n*2+i*Math.PI;
  const p={...row,n,x:row.x+d*row.split*row.side};
  if(p.kind==='drift')p.x+=Math.sin(a)*.81;
  if(p.kind==='train')p.z+=Math.sin(a)*.65;
  if(p.kind==='lift')p.y+=Math.sin(a)*.62;
  return p;
}
