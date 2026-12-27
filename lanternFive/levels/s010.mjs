import {blob,box,brass,drum,flat,glow,honey,milk,oak,red,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,knob,longLeaf,moving,navy,rivet,setPiece,walnut} from './studio.mjs';
import {symbol} from './lettercraft.mjs';
import {attic} from './attic.mjs';

function screenFoot(g){
  bench(g,[2.42,.643,1.44,navy]);
  const feet=[0,1,2].map(i=>{
    const x=.743*(i-1);
    box(g,oak,[[x,1.783,-.225],[.749,2.231,.166],.044]);
    box(g,milk,[[x,1.779,-.134],[.631,2.029,.072]]);
    const foot=handle(g,'foot'+i,[x,.823,.432]);
    box(foot,green,[[0,0,0],[.665,.366,.607],.053]);rivet(foot,brass,[0,0,.312,.081]);return foot;
  });
  const arcs=[.678,.439].map((r,i)=>{
    torus(g,honey,[[0,1.961,0],r,.038,null,Math.PI]);
    const shadow=moving(g,'影弧');torus(shadow,navy,[[0,1.961,.076],r,.03,null,Math.PI]);return shadow;
  });
  for(const d of sides){
    const h=handle(g,d<0?'bed':'window',[d*.536,1.515,.309]);
    torus(h,walnut,[[0,0,0],.385,d<0?.086:.047]);symbol(h,'moon',[0,0,.038,.288,brass]);
  }
  return s=>{
    arcs[1].position.x=[-.146,-.326,0,.326][s.foot];arcs[0].position.y=[-.317,-.163,0][s.hood];
    feet.forEach((h,i)=>{h.position.z=s.foot===i+1?.639:.432});
  };
}
function harbor(g){
  drum(g,navy,[[0,.372,0],1.165,1.36,.744,16]);
  const lamp=moving(g,'旅行港灯',[0,1.791,0]);
  drum(lamp,green,[[0,0,0],.719,.694,1.574,10]);
  const lit=moving(lamp,'外圈灯纱');drum(lit,glow,[[0,0,0],.762,.745,1.574,10]);
  for(const d of sides){
    torus(lamp,brass,[[0,.734*d,0],.831,.093,flat]);
    rod(lamp,walnut,[[d*.772,-.728,0],[d*.772,.746,0],.091]);
    torus(lamp,brass,[[d*.969,.382,0],.257,.077]);
    knob(lamp,d<0?'low':'high',[d*.495,.232+d*.324,.725,red,.171]);
  }
  const hood=handle(lamp,'close',[0,1.013,0]);
  drum(hood,red,[[0,0,0],.368,1.028,.483,10]);torus(hood,brass,[[0,.33,0],.263,.066]);
  const bar=handle(lamp,'pin',[0,-.456,.861]);
  box(bar,walnut,[[0,0,0],[1.495,.251,.189],.033]);
  for(const d of sides)rivet(bar,brass,[d*.656,0,.136,.127]);
  const moon=moving(lamp,'厚端');symbol(moon,'moon',[-.278,.138,.881,.296,brass]);
  return s=>{
    lit.visible=s.catch;moon.visible=s.ring;hood.position.y=[1.016,.838,1.203][s.hood];
    lamp.rotation.z=[0,0,.186,.297][s.handle];bar.visible=!s.pin;
  };
}
function grip(g){
  bench(g,[2.59,.776,1.417,walnut]);
  const rail=moving(g,'横把',[0,1.576,0]);
  for(const d of sides)rod(g,brass,[[d*1.032,.719,0],[d*1.032,1.623,0],.091]);
  rod(rail,brass,[[-1.234,0,0],[1.234,0,0],.106]);
  for(const i of [0,1,2]){
    const h=handle(rail,'grip'+i,[(i-1)*.733,0,0]);
    rod(h,i?green:red,[[-.266,0,0],[.266,0,0],.204]);
    for(const d of sides)rod(h,honey,[[d*.164,0,0],[d*.214,0,0],.213]);
  }
  const rest=handle(g,'rest',[0,.951,.491]);
  box(rest,navy,[[0,0,0],[1.71,.332,.32],.053]);star(rest,brass,[[0,0,.177],.142]);
  return s=>{rail.rotation.z=[0,0,.218,.397][s.handle];rail.position.y=s.handle?1.927:1.576};
}
function trap(g){
  box(g,navy,[[0,.148,0],[2.42,.29,1.858],.049]);
  const hatch=moving(g,'地门',[0,.324,-.852]);
  for(let i=-2;i<=2;i++)box(hatch,oak,[[i*.448,0,.852],[.439,.142,1.673],.032]);
  torus(hatch,brass,[[0,.104,.852],.332,.069,flat]);
  const keys=moving(g,'两端');
  for(const d of sides){
    const h=handle(keys,d<0?'round':'flat',[d*.629,.69,.14]);
    rod(h,brass,[[0,-.239,0],[0,.573,0],.091]);
    if(d<0)blob(h,red,[[0,.572,0],[.183,.183,.183]]);
    else box(h,green,[[0,.554,0],[.429,.107,.207],.03]);
  }
  const leaves=moving(g,'雨后');for(const d of sides)longLeaf(leaves,green,[0,.093,.119,1.063,.65*d]);
  return s=>{keys.visible=s.pin&&!s.done;leaves.visible=s.done;hatch.rotation.x=s.done?-1.234:0};
}
export const build=({level})=>setPiece(level,attic,{parts:{screenFoot,harbor,grip,trap}});
