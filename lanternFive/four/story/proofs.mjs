import {targetOf,totals,values} from '../core/plates.mjs';

// 留存的样本来自物件的另一面。只转换可见的供样，验印与存档始终用正向结果。
const turn=(axis,rule)=>({axis,rule});
const reverse=rule=>turn('back',rule);
const mirror=rule=>turn('across',rule);
const under=rule=>turn('under',rule);
const around=rule=>turn('around',rule);
const sound=rule=>turn('sound',rule);
const first=rule=>turn('first',rule);
const last=rule=>turn('last',rule);
const paper={
  6:[mirror('纸上是铅字的反印，削角和格位都与版面左右相反。')],
  8:[null,reverse('揭开蜡层时最上面那张最先离开，还原要从最底层起。')],
  9:[null,mirror('远镜只反射一次。把缺角和所在的格子一起左右翻过来。')],
  10:[mirror('这是从屏背抄来的秤单，两盘的位置正好相反。')],
  11:[under('露珠下是倒影。黄线的上下颠倒了，左右没变。')],
  13:[null,around('下层叶面掉过头，水道跟上层的方向正好相反。每一步都反向。')],
  14:[null,mirror('西杯刻度印在叶背，左盘的水数在纸的右边。')],
  15:[reverse('袖口记的是拆线的次序，要从最后拆开的那层开始缝。')],
  16:[null,sound('枕芯挤实了，轻重两种风声刚好颠倒，停顿还在原处。')],
  17:[mirror('西窗是一面镜。叶尖的削角和格位都得左右对调。')],
  18:[null,under('底沟的图沿横线折过。上、下换向，左、右照旧。')],
  19:[null,reverse('借条是从收完水的那一刻倒着记的，末尾才是第一步。')],
  20:[mirror('塔内往外看，堤坝两边换了位置。两盘的数也要换边。')],
  21:[reverse('剥下来的第一层是最新的。想知道先后，从最旧的一层读起。')],
  22:[null,mirror('网底的足印是背面拓片，左右与真迹相反。')],
  23:[turn('one','一格风从左漏到右，旧秤单记录的是漏风以后的重量。')],
  24:[under('水下的倒影只把进水方向的上、下颠倒了。'),mirror('出海口在堤坝背面，图上的左、右跟岸上相反。')],
  25:[null,mirror('浮牌绕着竖轴翻面，背面的位置和缺口都要左右互换。')],
  26:[around('帆尖的旧影倒转了半圈。格位和削角得一起转回来。')],
  27:[reverse('解开时先抽最上层。系回去的次序刚好反过来。'),first('棘轮慢了一齿。把末尾那一格挪到开头，就对准了。')],
  28:[mirror('在右舷看左舷试水，只有左右两种方向对调。')],
  29:[reverse('外壳让声音从末拍开始倒着回来，连停顿也一起倒放了。'),
      last('人声第一下是上一圈的余响。把它放回这一圈的最后。')],
  30:[turn('one','潮水把一格配重从左冲向右，底单上记的是冲偏后的数。'),mirror('空船掉头了。站在船头，左右两盘换了边。')],
  31:[null,around('票钳咬下之前，内票连同缺口转过了半圈。')],
  32:[null,around('反齿让内圈向相反方向走。每一步和纸上的方向相反。')],
  33:[reverse('铲开糖封时，最先卷上的那一股最后才剥下来。')],
  34:[sound('隔着双层泡膜，响的变轻，轻的变响，停顿不变。'),
      reverse('远铃的声音先在泡膜上倒着走了一遍，包括那一拍安静。')],
  35:[mirror('纸翼的扣带收在背面。试重时两盘刚好跟纸上换边。')],
  36:[first('环带走快一格。最后露出的那一站才是入口。'),reverse('翻面回带时倒走，空袋的第一站是纸条的末尾。')],
  37:[under('旗索朝下卷过一折，低弧的上下翻转，左右没动。'),mirror('高弧抄在了旗背上。左右换过来才是迎风的一面。')],
  38:[null,last('吊篮先响的那一声是归位扣，把第一拍移回最后。')],
  39:[around('前轮压过旧辙时已转过半圈。钉印的位置和削角都跟着转。'),
      under('后轮的印子在翻起的尾板下，上下对折，左右不变。')],
  40:[mirror('红舱的人望着对面，左盘和右盘的数字在纸上反了。'),turn('one','图扣把一格从左带到了右。要找取图前的两侧重量。')],
  41:[turn('one','浅槽倾斜，左边的一格滑进了右盘。找回倾斜前的重量。'),mirror('架脚翻过去才露出标记。脊瓦的两盘左右对调。')],
  42:[last('袖口最早冒出的风来自上一次的末尾，把第一拍放到最后。'),
      sound('从背缝送回的风把轻重掉了个个儿，停拍没有动。')],
  43:[first('外轨滑过一齿。最后那只夹子本来在最前面。'),reverse('内轨朝着另一头，这行夹印要从右往左读。')],
  44:[mirror('木箱里留的是左杯的镜影，格位和削角左右翻转。'),
      under('右杯落在翻起的相纸上，削角和格位上下相反。')],
  45:[around('瓦片掉过半圈，外沟的每一步都反着走。'),under('内沟沿屋脊翻折，上下互换，左右不动。')],
  46:[turn('one','线一松，旧秤左盘有一格滑到了右边。还原没松手的时候。'),
      mirror('鼻尖朝下时，试重绳在身后。两盘跟眼前的左右相反。')],
  47:[mirror('里层的窗纸沿竖缝合过。格位与削角一起左右翻。'),
      under('暗纹落在横折下面。上、下格和削角都得翻回来。')],
  48:[reverse('绞盘倒卷，主索每一拍都得倒着还原，停顿也算一拍。'),
      first('副钩迟了一声。把末尾那一拍带到最前面。')],
  49:[mirror('从银面里看过去，太阳走过的每一步都左右颠倒。'),
      around('折回的光绕过半圈。每一步的方向都和瓦背相反。')],
  50:[reverse('画片从最后一格退回起点。从末尾向前，才是送灯的经过。'),
      last('旧回程轨把最后一格接到了最前面。把开头那格放回末尾。')]
};

const changes={
  across:{左:'右',右:'左'},under:{上:'下',下:'上'},
  around:{上:'下',下:'上',左:'右',右:'左'},sound:{重:'轻',轻:'重'}
};
const corner={across:'1032',under:'3210',around:'2301'};
const edge=2;
function imprint(axis,value){
  const [angle,x,y]=value;
  const col=axis==='under'?x:edge-x,row=axis==='across'?y:edge-y;
  return `${corner[axis][angle]}${col}${row}`;
}
function slip(sequence){
  const left=totals(sequence)[0]-1;
  return values(sequence).map(n=>left&n?'左':'右').join('');
}
function original(kind,value,axis){
  if(kind==='print')return imprint(axis,value);
  if(axis==='one')return slip(value);
  if(axis==='first')return value.slice(1)+value[0];
  if(axis==='last')return value.at(-1)+value.slice(0,-1);
  if(axis==='back')return [...value].reverse().join('');
  return [...value].map(n=>changes[axis][n]??n).join('');
}
export function impression({id,jig},seat){
  const source=paper[id]?.[seat],target=targetOf(jig.kind,jig.rows[seat]);
  if(!source)return {view:target,rule:''};
  return {view:original(jig.kind,target,source.axis),rule:source.rule};
}
