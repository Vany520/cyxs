import {blob,box,brass,drum,front,honey,milk,radial,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,navy,rivet,setPiece} from './studio.mjs';
import {aqua,berry,cherry,lemon,mint,stripe} from './midway.mjs';
import {flag,post,steps} from './marina.mjs';
import {transfer} from './travel.mjs';
import {fairground} from './fairground.mjs';

const tilt=[-.786,0,1.516];
function crown(g){
  drum(g,green,[[0,.507,0],.639,.959,.946,15]);
  const top=handle(g,'raise fold',[0,1.548,-.053]);
  const {leaves}=berry(top,[0,0,0,1.172]);
  return s=>{leaves.rotation.z=tilt[s.height];top.rotation.z=s.height===0?.316:0};
}
function flowerWheel(g,[x,y,z,r,c]){
  const hoop=moving(g,'花瓣轮',[x,y,z]);hoop.scale.setScalar(r);
  drum(hoop,navy,[[0,0,0],1,1,.493,19,front]);
  torus(hoop,brass,[[0,0,.253],.863,.073]);
  radial(6,(u,v,a)=>blob(hoop,c,[[u*.477,v*.477,.288],[.322,.155,.077],[0,0,a]]));
  rivet(hoop,lemon,[0,0,.327,.211]);return hoop;
}
function wheels(g){
  bench(g,[2.628,.422,1.517]);
  const rims=sides.map(d=>{
    const tire=handle(g,d<0?'one':'pair',[d*.616,1.133,0]);
    flowerWheel(tire,[0,0,0,.587,d<0?mint:cherry]);
    for(let j=0;j<(d<0?1:2);j++)rivet(tire,navy,[d<0?0:(j-.5)*.138,0,.232,.054]);
    return tire;
  });
  const spanner=handle(g,'fit',[0,.493,.823]);
  rod(spanner,honey,[[-.425,0,0],[.377,0,0],.073]);torus(spanner,brass,[[.513,0,0],.172,.068]);
  return s=>rims.forEach((n,i)=>{n.visible=!(i&&s.fit);n.position.z=s.wheel===i+1?.39:0});
}
function parade(g){
  const car=handle(g,'push park');
  box(car,aqua,[[0,.883,0],[2.569,.617,1.449],.112]);
  box(car,honey,[[0,1.203,0],[2.732,.17,1.56],.062]);
  const {leaves}=berry(car,[.119,2.011,0,1.125]);
  const drive=sides.map(d=>flowerWheel(car,[d*.851,.471,.702,.446,cherry]));
  for(const d of sides)flag(car,[d*1.16,2.143,-.56,.497]);
  const tow=handle(car,'back',[-1.251,1.431,.364]);torus(tow,brass,[[0,0,0],.202,.064]);
  const distance=transfer(.628);
  return (s,f)=>{
    const t=distance(s.pos+Number(s.done)*.523,f);
    car.position.x=(t-1)*.637;car.rotation.z=s.fit?0:-.11;leaves.rotation.z=tilt[s.height];
    drive[1].visible=s.fit;drive.forEach(n=>{n.rotation.z=-t*1.522});
  };
}
function tailgate(g){
  bench(g,[2.318,.826,1.296]);
  const back=handle(g,'ride',[0,.881,-.044]);box(back,cherry,[[0,.296,-.469],[1.604,.767,.283],.122]);
  box(back,milk,[[0,0,0],[1.6,.197,.926],.085]);
  const board=handle(g,'lower',[0,.763,.574]);steps(board,[0,0,0,1.621,4]);
  return s=>{board.rotation.x=s.tail?.519:-1.567;back.position.y=s.riding?.814:.919};
}
function set(g){
  for(let j=-1;j<=1;j++){
    const x=j*4.255;
    for(const d of sides)post(g,[x+d*1.915,-4.584,3.731,.122,green]);
    stripe(g,[x,3.659,-4.639,4.234,j?cherry:aqua]);
    box(g,green,[[x,3.038,-4.238],[3.865,.513,.287],.073]);
    for(let i=-2;i<=2;i++)star(g,i%2?milk:lemon,[[x+.72*i,3.022,-4.083],.164,5]);
  }
  const row=moving(g,'巡游队伍');
  for(let i=-3;i<=3;i++){
    const x=i*1.793;berry(row,[x,1.616,-4.323,.649]);
    box(row,honey,[[x,.844,-4.388],[1.481,.436,.95],.077]);
    for(const d of sides)drum(row,green,[[x+d*.43,.424,-3.885],.392,.387,.162,13,front]);
  }
  return (s,f)=>{row.visible=s.done;row.position.x=.61*Math.sin(f.time*1.871)};
}
function pose(s,p){
  if(s.riding&&p.item==='tailgate')return {x:3.84,y:.908,z:1.982,face:-.477,motion:'Paddle'};
}
export const build=({level})=>setPiece(level,fairground,{parts:{crown,wheels,float:parade,tailgate},set,pose});
