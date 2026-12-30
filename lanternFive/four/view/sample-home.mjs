import {blob,box,brass,honey,ink,jade,milk,oak,prism,rod,sides,thread,torus} from '../../../lantern100/view/craft.js';
import {moon} from '../../levels/004-front.mjs';
import {berry,cobalt,disk,flax,lens,pine,sheet,shuttle,steel} from './tool-parts.mjs';

function needle(g){
  rod(g,steel,[[-.371,0,0],[.249,0,0],.045]);
  blob(g,steel,[[-.362,0,0],[.061,.047,.046]]);
  torus(g,steel,[[.306,0,0],.075,.038]);
  thread(g,berry,[[[.457,.079,.04],[.312,0,-.027],[.244,-.147,.071],[-.09,-.119,.062]],.024]);
}
function paperBelt(g){
  sheet(g,milk,[.931,.362,.09]);
  for(const d of sides){
    const r=d===1?.046:.08,x=d*.269;
    disk(g,oak,[x,0,.041,r,.013]);torus(g,honey,[[x,0,.052],r,.013]);
  }
}
function gauge(g){
  box(g,brass,[[.047,0,0],[.795,.258,.087],.033]);
  torus(g,brass,[[-.409,0,0],.083,.04]);
  for(let i=0;i<4;i++)box(g,i===2?milk:pine,[[-.237+i*.182,.049,.051],[.031,.138,.018]]);
  box(g,berry,[[.121,-.032,.051],[.049,.174,.019],0,[0,0,.198]]);
  box(g,oak,[[.129,.001,.062],[.061,.041,.013],0,[0,0,-.318]]);
}
function warmer(g){
  const cut=[[-.367,.16],[-.163,.16],[-.163,.089],[-.073,.089],[-.073,.16],[.367,.16],
    [.367,-.16],[.163,-.16],[.163,-.089],[.073,-.089],[.073,-.16],[-.367,-.16]];
  prism(g,brass,[cut,.072,[0,0,-.036]]);
  for(const d of sides)disk(g,berry,[d*.277,0,.042,.039,.025]);
  box(g,oak,[[0,0,.045],[.33,.022,.01]]);
}
function pad(g){
  prism(g,flax,[moon(1,.304),.05,[0,0,-.024]]);
  for(const y of [-.061,.061])disk(g,berry,[-.205,y,.046,.032,.019]);
  rod(g,honey,[[-.205,-.061,.046],[-.205,.061,.046],.019]);
}
function tendril(g){
  torus(g,pine,[[0,0,0],.248,.049]);
  torus(g,0x9bcb62,[[0,0,.014],.195,.022]);
  for(const d of sides){
    blob(g,jade,[[d*.165,-.159,.039],[.17,.064,.05],[0,0,d*.7],10]);
    rod(g,flax,[[d*.075,-.224,.081],[d*.246,-.096,.081],.012]);
  }
}
function brush(g){
  for(let i=-2;i<=2;i++){
    rod(g,flax,[[-.331,i*.024,0],[.173,i*.037,0],.023]);
    rod(g,cobalt,[[.166,i*.037,0],[.313,i*.053,.006],.026]);
  }
  box(g,berry,[[-.129,0,0],[.104,.182,.077],.02]);
}
function cork(g){
  disk(g,oak,[0,0,0,.225,.107]);disk(g,honey,[0,0,.063,.194,.053]);
  disk(g,ink,[0,0,.094,.058,.015]);torus(g,brass,[[0,0,.098],.061,.014]);
  for(const d of sides)rod(g,oak,[[d*.102,.044,.091],[d*.131,-.023,.091],.012]);
}
function button(g){
  disk(g,milk,[0,0,0,.229,.07]);torus(g,steel,[[0,0,.047],.201,.025]);
  for(const d of sides)disk(g,pine,[d*.083,0,.042,.043,.023]);
  thread(g,honey,[[[-.084,0,.059],[0,.094,.074],[.083,0,.059]],.02]);
}
function down(g){
  for(let i=-2;i<=2;i++){
    const a=i*.334;
    blob(g,i%2?milk:0xfff8ea,[[Math.sin(a)*.189,Math.cos(a)*.21-.184,.014],[.068,.251,.06],[0,0,-a],10]);
    rod(g,steel,[[0,-.19,.038],[Math.sin(a)*.351,Math.cos(a)*.346-.134,.071],.011]);
  }
}
function film(g){
  box(g,lens,[[0,0,0],[.541,.611,.024]]);
  for(const d of sides){
    box(g,pine,[[.268*d,0,0],[.038,.627,.042]]);
    box(g,flax,[[0,.29*d,0],[.524,.041,.045]]);
  }
  torus(g,milk,[[0,0,.026],.124,.024,null,Math.PI*1.67]);
  prism(g,milk,[[[0,.146],[.162,0],[0,0]],.023,[-.249,-.27,.019]]);
}
function reed(g){
  rod(g,jade,[[-.437,0,0],[.427,0,0],.089]);
  for(const x of [-.25,.146])rod(g,flax,[[x,0,0],[x+.032,0,0],.096]);
  rod(g,pine,[[.427,0,0],[.433,0,0],.061]);
  blob(g,0x98cc53,[[-.129,.1,0],[.166,.051,.049],[0,0,.41],10]);
}
function pod(g){
  blob(g,0x8ccf67,[[0,-.043,0],[.197,.274,.109]]);
  box(g,pine,[[0,.183,0],[.182,.189,.083],.026]);
  rod(g,flax,[[0,-.296,.074],[0,.13,.122],.016]);
  for(const d of sides)rod(g,flax,[[0,-.111,.121],[d*.141,.04,.09],.012]);
  rod(g,brass,[[.122,.212,0],[-.122,.212,0],.043]);
}
function vial(g){
  rod(g,lens,[[-.35,0,0],[.35,0,0],.113]);
  rod(g,0x20b3ce,[[-.31,0,0],[.31,0,0],.081]);
  for(const d of sides)rod(g,brass,[[d*.306,0,0],[d*.378,0,0],.128]);
  blob(g,milk,[[-.043,.002,.07],[.092,.07,.047]]);
}

// 每项按物证序号、局部挂点、俯角、平面转角、造型记录。16、20 使用独立布景的世界坐标。
const laid=-Math.PI/2;
export const home={
  2:[0,[.519,.402,.75],-.23,.341,g=>{g.scale.setScalar(.287);shuttle(g,7,pine)},'push back'],
  3:[0,[.82,.754,.628],laid,.137,g=>sheet(g,milk,[.754,.354,.092])],
  5:[0,[.154,.77,.784],laid,.116,needle],
  6:[0,[-.773,.754,.652],laid,.072,paperBelt],
  7:[1,[.198,.54,.544],laid,.096,gauge],
  8:[0,[.207,1.064,.746],-.318,-.089,warmer],
  9:[0,[-.889,1.166,.194],-.423,-.098,g=>sheet(g,ink,[.387,.778,.101])],
  10:[0,[-.123,.604,.802],-.306,1.292,pad],
  11:[0,[.749,1.678,.212],0,-.071,tendril],
  13:[1,[.632,.892,.159],-.087,1.204,brush,'木叉'],
  14:[0,[0,2.193,.305],-.071,.187,cork],
  15:[1,[.745,.666,.484],laid,-.37,button],
  16:[0,[3.604,.591,-1.024],-.441,.55,down],
  17:[0,[-.718,.129,.216],-.025,.12,film,'west'],
  18:[0,[.407,.819,.592],laid,.152,reed],
  19:[0,[-.147,.679,.549],laid,.59,pod],
  20:[1,[-2.259,1.138,-1.403],0,.003,vial]
};
