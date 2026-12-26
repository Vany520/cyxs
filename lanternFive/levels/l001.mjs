const sites=[
  {key:'lamp',name:'信与背灯',seat:0,peer:'paper',at:[-1.6,-1.98],focus:[-1.18,1.67,-3.67],range:5.52,pitch:.48},
  {key:'paper',name:'描图纸',seat:1,peer:'lamp',at:[1.16,-1.98],focus:[.05,2.38,-4.03],range:4.86,pitch:.23},
  {key:'steps',name:'门下的鞋灰',seat:0,peer:'paper',at:[2.46,-2.34],focus:[3.94,1.51,-4.16],range:5.88,pitch:.26},
  {key:'fog',name:'雾玻璃',at:[-3.2,-.78],focus:[-2.23,2.52,-4.37],range:3.58,pitch:.17}
];
const initial=()=>({mail:false,lamp:'',paper:'',open:false,lower:0,upper:0,climb:0,chalk:false,fog:'',done:false});
const spacing={near:'三',middle:'两',far:'一'};
const page=(text,clue,moves=[])=>({text,clue,moves});

function lamp(s){
  if(s.open)return page('灯座落下两只铜脚，信纸不再打颤。','两粒亮点正好穿过铆钉。');
  const text=!s.mail?'灯案上有三个凹窝，纸托还空着。':s.lamp?`两枚针眼的影子隔了${spacing[s.lamp]}格。`:'“要是天黑得太快……”信上只有半句话，落款却是明天。';
  const holes=[['near','靠近信纸'],['middle','移到中窝'],['far','远离信纸']];
  const moves=holes.filter(([id])=>id!==s.lamp).map(([id,label])=>
    [id,label,{lamp:id},s.mail?`灯脚落进木窝，两点光隔了${spacing[id]}格。`:'窗上只映出一片散光。']);
  return page(text,s.mail?'信的右上角斜缺一块，两枚针眼里透着窗光。':'一张纸从双扇门下钻了进来，角上粘着碎屑。',moves);
}

const height=['贴地','低处','高处'];
function louvre(s,key){
  const next=(s[key]+1)%height.length;
  const [name,shadow]=key==='lower'?['下','一处豁口的短影']:['上','两处豁口的长影'];
  return [key,`转${name}扇`,{[key]:next},`${shadow}挪到了${height[next]}。`];
}

function shutter(s){
  const moves=[];
  if(s.climb<2)moves.push(louvre(s,'upper'));
  if(!s.climb)moves.push(louvre(s,'lower'));
  const chalk=s.chalk?'门边两条粉线，低的短，高的长。':'百叶边上的齿有几处磕坏了。';
  return page(`${chalk}长影在${height[s.upper]}，短影在${height[s.lower]}。`,
    '下扇掉了一齿，上扇掉了两齿；每转一档，影子就换一个高度。',moves);
}

function latch(s){
  if(!s.mail)return ['open','翻窗扣',{},'铆钉空着，灯案上的纸托也空着。'];
  if(!s.lamp)return ['open','翻窗扣',{},'纸背暗着，只摸到半边扣环。'];
  if(s.lamp!=='middle')return ['open','翻窗扣',{},'右边的光点偏离了铆钉，扣子咬不住。'];
  if(s.paper==='reverse')return ['open','翻窗扣',{},'两道重影错开一角，铜片弹了回来。'];
  return ['open','翻窗扣',{open:true},'窗扣翻开，两道有豁口的影子落到门下。'];
}

function paper(s){
  if(s.open)return shutter(s);
  const clue='纸上两粒铆钉隔了两格，纸边有一道斜切口。';
  if(!s.paper)return page('纸夹半张着，薄纸卷起了边。',clue,[
    ['reverse','缺角向下夹纸',{paper:'reverse'},'斜口落在了右下方。'],
    ['front','缺角向上夹纸',{paper:'front'},'纸角停在了右上方。']]);
  const upright=s.paper==='front';
  const text=s.mail&&s.lamp==='middle'&&upright?'两片铜弧连成了整圈。':`描图纸的缺角在右${upright?'上':'下'}方。`;
  return page(text,clue,[latch(s),['flip','上下翻面',{paper:upright?'reverse':'front'},'斜口换了一头，纸夹又咬紧了。']]);
}

function tread(s,short){
  const pair=short?['short','踩短影']:['long','踩长影'];
  if(!short && !s.climb)return [...pair,{},'长影的外沿太远，脚尖够不着。'];
  const position=short?s.lower:s.upper;
  if(!position)return [...pair,{},'影子贴着地板，鞋底只蹭到一点灰。'];
  if(short && position===2)return [...pair,{},'短影太高，鞋尖碰到了底下的撑脚。'];
  if(!short && position===1)return [...pair,{},'两级一样高，鞋底在同一平面打滑。'];
  if(!s.chalk)return [...pair,{},'影沿一滑，蹭过粉末的鞋尖倒是抓牢了一瞬。'];
  return [...pair,{climb:short?1:2},short?'短阶底下弹出一只撑脚。':'长阶托住了鞋底，木销就在手边。'];
}

function steps(s){
  const moves=[];
  if(!s.mail)moves.push(['receive','接住来信',{mail:true},'“要是天黑得太快……”信纸落在灯案上，落款却是明天。']);
  if(!s.chalk)moves.push(['chalk','沿鞋灰擦粉',{chalk:true},'粗粉咬住了滑溜的木纹，窗边也能看见一长一短两道线。']);
  if(s.climb===2)moves.push(['bolt','拨木销',{done:true},'穿堂风掀起了绒毯，月月把这封信收进手账。']);
  else if(s.open){
    if(!s.climb)moves.push(tread(s,true));
    moves.push(tread(s,false));
  }
  const text=['木销高过头顶，门板底下留着鞋灰。','短阶卡稳了，长影的边沿还有两道豁口。','木销轻轻擦着袖口。'];
  return page(s.mail?text[s.climb]:'窗上敲了两下。门底下有封信在打卷。','鞋灰摸着发涩，底下的木纹却打滑。低处灰印短，高处灰印长。',moves);
}

function fog(s){
  const moves=s.fog?[]:[['circle','呵气画圈',{fog:'circle'},'雾里多了个歪歪的圆。']];
  if(s.fog==='circle')moves.push(['ears','添两只耳朵',{fog:'ears'},'玻璃上冒出两只尖耳朵。']);
  if(s.fog)moves.push(['wipe','袖口擦净',{fog:''},'雾散开了一小片。']);
  return page('这块玻璃冷得留得住呼吸。','指尖划过的地方，能看见远处的屋顶。',moves);
}

function panel(s,key,seat){
  const site=sites.find(p=>p.key===key);
  if(!site||![0,1].includes(seat)||(site.seat!=null&&site.seat!==seat))return page('隔着桌沿，只能望见窗上的影子。');
  if(s.done)return page('门开着，明天的来信夹在手账里。','信背的水印是一扇拱窗。');
  return {lamp,paper,steps,fog}[key](s);
}

function inspect(s,key,seat){
  const {text,clue,moves}=panel(s,key,seat);
  return {text,clue,choices:moves.map(([id,label])=>[id,label])};
}

function apply(s,{seat,key,action}){
  const move=panel(s,key,seat).moves.find(([id])=>id===action);
  if(!move)return '';
  Object.assign(s,move[2]);
  return move[3];
}

export const level={id:1,title:'窗台初见',place:'拱窗卧室',size:[13,10],spawn:[[-1.12,1.2],[1.12,1.2]],
  blocks:[[-4.83,-3.02,2.64,3.35],[-.74,-3.87,4.8,1.98],[3.97,-4.21,4.34,1.54],[-5.47,3.57,1.46,1.55],[5.45,3.55,1.72,1.65]],
  sites,initial,inspect,apply};

export const route=[
  [0,'steps','receive'],[1,'paper','front'],[0,'lamp','middle'],[1,'paper','open'],[0,'steps','chalk'],
  [1,'paper','lower'],[1,'paper','upper'],[1,'paper','upper'],
  [0,'steps','short'],[0,'steps','long'],[0,'steps','bolt']
];
