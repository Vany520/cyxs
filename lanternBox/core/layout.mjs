export const names=['怡怡','月月'];
export const optional=[2,3];
export const chapter=['A','B','C','D','E'];
const room=(title,w,d)=>({title,w,d,doors:[],sites:[],blocks:[]});
export const layouts={
  A:room('拱窗卧室',13,10),B:room('炉火客厅',16,12),C:room('环形书房',14,12),
  D:room('书柜夹层',14,8),E:room('风标屋顶',17,11)
};
const entryInset=1.25;
export function arrival({x,z,wall,key}){
  if(key==='high'&&x>0)return {x:7.4,z};
  return {x:x-(wall==='side'?Math.sign(x)*entryInset:0),z:z+(wall==='back'?entryInset:0)};
}
function gateway(key,gate,pair){
  for(const [i,[area,x,z,label]] of pair.entries()){
    const layout=layouts[area],to=pair[1-i][0];
    const wall=z===-layout.d/2?'back':'side';
    const door={key,gate,to,x,z,wall,label:label||layouts[to].title,kind:'door'};
    layout.doors.push({...door,at:arrival(door)});
  }
}
gateway('AB',1,[['A',6.5,0.3],['B',-8,1]]);
gateway('BC',1,[['B',8,1],['C',-7,1]]);
gateway('BE',1,[['B',-3,-6,'屋顶检修梯'],['E',-8.5,1,'下楼回客厅']]);
gateway('CD',4,[['C',3.9,-6],['D',-7,0]]);
gateway('DB',6,[['D',7,0,'炉后暗门'],['B',3,-6,'印轮暗门']]);
gateway('high',2,[['B',8,-3.8,'书房高廊'],['C',-7,-3.8,'客厅高廊']]);
gateway('AE',3,[['A',-6.5,1.5,'屋顶天窗'],['E',8.5,1,'卧室天窗']]);

function site(area,details,point){
  const [id,label,icon,seat]=details,[x,z,ax,az,height]=point;
  const key=seat==null?`item${id}`:`item${id}-${seat}`;
  layouts[area].sites.push({id,label,icon,x,z,height,key,seat,kind:'site',at:{x:ax,z:az}});
}
site('A',[1,'窗边的来信','mail'],[0,-2.95,0,-1.35,1.64]);
site('A',[10,'旅行港灯','sun'],[3.65,-2.95,3.65,-1.32,1.98]);
site('B',[2,'高廊软梯','chevrons-up'],[5.8,-3.7,5.8,-2.2,1.64]);
site('B',[5,'星砂秤','gem'],[-4.75,2.7,-4.75,.97,1.8]);
site('B',[8,'炉火印台','mail'],[0,-4.65,0,-2.69,1.65]);
site('C',[4,'柜前书脊','book-open',0],[0,.54,0,1.72,1.8]);
site('C',[4,'柜后拉绳','moon',1],[0,-1.14,0,-2.38,1.8]);
site('D',[6,'活字印轮','rotate-3d'],[0,-2.55,0,-.59,2.1]);
site('E',[3,'鞋印瓦','compass'],[5.8,2.3,4.55,2.3,.55]);
site('E',[7,'钟楼纸带','clock'],[-4.8,-3.85,-4.8,-1.8,2.38]);
site('E',[9,'星镜台','sparkles'],[3,-3.6,3,-1.8,1.95]);
function memory(room,[label,first,both],[x,z,ax,az]){
  layouts[room].memory={kind:'memory',key:'memory',icon:'sparkles',height:.39,
    label,first,both,x,z,at:{x:ax,z:az}};
}
memory('A',['床底的画','床板下压着小时候的画。拱窗旁，留着半个手印。','两个手印挨在一起。原来那扇窗是我们画的。'],[-4.4,-.72,-4.4,.51]);
memory('B',['小风箱','风箱一压，炉灰里跳出几点金星。','两串火星挨到了一起，像窗帘上那串小灯。'],[2.1,-3.66,2.57,-2.55]);
memory('C',['夹张书签','书页上写着：“我在海边等你。”旁边夹好了一张书签。','翻到同一页了。两张书签露在书外，像一对小旗。'],[4.4,2.8,4.4,1.57]);
memory('D',['试印一枚','在废纸上印了一下。还有一枚空白的印框。','第二枚印有点歪，和床下的旧画一模一样。'],[3.86,2.43,3.86,1.29]);
memory('E',['海风标','风向标转了半圈。港口的白帆也转了个身。','两条彩带在风里碰了一下，又一起飘向海湾。'],[0,-4.65,0,-3.45]);
function solid(area,boxes){
  layouts[area].blocks=boxes.map(([x,z,w,d])=>({x,z,w,d}));
}
solid('A',[[0,-2.95,3.25,1.32],[3.65,-2.95,1.7,1.46],[-4.4,-2.92,2.9,3.36],[-5.49,3.6,1.64,1.44],[5.6,3.58,1.5,1.6]]);
solid('B',[[5.8,-3.7,2,1.6],[-4.75,2.7,3.4,2],[0,-4.65,3,2.25]]);
solid('C',[[0,-.3,5.2,1.65],[-4.46,-5.36,1.05,.9]]);
solid('D',[[0,-2.55,5.5,1.9],[-5.68,-3.49,2.1,1.45],[5.68,-3.49,2.1,1.45]]);
solid('E',[[-4.8,-3.85,3.2,2.4],[3,-3.6,2.5,2.1]]);
export const doorsFrom=(room,q)=>layouts[room].doors.filter(d=>q.done.includes(d.gate));
export const targets=room=>[...layouts[room].doors,...layouts[room].sites,layouts[room].memory];
export const byKey=(room,key)=>targets(room).find(t=>t.key===key);
export const placeOf=id=>chapter.find(r=>layouts[r].sites.some(s=>s.id===id));
