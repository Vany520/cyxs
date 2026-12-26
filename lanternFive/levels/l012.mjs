const stepping=s=>[0,[3.34,.69,-1.33][s.crossed]];
const beside=s=>[2.57,[2.03,0,-2.03][s.cart]];
const sites=[
  {key:'path',name:'檐雨下的踏石',seat:0,peer:'rail',at:[0,3.34],stand:stepping,focus:[0,1.16,.51],range:8.45,yaw:.57,pitch:.48},
  {key:'rail',name:'木轨上的伞',seat:1,peer:'path',at:[2.57,2.03],stand:beside,focus:[.43,1.65,-.16],range:9,yaw:.72,pitch:.5},
  {key:'spout',name:'断开的檐槽',seat:0,peer:'rail',at:[-2.29,-1.05],focus:[-1.83,1.54,-2.45],range:6.8,yaw:.2,pitch:.48},
];

function initial(){
  return {done:false,cart:0,slope:0,wet:false,crossed:0,latched:false,mouth:'',raised:false,
    spin:0,knock:0,echo:false};
}

function path(s){
  const floor=s.wet?'踏板沉进了水里。':'石上干干的，嵌着块铜踏板。';
  const text=[`三道水帘拦在门前。${floor}`,`脚下就是第一块踏石。${floor}`,'脚下的石路已经走完，断口上方还在落雨。'];
  const choices=[];
  if(s.crossed<2)choices.push(['step','跨过水帘']);
  if(s.crossed===1&&!s.latched&&!s.wet)choices.push(['press','踩实踏板']);
  choices.push(['spin','原地转一圈']);
  return {text:text[s.crossed],choices,clue:'左边花盆的豁口斜向脚面，右沟越过院墙。踏板底下那根铜杆一直伸进木轨。'};
}

function rail(s){
  const choices=[['left','压左沿'],['right','压右沿'],['next','往屋门推']];
  if(s.cart>0)choices.push(['back','往院口拉']);
  choices.push(['knock','轻敲伞骨']);
  const slope=['朝花盆低垂','两边一样高','朝水沟低垂'][s.slope+1];
  const track=s.latched?'踏板闩已经卡紧。':'第一段轨道尽头空了一截。';
  return {text:`伞在第${'一二三'[s.cart]}道檐雨下，${slope}。${track}`,choices,
    clue:'一把伞只够挡住一道雨。伞布上的水纹顺着低处那根伞骨，一直落到伞尖。'};
}

function spout(s){
  const mouth={bucket:'朝向左斗',ditch:'朝向右沟','':'横在断口'}[s.mouth];
  const choices=s.crossed<2?[]:[['bucket','转向左斗'],['ditch','转向右沟'],
    s.raised?['lower','放低短槽']:['raise','托起短槽']];
  const distance=s.crossed<2?'隔着两道水帘，伸手还碰不着短嘴。':'转轴边有一只带钩的托臂。';
  return {text:`短嘴${mouth}。${distance}`,choices,
    clue:'左斗的绳子系在屋顶分流板上。槽头的旧水痕和低垂的伞尖一样宽。'};
}

function inspect(s,key,seat){
  if(s.done)return {text:'最后一道水帘散了，晒架弹开。伞收起来了，月月那截袖口还在滴水。',choices:[]};
  const item=sites.find(p=>p.key===key);
  if(!item)return {text:'檐下还在落雨。',choices:[]};
  const info={path,rail,spout}[key](s);
  if(item.seat!==seat)info.choices=[];
  return info;
}

function walk(s,action){
  if(action==='spin'){
    s.spin++;s.echo=false;
    return '怡怡一转，背带裤的裤脚扬起了一圈小水珠。';
  }
  if(action==='press'){
    s.latched=true;
    return '铜板咔哒沉了半寸。两截木轨合拢，闩头留在槽里。';
  }
  if(s.cart!==s.crossed)return '前面还是一整道雨帘，水把脚尖顶了回来。';
  if(s.slope!==1){
    s.wet=true;
    return '水顺着盆沿溅回来，踏板湿透沉底，脚下只好退回干处。';
  }
  s.crossed++;
  return s.crossed===1?'怡怡跨上干石。脚底的铜板轻轻晃了一下。':'怡怡跨到断口旁，够得着短嘴了。';
}

function runoff(s){
  s.wet=s.cart!==2&&s.slope<0;
}

function push(s,action){
  if(action==='knock'){
    s.knock++;s.echo=s.spin>0;
    return s.echo?'伞骨轻跳，顺着怡怡转圈的方向鼓起一个小包。':'伞骨弹了一下，洒出几颗水珠。';
  }
  if(action==='back'){
    s.cart--;runoff(s);
    return s.wet?'轨车倒退一格，水落回花盆沿，石面又湿了。':'轨车倒退一格，伞面又接了一捧水。';
  }
  if(!s.latched)return '轮子抵着木轨的断头，空转了半圈。';
  if(s.cart===2)return '车轮已经顶到屋门前的挡木了。';
  s.cart++;runoff(s);
  if(s.cart===2&&s.raised)return flow(s);
  return '木轮往里滚过一齿，伞心接住了下一道雨。';
}

function flow(s){
  if(s.cart!==2)return '伞沿还在外边，短槽只接到几滴散水。';
  if(s.slope!==-1)return '水从另一面落下，短槽里连水纹也没有。';
  if(!s.raised)return '水从伞尖跌下去，溅在短槽外壁上。';
  if(!s.mouth)return '槽里积了一汪水，从横着的短嘴两边漫了出来。';
  if(s.mouth==='ditch')return '短槽里流着水，右沟冒起一串白泡，左斗纹丝不动。';
  s.done=true;
  return '斗满下坠，绳子一绷，檐雨全转进了右沟。晒架从门后弹开了！';
}

function moveUmbrella(s,action){
  if(!['left','right'].includes(action))return push(s,action);
  s.slope=action==='left'?-1:1;
  runoff(s);
  if(s.cart===2)return flow(s);
  if(s.wet)return '水落在斜斜的花盆沿上，溅回了石路。';
  return '水线偏向右沟，石上最后一层积水也退了。';
}

function apply(s,{key,seat,action}){
  if(!inspect(s,key,seat).choices.some(([id])=>id===action))return '雨滴从檐边掠过。';
  if(key==='path')return walk(s,action);
  if(key==='rail')return moveUmbrella(s,action);
  if(action==='lower'){
    s.raised=false;
    return '短槽放低，托臂落回原处，短嘴的朝向没变。';
  }
  if(action==='raise')s.raised=true;
  else s.mouth=action;
  if(s.cart!==2&&!s.raised)return s.mouth==='bucket'?'短嘴转到左斗上方。':'短嘴滑向了右沟。';
  return flow(s);
}

export const route=[
  [1,'rail','right'],[0,'path','step'],[0,'path','press'],[1,'rail','next'],[0,'path','step'],
  [0,'spout','bucket'],[1,'rail','next'],[1,'rail','left'],[0,'spout','raise']
];
export const level={id:12,title:'为你撑伞',place:'雨衣小屋',size:[13,10],spawn:[[-1.7,3.45],[2.88,3.1]],
  blocks:[[0,-4.58,13,1.22],[-3.28,-2.52,1.24,1.24],[1.72,-.44,.46,5.8],
    [-1.56,1.3,.7,2.94],[-3.52,2.12,.26,.26],[-2.26,-3.45,.26,.26],
    [-5.72,0,1.6,8],[5.78,0,1.5,8]],sites,initial,inspect,apply};
