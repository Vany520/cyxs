import {courses,skyMotes} from './sky.mjs';
export const chapters=[
 {name:'阁楼之夜',motto:'从一盏小灯开始，找到对方的脚步。',colors:[0x764052,0xae6747,0xdda665,0xffcf78,0x292746,0x673753]},
 {name:'雨后花园',motto:'把露水送到对岸，等一朵花醒来。',colors:[0x20535a,0x378880,0x84baa1,0xffda8e,0x174855,0x357675]},
 {name:'发条游园会',motto:'听清节拍，让停下的游乐园重新转动。',colors:[0x873d54,0xcc6258,0xf0a669,0xffdd89,0x382450,0xb84e65]},
 {name:'午夜邮局',motto:'你看见的线索，是我缺失的半封信。',colors:[0x403967,0x5e5ba2,0x9287cb,0x8ceaff,0x1d2257,0x6967ad]},
 {name:'星海归途',motto:'一人一半星光，拼出回家的路。',colors:[0x21365a,0x355985,0x628fc2,0xf4cb80,0x0e1836,0x584079]}
];
export const locks={I:'怡怡移灯',K:'月月移灯',Y:'双猫接力',A:'怡怡留桥',B:'月月留桥',P:'双人蓄光',J:'双铃合奏',C:'分色拾光',F:'灯火接力',G:'月光接力',H:'结伴同行',D:'同步起跳',L:'冲刺穿环',T:'日月轮奏',U:'月日轮奏',S:'怡怡助跳',R:'月月助跳',M:'怡怡读谱',N:'月月读谱',W:'交错脚印',E:'镜像站位',V:'抓钩接回',O:'双人抬蛋糕','2':'双人转轮','3':'风筝护送','4':'脚印记忆','5':'隔空交换','6':'牵线捞星','7':'引力推球','8':'避开扫光','9':'对拍回声','0':'双人拼图'};
export const routes={'=':'光桥',p:'双跳台',z:'折线浮台',x:'双色分道',m:'摇摆浮台',f:'往返渡船',b:'沉浮踏板',r:'弹力横杆',d:'冲刺长沟',v:'高低阶梯',c:'飞索'};
// Each encounter describes its lock, crossing and lane. The sign of the lane also mirrors the encounter.
const scripts=[
 ['窗台初见','经典','让窗台亮起来，收集散落的星光。'],
 ['换我托住你','B=2 P=6','这一次月月留在后面，等怡怡接过桥头。'],
 ['两只小脚印','P=4 W=1','先一同站稳，再按次序去找亮起的脚印。'],
 ['铃铛藏在书里','Jp3 P=5','跳到铃铛下面，用头顶出第一段旋律。'],
 ['星屑分两袋','C=6 Jp2','只拾取属于自己颜色的星屑。'],
 ['书脊上的捷径','Ip1 Kp6 Wp4','一人走到灯轨上移灯，一人跳上书影把它变成实体。过桥后交换角色。'],
 ['等我一下','H=3 Cp5','一起踩过三处心形印记，走快了就等一等。'],
 ['一封暖信','F=5 Jz3','带着灯火碰面，让搭档把它送到灯座。'],
 ['错落的灯芯','Wz1 Gp4 B=6','从弯曲的书页穿过，把灯从蓝色传回金色。'],
 ['阁楼最后一盏灯','B=6 Cz3 Hp1 Jz5','留桥、拾光、同行、合奏，打开通向花园的窗。'],
 ['露珠小径','Cx2 H=5','金色和蓝色的花径只托住对应的猫人。'],
 ['为你撑伞','Gx5 Pp2','让月月先送出第一颗露珠，再分头过河。'],
 ['水上邮差','Ff3 W=6','一人一桨把信送到水上邮局。同拍加速，左右变速穿过发光的灯门。'],
 ['并蒂花开','D=2 Hx4','到自己的花盘上，数到三，一起起跳。'],
 ['蜻蜓点水','Pm4 Cf1','浮叶在来回摇晃，观察一轮再跳。'],
 ['伞下留个位置','Hf5 B=1 Dz6','同路、分开、再会合，花盘要同时发亮。'],
 ['花房的镜子','E=4 Gm2','沿着镜面寻找对称的花盘，连续配对三次。'],
 ['雨停之前','Wm2 Dx5 Ff3','错开的叶片和并排的花径需要不同走位。'],
 ['萤火的渡口','Af5 Ep1 Cx6','第一人守住船灯，另一人搭船去点亮远岸。'],
 ['绣球花之约','Gm1 Ef6 Hx2 Dz4','把露珠还给花园，花开时一起跃起。'],
 ['棉花糖入口','L=4 Pp5','穿过属于你的冲刺圈，唤醒沉睡的游园会。'],
 ['转起来的木马','Tr2 Jm5','让金铃和蓝铃轮流响，再搭上红色弹力杆。'],
 ['借你一双翅膀','Y=3 Cz6','跳落压板弹起搭档，空中的猫选铃，地上的猫赶去接。换手后再来一次。'],
 ['空中接力棒','Vc3 F=1','月月拾起抓钩，怡怡把她抛到对岸。月月站稳后，用抓钩把怡怡拉过来。'],
 ['泡泡会破掉','Pb2 Lp5','落地后的泡泡会下沉，等它重新浮起也可以。'],
 ['逆拍碰碰车','Ux6 Dr2 R=4','从蓝铃开始，跳出和上一关不同的节拍。'],
 ['草莓蛋糕巡游','Op4 Sm1 Ld5','一人抬一头，跟着彼此的步子走，别让顶上的草莓滚下来。'],
 ['冰淇淋阶梯','Cv2 Ub5 H=3','每次跳到更高的台阶，注意两人的节奏。'],
 ['勇气试营业','Lr5 Td1 Rm6','越杆、飞跃长沟、互相弹射，连过三道挑战。'],
 ['摩天轮顶的约定','2m5 Sb4 Uz1 Dr6','站在转轴相对的两侧，一起顺时针绕着轴走，让摩天轮重新转起来。'],
 ['寄给明天','M=2 Fp6','怡怡看见邮编，月月负责跳到正确数字上。'],
 ['回信请盖章','N=5 Gx1','月月负责传话，怡怡根据提示盖邮戳。'],
 ['倒映的信箱','Ev6 Mm2','在镜子里找彼此，再读出漂在窗上的三位数。'],
 ['风筝邮差','3z4 Nf4 Hp1','一人管左右，一人管上下，一起把挂着信封的风筝送到渡口。'],
 ['寄存一束星光','Gd4 Ex1 Tz6','穿过断桥、对称信箱和带着节奏的钟楼。'],
 ['分拣台的秘密','Mb1 Nx5','两轮数字接力，每轮由不同的人负责读信。'],
 ['时间的背面','Uf6 Ev2 Wm4','从蓝色开始倒着敲响报时钟，踏上渡船。'],
 ['信纸上的爪印','4v3 Mz3 Lr1','怡怡在信纸上踩出三格脚印，月月记住顺序，凭记忆照着走一遍。'],
 ['最后一班夜车','Nb2 Sf5 Ud4','读信、借力、敲钟，停靠在星海之前。'],
 ['没有地址的信','5x2 Mr5 Ex1 Nb6','两人各站上一扇传送门，交换位置后再拿钥匙，找回信封上缺失的地址。'],
 ['云端第一站','Hx3 Af6 Dm2','两人一起登上云台，再决定谁先过河。'],
 ['牵住流星','6d1 Cv1 Ur4','两位猫人各牵一端，让中间的线划过星星，把流星捞回来。'],
 ['北斗的回声','Tm2 Nx6 Rb3','从远处的金铃听到一组密码，送对方升空。'],
 ['远方的灯塔','Bf1 Mv4 Ed6','月月守住船灯，怡怡到岸后回传灯塔密码。'],
 ['迷路的小行星','7b3 Db3 Fm1 Wx6','怡怡靠近小行星推一把，月月从远处吸引它，一起送它回到轨道。'],
 ['失重的邮袋','Gv1 Sr6 Nf3 Lz2','把星光穿过高台与浮船，送回出发的地方。'],
 ['星环下的影子','8=5 Ub6 Dr3 Em1','光束扫来时，怡怡挡住光，月月沿着影子穿过星环。'],
 ['月亮的另一面','9r3 Nf5 Hx4 Mb1','怡怡先跳两次，月月照着相同的间隔再跳两次。听，月背也有回声。'],
 ['拂晓五重奏','Wm4 Ld1 Gz6 Sv3 Dr5','用五次不同的配合追上第一束晨光。'],
 ['两个人的星空','0f1 Bx2 Er1 Nv6 Hb4 Dd3','各自转好手里的半块拼图，再到渡口会合，拼出回家的星空。最后一跃，咱们一起跳！']
];
const lanes=[0,-2.4,-1.55,-.75,.75,1.55,2.4];
export const levels=scripts.map(([name,src,story],i)=>{
 const index=i+1,ch=Math.floor(i/10);const stations=index===1?[]:src.split(' ').map((part,n)=>{
  const [type,route,digit]=part,lane=lanes[+digit],x=n*19;
  if(!locks[type]||!routes[route]||!lane||(type==='V')!==(route==='c'))throw Error('Bad encounter '+index+' '+part);
  // For one-off encounters, odd lanes give 怡怡 the lead and even lanes give 月月 the lead.
  const sign=Math.sign(lane),lead='VO234567890'.includes(type)?(+digit+1)%2:('BGURNK'.includes(type)?1:0);
  const notes=[1+(index+n*2)%3,1+(index*2+n+1)%3,1+(index+n+2)%3];if(notes[0]===notes[1])notes[1]=notes[1]%3+1;if(notes[1]===notes[2])notes[2]=notes[2]%3+1;
  return {n,x,type,route,lane,sign,lead,notes,anchor:[x+2,-sign*2.15],far:[x+16.1,lane],
   pads:[[x-1.35,-sign*2.18],[x+2.25,sign*2.18]],
   gems:[[x-2.6,-2.8*sign],[x-2.6,2.8*sign],[x+2.9,2.75*sign],[x+2.9,-2.75*sign]],
   pairs:[[x-2.2,-2.2*sign],[x+.2,2.25*sign],[x+3,-1.65*sign]],
   digits:[[x+1,-2.9],[x+1,0],[x+1,2.9]]}
 });
 const end=[19*stations.length+1.2,(i%3-1)*1.5],rating=Math.min(5,1+Math.floor(i/13)+(index%10===0||index%10===9?1:0));
 const motes=index===1?[]:stations.flatMap((a,n)=>[[a.x-2,-a.sign*3.65,.72],[a.x+3.55,.2,.72],[a.x+15.7,-a.lane,.7]]);
 const sky=courses[index];
 if(sky){const last=sky.rows.at(-1);return {index,ch,name:sky.name,story:sky.about,rating,sky,stations:[],end:[last.x,last.z],summit:last.y,motes:skyMotes(index),span:-last.z}}
 return {index,ch,name,src,story,rating,stations,end,motes,span:19*stations.length}
});
export const book=id=>levels[id-1]||levels[0];
export const num=id=>String(id).padStart(2,'0');
export const description=l=>l.index===1?'光桥 · 双铃 · 浮书':l.stations.map(g=>locks[g.type]).join(' · ');
export const profile=(id)=>chapters[book(id).ch];
export const isHold=g=>g.type==='A'||g.type==='B';
export const personColor=[0xffcc6a,0x78daff];
export const half=5.3;
// The same top faces feed collisions, projected landing rings and the 3D scene.
export function platforms(g,t){const {x,lane:z,sign,route:k}=g;const parts=[];
 const block=(cx,cz,w,d,h,owner=-1)=>parts.push({x:x+cx,z:cz,w,d,h,owner});
 if(k==='='||k==='r')block(9.5,z,8.5,3.12,0);
 if(k==='x'){block(9.5,-sign*2,8.5,2.45,0,0);block(9.5,sign*2,8.5,2.45,0,1)}
 if(k==='p'||k==='z'||k==='m')for(let i=0;i<2;i++)block(7.62+3.86*i,k==='z'?(i?-1:1)*sign*1.22:k==='m'?z*.61+Math.sin(t/132+i*2.3)*1.3:z,2.82,3.35,i?.62:.35);
 if(k==='v')for(let i=0;i<3;i++)block(6.85+2.65*i,z*.7+(i-1)*sign*.83,2.16,3.36,[.57,1.34,.6][i]);
 if(k==='f')block(9.5-3.12*Math.cos(t*Math.PI/288),z,3.46,3.54,0);
 if(k==='b')for(let i=0;i<3;i++)block(6.71+2.8*i,z,2.86,3.14,0);
 if(k==='d'){block(5.95,z,1.46,3.14,0);block(12.98,z,1.65,3.14,0)}
 return parts
}
