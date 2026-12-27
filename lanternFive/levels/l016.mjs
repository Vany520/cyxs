const sites=[
  {key:'pig',name:'豆袋小猪',seat:0,peer:'seam',at:[-.72,2.72],focus:[0,1.25,.36],range:7.75,yaw:-.32,pitch:.58},
  {key:'seam',name:'卷起的被角',seat:1,peer:'pig',at:[2.81,-1.2],focus:[1,1.32,-.45],range:6.1,yaw:.64,pitch:.63},
  {key:'core',name:'两枚枕芯',seat:1,peer:'pig',at:[3.86,-.12],focus:[4.33,.88,-1.45],range:5.28,yaw:-.14,pitch:.64},
  {key:'wood',name:'架底木柄',seat:0,peer:'seam',at:[2.83,1.56],focus:[1.57,.78,1.21],range:5.18,yaw:.79,pitch:.34},
];

function initial(){
  return {done:false,pig:'middle',flat:false,core:'',filled:false,vented:false,free:false,
    asked:false,pats:0,tries:0};
}
function pig(s){
  if(s.free)return {text:'床脚空了出来。两道被缝中间留着小猪睡过的窝。',clue:'窝里的布纹朝两边散开，正中有两枚小小的蹄印。',choices:[['middle','放回中间'],['pat','拍拍被窝']]};
  const pos={middle:'小猪枕着两道被缝。',left:'小猪坐在夹子旁。',right:'猪肚压在右角靠脚那边。',held:'小猪在怡怡怀里，被角没再翘起。'};
  const text=pos[s.pig]+(s.vented?'两半绣花对成了一朵。':'右角的绣花只剩半朵。');
  const choices=s.pig==='held'?[['middle','放回中间'],['right','压回右角']]:[['left','压左角'],['right','压右角']];
  if(s.pig==='right')choices.push(['lift','托起猪肚']);
  if(['left','right'].includes(s.pig))choices.push(['middle','放回中间']);
  choices.push(['pat','拍拍被窝']);
  return {text,choices,clue:'猪肚里沙沙地响，全是沉甸甸的豆子。左角的夹子扣得很紧，右角只剩两枚齿印。'};
}

function seam(s){
  const cloth=s.flat?'斜褶已经拉直。':'斜褶从床脚一路拧上来。';
  const flower=s.vented?'花瓣合拢了。':'套口鼓着，绣花断在折缝上。';
  const choices=s.flat?[['foot','向床脚松被']]:[['head','往床头抻'],['foot','往床脚抻']];
  if(s.core&&!s.filled)choices.push(['inner','从内口塞'],['outer','从外缝塞']);
  if(s.filled&&!s.vented)choices.push(['vent','向外赶气'],['inward','往里赶气']);
  if(s.filled)choices.push(['remove','抽回枕芯']);
  choices.push(['ask','对着被窝说话']);
  return {text:cloth+flower,choices,clue:'朝里的开口有两掌宽，朝外的小缝只能伸进一根指头。抚过绣花，细缝旁有凉风。'};
}

function cores(s){
  const selected={heavy:'荞麦壳在手里沉甸甸的，按下去留个深窝。',light:'绒芯轻飘飘的，风一过就鼓起来。','':'两枚枕芯一般大，一枚绣着麦穗，一枚绣着羽毛。'};
  return {text:s.filled?'空出的一只竹篮里还有枕芯的凹痕。':selected[s.core],
    choices:s.filled?[]:[['light','掂羽毛枕'],['heavy','掂麦穗枕']],
    clue:'一只篮底压弯了，另一只篮子里有绒毛在飞。'};
}

function wood(s){
  return {text:s.free?'风舵躺在床脚，木柄已经抽出来了。':'卷边下露着半截木柄，横槽上方还架着一道木梁。',
    choices:s.free?[]:[['up','抬起木柄'],['slide','沿槽平抽']],clue:'两道擦痕一直延到架子外边。布边一抬，木柄就抵住横梁。'};
}

function inspect(s,key,seat){
  if(s.done)return {text:'小猪睡在两道被缝正中，被沿跟着呼吸一起一伏。风舵也取出来了。',choices:[]};
  const item=sites.find(p=>p.key===key);
  if(!item)return {text:'花香从窗外飘来。',choices:[]};
  const info={pig,seam,core:cores,wood}[key](s);
  if(item.seat!==seat||s.free&&key!=='pig')info.choices=[];
  return info;
}

function lift(s){
  s.tries++;
  if(!s.vented)return '猪肚刚离开，鼓起的被角就跟着翘起来。小猪又坐了回去。';
  if(s.core==='light')return '绒芯浮起来了！被角一卷，小猪重新压住它。';
  s.pig='held';
  return '怡怡把小猪托到怀里，荞麦沉在角上，绣花纹丝不动。';
}

function place(s,action){
  if(action==='pat'){
    s.pats++;
    return s.asked?'“都行，小猪睡中间。”被窝里轻轻响了一声。':'软软的豆袋在被窝里颠了两下。';
  }
  if(action==='lift')return lift(s);
  if(action==='middle'&&s.free){s.done=true;s.pig=action;return '小猪呼了一口气。两边的被子终于一样平了。';}
  if(s.pig==='right'&&action!=='right'&&s.flat)return '小猪刚挪动，被沿就往回缩。怡怡又把猪肚按回了原处。';
  s.pig=action;
  if(action==='middle')return '两道被缝之间多了个圆滚滚的凹窝。';
  if(s.flat)return action==='left'?'小猪坐到夹子旁，右角还有荞麦枕压着。':'小猪重新坐回右角，枕套仍然平整。';
  return action==='left'?'夹子咬得更紧了，右边仍在打卷。':'右角沉下去一截，枕套内口露出了边。';
}

function fit(s,action){
  if(action==='outer')return '这道缝太窄，枕芯只挤进去一个尖。';
  if(!s.flat)return '套口还拧在一道斜褶里，枕芯滑了出来。';
  s.filled=true;
  return '枕芯滑进宽口，绣花中间还隔着一包气。';
}

function smooth(s,action){
  if(action==='ask'){s.asked=true;return '月月凑近被窝：“你睡哪边？”';}
  if(s.pig==='held')return '猪肚已经离开被面，整张被子只靠这枚枕芯压着。';
  if(action==='inner'||action==='outer')return fit(s,action);
  if(action==='remove'){
    s.filled=false;s.vented=false;
    s.flat=s.pig==='right';
    if(!s.flat)return '枕芯一抽出来，右角就卷回去了，斜褶又拧在了一起。';
    return '枕芯退回手边，豆袋还压着被角，套口没合上。';
  }
  if(action==='inward')return '气被推到内侧，又从枕芯底下鼓了回来。';
  if(action==='vent'){s.vented=true;return '一口气从小缝扑出来，两瓣绣花拼成了整朵。';}
  if(action==='foot'){
    if(s.filled)return '枕芯卡着套口，布料只松动了半寸。';
    s.flat=false;
    return '被面松了劲儿，斜褶又卷回来。';
  }
  if(s.pig!=='right')return '越抻越斜，右角跟着手一路滑了过来。';
  s.flat=true;
  return '月月抻直斜褶，朝里的宽口终于张开。';
}

function draw(s,action){
  if(action==='up')return '咚，木柄顶到了上面的横梁。';
  if(s.pig!=='held')return '木柄才动了一点，就被卷边和豆袋压住了。';
  s.free=true;
  return '木柄顺着旧擦痕滑出来，末端竟连着一片风舵。';
}

function apply(s,{seat,key,action}){
  if(!inspect(s,key,seat).choices.some(([id])=>id===action))return '布面轻轻起伏。';
  if(key==='pig')return place(s,action);
  if(key==='wood')return draw(s,action);
  if(key==='seam')return smooth(s,action);
  s.core=action;
  return cores(s).text;
}

export const route=[
  [0,'pig','right'],[1,'seam','head'],[1,'core','light'],[1,'core','heavy'],[1,'seam','inner'],
  [1,'seam','vent'],[0,'pig','lift'],[0,'wood','slide'],[0,'pig','middle']
];
export const level={id:16,title:'小猪睡中间',place:'雨衣小屋',size:[13,10],spawn:[[-2.67,2.03],[2.97,2.43]],
  blocks:[[0,-.28,4.27,4.46],[4.58,-1.75,2.32,1.59],[-5.54,-2.68,2.25,4.55],
    [0,-4.68,13,1.02],[5.96,-3.23,1,2]],sites,initial,inspect,apply};
