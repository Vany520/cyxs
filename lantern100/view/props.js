import * as T from 'three';
import {bake,blob,box,drum,flat,group,prism,rod,sides,star,tau,thread,torus} from '../../lantern3d/mesh.js';
import {brass,ink,milk,jade,red,glow,ice,bloom,lantern,radial} from '../../lantern3d/landmarks.js';

const rose=0xf4939f,blue=0x509ad5,green=0x53b78e,wood=0x915036,cherry=0xbb3953;
const front=[Math.PI/2,0,0];
function pig(g){
  blob(g,rose,[[0,0,0],[.46,.4,.36],null,20]);
  blob(g,0xffc6b1,[[0,-.065,.343],[.182,.121,.079]]);
  for(const d of sides){
    blob(g,0x9a4856,[[.062*d,-.067,.421],[.026,.043,.014]]);
    blob(g,0xeb7d8d,[[.28*d,.29,0],[.14,.16,.092],[0,0,-d*.5]]);
    blob(g,0xffc5ba,[[.282*d,.3,.052],[.078,.118,.063],[0,0,-d*.5]]);
    blob(g,ink,[[.176*d,.079,.333],[.033,.046,.024]]);
    blob(g,0xffedf6,[[.176*d,.097,.35],[.012,.012,.012]]);
    blob(g,0xffb2ac,[[.255*d,-.05,.29],[.072,.041,.033]]);
    blob(g,rose,[[.2*d,-.302,.13],[.13,.135,.158]]);
    blob(g,cherry,[[.099*d,-.32,.214],[.13,.074,.064],[0,0,d*.27]]);
  }
  blob(g,brass,[[0,-.32,.254],[.06,.06,.047]]);
}
function shark(g){
  blob(g,blue,[[-.085,.021,0],[.59,.332,.32],null,22]);
  blob(g,0xe2f5f6,[[-.104,-.119,.023],[.546,.226,.31],null,20]);
  prism(g,blue,[[[-.17,.28],[.035,.55],[.096,.25]],.1,[0,0,-.05],null,.023]);
  for(const d of sides){
    blob(g,blue,[[.51,.14*d,0],[.097,.26,.094],[0,0,-d*.63]]);
    blob(g,blue,[[.11,-.094,.28*d],[.214,.076,.124],[0,-d*.4,-.36]]);
    blob(g,ink,[[-.36,.077,.273*d],[.036,.044,.035]]);
    for(let i=0;i<3;i++)rod(g,ink,[[i*.062-.19,.094,.316*d],[i*.062-.17,.008,.327*d],.009]);
  }
  thread(g,ink,[[[-.635,-.046,.115],[-.55,-.138,.211],[-.416,-.096,.288]],.012]);
}
function shell(g){
  for(let i=-4;i<=4;i++){
    const a=i*.235;
    blob(g,i%2?0xffae94:0xffe3cb,[[.28*Math.sin(a),.29*Math.cos(a)-.19,0],[.095,.346,.124],[0,0,-a]]);
  }
  blob(g,rose,[[0,-.18,.06],[.21,.124,.096]]);
}
function shovel(g){
  torus(g,red,[[0,.44,0],.112,.039]);rod(g,wood,[[0,.35,0],[0,-.24,0],.044]);
  prism(g,0x80c1cb,[[[-.205,.12],[.21,.12],[.155,-.172],[0,-.24],[-.161,-.172]],.052,[0,-.24,0]]);
  box(g,brass,[[0,-.22,.048],[.08,.21,.054],.023]);
}
function hook(g){
  torus(g,brass,[[0,.41,0],.116,.04]);
  for(const d of sides)thread(g,0x558498,[[[0,.33,0],[0,-.25,0],[d*.229,-.31,0],[d*.31,-.071,0]],.061]);
  for(let i=0;i<3;i++)drum(g,brass,[[0,.19-i*.085,0],.089,.089,.063]);
}
function letter(g){
  box(g,milk,[[0,0,0],[.932,.592,.087],.024]);
  for(const d of sides)rod(g,0xc99a5f,[[.446*d,.283,.054],[0,-.06,.054],.017]);
  drum(g,red,[[0,-.03,.081],.101,.101,.043,16,front]);star(g,glow,[[0,-.03,.11],.066]);
}
function umbrella(g){
  drum(g,red,[[0,.21,0],.033,.641,.285,10]);
  radial(10,(x,z)=>{
    rod(g,milk,[[0,.365,0],[.64*x,.067,.64*z],.014]);
    blob(g,milk,[[.64*x,.067,.64*z],[.033,.033,.033]]);
  });
  thread(g,wood,[[[0,.435,0],[0,.13,0],[0,-.37,0],[.136,-.423,0],[.181,-.321,0]],.034]);
}
function plane(g){
  for(const d of sides){
    prism(g,d===1?0xbff2fa:milk,[[[0,.65],[.57*d,-.39],[0,-.195]],.032,[0,0,0],[-1.3,0,0]]);
  }
  rod(g,brass,[[0,.159,-.622],[0,-.143,.44],.025]);
}
function key(g){
  for(const d of sides)torus(g,brass,[[.14*d,.27,0],.148,.05]);
  rod(g,brass,[[0,.21,0],[0,-.451,0],.052]);
  for(const y of [-.39,-.22])box(g,brass,[[.096,y,0],[.21,.096,.096],.02]);
}
function bucket(g){
  drum(g,red,[[0,0,0],.39,.281,.598]);torus(g,milk,[[0,.298,0],.39,.035,flat]);
  drum(g,0x853935,[[0,.3,0],.36,.36,.018]);torus(g,brass,[[0,.19,0],.414,.026,null,Math.PI]);
  bloom(g,milk,[0,0,.34,.127]);
}
function basket(g){
  drum(g,wood,[[0,-.1,0],.429,.32,.43,10]);
  for(let j=0;j<4;j++)torus(g,brass,[[0,.103-j*.1,0],.43-j*.026,.027,flat]);
  torus(g,wood,[[0,.069,0],.391,.041,null,Math.PI]);
}
function bag(g){
  blob(g,0xac6543,[[0,-.064,0],[.385,.365,.358]]);
  drum(g,0xde9662,[[0,.278,0],.21,.11,.188,8]);torus(g,brass,[[0,.242,0],.152,.027,flat]);
  star(g,glow,[[0,-.064,.355],.148,5]);
}
function pillow(g){
  box(g,milk,[[0,0,0],[1.04,.56,.42],.19]);box(g,0xeda39c,[[0,0,0],[1.07,.58,.104],.05]);
  bloom(g,rose,[0,0,.213,.169]);
}
function page(g,c){
  box(g,c,[[0,0,0],[.94,.637,.143],.044]);box(g,milk,[[.037,0,.079],[.823,.56,.094],.032]);
  for(const d of sides)rod(g,brass,[[d*.32,-.201,.136],[d*.32,.207,.136],.02]);
  star(g,brass,[[0,0,.14],.149]);
}
function light(g){
  drum(g,jade,[[0,-.094,0],.126,.104,.675]);drum(g,ink,[[0,.243,0],.233,.12,.199]);
  drum(g,glow,[[0,.35,0],.211,.211,.048]);
}
function caseBox(g){
  box(g,wood,[[0,0,0],[.88,.626,.583],.05]);
  for(const d of sides)box(g,brass,[[d*.303,0,0],[.092,.64,.605],.022]);
  box(g,ink,[[0,.37,0],[.32,.118,.117],.039]);star(g,glow,[[0,0,.3],.149]);
}
function leaf(g){
  blob(g,green,[[0,.051,0],[.494,.12,.346],[0,0,.42]]);
  rod(g,0xd6eb83,[[-.426,-.143,.081],[.391,.216,.08],.024]);
}
function ball(g){
  blob(g,rose,[[0,0,0],[.366,.366,.366]]);
  for(let i=0;i<6;i++)torus(g,cherry,[[0,0,0],.363,.019,[i*.47,0,i*.2]]);
}
function peg(g){
  for(const d of sides)box(g,0xe9a556,[[d*.076,0,0],[.107,.74,.156],.025,[0,0,-d*.158]]);
  torus(g,ink,[[0,.03,.084],.096,.025]);
}
function flag(g){
  rod(g,wood,[[-.244,-.47,0],[-.244,.46,0],.035]);
  prism(g,red,[[[0,0],[.659,-.211],[0,-.426]],.032,[-.236,.414,0]]);
}
function kite(g){
  prism(g,red,[[[0,.58],[.42,.123],[0,-.526],[-.42,.123]],.042,[0,0,0]]);
  for(const x of sides)rod(g,milk,[[0,-.526,.05],[x*.4,.12,.05],.021]);star(g,glow,[[0,.096,.057],.166]);
}
const factories={pig,shark,shell,shovel,hook,letter,umbrella,plane,key,bucket,basket,bag,pillow,leaf,ball,peg,flag,kite,
  case:caseBox,torch:light,map:g=>page(g,blue),book:g=>page(g,red),ticket:g=>page(g,rose),
  star:g=>star(g,brass,[[0,0,0],.431,5]),lamp:g=>lantern(g,[0,-.44,0]),
  pole:g=>rod(g,wood,[[-.56,-.18,0],[.56,.18,0],.072]),cork:g=>drum(g,0xc8814a,[[0,0,0],.279,.218,.581]),
  pin:g=>{rod(g,ink,[[0,-.45,0],[0,.26,0],.034]);blob(g,red,[[0,.26,0],[.186,.216,.186]])},
  note:g=>{drum(g,milk,[[0,0,0],.19,.19,.81]);torus(g,red,[[0,0,0],.199,.036,flat])},
  seed:g=>{drum(g,wood,[[0,-.25,0],.261,.195,.36]);leaf(g);bloom(g,milk,[0,.274,0,.23])},
  berry:g=>{blob(g,red,[[0,-.086,0],[.31,.36,.3]]);bloom(g,green,[0,.24,0,.285,-1.56])}
};
export function model(name){
  const g=new T.Group();g.name='Prop_'+name;
  if(!Object.hasOwn(factories,name))throw Error('未建模的道具 '+name);
  factories[name](g);return bake(g);
}
export function prop(parent,name,[pos,scale=1,angle=0]){
  const obj=model(name);obj.position.fromArray(pos);obj.rotation.y=angle;
  obj.scale.setScalar(scale);parent.add(obj);return obj;
}
