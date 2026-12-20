import {names,onTop,near} from '../physics.mjs';
import {varietyView,varietyTick,varietySignal,varietyGuide,varietyLabel} from '../variety.mjs';
import {act,base} from './campaign.mjs';

const kinds={wheel:'2',gust:'3',memory:'4',swap:'5',net:'6',magnet:'7',shade:'8',echo:'9',fuse:'0',carry:'O'};
export const labels={pair:'双灯齐明',hold:'吊桥守望',steps:'交错足迹',chime:'双铃',echo:'两声回响',collect:'拾光',pass:'传灯',wheel:'同心转轮',mirror:'镜像花盘',read:'传递邮编',signal:'反向传码',return:'回信',beam:'折光镜',fuse:'星图拼合',net:'牵线捞星',seed:'浇灌',shade:'庇荫',river:'双人划桨',sync:'同步起跳',start:'启程',carry:'双人护送',gust:'双线风筝',dash:'闪跃',duet:'轮奏',spring:'弹射',flip:'换手助跳',toss:'抛接搭档',pop:'泡泡下砸',reverse:'反拍',pulse:'脉冲',layer:'逐层点亮',sort:'分拣信件',order:'逆向脚印',memory:'足迹回忆',knock:'敲窗',swap:'镜门互换',wings:'借风',magnet:'引力推拉'};
export const local=(s,p)=>({...p,x:p.x-base(s).x,z:p.z-base(s).z,y:p.y-base(s).y});
const projected=s=>({...s,cats:s.cats.map(p=>local(s,p))});
const unit=s=>({x:0,type:kinds[act(s)?.key]});
export const pairs=[[-2.6,-1.85],[2.6,-1.85]];
export const glyphs=[[-3,-2.45],[0,-2.45],[3,-2.45]];
export const gems=[[-3.3,-2.7],[3.3,-2.7],[2.3,2.75],[-2.3,2.75]];
export const mirrors=[[[ -3,-2.3],[3,-2.3]],[[-1.5,1],[1.5,1]],[[-3.2,2.9],[3.2,2.9]]];
export function gateFor(zone,id){
  const key=zone?.key,open=!key||['start','river','wings'].includes(key);
  const first=Number(['return','signal','reverse','flip','hold'].includes(key));
  const order=key==='order'?[3,2,1,0]:key==='sort'?[1,2,3,0]:[0,1,2,3];
  const seed=(id+zone?.gi)||0;
  return {fixed:open,seq:0,mask:0,charge:0,pulse:[0,0],turn:[0,0],firstRole:first,order,
    notes:[seed%3,(seed+2)%3,(seed+1+id%2)%3],aim:[1+seed%3,1+(seed+1)%3]};
}
export function variety(s){return unit(s).type?varietyView(projected(s),unit(s)):null}
const inPad=(p,pt)=>onTop(p,pt,1.13);
const overPad=(p,i)=>near(p,pairs[i],1.25);
const rising=p=>p.y>.45&&p.vy>0;
export const pulseLit=s=>s.t%208<95;
export function boosted(s,i){
  const k=s.gate,p=local(s,s.cats[i]);
  if(k.fixed||!['spring','flip'].includes(act(s)?.key))return false;
  return k.charged&&i!==k.firstRole&&overPad(p,i);
}
export function canLeave(s,i){
  const k=s.gate;
  return k.fixed||(act(s)?.key==='hold'&&i!==k.firstRole&&k.charge>0);
}
export function openGate(s,emit){
  if(!s.gate.fixed){s.gate.fixed=true;emit('open',0)}
}
function advance(s,emit,n){
  const k=s.gate;k.seq++;k.after=s.t+19;
  if(k.seq>=n)openGate(s,emit);else emit('note',k.seq%2);
}
function stampBoth(ctx,check,sync=false){
  const {s,k,cs,emit}=ctx;
  cs.forEach((p,i)=>{
    if(sync&&s.t-k.pulse[i]>(s.trial.solo?300:88))k.mask&=~(1<<i);
    if(!(k.mask&1<<i)&&check(p,i)){k.pulse[i]=s.t;k.mask|=1<<i;emit('note',i)}
  });
  if(k.mask===3)openGate(s,emit);
}
function plate(ctx){
  const {k,cs,s,key,emit}=ctx;
  if(key==='hold'){
    const active=inPad(cs[1],pairs[1]);
    if(active&&!k.charge)emit('bridge',1);
    k.charge=+active;
    if(k.charge&&cs[0].pad>act(s).start)openGate(s,emit);
    return;
  }
  const ratio=key==='seed'?55:35;
  const valid=cs.every((p,i)=>inPad(p,pairs[i]));
  k.charge=valid?k.charge+1:Math.max(k.charge-2,0);
  if(k.charge>=ratio)openGate(s,emit);
}
function relay({cs,s,k,emit,a,b}){
  if(k.seq===0&&inPad(cs[a],pairs[a]))advance(s,emit,3);
  else if(k.seq===1&&inPad(cs[a],[cs[b].x,cs[b].z])&&cs[b].on)advance(s,emit,3);
  else if(k.seq===2&&inPad(cs[b],pairs[b]))advance(s,emit,3);
}
function walk({s,cs,k,key,emit}){
  if(key==='mirror'){
    if(cs.every((p,i)=>inPad(p,mirrors[k.seq][i])))advance(s,emit,3);
  }else if(key==='collect'){
    gems.forEach((pt,j)=>{if(!(k.mask&1<<j)&&inPad(cs[j%2],pt)){k.mask|=1<<j;emit('pick',j%2)}});
    if(k.mask===15)openGate(s,emit);
  }else{
    const j=k.order[k.seq];
    if(inPad(cs[j%2],gems[j]))advance(s,emit,4);
  }
}
function tune({s,k,cs,a,b,emit}){
  const cat=cs[b];
  if(cat.on)k.pressed=false;
  if(!rising(cat)||k.pressed||!k.sent)return;
  const n=glyphs.findIndex(at=>near(cat,at,1.14));
  if(n===-1)return;
  k.pressed=true;
  if(n===k.notes[k.seq])advance(s,emit,3);else emit('miss',a);
}
function launch({s,k,cs,a,b,emit}){
  if(!overPad(cs[a],a))k.charged=false;
  if(overPad(cs[a],a)&&!cs[a].on)k.compress=true;
  if(k.compress&&inPad(cs[a],pairs[a])){k.compress=false;k.charged=true}
  if(k.charged&&cs[b].y>4.3&&overPad(cs[b],b))openGate(s,emit);
}
function duet({s,k,cs,a,emit,key}){
  const i=(a+k.seq)%2,p=cs[i];
  if(rising(p)&&overPad(p,i)&&p.liftoff!==k.last){
    k.last=p.liftoff;advance(s,emit,key==='layer'?3:4);
  }
}
function tickVariety({s,cs,emit,key}){
  const b=base(s),room={...s,cats:cs};
  varietyTick(room,unit(s),emit);
  if(key==='carry'||key==='swap')cs.forEach((p,i)=>Object.assign(s.cats[i],{x:p.x+b.x,z:p.z+b.z,dx:p.dx,dz:p.dz}));
}
const rules={
  pair:plate,seed:plate,hold:plate,pass:relay,return:relay,steps:walk,order:walk,sort:walk,mirror:walk,collect:walk,
  read:tune,signal:tune,spring:launch,flip:launch,duet,reverse:duet,layer:duet,
  chime:ctx=>stampBoth(ctx,(p,i)=>overPad(p,i)&&rising(p)),
  sync:ctx=>stampBoth(ctx,(p,i)=>overPad(p,i)&&rising(p),true),
  dash:ctx=>stampBoth(ctx,(p,i)=>overPad(p,i)&&p.burst>0),
  pop:ctx=>stampBoth(ctx,(p,i)=>inPad(p,pairs[i])&&p.slam),
  toss:({k,cs,emit})=>{if(!k.hook&&inPad(cs[1],pairs[1])){k.hook=true;emit('pick',1)}},
  beam:()=>{},pulse:()=>{},knock:()=>{}
};
export function tickGate(s,emit){
  const k=s.gate;if(k.fixed||s.t<k.after)return;
  const key=act(s).key,a=k.firstRole,cs=projected(s).cats;
  const fn=kinds[key]?tickVariety:rules[key];
  fn({s,k,cs,key,a,b:1-a,emit});
}
export const padExit=[0,-3.35];
export function pressGate(s,i,emit){
  const k=s.gate,key=act(s)?.key,p=local(s,s.cats[i]);
  if(k.fixed)return 'call';
  if(kinds[key])return varietySignal(projected(s),unit(s),i);
  if(['read','signal'].includes(key)&&i===k.firstRole){k.sent=true;return 'code'}
  if(key==='toss'){
    if(k.hook&&!i&&!k.landed&&projected(s).cats.every(q=>inPad(q,padExit))){k.trip=1;k.since=s.t;return 'toss'}
    if(i&&k.landed&&p.on){k.trip=2;k.since=s.t;return 'pull'}
  }
  if(!inPad(p,pairs[i]))return 'call';
  if(key==='beam'){
    k.turn[i]=(k.turn[i]+1)%4;
    if(k.turn.every((v,j)=>v===k.aim[j]))openGate(s,emit);
    return 'note';
  }
  if(key==='pulse'&&!pulseLit(s))return 'miss';
  if(key==='knock'||key==='pulse'){
    k.mask|=1<<i;if(k.mask===3)openGate(s,emit);return key==='knock'?'knock':'note';
  }
  return 'call';
}
export function actionLabel(s,i){
  const k=s.gate,key=act(s)?.key;
  if(k.fixed)return '呼唤';
  if(kinds[key])return varietyLabel(projected(s),unit(s),i);
  if(key==='toss')return i?'抛钩':'投掷';
  if(['read','signal'].includes(key)&&k.firstRole===i)return '传码';
  return ({beam:'转动',pulse:'合拍',knock:'敲窗'})[key]||'呼唤';
}
export function mission(s,i){
  const k=s.gate,key=act(s).key,a=k.firstRole,cs=projected(s).cats;
  if(kinds[key]){
    const v=varietyGuide({...s,cats:cs},unit(s),i,(at,title,text)=>({at,title,text}));
    if(key==='carry'&&s.level===16)v.text=v.text.replace('蛋糕','花苗');
    v.text=v.text.replaceAll('」E ','」').replace('星星下方','星星后方').replace('星星上方','星星前方');return v;
  }
  const at=pairs[i],make=(text,pt=at)=>({text,at:pt,title:labels[key]});
  if(['pair','seed'].includes(key)&&inPad(cs[i],at)&&!inPad(cs[1-i],pairs[1-i])){
    const who=names[1-i];return make(s.trial.solo?`已踩稳，换${who}去另一边`:`已踩稳，等${who}回应`);
  }
  if(key==='hold')return i?make('守住蓝色月台，等怡怡跃上第一块木板'):make('等蓝灯亮起，跳上前方木板',padExit);
  if(key==='pass'||key==='return'){
    if(k.seq===1)return make('靠近搭档，传递手里的灯火',[cs[1-i].x,cs[1-i].z]);
    const j=k.seq?1-a:a;return make(`${names[j]}去${k.seq?'放下':'拿起'}灯芯`,pairs[j]);
  }
  if(key==='mirror')return make(`对称站位 ${k.seq+1}/3`,mirrors[k.seq][i]);
  if(key==='collect')return make('收集自己的两枚星屑',gems.find((_,j)=>j%2===i&&!(k.mask&1<<j))||[0,0]);
  if(['steps','order','sort'].includes(key)){
    const j=k.order[k.seq];return make(`轮到${names[j%2]} · 第 ${k.seq+1} 枚印记`,gems[j]);
  }
  if(['read','signal'].includes(key)){
    const code=k.notes.map(n=>n+1).join('  ');
    if(a===i)return make(`邮编 ${code} · ${k.sent?'已发送':'传给搭档'}`,[0,2]);
    return k.sent?make(`邮编 ${code} · 跳上 ${k.notes[k.seq]+1} 号台`,glyphs[k.notes[k.seq]]):make(`等${names[a]}发来邮编`,[0,0]);
  }
  if(key==='toss')return make(k.landed?'月月抛钩，接回怡怡':k.hook?'一起站进圆环，怡怡抛出月月':'月月先拿走绳钩',k.hook?padExit:pairs[1]);
  return make(brief({k,key,s,i,a}));
}
function brief({k,key,s,i,a}){
  if(k.mask&1<<i)return '已点亮，等搭档回应';
  if(['spring','flip'].includes(key))return k.charged?`${names[1-a]}在圈内起跳顶铃`:`${names[a]}原地跳起，落下压板蓄力`;
  if(['duet','reverse','layer'].includes(key))return `轮到${names[(k.seq+a)%2]}跳起 · 第 ${k.seq+1} 拍`;
  if(key==='beam')return s.trial.solo?`当前 ${k.turn[i]} · 转到 ${k.aim[i]} 刻度`:`当前 ${k.turn[i]} · 搭档的目标是 ${k.aim[1-i]} 刻度`;
  return ({pair:'各自站在金色与蓝色灯盘',seed:'同时踩在自己的花芯上',chime:'在各自的铃铛下起跳',sync:'各站一边，在同一拍起跳',dash:'冲刺穿过自己的光圈',pop:'在泡泡上方跳起下砸',knock:'走进窗灯，敲两下玻璃',pulse:pulseLit(s)?'现在合拍！':'在灯盘上等节拍亮起'})[key];
}
