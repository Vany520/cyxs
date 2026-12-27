import {finite,gap,point} from './path.mjs';

const speed=5.5,hopTime=.61,stride=2.45,together=.48;
export const leap=p=>.86*Math.sin(Math.PI*p.hop/hopTime);
export const exists=(t,s)=>!!t&&(!t.active||t.active(s));
export const belongs=(t,p)=>t.seat==null||t.seat===p.seat;
export function siteAt(level,key,s){
  const t=level.sites.find(site=>site.key===key);
  return s&&t?.stand?{...t,at:t.stand(s)}:t;
}
export const station=(s,p)=>s.aboard&&p.seat===0&&!s.done?'basket':'';

export function player(level,seat){
  return {...point(level.spawn[seat]),seat,dx:0,dz:0,step:0,hop:0,face:seat?-.23:.23,
    gesture:0,item:'',key:'',path:[],reaction:'',walking:false,rest:false};
}
export function halt(p){Object.assign(p,{path:[],dx:0,dz:0,key:'',walking:false})}
function clear(p){halt(p);p.item='';p.rest=false;p.reaction='';p.gesture=0}
function steer(p,cmd){
  if(!finite(cmd))return;
  const scale=Math.max(1,Math.hypot(cmd.x,cmd.z));
  if(cmd.x||cmd.z)clear(p);
  p.dx=cmd.x/scale;p.dz=cmd.z/scale;
}
function approach(area,p,t){
  const at=point(t.at);
  if(t.seat!=null)return at;
  const side={x:at.x+(p.seat?together:-together),z:at.z};
  return area.free(side)&&area.near(side,t)?side:at;
}
function go({level,s,area},p,cmd){
  const t=cmd.type==='go'?siteAt(level,cmd.key,s):null;
  if(cmd.type==='go'&&(!exists(t,s)||!belongs(t,p)))return;
  const end=t?approach(area,p,t):{x:cmd.x,z:cmd.z};
  const path=area.route(p,end);
  if(!path)return;
  clear(p);p.path=path;p.key=t?.key||'';
}
function arrive({level,s,area},p){
  const t=siteAt(level,p.key,s);
  halt(p);
  if(!exists(t,s)||!belongs(t,p)||!area.near(p,t))return;
  p.item=t.key;p.hop=0;
  p.face=Math.atan2(t.focus[0]-p.x,t.focus[2]-p.z);
}
function follow(ctx,p,travel){
  const target=p.path[0],d=gap(p,target);
  if(d>travel){
    p.x+=(target.x-p.x)*travel/d;p.z+=(target.z-p.z)*travel/d;
    return;
  }
  p.x=target.x;p.z=target.z;p.path.shift();
  if(!p.path.length)arrive(ctx,p);
}
export function advance(ctx,p,dt){
  const {x,z}=p,travel=dt*speed;
  p.hop=Math.max(0,p.hop-dt);p.gesture=Math.max(0,p.gesture-dt);
  if(p.path.length)follow(ctx,p,travel);
  else if(p.dx||p.dz)ctx.area.slide(p,{x:travel*p.dx,z:travel*p.dz});
  const d=gap(p,{x,z});
  p.walking=d>.0001&&Boolean(p.path.length||p.dx||p.dz);
  if(p.walking){p.face=Math.atan2(p.x-x,p.z-z);p.step+=d*stride}
}
export const waveTime=1.4;
function greet({w,s},p){
  const other=w.players[1-p.seat];p.gesture=waveTime;
  if(p.item)return;
  p.face=Math.atan2(other.x-p.x,other.z-p.z);
  if(w.online||other.item||other.walking||other.path.length||other.hop||other.rest||station(s,other))return;
  other.gesture=waveTime;other.face=Math.atan2(p.x-other.x,p.z-other.z);
}
const actions={go,point:go,move:(_,p,c)=>steer(p,c),close:(_,p)=>clear(p),stop:(_,p)=>halt(p),
  home:({level},p)=>Object.assign(p,player(level,p.seat)),
  rest:(_,p)=>{const want=!p.rest;clear(p);p.rest=want;p.face=0;p.hop=0},
  jump:(_,p)=>{if(!p.hop&&!p.item){p.hop=hopTime;p.rest=false}},
  wave:greet};
export function motion(ctx,p,cmd){
  const fixed=station(ctx.s,p);
  if(fixed&&!['close','stop','wave'].includes(cmd.type)){
    if(cmd.type==='go'&&cmd.key===fixed)go(ctx,p,cmd);
    return;
  }
  if(ctx.s.done&&ctx.s.aboard&&p.seat===0&&['home','go','point','move'].includes(cmd.type))ctx.s.aboard=false;
  if(Object.hasOwn(actions,cmd.type))actions[cmd.type](ctx,p,cmd);
}
