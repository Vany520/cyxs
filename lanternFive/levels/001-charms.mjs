import {bake,blob,box,brass,drum,flat,group,honey,milk,oak,radial,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {names} from '../core/gifts.mjs';
import {lacquer,midnight,teal} from './lettercraft.mjs';
import {miniature} from './keepsake-charms.mjs';

function theatre(g){
  box(g,lacquer,[[0,0,0],[.736,.561,.134],.047]);
  box(g,milk,[[0,0,.068],[.565,.418,.051],.018]);
  box(g,honey,[[0,.263,0],[.821,.089,.174],.031]);
  const shadow=group(g,'幕上的手影');
  for(const d of sides){
    blob(shadow,midnight,[[d*.131,-.036,.117],[.091,.094,.032]]);
    for(const j of sides)blob(shadow,midnight,[[d*.131+j*.041,.067,.118],[.031,.078,.028],[0,0,-j*.21],8]);
  }
  bake(shadow);
  return g=>{shadow.visible=!!g.result||!g.hands.includes('folded')};
}
function bell(g){
  drum(g,brass,[[0,.013,0],.158,.296,.422,20]);
  torus(g,honey,[[0,-.19,0],.302,.037,flat]);
  torus(g,teal,[[0,.238,0],.118,.04]);
  star(g,lacquer,[[0,.013,.245],.116]);
  blob(g,oak,[[0,-.252,0],[.073,.105,.073]]);
  const plug=group(g,'书铃纸团');
  for(const d of sides)blob(plug,milk,[[d*.096,-.229,.098],[.169,.108,.136],null,7]);
  bake(plug);return gift=>{plug.visible=gift.stuffed};
}
function parasol(g){
  const cloth=group(g,'挂伞布');
  drum(cloth,lacquer,[[0,.087,0],.054,.401,.271,12]);
  radial(6,(u,v)=>{
    rod(cloth,honey,[[0,.246,0],[.393*u,-.052,.393*v],.016]);
    blob(cloth,milk,[[.393*u,-.061,.393*v],[.029,.032,.029],null,6]);
  });
  thread(g,honey,[[[0,.259,0],[0,-.23,0],[.084,-.322,0],[.147,-.231,0]],.028]);
  bake(cloth);
  return gift=>{
    const size=gift.spread?1:.42;
    cloth.scale.set(size,gift.spread?1:1.44,size);
    cloth.rotation.z=gift.stream==='left'?.29:gift.stream==='right'?-.29:0;
  };
}
function pillow(g){
  box(g,honey,[[0,0,0],[.734,.429,.264],.128]);
  box(g,lacquer,[[0,0,-.026],[.786,.38,.097],.048]);
  for(const d of sides)box(g,milk,[[d*.199,0,.131],[.046,.31,.018],.008]);
  const bump=group(g,'荞麦小山');
  blob(bump,milk,[[0,.133,0],[.196,.189,.123]]);
  const print=group(g,'荞麦掌印');
  blob(print,oak,[[0,-.036,.152],[.092,.067,.021]]);
  for(let i=-1;i<=1;i++)blob(print,oak,[[i*.073,.069,.151],[.029,.036,.022]]);
  bake(print);
  return gift=>{bump.visible=gift.shape==='hill';print.visible=gift.shape==='print'};
}
function windflower(g){
  const flower=group(g,'风铃花冠');
  radial(8,(u,v,a,i)=>blob(flower,[milk,lacquer,honey,0x3fae91][i%4],[[u*.215,v*.215,0],[.14,.077,.051],[0,0,a],10]));
  blob(flower,teal,[[0,0,.033],[.124,.124,.092]]);bake(flower);
  rod(g,honey,[[0,0,0],[0,-.39,0],.017]);
  blob(g,brass,[[0,-.416,0],[.061,.081,.052]]);
  return (gift,t)=>{
    flower.scale.setScalar(gift.bloom?1.23:.86);
    flower.rotation.z=gift.spins?t*1.7:0;
  };
}
const create={1:theatre,4:bell,12:parasol,16:pillow,20:windflower};
function charm(root,id){
  const g=group(root,names[id]);g.userData.gift=id;
  const draw=(create[id]||miniature)(g,id);
  rod(g,brass,[[0,.118,-.037],[0,.668,-.037],.014]);
  torus(g,honey,[[0,.409,0],.063,.016]);bake(g);
  return (gift,at,time)=>{
    g.visible=!!gift;
    if(!gift)return;
    g.position.fromArray(at);g.rotation.z=.043*Math.sin(time*1.71+id);
    draw(gift,time);
  };
}
export function positionOnWire(index,count){
  const shift=(index-(count-1)*.5)*.905;
  return [-.818+shift,4.072+.05*shift*shift,-3.692];
}
const capacity=5;
export function wireIds(gifts){
  const ids=Object.keys(gifts).map(Number),pinned=gifts[4]?.page;
  if(ids.length<=capacity)return ids;
  if(!gifts[pinned])return ids.slice(-capacity);
  return [pinned,...ids.filter(id=>id!==pinned).slice(1-capacity)].sort((a,b)=>a-b);
}
export function charms(root){
  const frame=group(root,'窗边的收藏'),items=new Map();
  thread(frame,honey,[[[-3.19,4.97,-3.741],[-.818,4.71,-3.741],[1.56,4.97,-3.741]],.021]);
  let last='',ids=[];
  return ({gifts={},time=0,calm})=>{
    const stamp=Object.keys(gifts).join('.')+':'+gifts[4]?.page;
    if(last!==stamp){
      ids=wireIds(gifts);last=stamp;
      for(const [id,draw] of items)if(!ids.includes(id))draw(null);
      for(const id of ids)if(!items.has(id))items.set(id,charm(frame,id));
    }
    frame.visible=!!ids.length;
    if(!frame.visible)return;
    ids.forEach((id,i)=>items.get(id)(gifts[id],positionOnWire(i,ids.length),calm?0:time));
  };
}
