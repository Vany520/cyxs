export const bearings=['山口','外海','两塔之间'];
export const calls=['轻重歇轻','轻轻重歇'];
export const pulse=.454;
const beat={soft:'轻',firm:'重',rest:'歇'},ready=2,complete=4;
const names=['西筒','东筒'];
const initial=()=>({phase:0,bearing:0,beats:'',chime:0});
const listen=['listen','贴耳重听'],play=['answer','送出四拍'];
const keys=[['soft','轻敲'],['firm','重敲'],['rest','留一拍']];
function horn(s,side){
  const from=Number(s.phase>=2),to=1-from,heard=s.phase%2!==0;
  if(from===side)return heard?[`风纸留下四道刻痕：${calls[from].split('').join(' · ')}。${names[to]}在等回声。`,[listen]]:
    [`${names[from]}的铜舌在动。风会把这一句吹到${names[to]}。`,[['listen','听风记拍']]];
  if(!heard)return [`筒口只剩海风。${names[from]}的细纸还没振动。`,[]];
  const filled=s.beats.length===calls[from].length;
  const choices=filled?[play]:keys;
  return [`等${names[from]}那边的四拍。这里记下了：${s.beats||'空白'}。`,s.beats?[...choices,['erase','抹掉重敲']]:choices];
}
function panel(s,key){
  if(s.phase===complete)return key==='receiver'?['两张风纸合成了一页。',[['release','取出风纸']]]:['收报机的锁片开了。',[]];
  if(key==='vane')return [`风袋正指向${bearings[s.bearing]}。`,s.phase?[]:[['gust','转动导风片']]];
  if(key==='receiver')return [s.phase>=2?'第一段已写满，回来的那一段还是空的。':'两个卷轴各等一封风讯。',[]];
  if(s.bearing!==ready)return ['海风散向远处，两个风筒还不通。',[]];
  return horn(s,Number(key==='east'));
}
function reply(s){
  const code=calls[s.phase===1?0:1];
  const diff=Array.from(code).findIndex((b,i)=>s.beats[i]!==b);
  if(diff!==-1)return `第 ${diff+1} 拍的纸边错开了。原来的刻痕还在，可以重新听。`;
  s.phase++;s.beats='';
  return s.phase===complete?'两头的停顿合出了一道门缝。收报机松开了。':'第一段送到了。风换了方向，东筒有了回音。';
}
function apply(s,a){
  if(a==='gust'){
    s.bearing=(s.bearing+1)%bearings.length;
    return `风吹向${bearings[s.bearing]}。${s.bearing===ready?'西筒响了。':'铜舌没动。'}`;
  }
  if(a==='release'){s.done=true;return '空拍下面有一行小字：“这里等你回话。”'}
  if(a==='erase'){s.beats='';return '敲过的四格重新空了出来。'}
  if(a==='listen'){
    s.chime++;s.phase|=1;
    return `风纸：${Array.from(calls[s.phase===1?0:1]).join(' · ')}。圆点是轻，长印是重，空圈也占一拍。`;
  }
  if(a==='answer')return reply(s);
  s.beats+=beat[a];return `敲下了：${s.beats}。`;
}
export const wind={initial,panel,apply};
