export const optional=[2,3,15,19,22,26,33,34,44,45];
export const chapters=['灯港阁楼','雨后花园','贝壳浅湾','发条游园会','风吹晒台'];
export const perChapter=10;
export const chapter=id=>Math.floor((id-1)/perChapter);
const before=[null,
  [],[1],[1],[1],[1],[4],[1],[5,6],[7,8],[9],
  [10],[11],[11],[13],[11],[12],[14],[16],[13],[17,18],
  [20],[21],[21],[21],[24],[21],[23],[25,27],[21],[28,29],
  [30],[31],[31],[31],[31],[32],[35],[36,37],[36],[38,39],
  [40],[41],[41],[41],[41],[43],[42],[46],[47],[48,49]];
export const available=(id,completed)=>!!before[id]&&before[id].every(completed);
export const memories=w=>id=>!!w.gifts[id];
export function paths(w){
  const done=memories(w),all=before.slice(1).map((_,i)=>i+1);
  return all.filter(id=>!done(id)&&available(id,done)).sort((a,b)=>Number(optional.includes(a))-Number(optional.includes(b)));
}
export const titleFor=id=>chapters[chapter(id)];
export const shortcuts={2:[4,5],3:[1,7],15:[13],19:[11,17],22:[23,27],33:[37,38],45:[42,47]};
export function nearRoutes(w){
  const connected={1:[3],4:[2],5:[2],7:[3],11:[19],13:[15],17:[19],23:[22],27:[22],37:[33],38:[33],42:[45],47:[45]};
  const linked=shortcuts[w.current]||connected[w.current]||[];
  return linked.filter(id=>w.gifts[optional.includes(id)?id:w.current]&&available(id,memories(w)));
}
function coast(g,id){
  if(id===21&&g[20])return '浮尺上的两圈盐，恰好和花冠底下的印子一样宽。';
  if([23,27].includes(id)&&g[22])return '从低滩过来的脚印横穿了木栈桥。网绳下已经空了。';
  if(id===28){
    if(g[26])return '从信箱里捞回的弯道图贴在水道边。把纸倒过来，走过的水路又连在了一起。';
    if(g[25])return '那块带着沙的浮牌搭在船边，晒出了两截指印。';
    if(g[27])return '跳板还没收。船尾多了一只松开的绳圈。';
  }
  if(id===30&&g[30])return '旧灯已经到了岸上。船轻了，最高那道水痕也露了出来。';
  if(id===30&&g[29])return '月月：“那句慢一点，怎么跟到了这儿？”';
  return '';
}
function fair(g,id){
  if(id===31&&g[30])return '船坞那一头的踏板放平了。我们带着灯走过来，票根还粘着细砂。';
  if([37,38].includes(id)&&g[33])return '高处的横索上还挂着一点糖霜。回去的路也变甜了。';
  if(id===38&&g[38])return '我们试过两条肩带。月月：“可以慢慢选，真好。”';
  if(id===40&&g[40])return '月月把整张旧航图收进了怀里，边角正好贴着那封信。';
  if(id===40&&g[34])return '还没到顶，已经看得见那只泡泡篮了，篮底的光圈小得像一枚纽扣。';
  return '';
}
function roof({gifts:g,states},id){
  if(id===41&&g[40])return '从轮顶看见的那件小白衫，就挂在我们头顶。';
  if([42,47].includes(id)&&g[45])return '瓦沟边缠着刚才留下的那根红毛线。另一头通到晾杆背后。';
  if(id===44&&states?.[44]?.printed)return states[44].people?'相纸上的两道剪影靠得很近。':'这张照片只留下了窗景。云和屋瓦各占了一半。';
  if(id===46&&g[16])return '小猪还是喜欢睡中间，这次边上多了一片暖烘烘的布鳍。';
  if(id!==50)return '';
  if(g[50])return '檐梯已经放好了。外圈的光照在信纸上，灯心依然暗着。今天先不封口。';
  if(g[48]&&g[49])return '日影落到箱轮底下，浅浅的一道，和屋脊上的轮印接上了。';
  if(g[48])return '收衣篮空了，檐口多了一只防雨箱。';
  if(g[49])return '檐下接住了最后一截影子。';
  return '';
}
// 汇合处只读取沿途已经带回来的东西。单关重玩仍保留旅程的痕迹。
export function echo(w,id){
  const g=w.gifts;
  if(id>40)return roof(w,id);
  if(id>30)return fair(g,id);
  if(id>20)return coast(g,id);
  if(id===1&&g[10])return '两道影子肩挨着肩。港灯外圈还亮着，地门的缝里有股青草味。';
  if(id===1&&g[3])return '床尾多了一级小梯，头顶的天窗正落进一小块蓝。';
  if([5,6,8].includes(id)){
    if(g[8])return '怡怡：“歪就歪吧。看得出是咱俩。”';
    if(g[5]&&g[6])return '热板和纸模碰在一起。月月：“小时候，咱俩把窗画得这么歪？”';
    if(g[5])return '铜板还热，板心却空着一弯月亮。';
    if(g[6])return '先到的纸模留在托盒里，边角冷得直往上翘。';
  }
  if(id===9&&g[7]&&g[8])return '高处传来钟声。压在镜架下的窄纸条写着一横、一钩。';
  if(id===10&&g[10])return '月月：“我想带着它走。里面那一点，慢慢找。”';
  if(id===11&&g[19])return '花门背后浮着一座叶桥，桥那头就是起雾的温室。';
  if(id===16&&g[12])return g[16]?'窗边的袖口干透了。两边的枕头一样高。':'窗边晒着一截湿袖口，檐下那场雨还没有过去。';
  if([17,18,20].includes(id)){
    if(g[20])return '怡怡：“原来刚才那股风，是从海上来的。”';
    if(g[17]&&g[18])return '月月：“等风停的这会儿，它又长了一点。”';
    if(g[17])return '风把叶背吹得发白。托座的挡板护住了苗盘。';
    if(g[18])return '风先停了，空篮里的一滴雨笔直地落了下去。';
  }
  return '';
}
