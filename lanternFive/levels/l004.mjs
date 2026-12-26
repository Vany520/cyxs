const rear={yaw:Math.PI,pitch:.2,seat:1};
const sites=[
  {key:'sketch',name:'小画与信缝',seat:0,peer:'screen',at:[-2.87,1.63],focus:[-2.1,1.68,.7],range:4.78,pitch:.22},
  {key:'books',name:'九本旧书',seat:0,peer:'cord',at:[2.48,1.68],focus:[.86,1.87,.68],range:5.56,pitch:.17},
  {key:'screen',name:'磨砂幕',...rear,peer:'sketch',at:[2.81,-1.67],focus:[1.35,1.78,-.68],range:5.5},
  {key:'cord',name:'柜背的细绳',...rear,peer:'books',at:[-2.8,-1.7],focus:[-.36,1.84,-.68],range:6.4}
];
const initial=()=>({light:false,sent:false,left:0,right:0,fit:0,probe:0,row:0,tag:false,
  book:false,bump:0,tongue:false,snack:0,done:false});
const page=(text,clue,moves=[])=>({text,clue,moves});
const rows=['','上','中','下'];
const knots=['','单','双','三'];
const cords=[2,1,3];
const aligned=s=>s.left===1&&s.right===1;

function sketch(s){
  const moves=[];
  if(!s.light)moves.push(['light','架上背灯',{light:true},'薄薄的光从书页间穿了过去。']);
  if(!s.sent)moves.push(['send','递出镂空纸圈',{sent:true},'纸圈滑进木缝，画心留在了这边。']);
  if(!s.snack)moves.push(['pie','塞进半张纸饼',{snack:1},'半张饼从餐单里消失了。']);
  if(s.snack===2)moves.push(['clear','收起空盘',{snack:0},'盘底只剩三粒饼屑。']);
  const text=s.sent?'小画只剩一只钟，纸边还印着弯月的轮廓。':'画里的缺角月亮挂着一只钟。';
  return page(text,'纸圈和画心只有一小点胶粘在一起。柜脚的信缝一直通到另一面。',moves);
}

function books(s){
  if(s.tongue)return page('暗闩伸出来一截，圆头还在打颤。','闩头露出一圈磨亮的铜。',[
    ['bolt','拔出暗闩',{done:true},'木轮响了，书柜退开，夹层里飘出一股油墨味。']]);
  if(s.book)return page('书窝里有个圆圆的空洞。','洞边的铜片还在轻颤。');
  if(!s.tag)return page(s.row?'一排书探出半寸，仍被弹簧牵着。':'三排书都嵌得很紧。','同一列印着同一种花纹。');
  const hit=s.row===2;
  const bump=column=>s.bump===column?-column:column;
  return page(`${rows[s.row]}排书露出一角红签。`,'纸签撑在这一排的弹簧下面。',[
    ['star','抽星纹书',{bump:bump(1)},'星纹弹回去了，红签还在。'],
    ['leaf','抽叶纹书',{bump:bump(2)},'书页沙沙响，叶纹又退回去了。'],
    ['bell','抽钟纹书',{book:hit,bump:hit?0:bump(3)},hit?'柜后传来一声沉沉的金属响。':'钟里是空的，书弹回原位。']]);
}

function slide(s,key){
  const next=(s[key]+1)%3;
  const fits=s[key==='left'?'right':'left']===1 && next===1;
  const message=fits?'两边的锯齿扣在一起，三个影子都接上了。':'光从锯齿间漏出来，轮廓还是断的。';
  return [key,key==='left'?'滑动左片':'滑动右片',{[key]:next,fit:0},message];
}

function overlay(row){
  const result=['','圆边盖不住内弯。','连内侧的小缺口都合上了。','直角从纸圈外面冒了出来。'];
  return [`fit${row}`,`覆在${rows[row]}框`,{fit:row},result[row]];
}

function screen(s){
  const moves=[];
  if(s.snack===1)moves.push(['plate','送回碎屑盘',{snack:2},'纸饼少了半块，空盘溜回了木缝。']);
  if(!s.light)return page('幕上黑漆漆的，只见三行木框。',s.sent?'信槽里躺着一片镂空的纸。':'两片磨砂片的边缘都带齿。',moves);
  if(!s.row && s.fit!==2)moves.push(slide(s,'left'),slide(s,'right'));
  if(!aligned(s))return page('两片薄幕各托着半边影子。','指腹滑过木槽，会碰到三处停口。',moves);
  if(s.sent && !s.row && s.fit!==2)moves.push(...[1,2,3].filter(row=>row!==s.fit).map(overlay));
  const text=s.fit?`纸圈贴在${rows[s.fit]}框，${s.fit===2?'边缘严丝合缝':'边沿漏着光'}。`:'上面是圆，中间缺了一弯，下面有四个角。';
  return page(text,s.sent?'纸圈的内弯有一处小缺口。':'幕下的信槽空着，槽边挂着纸毛。',moves);
}

function probe(row){
  return [`test${row}`,`轻牵${knots[row]}结`,{probe:row},`${rows[row]}框跟着动了一下。`];
}

function cord(s){
  if(s.tongue)return page('簧片扣住了铜球。','铜球下面的横杆已经伸到另一边。');
  if(s.book)return page('一枚实心钟舌落在簧片上。','簧片底下露出半截滑槽。',[
    ['press','压下钟舌',{tongue:true},'簧片咬紧，另一面传来木头滑动的响声。']]);
  if(s.row){
    const moves=[['release','松绳',{row:0,tag:false,bump:0},'绳头松了，红签退回槽口。']];
    if(!s.tag)moves.unshift(['tag','夹上红签',{tag:true},'薄薄的纸签从前面探了出去。']);
    return page(`${knots[s.row]}结绳绷着。`,s.tag?'红签被木槽牢牢夹住。':'缝隙正好有纸签那么宽。',moves);
  }
  const moves=cords.filter(row=>row!==s.probe).map(probe);
  if(s.probe && s.fit===2)moves.push(['pull',`拉紧${knots[s.probe]}结`,{row:s.probe},'一整排木框陷进了槽里。']);
  return page(s.probe?`${knots[s.probe]}结绳牵住了${rows[s.probe]}框。`:'三根绳都垂着，绳结的数目不一样。',
    s.fit===2?'纸圈压开了绳轴上的挡片。':'绳轴被一枚弯曲的挡片挡住了。',moves);
}

function panel(s,key,seat){
  if(!sites.some(site=>site.key===key&&site.seat===seat))return page('隔着木板，只有轻轻的响声。');
  if(s.done)return page('书柜退开了。夹层里藏着两片巨大的活字。','弧轨上留着两道新鲜的轮印。');
  return {sketch,books,screen,cord}[key](s);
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

export const level={id:4,title:'铃铛藏在书里',place:'环形书房',size:[14,11],spawn:[[-4.55,2.07],[4.71,-2.5]],
  blocks:[[0,0,6.32,1.8],[0,-5.16,13.88,.7],[-6.38,-1,1.16,7],[6.38,-1,1.16,7],
    [-5.1,3.66,1.64,1.52],[5.15,3.72,1.68,1.56]],sites,initial,inspect,apply};

export const route=[
  [0,'sketch','light'],[0,'sketch','send'],[1,'screen','left'],[1,'screen','right'],[1,'screen','fit2'],
  [1,'cord','test2'],[1,'cord','pull'],[1,'cord','tag'],[0,'books','bell'],[1,'cord','press'],[0,'books','bolt']
];
