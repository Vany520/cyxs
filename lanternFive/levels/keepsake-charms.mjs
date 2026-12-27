import {bake,blob,bloom,box,brass,drum,front,group,honey,jade,milk,oak,prism,red,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {midnight,teal,symbol} from './lettercraft.mjs';
import {travelForms} from './travel-charms.mjs';

function book(g,part){
  box(g,oak,[[0,-.143,0],[.714,.117,.306],.038]);
  for(const d of sides)drum(g,brass,[[d*.217,-.21,.122],.089,.089,.082,10,front]);
  for(let j=0;j<3;j++){
    const x=(j-1)*.183;
    box(part,[red,teal,honey][j],[[x,.109,0],[.163,.442,.242],.024]);
    box(part,milk,[[x,.167,.129],[.09,.034,.023]]);
  }
}
function footprints(g,h){
  box(g,milk,[[0,0,0],[.611,.529,.093],.048]);
  for(const d of sides){
    const x=d*.121,c=d<0?teal:red;
    blob(h,c,[[x,-.079,.054],[d<0?.081:.113,.136,.031]]);
    for(let j=-1;j<=1;j++)blob(h,c,[[x+j*.067,.111,.076],[.031,.046,.03]]);
  }
}
function sand(g,h){
  drum(g,brass,[[0,0,0],.094,.094,.079,12]);
  for(const d of sides){
    box(g,oak,[[0,d*.29,0],[.513,.09,.239],.027]);
    drum(g,0x80cfd9,[[0,d*.136,0],d>0?.194:.047,d>0?.047:.194,.242,12]);
  }
  prism(h,brass,[[[-.154,-.234],[.154,-.234],[0,0]],.031,[0,0,.177]]);
}
function door(g,h,id){
  const c=id===8?red:teal;
  rod(g,brass,[[0,-.263,.026],[0,.263,.026],.031]);
  for(const d of sides){
    box(g,c,[[d*.149,0,0],[.293,.546,.131],.035]);
    box(g,id===10?midnight:milk,[[d*.143,0,.076],[.226,.442,.067],.021]);
  }
  if(id===8){box(g,brass,[[0,0,.112],[.632,.055,.036]]);star(h,red,[[0,0,.153],.151])}
  else symbol(h,id===10?'moon':'leaf',[0,0,.135,.198,id===10?brass:teal]);
}
function spinner(g,h,id){
  rod(g,honey,[[0,-.363,0],[0,.32,0],.044]);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    const blade=prism(h,i%2?milk:id===7?red:jade,[[[0,0],[.129,.226],[0,.336]],.052,[0,0,0]]);
    blade.rotation.z=a;
  }
  blob(h,brass,[[0,0,.075],[.084,.09,.076]]);
}
function mirror(g,h,id){
  drum(g,0x66c1ce,[[0,0,0],.286,.285,.103,22,front]);torus(g,brass,[[0,0,0],.287,.044]);
  if(id===9)rod(g,oak,[[.146,-.162,0],[.316,-.365,0],.055]);
  if(id===11)blob(h,milk,[[-.091,.126,.064],[.068,.064,.034]]);
  else symbol(h,id===17?'leaf':'sun',[0,0,.077,.171,id===17?milk:brass]);
}
function boat(g,h,id){
  prism(g,id===15?brass:teal,[[[-.363,.114],[.363,.114],[.187,-.209],[-.189,-.209]],.191,[0,0,-.069]]);
  if(id===15)for(const d of sides)blob(h,milk,[[d*.068,.115,.134],[.131,.104,.043]]);
  else bloom(h,id===13?0xff6f87:milk,[0,.135,.131,.181,-.319]);
}
function twins(g,h){
  blob(g,brass,[[0,0,0],[.081,.082,.078]]);
  for(const d of sides){
    rod(g,jade,[[0,-.28,0],[d*.144,.049,0],.034]);
    bloom(h,d>0?milk:red,[d*.156,.056,.023,.19,-.25]);
  }
}
const forms={...travelForms,2:book,3:footprints,5:sand,6:door,7:spinner,8:door,9:mirror,10:door,11:mirror,13:boat,14:twins,15:boat,17:mirror,18:spinner,19:boat};
export function miniature(g,id){
  const part=group(g,'把玩');forms[id](g,part,id);bake(part);
  return ({a,b},t)=>{
    part.rotation.z=id===5?b*Math.PI:[7,18,27,33,40,45,49].includes(id)?a*.73-b*.49:(a-b)*.093;
    part.position.y=.019*Math.sin(t*2)*Number(!!a)+b*.022;
    part.scale.setScalar(1+Math.min(.17,.055*(a+b)));
  };
}
