import {action,moveCat,clamp,FPS} from '../../physics.mjs';
import {level,side} from './book.mjs';
import {partner} from './choices.mjs';

export const still=()=>({x:0,z:0,held:false});
export const distance=(p,a)=>Math.hypot(p.x-a.x,p.z-a.z);
export const inReach=(p,a)=>p.on&&distance(p,a)<1.24&&Math.abs(p.y-a.y)<.72;
export const gaps=new Set(['jump','bounce','sail','dash','spin']);
export const moving=new Set(['ride','raft']);
const slopes={rope:1.85,beam:1.86,key:2.15,shade:2.4,wet:2.55,stairs:2.39,fold:2.51,flower:2.28,gear:2.31};
export const widthOf=path=>slopes[path]??2.64;
const covers=(p,a)=>Math.abs(p.x-a.x)<=a.w*.5+.05&&Math.abs(p.z-a.z)<=a.d*.5+.05;
export const mix=(a,b,f)=>a+(b-a)*f;
export function between(a,b,f){return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f)}}
export function restore(s,i){
  const p=s.cats[i],a=level(s.id).nodes[p.pad][i];
  Object.assign(p,{x:a.x,y:a.y,z:a.z+(p.pad?0:.65),on:true,dx:0,dz:0,vy:0,fx:0,fz:-1,
    angle:p.pad?Math.PI:-side(i)*.68,extra:false,burst:0,queue:false,airDash:true,buf:0,cut:false,
    grace:12,gliding:false,slam:false,walk:null,flipped:false,ride:null,cool:0});
}
export function pathOf(s,i){
  const p=s.cats[i];
  if(p.pad>=s.open[i])return null;
  if(!i&&level(s.id).event==='quilt'&&!p.item)return null;
  return partner(s,p.pad,i)?.road??level(s.id).rounds[p.pad].trail[i];
}
export function guide(p,pt){p.walk={x:pt.x,z:pt.z}}
function guided(ctx,input){
  const {p,path,a,b}=ctx;
  if(Math.hypot(input.x,input.z)>.12)p.walk=null;
  if(!p.walk)return input;
  if(distance(p,p.walk)<.14&&p.on){p.walk=null;return still()}
  let target=p.walk;
  if(path&&p.walk.z<=b.z+1.2&&gaps.has(path)&&p.on){
    const edge=between(a,b,Math.min(.31,(a.d*.5-.32)/(a.z-b.z)));
    if(distance(p,edge)>.23)target=edge;
    else action(p,'jump');
  }
  if(path&&!moving.has(path)&&!gaps.has(path)&&p.walk.z<=b.z+1.2&&p.on){
    // 先走回桥头中线，避免从侧翼的操作台直奔下一站而切掉窄桥的内角。
    const approach=between(a,b,(a.d*.5-.44)/(a.z-b.z));
    if(p.z>approach.z+.155)target=approach;
    else if(p.z>a.z-a.d*.5&&Math.abs(p.x-approach.x)>.43)target=approach;
  }
  if(path&&moving.has(path)&&p.on&&p.walk.z<=b.z+1.2)target=between(a,b,.55);
  if(!p.on)airHelp(ctx);
  const m=Math.max(.63,distance(p,target));
  return {x:(target.x-p.x)/m,z:(target.z-p.z)/m,held:true};
}
function airHelp({s,p,path,b}){
  const span=s.t-p.liftoff;
  if(path==='dash'&&span===24)action(p,'dash');
  if(path==='bounce'||path==='dash'||!b)return;
  if(span===35&&p.extra&&(distance(p,b)>1.5||path==='sail'))action(p,'jump');
}
function heightAt(ctx,pt){
  const {a,b,path}=ctx;
  if(b&&path&&covers(pt,b)&&pt.y+.08>=b.y)return b.y;
  if(covers(pt,a))return a.y;
  if(!path||gaps.has(path)||moving.has(path))return -40;
  if(pt.z>a.z-a.d*.5||pt.z<b.z+b.d*.5)return -40;
  const t=clamp((pt.z-a.z)/(b.z-a.z),0,1),mid=between(a,b,t);
  if(Math.abs(pt.x-mid.x)>widthOf(path)*.5)return -40;
  const run=a.z-b.z-(a.d+b.d)*.5;
  return mix(a.y,b.y,clamp((a.z-a.d*.5-pt.z)/run,0,1));
}
function ride(ctx,axis,emit){
  const {p,a,b,path,s,i}=ctx;
  if(!moving.has(path))return false;
  if(!p.ride&&axis.z<-.05&&a.z-p.z>1.18&&Math.abs(p.x-a.x)<1.65){
    p.ride=s.t;emit('ride',i);
  }
  if(!p.ride)return false;
  const u=Math.min(1,(s.t-p.ride)/(FPS*1.38));
  Object.assign(p,between(a,b,u*u*(3-2*u)),{on:true,dx:0,dz:0,vy:0,angle:Math.PI});
  if(u===1)p.ride=null;
  return true;
}
export function tripHeight(t,path){return (path==='pull'?3:11)*t*(1-t)}
function physics(ctx,input,emit){
  const {s,i,p,a,b,path}=ctx,axis=guided(ctx,input);
  if(ride(ctx,axis,emit))return;
  const opts={lo:a.x-9,hi:a.x+9,front:a.z+6,back:(b||a).z-6,sail:path==='sail',
    height:(x,z,y)=>heightAt(ctx,{x,z,y}),springSpeed:path==='bounce'?18.3:undefined};
  const wasOn=p.on,oldY=p.y;
  moveCat(p,axis,emit,i,s,opts);
  const l=level(s.id);
  if(!s.joined&&l.plane!=='together'){
    const start=l.rows[p.pad],end=l.rows[p.pad+1]||start;
    const f=clamp((p.z-start.z)/(end.z-start.z||1),0,1),mid=mix(start.x,end.x,f);
    if((p.x-mid)*side(i)<.804){p.dx=0;p.x=mid+side(i)*.804}
  }
  // 斜坡上的增量跟随表面，不让固定步长把上坡误判成落空。
  if(wasOn&&!p.on&&p.vy<=0){
    const floor=heightAt(ctx,p);
    if(Math.abs(floor-oldY)<.27){p.y=floor;p.on=true;p.vy=0}
  }
}
function checkPad(ctx,emit){
  const {s,p,i,path,a,b}=ctx;
  if(path&&p.on&&covers(p,b)&&Math.abs(p.y-b.y)<.08&&!p.ride){
    p.pad++;emit('landmark',i);
  }
  if(p.on&&p.pad>0&&!(p.stars&(1<<p.pad))&&distance(p,level(s.id).nodes[p.pad][i])<.84){
    p.stars|=1<<p.pad;emit('pick',i);
  }
  if(p.y<Math.min(a.y,b?.y??a.y)-2.55){s.falls++;restore(s,i);emit('fall',i)}
}
export function walk(s,i,{axis,emit}){
  const p=s.cats[i],nodes=level(s.id).nodes,path=pathOf(s,i);
  const ctx={s,p,i,path,a:nodes[p.pad][i],b:nodes[p.pad+1]?.[i]};
  physics(ctx,axis,emit);checkPad(ctx,emit);
}
