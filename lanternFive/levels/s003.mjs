import {blob,box,brass,drum,flat,front,glow,honey,milk,oak,prism,red,rod,sides,torus} from '../../lantern100/view/craft.js';
import {bench,handle,moving,navy,paper,setPiece,tilt,walnut} from './studio.mjs';
import {attic} from './attic.mjs';

function glint(g){
  drum(g,navy,[[0,.24,0],.585,.788,.48,18]);
  torus(g,brass,[[0,.445,0],.621,.07,flat]);
  for(const d of sides){
    const h=handle(g,d<0?'west':'east',[.847*d,.795,.185]);
    rod(h,oak,[[-d*.422,-.481,0],[0,0,0],.087]);
    blob(h,d<0?0x86d6d6:red,[[0,0,0],[.216,.216,.216]]);
    box(h,brass,[[0,0,0],[.285,.49,.08],.027,[0,0,-d*.639]]);
  }
  const lamp=moving(g,'灯罩',[0,1.316,0]);
  drum(lamp,walnut,[[0,0,-.068],.529,.289,.855,14,front]);
  torus(lamp,brass,[[0,0,.362],.528,.065]);
  drum(lamp,glow,[[0,0,.366],.46,.456,.085,20,front]);
  for(const x of [-.242,0,.242])rod(lamp,brass,[[x,-.381,.421],[x,.381,.421],.022]);
  rod(g,brass,[[0,.45,0],[0,1.44,0],.087]);
  return s=>{lamp.rotation.y=[0,.98,-.98][s.beam];lamp.rotation.x=s.beam?.21:.648};
}
function print(g,c,w){
  blob(g,c,[[0,0,0],[w,.451,.047]]);
  for(const d of [-1,0,1])blob(g,c,[[w*.69*d,.536-.059*Math.abs(d),0],[w*.287,.114,.051]]);
}
function tiles(g){
  rod(g,brass,[[-1.52,.54,0],[1.52,.54,0],.122]);
  const pivot=moving(g,'跷板瓦',[0,.657,0]);
  box(pivot,navy,[[0,0,0],[3.06,.22,2.116],.046]);
  const shade=[];
  for(const d of sides){
    const h=handle(pivot,d<0?'toe':'heel',[d*.72,.174,0]);
    box(h,0x6999ab,[[0,0,0],[1.335,.248,2.026],.053]);
    for(const k of sides)rod(h,navy,[[k*.61,.124,-.971],[k*.61,.124,.971],.097]);
    const foot=moving(h,'水印',[0,.15,.074]);foot.rotation.x=-tilt;
    print(foot,d<0?0xabedef:navy,d<0?.198:.407);
    const lit=moving(foot,'两侧斜光',[0,0,.013]);shade.push(lit);
    print(lit,d<0?glow:0xbcd7bf,d<0?.153:.369);
  }
  return s=>{
    pivot.rotation.z=s.raised?-.249:0;
    for(const a of shade)a.visible=!!s.beam;
    shade[1].position.x=s.beam===1?.124:-.124;
  };
}
function rubbing(g){
  bench(g,[2.63,.713,1.79,navy]);
  for(const d of sides){
    const h=handle(g,d<0?'narrow':'wide',[d*.835,1.475,-.127]);
    box(h,0x914439,[[0,0,0],[.76,1.57,.37],.049]);
    const pad=moving(h,'鞋样',[0,0,.22]);print(pad,honey,d<0?.151:.319);
  }
  const sheet=handle(g,'turn',[0,1.7,.448]);paper(sheet,[0,0,0,1.021,1.47]);
  const ink=moving(sheet,'鞋跟缺口',[0,-.052,.069]);print(ink,navy,.351);
  prism(ink,milk,[[[.386,-.231],[.146,-.116],[.386,.061]],.057,[0,0,.051]]);
  const broken=handle(g,'rub slide',[0,.927,.826]);
  box(broken,navy,[[0,0,0],[1.52,.354,.239],.037]);
  prism(broken,honey,[[[-.164,0],[.085,.371],[.152,0]],.118,[-.241,.136,.035]]);
  return s=>{
    ink.visible=!!s.print;ink.scale.x=(s.reverse?-1:1)*(s.print===1?.497:1);
    broken.visible=s.raised;broken.position.x=s.open?.588:0;broken.position.y=s.joined?1.146:.927;
  };
}
function skylight(g){
  box(g,walnut,[[0,.22,0],[2.347,.43,1.94],.063]);
  const lid=handle(g,'lever',[0,.49,-.781]);
  box(lid,0x42a5ba,[[0,.061,.749],[1.989,.177,1.55],.041]);
  for(const x of [-1,0,1])box(lid,honey,[[x,.126,.788],[.097,.194,1.626],.03]);
  for(const z of [0,.755,1.536])box(lid,oak,[[0,.129,z],[2.15,.202,.117],.03]);
  box(lid,navy,[[0,.206,1.607],[.36,.091,.041]]);
  const rods=sides.map(d=>{
    const h=handle(g,d<0?'round':'flat',[d*.679,.61,.974]);
    rod(h,red,[[0,0,0],[0,.792,.085],.062]);
    if(d<0)blob(h,brass,[[0,.82,.085],[.134,.134,.134]]);
    else box(h,brass,[[0,.82,.085],[.346,.079,.176],.021]);
    return h;
  });
  return s=>{
    lid.rotation.x=s.done?-1.151:s.prop===2?-.296:s.open?-.126:0;
    rods.forEach((h,i)=>{h.visible=s.open;h.rotation.z=s.prop===i+1?(2*i-1)*.763:0});
  };
}
export const build=({level})=>setPiece(level,attic,{parts:{tiles,rubbing,glint,skylight}});
