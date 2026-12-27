const stitch=[['stitchL','拨左边',3],['stitchC','拨中间',7],['stitchR','拨右边',6]];
const shadows=[['leafKey','叶'],['moonKey','月'],['starKey','星']];
const plate=['太阳','星星','月牙'];
export const lit=(state,i)=>!!(state&(1<<i));
function quilt(n){
  const pattern=bits=>stitch.map((_,i)=>lit(bits,i)?'白':'红').join('、');
  const moves=stitch.map(([id,label,bits])=>{
    const next=n^bits;
    return [id,label,next,next===5?'床头画和被面上的星星对上了。枕下掉出一封信。':`绣线扯着旁边的针脚一起翻面。${pattern(next)}。`];
  });
  return {text:`床尾三颗绣星，从左到右是${pattern(n)}。`,moves,
    clue:'画里两颗小星是白的，中间的大星是红的。三根绣线，一直垂到地毯的星纹里。'};
}
function press(n){
  const paper=n>=3,hit=n===5;
  const moves=paper?[['print','压下木柄',hit?6:n,hit?'月牙恰好印在缺口里，纸背透出一行字。':`印出一枚${plate[n%3]}，圆边露在缺口外面。`]]:
    [['feed','送进信纸',n+3,'纸边顶到了铜齿，背面响了一下。']];
  return {text:paper?'信纸铺平了，边上留着一道弯弯的空白。':'木柄下有一叠裁好的信纸。',moves,
    clue:'印台边刻着一弯月牙。铜轴从木板穿出去，在背面露出轮齿。'};
}
function type(n){
  const next=n-n%3+(n+1)%3;
  return {text:`轮口露出${plate[n%3]}。${n>=3?'有张纸贴在铜版上。':'版面上还沾着墨。'}`,
    clue:'轮上刻着三种天象，铜版的另一面印不到这里。',
    moves:[['rotate','转一格',next,`${plate[next%3]}落进了铜框。`]]};
}
function boat(n){
  const first=n===0||n===3;
  const text=['船头对着右岸的一颗红石。','纸船向左一偏，前面横着一截青枝。','','船帮挂在红石上。','桅杆歪在青枝下。'][n];
  const left=first?[3,'水从左边涌过来，船帮抵住了红石。']:[2,'船头一偏，擦着青枝漂出了院门。船里还有一封信。'];
  const right=first?[1,'水从右岸托起纸船，绕过红石。']:[4,'右边的水把小船推到了青枝下面。'];
  return {text,clue:'一滴水落在岸边，船就往另一头让一让。鞋底溅起的水花更大。',
    moves:[['leftBank','拍左岸的水',...left],['rightBank','拍右岸的水',...right]]};
}
function shade(n){
  if(!n)return {text:'旧书顶上搁着一盏纸灯，灯罩里叠着三张剪影。',clue:'铜扣磨出了光，下面的小木片也能按动。',
    moves:[['lightUp','拨亮灯芯',1,'纸罩转了起来，三个影子依次落到亮处。']]};
  const moves=shadows.map(([id,shape],i)=>{
    const next=i===n-1?n+1:1;
    const line=next===4?'三张影子扣在了一起，露出灯纸里写的字。':next===1?'灯纸轻轻一抖，影子又从头转了起来。':`${shape}影停在灯罩底下。`;
    return [id,`按${shape}纹`,next,line];
  });
  return {text:['','一轮灯影过后，又从头亮起。','叶影留了下来。','月光落在叶子旁边。'][n],moves,
    clue:'灯纸内侧的小诗：先是树叶落进来，月牙爬上枝，最后一颗星才睡醒。'};
}
function kite(n,seat){
  const tension=['风筝线紧紧绕在木轴上。','线绷得笔直，纸尾擦着石头。','两枚红结挨在了一起，线微微弯着。','多出来的线拖在地上。'][n];
  const moves=[];
  if(seat===1){
    const line=['线还没放开。','线扯得太紧，风筝打了个滚。','一阵海风，纸鸢带着回信飞过了塔尖。','线软软地垂着，兜不住风。'][n];
    moves.push(['launch','托起纸鸢',n===2?4:n,line]);
  }else{
    if(n<3)moves.push(['unwind','放一圈线',n+1,['尾巴离开了地面。','两个红结并排了。','线落在石台上。'][n]]);
    if(n>0)moves.push(['windIn','收一圈线',n-1,['','木轴绕紧了。','红结又分开了。','两枚红结又碰到了一起。'][n]]);
  }
  const hands=seat?'月月托着竹骨。':'怡怡握着线轴。';
  return {text:hands+tension,moves,clue:'一枚红结系在风筝线上，另一枚拴在支架上。两枚结碰到的地方，竹骨磨得发白。'};
}
export const games={quilt,press,type,boat,shade,kite};
