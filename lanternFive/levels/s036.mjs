import {blob,box,brass,drum,front,honey,oak,red,rod,sides,star,thread} from '../../lantern100/view/craft.js';
import {bench,cog,green,handle,knob,moving,navy,rivet,setPiece,wheel} from './studio.mjs';
import {aqua,cherry,lemon,stamp,stripe} from './midway.mjs';
import {rotation,transfer} from './travel.mjs';
import {fairground} from './fairground.mjs';

function junction(g){
  bench(g,[2.463,.716,1.793]);
  for(const d of sides){
    rod(g,brass,[[0,.832,.647],[.901*d,.831,-.552],.065]);
    box(g,d<0?cherry:green,[[d*.801,1.343,-.547],[.743,1.285,.363],.103]);
    if(d<0)box(g,navy,[[-.805,1.431,-.359],[.582,.657,.081],.028]);
    else drum(g,navy,[[.803,1.397,-.335],.341,.34,.17,23,front]);
  }
  const fork=handle(g,'switch',[0,.858,.344]);
  box(fork,honey,[[0,.065,-.447],[.199,.234,1.219],.032]);
  rod(fork,oak,[[0,.11,0],[0,.513,0],.093]);blob(fork,red,[[0,.553,0],[.194,.203,.194]]);
  return s=>{fork.rotation.y=s.fork?-.699:.699};
}
function bag(g,square){
  if(square)box(g,cherry,[[0,.337,0],[.676,.676,.371],.073]);
  else {
    box(g,green,[[0,.252,0],[.678,.491,.374],.065]);
    drum(g,green,[[0,.444,0],.336,.336,.376,17,front]);
  }
  stamp(g,[0,.342,.19,.353]);return g;
}
function receivers(g){
  const shelves=sides.map(d=>{
    const tray=handle(g,d<0?'bump':'split',[d*1.231,.854,0]);
    box(tray,d<0?aqua:cherry,[[0,0,0],[.891,.039,.99],.015]);
    box(tray,brass,[[d*.452,.104,0],[.11,.244,.946],.033]);
    for(const z of [-.412,.412])rivet(tray,lemon,[d*.43,.145,z,.053]);
    return tray;
  });
  return s=>{shelves[0].visible=s.inserted&&!s.hook;shelves[1].visible=!s.square};
}
function belt(g){
  const turntable=handle(g,'step'),trays=receivers(g);
  drum(turntable,green,[[0,.389,0],1.631,1.733,.667,27]);
  drum(turntable,brass,[[0,.74,0],.752,.767,.067,27]);
  drum(turntable,green,[[0,.787,0],.68,.68,.068,27]);
  const ring=handle(g,'step',[0,.763,0]);
  for(let j=0;j<20;j++){
    const a=j*Math.PI*.1;
    box(ring,j%5?navy:lemon,[[1.22*Math.sin(a),0,1.22*Math.cos(a)],[.373,.156,.819],.031,[0,a,0]]);
  }
  const parcel=handle(g,'split bump',[0,.878,0]);
  const square=bag(moving(parcel,'方袋'),true),arch=bag(moving(parcel,'拱窗袋'),false);
  const crank=wheel(g,'step',[0,1.527,.083,.492]);
  const hook=handle(g,'drop',[-1.238,1.302,.189]);
  thread(hook,brass,[[[0,.928,0],[0,.016,0],[.081,-.229,0],[.307,-.098,0]],.078]);
  const release=knob(hook,'drop',[.127,-.105,.104,cherry,.184]);
  knob(g,'split bump',[0,.459,1.636,red,.198]);
  const turn=rotation(.443);
  return (s,f)=>{
    const a=turn(s.pos*Math.PI/2,f);ring.rotation.y=a;crank.rotation.z=-a;trays(s);
    parcel.position.x=1.216*Math.sin(a);parcel.position.z=1.211*Math.cos(a);
    square.visible=!s.square;arch.visible=s.square&&(!s.empty||s.inserted);arch.rotation.x=s.inserted?-1.328:0;
    hook.position.y=s.done?.31:s.hook?1.047:1.606;
    parcel.visible=!s.hook;release.visible=s.hook&&!s.done;
  };
}
function pouch(g){
  box(g,aqua,[[0,1.211,-.107],[1.956,2.374,1.16],.117]);
  stripe(g,[0,2.437,-.03,2.283]);
  drum(g,navy,[[0,1.526,.467],.635,.635,.18,18,front]);
  const mail=handle(g,'take replace',[0,1.033,.643]);bag(mail,false);
  const slip=stamp(g,[0,.43,.574,.655]);
  return s=>{mail.position.y=s.empty?.559:1.031;mail.visible=!s.inserted;slip.visible=s.empty};
}
function returnway(g){
  bench(g,[2.249,.772,1.346]);
  const axis=handle(g,'back',[0,1.307,.092]);
  for(const d of sides)cog(axis,d<0?cherry:green,[d*.504,0,0,.531]);
  rod(axis,oak,[[-.684,.021,.217],[.689,.036,.218],.069]);rivet(axis,brass,[.729,.029,.276,.124]);
  return s=>{axis.rotation.z=s.back?Math.PI:0};
}
function set(g){
  box(g,green,[[0,1.862,-4.954],[8.11,3.746,.871],.114]);
  stripe(g,[0,3.793,-4.912,8.561]);
  const shutter=moving(g,'花车库门');
  for(let i=0;i<8;i++)box(shutter,i%2?oak:honey,[[0,.237+i*.403,-4.611],[5.16,.382,.406],.043]);
  for(const d of sides)star(g,brass,[[d*3.249,2.305,-4.47],.447,5]);
  const open=transfer(.824);
  return (s,f)=>{shutter.scale.y=1-open(s.done?.897:0,f);shutter.position.y=(1-shutter.scale.y)*3.24};
}
export const build=({level})=>setPiece(level,fairground,{parts:{switch:junction,belt,pouch,returnway},set});
