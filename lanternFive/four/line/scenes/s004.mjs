import {T,bake,blob,box,brass,cast,deep,dial,drum,front,group,handle,hot,milk,
  moveTo,navy,oak,place,plaque,red,rod,scarlet,sides,star,switchText,torus} from './parts.mjs';
import {workshop} from './workshop.mjs';
import {horizon,floor} from './horizon.mjs';
import {showhouse,hall} from './playbill.mjs';
import {rails,gaps} from '../rules/theatre.mjs';

function slider(g,x,[name,action,words]){
  const lever=handle(g,action,[x,.96,.072]);
  box(lever,navy,[[0,0,-.063],[.496,.427,.164],.052]);
  const wheel=place(lever,'cog',{size:.0041,at:[0,0,.074]});
  plaque(lever,name,[[0,.333,.018],.399,.167]);
  const current=switchText(lever,words,[[0,0,.142],.187,.187]);bake(lever);
  return frame=>{
    const n=Number(frame.s[action]);current(n);
    wheel.rotation.z=moveTo(wheel.rotation.z,n*1.435,frame);
  };
}
function railsFor(g,frontSide){
  box(g,deep,[[0,.657,-.17],[2.217,1.013,.312],.064]);
  box(g,brass,[[0,1.12,.026],[2.212,.043,.073],.018]);
  const options=frontSide?[['纸景','slide',rails],['折角','flip',['下','上']]]:[['灯座','pan',rails],['光距','depth',gaps]];
  const handles=options.map((opt,i)=>slider(g,sides[i]*(frontSide?.431:.528),opt));
  if(!frontSide)dial(g,'fix',[[0,.982,.133],.16,red,'锁']);
  for(let j=-4;j<=4;j++){
    if(Math.abs(j)<2)continue;
    blob(g,hot,[[j*.722,1.104,-.181],[.137,.143,.118],null,9]);
  }
  return frame=>handles.forEach(fn=>fn(frame));
}
function camera(g){
  for(const d of sides){
    rod(g,oak,[[d*.563,0,.122],[0,1.346,-.292],.069]);
    rod(g,brass,[[d*.445,.416,.034],[0,.716,-.169],.043]);
  }
  box(g,oak,[[0,1.748,-.545],[1.27,1.131,.847],.129]);
  for(const x of sides)box(g,brass,[[x*.551,1.711,-.527],[.074,1.162,.929],.032]);
  const lens=handle(g,'expose',[0,1.739,-.019]);
  cast(lens,'objective',[[0,0,0],.918]);
  const flash=star(group(lens,'显影'),hot,[[.053,.076,.295],.143,5]);
  for(const d of sides){
    const wheel=place(g,'cog',{at:[d*.349,2.552,-.455],size:.00703});
    wheel.rotation.z=.46;
  }
  return ({s})=>{flash.visible=s.fixed&&!s.done};
}
function hood(g){
  drum(g,navy,[[0,.462,-.304],.27,.562,.929,18]);
  rod(g,brass,[[0,.891,-.305],[0,1.47,-.305],.134]);
  drum(g,navy,[[0,1.756,-.364],.523,.718,.774,24,front]);
  drum(g,hot,[[0,1.756,.035],.463,.494,.074,24,front]);
  const filter=handle(g,'filter',[-.517,1.742,.139]);
  rod(filter,brass,[[0,0,0],[.191,0,0],.091]);
  torus(filter,brass,[[.563,0,0],.452,.058]);
  drum(filter,0x1687b3,[[.563,0,0],.445,.445,.062,24,front]);
  rod(filter,milk,[[.321,-.033,.044],[.652,.311,.044],.024]);bake(filter);
  const lamp=handle(g,'filter',[0,1.756,.089]);torus(lamp,brass,[[0,0,0],.521,.044]);
  return frame=>{filter.rotation.z=moveTo(filter.rotation.z,frame.s.filter?0:1.274,frame)};
}
function trunk(g){
  box(g,deep,[[0,.503,-.366],[1.934,1.011,1.066],.079]);
  box(g,scarlet,[[0,1.14,-.366],[2.005,.297,1.17],.135]);
  for(const d of sides)box(g,brass,[[d*.674,.691,-.361],[.082,1.326,1.208],.041]);
  place(g,'insignia',{at:[0,1.137,.257],size:.0087});
}
export function build({level}){
  const {root,posts:p,complete,animate}=workshop(level);
  horizon(root,4);floor(root,level.size,[0x9b503e,0x9d593c,navy]);hall(root);
  animate(...showhouse(root),railsFor(p.stage,true),railsFor(p.beam,false),camera(p.lens),hood(p.hood));
  trunk(p.trunk);
  box(root,0x8b2043,[[0,.024,0],[4.127,.048,12.976]]);
  for(const d of sides){
    for(const x of [1.863,2.008])box(root,brass,[[d*x,.052,0],[.043,.015,12.984]]);
    const light=new T.PointLight(0xff9a4d,7,5);light.position.set(0,3.528,d*1.931);root.add(light);
  }
  return complete({stage:[0,.451,.071],beam:[0,.451,.071],lens:[0,1.013,.069],hood:[0,.929,.142],trunk:[0,.813,.318]});
}
