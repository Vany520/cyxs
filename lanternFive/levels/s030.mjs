import {blob,box,brass,honey,milk,red,rod,sides,star,stringLights,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,navy,paper,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {coral,flag,harborLamp,pool,post,skiff,slate,steps} from './marina.mjs';
import {transfer} from './travel.mjs';
import {draft} from './l030.mjs';
import {quay} from './quay.mjs';

const line=n=>1.751-n*.106;
function scale(g,[x,z]){
  box(g,navy,[[x,1.176,z],[.274,1.793,.209],.031]);
  for(let j=0;j<=12;j++){
    const y=line(j),main=j===7||j===6;
    box(g,j===7?red:j===6?brass:pearl,[[x,y,z+.103],[main?.428:.156,.047,.043]]);
    if(j===7)box(g,red,[[x+.164,y,z+.123],[.045,.143,.038]]);
  }
  const tap=moving(g,'水线标记',[x-.208,0,z+.147]);
  rod(tap,milk,[[-.094,0,0],[.058,0,0],.053]);
  return n=>{tap.position.y=line(n)};
}
function ballast(g){
  bench(g,[2.716,.453,1.612]);
  const weights=[2,3,4].map((n,i)=>{
    const x=(i-1)*.697-.232,stone=handle(g,'rock'+n,[x,0,0]);
    box(stone,slate,[[0,.517,0],[.641,.171*n+.32,.773],.099]);
    torus(stone,brass,[[0,.672+.111*n,0],.157,.043]);
    for(let j=0;j<n;j++)rivet(stone,pearl,[(j%2-.5)*.228,.415+.217*Math.floor(j/2),.393,.067]);
    return s=>{stone.position.y=s.weight&1<<i?.407:.867;stone.position.z=s.weight&1<<i?.291:-.244};
  });
  const read=scale(g,[1.127,0]);
  return s=>{read(draft(s));weights.forEach(draw=>draw(s))};
}
function barge(g){
  pool(g,[3.468,2.02,.283]);
  const ship=handle(g,'push call');skiff(ship,[-.047,0,0,.968,green]);
  const lamp=harborLamp(ship,[-.079,.389,0,1.155]);
  const tie=handle(ship,'release');
  for(const d of sides)rod(tie,honey,[[d*.875,.351,.531],[-d*.385,1.464,.458],.061]);
  const ticket=moving(ship,'一张双人票');paper(ticket,[0,.824,.136,1.236,.618]);
  for(const d of sides)star(ticket,red,[[d*.242,.822,.208],.174,5]);
  const read=scale(g,[1.452,.534]),shift=transfer(.447);
  return (s,f)=>{
    const n=shift(draft(s),f);ship.position.y=line(n);read(n);
    tie.visible=!s.lash;lamp.visible=!s.cargo;ticket.visible=s.bridge;
  };
}
function rails(g){
  bench(g,[2.591,.704,1.634]);
  const slide=handle(g,'extend fold',[0,.861,-.217]);
  const track=steps(slide,[-.732,.03,0,.788,6]);track.rotation.y=Math.PI/2;track.rotation.z=Math.PI;
  const lamp=handle(g,'park',[0,1.071,-.183]);harborLamp(lamp,[0,0,0,1.13]);
  const crank=wheel(g,'extend fold',[.511,.618,.913,.321]);
  const push=transfer(.597);
  return (s,f)=>{
    slide.scale.x=.651+s.rail*.37;slide.rotation.x=s.cargo===3?Math.PI:0;crank.rotation.z=-s.rail*.927;
    lamp.visible=!!s.cargo;lamp.position.x=push(s.cargo===1?-.83:.613,f);
  };
}
function pier(g){
  for(const d of sides)post(g,[.878*d,-.299,.967,.234]);
  const plank=handle(g,'land',[0,.671,-.523]);steps(plank,[0,0,0,1.241,6]);
  const read=scale(g,[1.087,.28]);
  return s=>{plank.rotation.x=s.bridge?.158:-1.069;read(draft(s))};
}
function set(g){
  const hall=moving(g,'游园会售票亭',[3.92,0,-5.628]);
  box(hall,green,[[0,1.92,0],[4.558,3.861,1.879],.143]);
  box(hall,navy,[[0,2.347,.95],[3.789,2.043,.213],.081]);
  for(let i=-5;i<=5;i++){
    const c=i%2?coral:pearl;
    box(hall,c,[[i*.442,4.197,0],[.439,.211,2.794],.061,[.291,0,0]]);
    blob(hall,c,[[i*.442,3.673,1.293],[.223,.267,.158]]);
    box(hall,c,[[i*.415,.697,.936],[.379,1.266,.098],.042]);
  }
  for(let i=-2;i<=2;i++)rod(hall,honey,[[i*.788,1.394,1.085],[i*.788,3.362,1.085],.044]);
  box(hall,honey,[[0,1.341,1.128],[4.211,.194,.959],.071]);flag(hall,[0,5.578,0,1.147]);
  const ticket=moving(hall,'短票');
  for(const d of sides)paper(ticket,[d*.692,1.727,1.183,.842,.462]);
  for(const x of [-6.184,-2.283])post(g,[x,-4.752,4.913,.232,green]);
  for(const d of sides)rod(g,brass,[[-6.19,2.713+d*.671,-4.74],[-2.291,2.713-d*.671,-4.74],.079]);
  stringLights(g,[[-6.31,4.892,-4.281],[3.95,4.949,-4.392]]);
  const gate=steps(g,[1.912,.055,-4.471,1.821,6]);gate.rotation.y=2.153;
  return s=>{ticket.visible=s.bridge;gate.rotation.x=s.bridge?0:-1.361};
}
export const build=({level})=>setPiece(level,quay,{parts:{ballast,barge,rails,pier},set});
