import {create as classic,step as legacy,revive as rescue,moveCat,action,names,onTop,near,motes as oldStars,guidance as oldGuide,FPS,clamp} from './physics.mjs';
import {bookStage,relayStage,leafBlocks,leafTick,relayTick,duoGuide} from './duo.mjs';
import {newBoat,sail,navigation} from './river.mjs';
import {book,levels,platforms,half,isHold,locks,routes,num} from './levels.mjs';
import {tossStage,tossSignal,tossTravel,tossTick,tossGuide,tossView} from './toss.mjs';
import {varietyStage,varietyTick,varietySignal,varietyGuide} from './variety.mjs';
import {setupSky,resetSky,skyFloor,skyStep,skyGuide,dive,readySky} from './sky.mjs';
import {apart,echoOnly,needsKnock,knock} from './story.mjs';
export {FPS,action,clamp,names};
export const starsFor=s=>s.level===1?oldStars:book(s.level).motes;
export const count=s=>s.found.toString(2).replaceAll('0','').length;
const gateState=()=>({open:false,fixed:false,mask:0,seq:0,charge:0,pulse:[0,0],delay:0,signaled:false,crack:[0,0,0]});
export function create(index=1){const s=classic();s.level=book(index).index;s.stage=0;s.gate=gateState();if(s.level===13)s.boat=newBoat();if(book(s.level).sky)setupSky(s);return s}
export function current(s){return s.sky?undefined:book(s.level).stations[s.stage]}
export function revive(s,i){if(s.sky)return resetSky(s,i);if(s.level===1)return rescue(s,i);const p=s.cats[i],g=current(s);
 if(tossStage(g)){
  const v=tossView(s,g);
  if(v.phase==='pull'||v.phase==='flight'&&i!==g.lead)return;
  if(v.phase==='landed'&&i!==g.lead){Object.assign(p,{x:v.target[0],z:v.target[1],y:0,on:true,dx:0,dz:0,vy:0,grace:0,buf:0,burst:0,cool:0,airDash:true,queue:false});return}
 }
 Object.assign(p,{x:19*s.save[i]-2.3,z:i?1.16:-1.16,y:.15,on:false,dx:0,dz:0,vy:0,grace:0,buf:0,burst:0,cool:0,airDash:true,queue:false,fx:1,fz:0,angle:Math.PI/2})}
export const canCount=s=>!!s.trial&&(s.sky?readySky(s):s.level===1?s.hit.every(Boolean):(!current(s)||(!s.gate.fixed&&'JD'.includes(current(s).type))));
export function canPaw(s){
 const g=current(s),[a,b]=s.cats;
 return !!s.trial&&!apart(s)&&!echoOnly(s)&&!tossStage(g)&&!(varietyStage(g)&&!s.gate.fixed)&&!canCount(s)&&!(g&&'MN'.includes(g.type)&&!s.gate.fixed)&&a.on&&b.on&&Math.abs(a.y-b.y)<.7&&near(a,[b.x,b.z],2.45)
}
export function canDive(s,i){
 const p=s.cats[i];
 if(p.on||p.slam||s.boat||p.y<-.3||canCount(s))return false;
 if(s.sky)return true;
 const g=current(s);
 return !!p.flipped&&(!g||s.gate.fixed||(!tossStage(g)&&!varietyStage(g)&&!'MNIKSRY'.includes(g.type)))
}
export function signal(s,i){
 if(canDive(s,i))return dive(s.cats[i]);
 if(needsKnock(s,i))return knock(s,i);
 if(canCount(s)){if(s.trial.cue&&s.trial.cue+64>s.t)return 'keep';s.trial.cue=s.t+3*FPS;return 'syncJump'}
 const g=current(s);
 if(tossStage(g))return tossSignal(s,g,i);
 if(varietyStage(g)&&!s.gate.fixed)return varietySignal(s,g,i);
 if(g&&'MN'.includes(g.type)&&i===g.lead&&!s.gate.fixed){s.gate.signaled=true;return 'code'}
 if(canPaw(s)){
  const h=s.trial;
  if(h.paw===1-i){h.paw=null;return 'highFive'}
  h.paw=i;return 'paw'
 }
 return 'call'
}
export const combination=(g,seq)=>[[g.x-1.75+seq*1.74,g.sign*[-2.4,1.9,-1.3][seq]],[g.x-1.75+seq*1.74,-g.sign*[-2.4,1.9,-1.3][seq]]];
export const stepsFor=g=>[g.gems[0],g.gems[1],g.gems[3],g.gems[2]];
export function blocks(s,n=s.stage){const g=book(s.level).stations[n];if(!g||n>s.stage)return [];if(bookStage(g))return leafBlocks(s,g);if(n===s.stage&&!s.gate.open)return [];const hard=!!s.trial;
 return platforms(g,s.t).map((p,i)=>({...p,w:p.w*(hard&&'pzvm'.includes(g.route)?.82:1),d:p.d*(hard?(g.route==='m'?.86:.72):1),down:n===s.stage&&g.route==='b'&&s.gate.crack[i]>0&&s.t-s.gate.crack[i]>(hard?73:132)}))}
export const syncWindow=s=>s.trial?(s.trial.solo?210:48):175;
export const barAt=(s,g)=>g.x+9.5+(s.trial?Math.sin(s.t/68)*.68:0);
export const needsBar=(s,g)=>g.route==='r'||!!s.trial&&'=x'.includes(g.route);
export function exitPoint(s){return s.level===1?[38,-1]:book(s.level).end}
function meeting(s,emit){const h=s.trial,exit=exitPoint(s);for(let i=0;i<2;i++){
 const p=s.cats[i];if(!near(p,exit,1.95)||s.t-h.finish[i]>syncWindow(s))h.finish[i]=0;
 const height=p.y-(s.sky?book(s.level).summit:0);
 if(near(p,exit,1.95)&&p.vy>0&&height>.46&&height<.72&&!h.finish[i])h.finish[i]=s.t;
 }if(h.finish.every(Boolean)){s.won=true;emit('win',0)}}
const under=(b,x,z,id)=>!b.down&&(b.owner<0||b.owner===id)&&Math.abs(b.x-x)<=b.w*.5+.085&&Math.abs(b.z-z)<=b.d*.5+.085;
function surface(x,z,cap,id,parts,l){if(Math.abs(z)>4.86)return -10;let h=-10;let slot=Math.round(x/19);if(slot>=0&&slot<=l.stations.length&&Math.abs(x-slot*19)<=half+.06)h=0;
 for(const b of parts)if(under(b,x,z,id)&&b.h<=cap+.02)h=Math.max(h,b.h);return h}
export function floorHere(s,x,z,cap,id){if(s.sky)return skyFloor(s,x,z,cap,id);return surface(x,z,cap,id,blocks(s),book(s.level))}
function trigger(s,g,emit){const k=s.gate,t=g.type,a=g.lead,b=1-a,cs=s.cats;const at=(i,pt,rad=1.1)=>onTop(cs[i],pt,rad),jump=(i,pt)=>near(cs[i],pt,1.13)&&cs[i].y>.82;
 const done=()=>{k.open=k.fixed=true;emit('open',a)};const next=(n,i)=>{k.seq++;k.delay=22;if(k.seq===n)done();else emit('note',i)};
 if(k.fixed)return;
 if(tossStage(g))return tossTick(s,g,emit);
 if(varietyStage(g))return varietyTick(s,g,emit);
 if(bookStage(g))return leafTick(s,g,emit);
 if(relayStage(g))return relayTick(s,g,emit);
 if(isHold(g)){const previous=k.open;k.open=at(a,g.anchor,1.24);if(k.open&&at(b,g.far,1.3)){done();return}if(previous!==k.open)emit(k.open?'bridge':'close',a);return}
 if(k.delay){k.delay--;return}
 if(t==='P'){k.charge=at(0,g.pads[0])&&at(1,g.pads[1])?k.charge+1:Math.max(0,k.charge-2);if(k.charge>=96)done();return}
 if(t==='J'||t==='L'||t==='D'){
  for(let i=0;i<2;i++){
   if((t==='D'||s.trial&&t==='J')&&k.pulse[i]&&s.t-k.pulse[i]>syncWindow(s)){k.pulse[i]=0;k.mask&=~(1<<i);emit('retryPair',i)}
   if(k.mask&1<<i)continue;
   const hit=t==='L'?cs[i].burst>0&&near(cs[i],g.pads[i],1.08):jump(i,g.pads[i]);
   if(hit){k.mask|=1<<i;k.pulse[i]=s.t;emit('note',i)}
  }if(k.mask===3)done();return
 }
 if(t==='C'&&s.trial?.order){const h=s.trial;for(let i=0;i<2;i++){
  const p=cs[i];if(p.on)k.charge&=~(1<<i);if(p.y<.52||k.charge&1<<i)continue;
  const j=g.gems.findIndex((v,j)=>j%2===i&&near(p,v,.92)&&!(k.mask&1<<j));if(j===-1)continue;k.charge|=1<<i;
  if(j===h.order[k.seq]){k.mask|=1<<j;k.seq++;emit('note',i);if(k.seq===4){done();return}}
  else{emit('wrongOrder',i);return}
 }return}
 if(t==='C'){g.gems.forEach((pt,j)=>{if(!(k.mask&1<<j)&&at(j%2,pt,.97)){k.mask|=1<<j;emit('note',j%2)}});if(k.mask===15)done();return}
 if(t==='F'||t==='G'){
  if(k.seq===0&&at(a,g.pads[a]))next(3,a);
  else if(k.seq===1&&cs.every(p=>p.on)&&near(cs[a],[cs[b].x,cs[b].z],1.6))next(3,b);
  else if(k.seq===2&&at(b,g.pads[b]))next(3,b);return
 }
 if(t==='H'||t==='E'){const targets=t==='H'?[g.pairs[k.seq],g.pairs[k.seq]]:combination(g,k.seq);if(targets.every((p,i)=>at(i,p,t==='H'?1.54:1.02)))next(3,a);return}
 if(t==='W'){if(at(k.seq%2,stepsFor(g)[k.seq]))next(4,k.seq%2);return}
 if(t==='T'||t==='U'){const i=(a+k.seq)%2;if(jump(i,g.pads[i]))next(4,i);return}
 if(t==='S'||t==='R'){if(cs[b].y>(s.trial?3.52:2.87)&&near(cs[b],g.pads[b],s.trial?.91:1.25))done();return}
 if(t==='M'||t==='N'){
  const p=cs[b];if(p.on)k.mask=0;
  if(!k.mask&&p.y>.57){const d=g.digits.findIndex(pt=>near(p,pt,1.06));if(d>=0){k.mask=1;if(d+1===g.notes[k.seq])next(3,b);else emit('wrong',b)}}
 }
}
export function step(s,axes,emit=()=>{}){
 if(s.won)return;
 if(s.boat)return sail(s,emit);
 if(s.sky){skyStep(s,axes,emit);if(readySky(s))meeting(s,emit);return}
 if(s.level===1){if(!s.trial)return legacy(s,axes,emit);legacy(s,axes,(e,i)=>{if(e!=='win')emit(e,i)});s.won=false;if(s.hit.every(Boolean))meeting(s,emit);return}
 const l=book(s.level),g=current(s),k=s.gate,old=blocks(s);s.t++;
 if(g?.route==='b')for(let j=0;j<3;j++)if(k.crack[j]&&s.t-k.crack[j]>323)k.crack[j]=0;
 const parts=blocks(s),height=(x,z,cap,id)=>surface(x,z,cap,id,parts,l);
 for(let i=0;i<2;i++){
  const p=s.cats[i],start=s.stage*19;
  if(tossStage(g)&&tossTravel(s,g,i,axes[i],emit))continue;
  if(g&&p.on&&p.x>start+half+.07&&p.x<start+19-half-.07){const m=old.findIndex(v=>under(v,p.x,p.z,i)&&Math.abs(v.h-p.y)<.08);
   if(m>=0&&parts[m]&&!parts[m].down){if(g.route==='f')p.x+=parts[m].x-old[m].x;if(g.route==='m')p.z+=parts[m].z-old[m].z;if(g.route==='b'&&!k.crack[m])k.crack[m]=s.t}}
  const spring=g&&'SR'.includes(g.type)&&!k.fixed,h=s.trial,wasOn=p.on,descending=p.vy;
  const boost=spring&&i!==g.lead&&onTop(s.cats[g.lead],g.pads[g.lead],1.12)&&near(p,g.pads[i],1.2)&&(!h||h.charged);
  const closed=g&&!k.open&&!bookStage(g)&&!tossStage(g);
  moveCat(p,axes[i],emit,i,s,{height,boost,scripted:!k.fixed&&(spring||relayStage(g)),lo:start-5.1,hi:start+(closed?10:g?24.08:5.1)});
  if(relayStage(g)&&!k.fixed&&!k.flight&&i===k.seq&&p.on&&!wasOn&&descending< -5&&near(p,[g.x+(i?1.9:-1.9),0],1.2))k.compressed=true;
  if(h&&spring&&i===g.lead){
   if(!onTop(p,g.pads[i],1.12))h.charged=false;
   else if(!wasOn&&descending< -5){h.charged=true;emit('impact',i)}
  }
  if(g&&needsBar(s,g)&&k.open){
   const gap=Math.abs(p.x-barAt(s,g));
   if(gap>.75)p.onBar=false;
   if(!p.onBar&&gap<.24&&p.y>=-.06&&p.y<.89&&parts.some(b=>under(b,p.x,p.z,i))){
    Object.assign(p,{onBar:true,on:false,vy:10.8,cut:true,grace:0,airDash:true});emit('bounce',i)
   }
  }
  if(g&&p.on){
   const index=parts.findIndex(b=>under(b,p.x,p.z,i)&&Math.abs(p.y-b.h)<.06);
   p.footing=index>=0?{stage:s.stage,index}:null
  }
  if(p.y< -3.3){
   s.falls++;
   const pad=p.footing?.stage===s.stage?parts[p.footing.index]:null;
   revive(s,i);p.onBar=p.slam=p.flipped=p.extra=false;
   if(pad&&!pad.down){
    const x=needsBar(s,g)?clamp(barAt(s,g)-1.65,pad.x-pad.w/2+.5,pad.x+pad.w/2-.5):pad.x;
    Object.assign(p,{x,z:pad.z,y:pad.h,on:true})
   }else if(g&&k.open&&s.save[i]===s.stage&&parts.length){
    const nearBank=parts.find(b=>b.owner===i||b.owner===-1);
    Object.assign(p,{x:g.x+4.15,z:nearBank?.z??g.lane,y:0,on:true})
   }
   emit('fall',i);continue
  }
  if(g&&k.fixed&&p.on&&p.x>=g.x+13.8)s.save[i]=s.stage+1;
  l.motes.forEach(([x,z,y],m)=>{if(!(s.found&1<<m)&&Math.hypot(p.x-x,p.z-z,p.y+.69-y)<.99){s.found|=1<<m;emit('pick',i)}})
 }
 if(g){trigger(s,g,emit);if(k.fixed&&s.cats.every(p=>p.on&&p.x>=g.x+13.8)){
   s.stage++;s.gate=gateState();s.save=[s.stage,s.stage];emit('checkpoint',0)
  }
 }else if(s.trial)meeting(s,emit);else if(s.cats.every(p=>onTop(p,l.end,2.05))){s.won=true;emit('win',0)}
}
export function guide(s,id){if(s.sky)return skyGuide(s,id);if(s.boat)return {place:navigation(s),l:'水上邮差',at:[0,0]};const l=book(s.level);if(s.trial){const g=current(s),hint=duoGuide(s,g,id);if(hint)return hint;
 const q=standardGuide(s,id),k=s.gate,h=s.trial,p=s.cats[id];
 if(s.level===1?s.hit.every(Boolean)&&p.x>32:!g)return {...q,at:exitPoint(s),what:'同步起跳',place:h.solo?'在星环内换人连跳，间隔小于 1.75 秒':'两人在星环内同时跳，间隔 ≤ 0.4 秒'};
 if(!g)return q;
 if(!k.fixed&&'SR'.includes(g.type)){return {...q,what:h.charged?'已蓄力':id===g.lead?'跳落踏板':'候跳环',place:h.charged?(id===g.lead?'站稳就能保持弹力，等搭档起跳':'弹簧就绪，站到圈里跳起来顶铃'):id===g.lead?'在蓄力板上跳起，落地给搭档弹力':'站在弹簧上，等搭档落地后起跳'}}
 if(k.open&&needsBar(s,g)&&p.x<g.x+10.6&&(k.fixed||id!==g.lead))return {...q,place:g.route==='x'?'走自己的色道，红杆会把你弹起':'跳过红杆，或踩上去借力弹跳'};
 if(!k.fixed&&'DJ'.includes(g.type))return {...q,place:h.solo?'两边光圈内换人起跳，间隔 ≤ 1.75 秒':'两人站好各自的圈，0.4 秒内一同起跳'};
 if(!k.fixed&&h.order){const j=h.order[k.seq];const text=h.order.map((n,i)=>i<k.seq?'✓':['日','月','星','雨'][n]).join(' › ');return {...q,at:g.gems[j],what:'光晶',place:`${text}　${names[j%2]}在晶石上跳起`}}
 return q}return standardGuide(s,id)}
function standardGuide(s,id){const l=book(s.level);if(s.level===1){const q=oldGuide(s,id);if(!s.locked){q.place=id===0?(s.lit?'站稳，等月月踩亮蓝色月亮':'走到金色太阳上，帮月月搭桥'):(s.lit?'沿光桥向右走，踩亮月亮':'先去桥头，等怡怡点亮太阳');if(id===1&&!s.lit){q.at=[5.2,1.2];q.what='桥头'}}else if(!s.hit.every(Boolean))q.place=s.hit[id]?'等搭档敲响另一只铃铛':s.cats[id].x<13?'光桥已固定，走到右边的书堆':'跳上书堆，顶响'+(id?'蓝色月铃':'金色日铃');return q}
 const g=current(s),k=s.gate,p=s.cats[id],other=s.cats[1-id];const info=(at,what,place,y=0)=>({at,what,place,y,l:`${num(s.level)}　${l.name}　·　${g?`${s.stage+1}/${l.stations.length}`:'会合'}`});
 if(!g)return info(l.end,'星环',onTop(p,l.end,2.05)?'等搭档也走入星环':'一起走进金色星环');
 if(tossStage(g))return tossGuide(s,g,id,info);
 if(varietyStage(g)&&!k.fixed)return varietyGuide(s,g,id,info);
 const {type:t,x,lane,lead:a,route:r}=g,b=1-a,local=p.x-x;
 if(k.open&&(k.fixed||id!==a)){
  if(!k.fixed&&local>13.4)return info(g.far,'锁桥踏板','踩亮远岸的踏板，放搭档过来');
  if(k.fixed&&local>=13.8)return info([x+16,0],'集合','等搭档一起登岸，别急着往前跑');
  const desc={'=':'沿光桥跑到另一边',x:`走${id?'蓝':'金'}色桥，另一条路会穿透`,p:'跳上两块浮台，留意脚下的圈',z:'左右错开的浮台，斜着起跳',m:'跟随浮台的摆动，瞄准落点',r:'试试用弹力杆弹起来',b:'脚下的踏板会下沉，连续跑过去',d:'靠近边缘长按跳，空中向右冲刺',v:'沿台阶连跳三次',f:'走上渡船，等靠岸再下来'}[r];
  const path=blocks(s).filter(v=>v.owner===-1||v.owner===id);const next=path.find(v=>v.x>p.x+.68);
  if(local<4.47)return info([x+4.9,r==='x'?(id?g.sign:-g.sign)*2:path[0].z],'出发点',desc);
  if(r==='f')return info([path[0].x,lane],'渡船',desc,.13);
  if(next)return info([next.x,next.z],routes[r],desc,next.h);
  return info([x+15.8,r==='x'?path[0].z:lane],'对岸',desc)
 }
 if(isHold(g))return id===a?info(g.anchor,'守桥',k.open?'先别走，等搭档踩亮对岸踏板':'站上自己的踏板，保持不动'):info([x+4.7,r==='x'?(id?1:-1)*g.sign*2:lane],'桥头',`等${names[a]}站稳后再上桥`);
 if(t==='P')return info(g.pads[id],`蓄光 ${Math.floor(k.charge/96*100)}%`,'两人各踩一块踏板，站稳一秒');
 if('JLD'.includes(t)){const done=k.mask&1<<id;return info(g.pads[id],done?'已点亮':locks[t],done?'等搭档点亮另一边':t==='J'?'到自己的圆圈里跳起敲铃':t==='D'?'在自己的圈里，和搭档同时跳':'朝自己的光圈冲刺穿过',t==='J'?2.1:0)}
 if(t==='W'){const who=k.seq%2;return info(stepsFor(g)[k.seq],`${k.seq+1}/4 · ${names[who]}`,who===id?'轮到你，踩亮脚印':'等搭档踩完，再走向下一个脚印')}
 if(t==='C'){const j=g.gems.findIndex((_,i)=>i%2===id&&!(k.mask&1<<i));return info(j>=0?g.gems[j]:[x+4.3,lane],j>=0?'光晶':'等搭档',j<0?'你的已经收齐，等搭档收完':`收集两颗${id?'蓝':'金'}色光晶`)}
 if(t==='H')return info(g.pairs[k.seq],`同行 ${k.seq+1}/3`,'两人一起走入爱心圈');
 if(t==='E')return info(combination(g,k.seq)[id],`镜面 ${k.seq+1}/3`,'各站一个圆环，连续完成三次镜像');
 if('FG'.includes(t)){if(k.seq===1)return info([other.x,other.z],'碰面','两人靠在一起，把灯火传给搭档');const who=k.seq===0?a:b;return info(g.pads[who],k.seq?'灯座':'取灯',names[who]+(k.seq?'带着灯火回到自己的灯座':'先去取灯，另一人在旁边接应'))}
 if('TU'.includes(t)){const i=(a+k.seq)%2;return info(g.pads[i],`${k.seq+1}/4 · ${names[i]}`,names[i]+'跳起敲铃，两人轮流四次',2.1)}
 if('SR'.includes(t))return info(g.pads[id],id===a?'蓄力':'弹簧',id===a?'站稳踏板，为搭档弹簧蓄力':onTop(s.cats[a],g.pads[a],1.1)?'在自己的光圈上跳起，顶到高铃':'等搭档站稳，再从光圈起跳');
 const reader=id===a,show=reader||k.signaled;return info(reader?[x-2,0]:show?g.digits[g.notes[k.seq]-1]:g.digits[1],reader?'传递邮编':`邮戳 ${k.seq+1}/3`,reader?`邮编 ${g.notes.join(' ')}，按「传码」告诉搭档`:show?`邮编 ${g.notes.join(' ')}，在 ${g.notes[k.seq]} 号台起跳`:'请搭档传码，按顺序在数字台起跳')
}
