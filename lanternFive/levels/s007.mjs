import {blob,box,brass,drum,honey,milk,oak,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,cog,dial,green,handle,moving,navy,paper,rivet,setPiece,walnut,wheel} from './studio.mjs';
import {attic} from './attic.mjs';

function hook(g){
  bench(g,[2.37,.666,1.38,walnut]);
  box(g,green,[[0,1.658,-.264],[2.131,2.039,.282],.069]);
  const ribbon=moving(g,'纸带',[0,1.194,.299]);
  paper(ribbon,[0,0,0,1.717,.816]);
  torus(ribbon,brass,[[.511,.116,.044],.132,.037]);
  for(const d of sides){
    const h=handle(g,d<0?'high':'low',[d*.543,1.976-d*.238,0]);
    rivet(h,walnut,[0,0,-.089,.24]);
    thread(h,brass,[[[0,0,-.08],[0,-.145,.329],[0,.055,.587]],.071]);
    box(ribbon,honey,[[d*.188,0,.042],[.053,.601,.048]]);
  }
  return s=>{ribbon.position.y=s.low?1.586:1.157};
}
function reel(g){
  bench(g,[2.463,.61,1.623]);
  const cranks=[];
  for(const d of sides){
    box(g,oak,[[d*.727,1.353,-.21],[.191,1.621,.413],.031]);
    cranks.push(wheel(g,d<0?'out':'in',[d*.69,1.365,.442,.452,d<0?red:green]));
  }
  const spool=handle(g,'measure',[0,2.26,-.05]);
  rod(spool,milk,[[-1.232,0,0],[1.232,0,0],.236]);
  rod(spool,walnut,[[-1.07,.042,.249],[1.07,.042,.249],.043]);
  for(const j of [-1,0,1])blob(spool,red,[[.681*j,.043,.274],[.102,.113,.096]]);
  const band=moving(g,'放出的日历',[0,2.17,0]);
  box(band,milk,[[0,-.727,0],[.676,1.455,.087]]);
  for(let j=0;j<3;j++)box(band,honey,[[0,-.293-.461*j,.056],[.566,.046,.034]]);
  return s=>{
    band.scale.y=(s.span+.35)/3.35;
    cranks[0].rotation.z=-s.span*.71;cranks[1].rotation.z=s.span*.71;
  };
}
function clock(g){
  const face=handle(g,'trace',[0,2.018,0]);
  cog(face,walnut,[0,0,-.236,1.68]);dial(face,[0,0,0,1.312]);
  rod(face,navy,[[0,0,.133],[-.68,.584,.133],.057]);
  rod(face,navy,[[0,0,.129],[0,.919,.129],.046]);
  rivet(face,brass,[0,0,.156,.13]);
  const bridge=handle(g,'rim',[-1.291,.653,.42]);
  box(bridge,milk,[[1.308,0,0],[2.633,.136,.933],.04]);
  for(const x of [.868,1.756])box(bridge,honey,[[x,.069,0],[.032,.034,.861]]);
  for(const [action,x,y] of [['over',0,3.642],['side',1.454,2.034]]){
    const h=handle(g,action,[x,y,.188]);
    rivet(h,green,[0,0,0,.226]);torus(h,brass,[[0,0,.14],.187,.068]);
  }
  const crease=moving(g,'盘背的折线');
  for(const d of sides)rod(crease,red,[[0,3.642,.344],[1.188*d,1.077,.344],.044]);
  return s=>{bridge.scale.x=[.193,.565,1,1.16][s.span];bridge.rotation.z=s.span===3?-.133:0;crease.visible=s.fold};
}
function weight(g){
  bench(g,[2.035,.49,1.496]);
  box(g,walnut,[[0,1.498,-.354],[1.83,2.242,.16],.047]);
  cog(g,brass,[.277,.823,-.166,.42]);
  const gauge=handle(g,'compare',[-.624,1.536,.169]);
  box(gauge,honey,[[0,0,0],[.327,1.972,.152],.035]);
  const lines=moving(gauge,'墨点');
  for(let j=0;j<4;j++)rivet(lines,j===1?red:navy,[0,.469-j*.322,.108,.075]);
  const hammer=handle(g,'letGo',[.258,1.665,.293]);
  rod(hammer,brass,[[0,0,0],[0,1.26,0],.059]);
  drum(hammer,green,[[0,0,0],.244,.357,.479,12]);
  rod(hammer,brass,[[-.552,-.116,.214],[.337,-.116,.214],.038]);
  return s=>{
    lines.visible=s.marks;gauge.position.x=s.measure?-.475:-.634;
    hammer.position.y=2.121-s.span*.322-(s.done?.286:0);
  };
}
function pose(s,p){
  if(p.item==='clock'&&s.rim)return {x:-1.17,y:.715,z:-2.632,face:1.842,motion:'Carry'};
}
export const build=({level})=>setPiece(level,attic,{parts:{hook,reel,clock,weight},pose});
