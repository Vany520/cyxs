import {create,moveCat,action,FPS,clamp,names} from '../physics.mjs';
import {newBoat,sail,navigation} from '../river.mjs';
import {puzzleStages} from '../riddles.mjs';
import {act,book,tile,side,base,last} from './campaign.mjs';
import {gateFor,boosted,canLeave,pressGate,openGate,tickGate,mission,actionLabel} from './locks.mjs';
export {sideQuest,solve,riddleFor} from '../extreme.mjs';
export {action,FPS,clamp,names};
export function restartRun(room,id,solo=false,seed=173){
  const level=book(id).index,s=create();room.s=s;room.seed=seed;room.puzzle=room.savedPuzzle=null;
  const total=puzzleStages(level,book(level).zones.length).length;
  s.level=level;s.stage=0;s.sky=true;s.gate=gateFor(act(s),level);
  s.trial={solo,solved:0,total,offer:null,sideVersion:0};room.challenges=puzzleStages(level,book(level).zones.length);
  if(level===13)s.boat=newBoat();
  s.cats.forEach((p,i)=>{Object.assign(p,{pad:0,hit:-1,through:-1,stars:0});revive(s,i)});
}
function stand(p,a,i){
  const dx=a.split?0:side(i)*(a.big?1.29:.72);
  Object.assign(p,{x:a.x+dx,z:a.z+(a.big?1.75:0),y:a.y,dx:0,dz:0,vy:0,fx:0,fz:-1,angle:Math.PI,
    on:true,airDash:true,extra:false,gliding:false,grace:12,slam:false,flipped:false,burst:0,queue:false,buf:0,cool:0});
}
export function revive(s,i){
  const p=s.cats[i];if(s.gate.trip)return;
  stand(p,tile(s,i,p.pad),i);
}
const here=(s,i)=>tile(s,i,s.cats[i].pad);
export function playable(s,i,n){
  const p=s.cats[i],other=s.cats[1-i];
  if(n<=p.pad)return true;
  if(n>last(s)||n>act(s)?.stop||!canLeave(s,i))return false;
  const {kind,big}=here(s,i);
  if(!big&&(kind==='knock'||kind==='slam'))return p.hit>=p.pad&&other.hit>=p.pad;
  return n<=other.pad+2;
}
function covers(a,p){return Math.abs(a.x-p.x)<a.w*.5+.065&&Math.abs(a.z-p.z)<a.d*.5+.065}
function landing(ctx,pt){
  const {p,a,b,enabled}=ctx;
  const viable=b&&enabled&&(b.kind!=='rush'||p.through===b.n);
  if(viable&&b.y<=pt.y+.035&&covers(b,pt))return b;
  if(a.y<=pt.y+.035&&covers(a,pt))return a;
  return null;
}
export function hoop(a,b){return {x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,y:a.y+1.91}}
function glint(s,i,at){
  const p=s.cats[i];
  if(at.n>0&&at.n<last(s)&&!(p.stars&1<<at.n)){
    p.stars|=1<<at.n;return true;
  }
  return false;
}
function grounded(ctx,emit){
  const {s,i,p,a}=ctx;
  const t=landing(ctx,p);if(!t)return;
  if(t.n>p.pad){p.pad=t.n;emit('ascend',i)}
  if(p.slam&&t.kind==='slam'&&p.hit!==t.n){p.hit=t.n;emit('flower',i)}
  if(Math.hypot(p.x-t.x,p.z-t.z)<1.12&&glint(s,i,t))emit('pick',i);
  if(t.n!==a.n)p.grace=12;
}
function drift(ctx){
  const {s,i,p,a}=ctx,prev=tile(s,i,a.n,s.t-1);
  if(!p.on)return;
  p.x+=a.x-prev.x;p.y+=a.y-prev.y;p.z+=a.z-prev.z;
}
function jumpCheck(ctx,emit){
  const {p,a,b,i,s}=ctx;
  if(b?.kind==='rush'&&p.through!==b.n&&p.burst&&!p.on){
    const h=hoop(a,b);
    if(Math.abs(p.z-h.z)<1.68&&Math.hypot(p.x-h.x,p.y+.62-h.y)<2.65){p.through=b.n;emit('thread',i)}
  }
  if(p.gliding&&b?.kind==='wind')p.x+=Math.sin(s.t/81+i)*.009;
  if(p.on)grounded(ctx,emit);
  const tooLow=p.y<Math.min(a.y,b?.y??a.y)-2.78;
  if(tooLow||p.z<(b?.z??a.z)-8){s.falls++;revive(s,i);emit('fall',i)}
}
function walk(s,i,{axes,emit}){
  const p=s.cats[i],a=here(s,i),b=a.n<last(s)?tile(s,i,a.n+1):null;
  const ctx={s,i,a,b,p,enabled:!!b&&playable(s,i,b.n)};
  drift(ctx);
  const spring=boosted(s,i)||(b?.kind==='spring'&&ctx.enabled);
  const height=(x,z,y)=>landing(ctx,{x,z,y})?.y??-60;
  const bounds={lo:a.x-18,hi:a.x+18,front:a.z+10,back:a.z-22};
  moveCat(p,axes[i],emit,i,s,{height,...bounds,springSpeed:spring?22.1:undefined,sail:b?.kind==='wind'});
  jumpCheck(ctx,emit);
}
function toss(s,emit){
  const k=s.gate,i=k.trip===1?1:0,p=s.cats[i],dst=tile(s,i,act(s).stop);
  const t=Math.min(1,(s.t-k.since)/(i?151:103));
  const src=base(s);p.on=false;p.angle=Math.PI;
  p.x=src.x+side(i)*t;p.z=src.z-3.35+(dst.z+1.75-src.z+3.35)*t;
  p.y=src.y+t*(dst.y-src.y)+t*(1-t)*(i?16:9);
  if(t<1)return;
  k.trip=0;p.pad=dst.n;stand(p,dst,i);k.landed=true;emit('land',i);
  if(!i)openGate(s,emit);
}
function finishStage(s,emit){
  const zone=act(s);
  if(zone&&s.cats.every(p=>p.pad===zone.stop&&p.on)){
    s.stage++;s.gate=gateFor(act(s),s.level);emit('checkpoint',0);
  }
  if(act(s))return;
  const dest=base(s);
  if(s.cats.every(p=>p.on&&Math.hypot(p.x-dest.x,p.z-dest.z)<1.82)){
    s.won=true;emit('win',0);
  }
}
export function tickRun(room,axes,emit=()=>{}){
  const s=room.s;
  if(room.puzzle||s.won)return;
  if(s.boat)return sail(s,emit);
  s.t++;
  if(s.gate.trip)toss(s,emit);
  else{
    for(const i of [0,1])walk(s,i,{axes,emit});
    tickGate(s,emit);
    for(const p of s.cats)if(p.on)p.slam=false;
  }
  finishStage(s,emit);
}
export const canDive=(s,i)=>!s.boat&&!s.cats[i].on&&!s.gate.trip;
export function signal(s,i){
  const p=s.cats[i];
  if(s.gate.trip||s.won)return 'keep';
  if(canDive(s,i)){
    Object.assign(p,{slam:true,extra:false,gliding:false,burst:0,queue:false,buf:0,grace:0,vy:-21});return 'plunge';
  }
  const at=here(s,i);
  if(!at.big&&at.kind==='knock'){p.hit=p.pad;p.knock=s.t||1;return 'knock'}
  return pressGate(s,i,()=>{});
}
export function objective(s,i){
  if(s.boat)return {title:'水上邮差',text:navigation(s,i),button:'划桨'};
  const p=s.cats[i],a=here(s,i),zone=act(s),b=base(s);
  const mk=(target,title,text,button='呼唤')=>({target,title,text,button:p.on?button:'下砸'});
  if(s.won)return mk(b,'灯已亮起','');
  if(!zone)return mk(b,'并肩回家','两人一起站进拱门下的光圈');
  if(s.gate.trip)return mk(tile(s,i,zone.stop),'空中接力','绳索正在收紧');
  if(zone.key==='toss'&&s.gate.landed)return mk(tile(s,i,zone.stop),'抓钩','月月抛钩，接回搭档',i?'抛钩':'呼唤');
  if(p.pad===zone.stop)return mk(a,'等搭档',s.trial.solo?`换${names[1-i]}登上这座岛`:`等${names[1-i]}也登上这座岛`);
  if(!s.gate.fixed&&!canLeave(s,i)){
    const {at,title,text}=mission(s,i);
    return mk({x:b.x+at[0],y:b.y,z:b.z+at[1]},title,text,actionLabel(s,i));
  }
  if(!a.big&&a.kind==='knock'&&p.hit<a.n)return mk(a,'两声暗号','敲窗，为另一列车送去灯光','敲窗');
  if(a.kind==='slam'&&p.hit<a.n)return mk(a,'落地开花','原地起跳，在空中下砸');
  if(!playable(s,i,p.pad+1))return mk(a,'等回声',s.trial.solo?`换${names[1-i]}跟上来`:`等${names[1-i]}跟上来`);
  const next=tile(s,i,p.pad+1);
  if(next.kind==='rush'&&p.through!==next.n)return mk(hoop(a,next),'穿环','在空中冲刺穿过光环');
  return mk(next,...tip(next));
}
function tip(next){
  if(next.big)return ['汇合','跳到前方大平台，等搭档一起'];
  return ({wind:['乘风','二段跳后按住跳跃，借风滑翔'],spring:['蓄力弹射','踏上弹板再起跳，瞄准高处'],lift:['升降台','在最高点接第二跳'],train:['移动车顶','看好车厢移动的方向'],cross:['交叉换道','跳向另一侧自己的光标'],drift:['漂移踏板','预判踏板的移动方向']})[next.kind]||['跃向亮处','朝光标起跳，空中可以再跳一次'];
}
export function score(s){
  const bits=n=>n.toString(2).split('1').length-1;
  return s.boat?[bits(s.found),6]:[s.cats.reduce((a,p)=>a+bits(p.stars),0),2*(last(s)-1)];
}
