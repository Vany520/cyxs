import {blob,box,brass,drum,flat,honey,milk,oak,prism,red,rod,sides,stringLights,thread,torus} from '../../lantern100/view/craft.js';
import {azure,green,handle,knob,moving,navy,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {foam,pool,post,sail,surf} from './marina.mjs';
import {transfer} from './travel.mjs';
import {quay} from './quay.mjs';

function flask(g,x){
  drum(g,green,[[x,.143,0],.711,.741,.234,20]);
  drum(g,surf,[[x,1.018,0],.649,.664,1.641,24]);
  drum(g,surf,[[x,2.011,0],.281,.649,.353,24]);
  drum(g,azure,[[x,2.318,0],.25,.25,.299,20]);torus(g,foam,[[x,2.476,0],.315,.089,flat]);
  for(const y of [.313,1.77])torus(g,brass,[[x,y,0],.661,.042,flat]);
  rod(g,foam,[[x-.411,.577,.508],[x-.436,1.56,.485],.054]);
}
function bottle(g){
  flask(g,-.4);
  const cork=handle(g,'open',[-.4,2.571,0]);drum(cork,honey,[[0,0,0],.258,.224,.341,10]);
  const sack=handle(g,'pump',[.661,.163,-.027]);
  drum(sack,oak,[[0,.013,0],.455,.467,.212,13]);
  for(let i=0;i<3;i++)blob(sack,i===1?pearl:red,[[0,.356+i*.362,0],[.456,.253,.438]]);
  rod(sack,honey,[[-.441,1.487,0],[.441,1.487,0],.106]);
  thread(g,green,[[[.59,.81,-.12],[.273,1.343,-.416],[-.128,1.256,-.434]],.128]);
  const tap=wheel(g,'vent',[-.321,1.206,.707,.276]);knob(g,'send',[.558,.536,.673,brass,.242]);
  const rise=transfer(.319);
  return (s,f)=>{cork.visible=!s.open;sack.scale.y=.363+.221*rise(s.air,f);tap.rotation.z=s.air*.753};
}
function skiff(g){
  pool(g,[3.472,1.99,.517]);
  const boat=handle(g,'spread return land');
  prism(boat,milk,[[[-.657,.288],[.671,.288],[.439,0],[-.411,0]],.53,[0,0,-.246]]);
  prism(boat,pearl,[[[-.447,.291],[.242,.817],[.33,.291]],.096,[0,0,-.046]]);
  prism(boat,0xe69f54,[[[-.657,.296],[-.346,.067],[.293,.279]],.054,[0,0,.289]]);
  const tail=moving(boat,'纸船的尾页',[-.445,.229,.189]);
  box(tail,milk,[[0,.213,0],[.617,.466,.062],.029]);torus(tail,green,[[0,.244,.036],.114,.025]);
  rod(tail,green,[[-.107,.266,.042],[0,.047,.042],.023]);rivet(tail,navy,[.203,.131,.026,.042]);
  const sailTo=transfer(.734);
  return (s,f)=>{
    boat.position.set(sailTo([-.918,.553,1.016][s.boat],f),.602+.03*Math.sin(f.time*2.82),s.boat===2?-.248:.052);
    boat.rotation.z=s.boat===2?.37:.042*Math.sin(f.time*3.55);tail.rotation.z=s.tail?.493:-1.614;
  };
}
function stopper(g){
  flask(g,0);
  const holes=['top','base'].map((action,i)=>{
    const rim=handle(g,action+' pull',[0,i?.754:1.447,.678]);
    torus(rim,brass,[[0,0,0],.224,.066]);rivet(rim,navy,[0,0,0,.21]);
    const cork=moving(rim,'塞');rivet(cork,honey,[0,0,.06,.216]);
    const slip=moving(rim,'漏风的纸穗',[.142,0,.083]);
    for(const d of sides)rod(slip,milk,[[0,0,0],[.509,.102*d,0],.034]);
    const offset=i?-1:1;
    for(const d of sides)rod(rim,milk,[[d*.092,-.036*offset,.114],[0,.128*offset,.114],.027]);
    return (s,f)=>{cork.visible=s.cork===i+1;slip.rotation.z=cork.visible?-1.017:.224*Math.sin(f.time*9+i)};
  });
  return (s,f)=>holes.forEach(update=>update(s,f));
}
function canvas(g){
  post(g,[0,0,.734,.281]);
  const foot=handle(g,'tie',[0,.52,.246]);
  for(const x of [-.689,.689])torus(foot,red,[[x,0,0],.216,.064]);
  rod(foot,honey,[[-.839,0,0],[.839,0,0],.074]);
  const wind=handle(g,'inflate',[0,.338,0]);sail(wind,[0,0,0,1.107]);
  const mast=handle(g,'tie inflate');
  rod(mast,oak,[[0,.69,0],[0,2.918,0],.093]);
  for(const y of [1.321,1.902,2.519])drum(mast,brass,[[0,y,0],.116,.116,.09,12]);
  const swell=moving(wind,'兜起的帆');blob(swell,pearl,[[0,1.27,0],[.813,.754,.546]]);
  return (s,f)=>{foot.rotation.z=s.tied?0:.32;wind.scale.x=s.full?1:s.tied?.746:.41;
    swell.visible=s.full;wind.rotation.y=.117*Math.sin(f.time*2.789)};
}
function set(g){
  for(const d of sides)post(g,[d*6.321,-4.893,4.818,.139]);
  stringLights(g,[[-6.294,4.63,-4.894],[6.294,4.625,-4.895]],true);
  const square=sail(g,[1.636,.098,-5.637,1.884,0x66d8da]);
  return (s,f)=>{square.rotation.y=(s.full?-.16:.916)+.162*Math.sin(f.time*1.729)};
}
export const build=({level})=>setPiece(level,quay,{parts:{bottle,skiff,stopper,canvas},set});
