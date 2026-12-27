import {blob,box,brass,honey,oak,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {green,handle,moving,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {cobalt,lagoon,peg,piglet,pole,poppy,shark} from './linen.mjs';
import {transfer} from './travel.mjs';
import {terrace} from './terrace.mjs';

function height(g){
  pole(g,[0,-.121,2.822]);
  for(let j=0;j<=2;j++){
    const y=.678+j*.743;
    box(g,honey,[[0,y,.035],[1.573,.153,.138],.037]);
    for(let k=0;k<=j;k++)rivet(g,brass,[k*.16-j*.08,y,.149,.056]);
  }
  const crank=wheel(g,'down',[-.613,1.23,.302,.479,cobalt]);
  const reel=wheel(g,'up',[.58,1.247,.346,.393,poppy]);
  const mark=moving(g,'绳高');torus(mark,brass,[[0,0,.32],.132,.045]);
  return s=>{mark.position.y=.678+s.height*.743;crank.rotation.z=s.height*.907;reel.rotation.z=-s.height*.877};
}
function net(g,r){
  for(let j=-4;j<=4;j++){
    const p=j*r*.199;
    thread(g,pearl,[[[-r,.282,p*.423],[0,-.076,p*.516],[r,.282,p*.423]],.028]);
    thread(g,lagoon,[[[p,.194,-r*.454],[p,-.071,0],[p,.194,r*.454]],.031]);
  }
  for(const d of sides)rod(g,cobalt,[[d*r,.271,-r*.411],[d*r,.271,r*.411],.055]);
}
function clips(g){
  for(const d of sides)pole(g,[d*1.749,0,3.435]);
  const line=moving(g,'玩偶晾绳');
  thread(line,oak,[[[-1.79,.127,0],[0,0,0],[1.79,.127,0]],.048]);
  const clips=['tail','fin','nose'].map((key,i)=>{
    const clip=handle(line,key,[(i-1)*1.016,0,.078]);
    peg(clip,[0,0,0,1.121,[poppy,cobalt,0xf1ad32][i]]);return clip;
  });
  const toy=shark(g,[0,1.573,0,1.261]);
  const mesh=moving(g,'兜网',[0,.307,0]);net(mesh,1.564);
  const h=transfer(.426),roll=transfer(.423),shift=transfer(.476);
  return (s,f)=>{
    line.position.y=h(1.54+s.height*.754,f);
    clips.forEach((n,i)=>{n.visible=s.stage<=i*2;n.rotation.z=s.net?.382:0});
    mesh.visible=s.safe;toy.visible=!s.held&&s.stage<5;
    toy.position.y=s.net?.764:line.position.y-.573;
    toy.rotation.z=roll(s.net?-.113:[0,.212,.083,.477,.274,0][s.stage],f);
    toy.position.x=shift(s.net?0:-.089*s.stage,f);
  };
}
function balance(g){
  for(const d of sides)pole(g,[d*.971,0,2.284]);
  rod(g,oak,[[-1.038,1.808,0],[1.038,1.808,0],.068]);
  const slide=handle(g,'shift',[0,1.804,0]);
  torus(slide,brass,[[0,0,.022],.244,.068,[0,.927,0]]);
  rod(slide,green,[[0,-.203,0],[0,-.806,0],.086]);blob(slide,poppy,[[0,-.803,0],[.248,.251,.185]]);
  return s=>{slide.position.x=.749*(1-Math.floor(s.stage/2))};
}
function cradle(g){
  const sling=handle(g,'spread raise',[0,.468,0]);net(sling,1.078);
  const grip=handle(g,'hug pack',[0,.913,.086]);
  const toy=shark(grip,[0,0,0,.931]);
  const pouch=handle(g,'pack',[.817,.379,-.401]);box(pouch,oak,[[0,0,0],[.638,.83,.653],.117]);
  box(pouch,honey,[[0,.187,0],[.673,.118,.689],.046]);
  for(const d of sides)torus(sling,brass,[[d*.932,.259,.438],.171,.042]);
  const hug=transfer(.572);
  return (s,f)=>{
    sling.scale.x=s.safe?1:.608;toy.visible=s.stage===5;const t=hug(s.held?1:0,f);
    grip.position.set(s.bag?.811:-.615*t,s.bag?1.047:.991+.204*t,s.bag?-.348:.13+t*.556);
    toy.rotation.z=s.bag?.998:t*.414;toy.scale.setScalar(s.bag?.614:.866);
  };
}
function set(g){
  const pig=piglet(g,[1.867,.658,1.519,.917]);
  const basket=moving(g,'另一个口袋');
  box(basket,oak,[[1.866,.229,1.52],[.938,.481,.957],.126]);
  for(const d of sides)rod(g,cobalt,[[d*4.489,2.485,-1.932],[d*1.771,3.104,-3.02],.039]);
  return (s,f)=>{basket.visible=pig.visible=!!f.gifts?.[16];pig.rotation.z=.067*Math.sin(f.time*2.13)};
}
function pose(s,p){
  if(p.item==='cradle'&&s.held)return {x:-4.792,y:.046,z:2.25,face:.717,motion:s.done?'Carry':'Reunion'};
}
export const build=({level})=>setPiece(level,terrace,{parts:{height,clips,balance,cradle},set,pose});
