import {box,brass,glow,honey,oak,prism,red,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,pearl,rivet,setPiece} from './studio.mjs';
import {cobalt,denim,linen,pole,poppy,sheet} from './linen.mjs';
import {pattern,target} from './l047.mjs';
import {transfer} from './travel.mjs';
import {terrace} from './terrace.mjs';

function windowGrid(g,[x,y,z,r]){
  const cells=[];
  for(let i=0;i<9;i++){
    const u=i%3-1,v=1-Math.floor(i/3),p=[x+u*r,y+v*r,z];
    box(g,cobalt,[p,[r*.918,r*.912,.109],.042]);
    const light=moving(g,'透光的小格',p);
    box(light,glow,[[0,0,.06],[r*.771,r*.778,.043],.016]);cells.push(light);
  }
  return shape=>cells.forEach((h,i)=>{h.visible=shape&&shape[Math.floor(i/3)][i%3]==='1'});
}
function lining(g){
  for(const d of sides)pole(g,[d*1.096,0,2.997]);
  const light=handle(g,'sun',[0,1.746,-.077]);
  box(light,pearl,[[0,0,0],[1.974,1.871,.123],.072]);
  const draw=windowGrid(light,[0,0,.079,.527]);
  const corners=sides.map(d=>{
    const fold=handle(g,d<0?'outer':'inner',[d*.969,2.571,.249]);
    prism(fold,d<0?denim:linen,[[[0,0],[-d*.954,-1.855],[0,-2.051]],.073,[0,0,0]]);
    if(d>0)torus(fold,red,[[-.519,-1.526,.087],.147,.047]);return fold;
  });
  return s=>{draw(s.corner===2&&target);corners.forEach((h,i)=>{h.rotation.z=s.corner===i+1?sides[i]*.465:0})};
}
function pleat(g){
  bench(g,[2.397,.544,1.519]);
  const board=handle(g,'press',[0,1.693,-.065]);
  box(board,oak,[[0,0,0],[1.933,1.951,.143],.071]);const draw=windowGrid(board,[0,0,.085,.582]);
  const vertical=handle(g,'across',[-1.041,1.619,.182]);
  box(vertical,poppy,[[0,0,0],[.227,1.591,.268],.046]);
  const horizontal=handle(g,'over',[0,.736,.421]);
  box(horizontal,green,[[0,0,0],[1.652,.238,.271],.044]);
  return s=>{draw(pattern(s.across,s.over));vertical.position.x=s.across?1.036:-1.036;horizontal.position.y=s.over?2.541:.693};
}
function screen(g){
  for(const d of sides)pole(g,[d*1.736,0,3.824]);
  rod(g,cobalt,[[-1.857,3.654,0],[1.846,3.654,0],.086]);
  const curtains=sides.map(d=>{
    const panel=handle(g,'spread',[d*.836,3.576,0]);
    const fabric=sheet(panel,[0,0,0,1.697,3.304,d<0?linen:0xffdea7,poppy]);
    return (s,f,w)=>{panel.scale.x=w;panel.position.x=d*(1.687-.849*w);fabric.wind(f.time,.713)};
  });
  const buttons=handle(g,'unbutton',[0,1.929,.412]);
  for(const d of sides)rivet(buttons,cobalt,[0,d*.328,0,.204]);
  const opening=transfer(.642);
  return (s,f)=>{
    const w=opening(s.done?.133:s.open?.558:1,f);buttons.visible=!s.open;
    curtains.forEach(draw=>draw(s,f,w));
  };
}
function board(g){
  const plate=handle(g,'carry',[0,1.214,-.023]);
  box(plate,cobalt,[[0,0,0],[1.711,2.154,.163],.077]);
  for(const d of sides)for(let i=-1;i<=1;i++)rivet(plate,brass,[d*.529,i*.519,.088,.116]);
  star(plate,glow,[[0,0,.089],.359,8]);torus(plate,honey,[[0,1.055,0],.307,.073]);
  const knot=handle(g,'knot',[0,1.531,.146]);
  for(const d of sides)torus(knot,poppy,[[d*.243,0,.021],.247,.062]);
  return s=>{knot.visible=!s.untied;plate.rotation.z=s.free?-.471:0;plate.position.y=s.free?1.64:1.214};
}
function set(g){
  const rows=[];
  for(const d of sides)for(let j=0;j<3;j++){
    const screen=moving(g,'隔开的巷子',[d*(2.011+j*.125),0,-4.482-j*1.963]);
    screen.rotation.y=d*1.491;
    rows.push(sheet(screen,[0,3.55,0,2.124,3.785,j%2?denim:linen,poppy]));
  }
  for(let i=0;i<6;i++)box(g,pearl,[[0,-.198,-5.089-i*1.081],[3.935,.214,1.041],.05]);
  return (_,f)=>rows.forEach(t=>t.wind(f.time));
}
export const build=({level})=>setPiece(level,terrace,{parts:{lining,pleat,screen,board},set});
