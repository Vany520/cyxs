import {T,bake,box,brass,drum,flat,front,group,honey,milk,paint,rod,sides,star,torus} from '../../../lantern100/view/craft.js';
import {embroidery} from '../../levels/001-room.mjs';
import {windowSet} from '../../levels/001-window.mjs';
import {charms} from '../../levels/001-charms.mjs';
import {bedroom} from '../../levels/homecoming.mjs';
import {place} from '../atelier/castings.mjs';
import {nightRoom} from './observatory.mjs';

const stepHeight=[.09,.52,1.02],iron=0x20334b,celadon=0x438390;
function detail(g,name,[x,y,z,site,action]){
  const obj=group(g,name,[x,y,z]);obj.userData={site,action};return obj;
}
function tread(door,low){
  const w=low?.988:1.6,x=low?-.68:.73,key=low?'short':'long';
  const step=detail(door,low?'一道缺齿':'两道缺齿',[x,0,.89,'steps',key]);
  box(step,iron,[[0,-.079,0],[w,.144,.94],.037]);
  box(step,celadon,[[0,-.023,0],[w-.07,.062,.88],.025]);
  for(const j of low?[0]:[-.32,.32])box(step,brass,[[j,-.047,.418],[.147,.113,.143],.018]);
  const marks=detail(door,'粉线',[x,stepHeight[low?1:2],.264,'steps','chalk']);
  for(let i=0;i<8;i++)box(marks,0xdca576,[[w*(i-3.5)/8,0,0],[w*.088,.059,.027],.007]);
  const line=group(marks,'白粉');box(line,milk,[[0,0,.033],[w,.073,.03],.01]);
  const braces=group(step,'铜脚');
  for(const d of sides)rod(braces,brass,[[w*.36*d,-.075,.35],[w*.36*d,-stepHeight[low?1:2]+.04,-.41],.054]);
  bake(braces);bake(step);bake(marks);
  return s=>{
    marks.visible=!s.done;line.visible=s.chalk;step.visible=s.open;
    step.position.y=stepHeight[low?s.lower:s.upper];braces.visible=s.climb>=(low?1:2);
  };
}
function portal(parent,d){
  const hinge=group(parent,'合页',[d*1.79,0,0]),x=-.893*d;
  place(hinge,'door',{at:[x,1.976,0],size:[-d*.01,.01,.01]});
  const gear=place(hinge,'cog',{at:[x,2.97,.292],size:.011});
  const light=paint(d<0?0xffcf6d:0xafecff,true);
  drum(hinge,light,[[x,2.97,.23],.451,.451,.014,36,front]);
  star(hinge,light,[[x,2.97,.403],.157]);
  for(const y of [.33,3.52])drum(hinge,brass,[[0,y,0],.096,.096,.39,14]);
  bake(hinge);
  return (s,angle)=>{
    hinge.rotation.y=-d*angle;
    const turns=d===-1?s.lower:s.upper;
    gear.rotation.z=d*(turns*.533+angle+.14);
  };
}
function doors(root){
  const door=detail(root,'星轮双扇门',[3.61,0,-4.79,'steps','chalk']);
  for(const d of sides)place(door,'baluster',{at:[d*1.95,0,0],size:[.013,.041,.013]});
  box(door,iron,[[0,4.097,0],[4.21,.25,.48],.06]);
  box(door,honey,[[0,4.23,0],[4.28,.066,.5],.015]);
  const pin=detail(door,'横木销',[0,2.13,.353,'steps','bolt']);
  box(pin,0x4a2322,[[0,0,0],[2.51,.23,.241],.04]);
  for(const d of sides){
    box(pin,brass,[[d*.68,0,.04],[.18,.45,.28],.043]);
    drum(pin,iron,[[d*.68,0,.185],.061,.061,.13,12,front]);
  }
  torus(pin,brass,[[.68,-.191,.258],.187,.036]);bake(pin);bake(door);
  const leaves=sides.map(d=>portal(door,d)),steps=[tread(door,true),tread(door,false)];
  let angle=0;
  return ({s,dt=1/60,calm})=>{
    angle=s.done?(calm?1.54:Math.min(1.54,angle+dt*2.4)):0;
    for(const leaf of leaves)leaf(s,angle);
    for(const step of steps)step(s);
    pin.visible=!s.done;
  };
}
function fittings(root){
  const frame=group(root,'悬窗的滑轨');
  for(const [x,y] of [[-2.97,3.16],[-1.71,3.16],[-1.164,3.12],[1.043,3.12]]){
    rod(frame,brass,[[x,y,-4.377],[x,5.834,-4.377],.023]);
    rod(frame,iron,[[x,y-.089,-4.377],[x,y-.089,-4.092],.048]);
    drum(frame,brass,[[x,y+.155,-4.377],.081,.081,.154,16]);
  }
  for(const d of sides){
    box(frame,brass,[[-.06,2.45+d*.69,-4.173],[2.275,.048,.119],.019]);
    box(frame,iron,[[-.06+d*1.14,2.45,-4.22],[.1,1.43,.147],.022]);
  }
  bake(frame);
}
function apparatus(root){
  const draw=windowSet(root),desk=root.getObjectByName('灯案');
  for(const n of [...desk.children])if(n.isMesh)desk.remove(n);
  place(desk,'desk',{size:.01});
  const lamp=root.getObjectByName('背灯');lamp.clear();
  place(lamp,'globe',{size:.0067,at:[0,.482,0]});
  drum(lamp,iron,[[0,.05,0],.177,.27,.114]);
  const board=root.getObjectByName('透光窗格');
  for(const n of [...board.children])if(n.isMesh)board.remove(n);
  box(board,0x1e3447,[[0,0,0],[2.25,1.36,.076],.092]);
  box(board,0x396481,[[0,0,.028],[2.12,1.27,.055],.024]);
  for(let i=-2;i<=2;i++)box(board,celadon,[[i*.42,0,.062],[.014,1.21,.01]]);
  for(const d of sides)box(board,brass,[[d*1.106,0,.066],[.039,1.34,.03]]);
  const wheels=[false,true].map(up=>{
    const key=up?'upper':'lower',slat=root.getObjectByName(up?'上扇百叶':'下扇百叶');
    const gear=place(root,'cog',{at:[1.31,up?3.25:1.85,-4.118],size:.0054});
    gear.userData.site='paper';gear.userData.action=key;
    return s=>{gear.visible=s.open;gear.rotation.z=-slat.rotation.x*1.6;slat.visible=s.open};
  });
  const groups=[];root.traverse(n=>{if(n.isGroup)groups.push(n)});
  for(const g of groups)if(!g.parent?.userData.casting)bake(g);
  return ({s,time=0})=>{draw(s,time);wheels.forEach(move=>move(s))};
}
export function pose(s,p){
  if(p.item==='steps'&&s.climb&&!s.done)return {x:s.climb===1?2.93:4.57,z:-3.79,y:stepHeight[s.climb],face:Math.PI+.38,motion:'Knock'};
  if(p.item==='lamp')return {x:-2.67,z:-2.18,face:2.48,motion:'Carry'};
  if(p.item==='paper')return {x:1.52,z:-2.3,face:-2.66,motion:'Knock'};
  if(p.item==='quilt')return {x:-3.03,z:p.seat?-3.46:-1.87,face:-1.56,motion:'Carry'};
}
export function build({sky}){
  const root=new T.Group();root.name='天窗之夜';
  root.userData.gaze={lamp:[-.22,.971,-2.815],quilt:[-4.68,1.263,-2.774],steps:[3.48,.878,-4.12]};
  const draw=[apparatus(root),doors(root),nightRoom(root,sky),embroidery(root),charms(root),bedroom(root)];
  fittings(root);
  return {root,pose,update(frame){for(const fn of draw)fn(frame)}};
}
