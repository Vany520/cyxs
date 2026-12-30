export const streets=['04-14','14-13','13-12','12-22','22-32','32-33','33-43','43-42','42-41',
  '04-03','03-13','14-24','24-23','23-22','23-33','12-11','11-21','21-31','31-32','32-42','43-44'];
export const stops=['14','12','32','43'],names=['红站','温室','风塔','影台'];
export const start='04',end='41',bridgeSpan='33-43',limit=9;
export const secondsPerStreet=.4;
const road=(a,b)=>[a,b].sort().join('-');
const connections=new Set(streets.map(s=>road(...s.split('-'))));
const arrows={L:'←',R:'→',U:'↑',D:'↓'},dirs={left:'L',right:'R',up:'U',down:'D'};
const delta={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]},full=3;
const edits=[['up','北 ↑'],['left','西 ←'],['right','东 →'],['down','南 ↓']];
export const arrowsFor=script=>Array.from(script,k=>arrows[k]).join(' ');
export function step(point,dir){
  const [x,z]=Array.from(point,Number),[dx,dz]=delta[dir];
  return `${x+dx}${z+dz}`;
}
function barrier(from,to,bridge){
  const pair=road(from,to);
  if(!connections.has(pair))return '街道断了';
  if(pair===bridgeSpan&&!bridge)return '吊桥还没落下';
  if(to===stops.at(-1)&&pair!==bridgeSpan)return '影台只朝吊桥开门';
  return '';
}
export function travel(script,bridge){
  const trail=[start];let visited=0;
  for(const [at,dir] of Array.from(script).entries()){
    const from=trail.at(-1),to=step(from,dir),reason=barrier(from,to,bridge);
    if(reason)return {success:false,at,reason,trail,visited};
    trail.push(to);
    if(to===stops[visited])visited++;
  }
  const missing=names[visited];
  const reason=missing?`漏掉了${missing}的邮戳`:trail.at(-1)===end?'':'还没到月牙邮局';
  return {success:!reason,at:script.length,reason,trail,visited};
}
const initial=()=>({script:'',bridge:0,wound:0,runs:0,attempt:null,delivered:false});
function panel(s,key){
  if(s.delivered)return key==='vault'?['末班车到了，铜抽屉还带着余温。',[['retrieve','托起月牙热板']]]:
    ['纸带的最后一站是月牙邮局。车到站时，铜抽屉会自己打开。',[]];
  const line=arrowsFor(s.script)||'空白',open=s.script.length<limit;
  const stop=s.attempt?.at?`走过 ${s.attempt.at} 格`:'停在车库';
  const err=s.attempt?.reason?`上次${stop}：${s.attempt.reason}。`:'';
  const pages={
    map:[`${line}　${s.script.length}/${limit}。${err}`, [...open?edits:[],...s.script?[['back','退一格'],['clear','抽出纸带']]:[]]],
    bridge:[s.bridge?'桥面落在风塔下游，直通影台。':'吊桥竖着。河对岸是那座影台。',[['pivot',s.bridge?'提起吊桥':'放下吊桥']]],
    motor:[`发条 ${s.wound}/${full}　${line}。${err}`,s.wound===full?[['run','放车']]:[['wind','拧一圈']]],
    vault:['隔着铜窗，能看见一枚弯月亮。小车得带着四道戳进站。',[]]
  };
  return pages[key];
}
function run(s){
  if(!s.script)return '空纸带留不住发条。';
  const result=travel(s.script,s.bridge);
  s.attempt=result;s.runs++;
  if(!result.success){
    const label=result.at<s.script.length?`第 ${result.at+1} 步前停车`:'走完了纸带';
    return `${label}，${result.reason}。发条棘爪还扣着，可以原地重试。`;
  }
  s.delivered=true;return '棘爪松开了，邮车驶出车库。';
}
function apply(s,a){
  if(a==='run')return run(s);
  if(a==='retrieve'){s.done=true;return '一张空白车票从热板上滑下来。收件栏里画着我们的窗。'}
  if(a==='wind'){s.wound++;return `发条上了 ${s.wound} 圈。${s.wound===full?'棘爪已经扣住。':''}`}
  if(a==='pivot'){s.bridge=1-s.bridge;return s.bridge?'两岸咬合了。':'铜桥立了起来。'}
  if(a==='back')s.script=s.script.slice(0,-1);
  else if(a==='clear')s.script='';
  else s.script+=dirs[a];
  return s.script?`纸带 ${s.script.length}/${limit}　${arrowsFor(s.script)}`:'旧纸带退了出来。';
}
export const town={initial,panel,apply};
