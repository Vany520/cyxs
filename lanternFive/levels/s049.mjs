import {box,brass,drum,flat,front,glow,honey,milk,prism,rod,sides,star,thread} from '../../lantern100/view/craft.js';
import {bench,handle,moving,navy,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {cobalt,denim,peg,pole,poppy,tile} from './linen.mjs';
import {shadow} from './l049.mjs';
import {rotation,transfer} from './travel.mjs';
import {terrace} from './terrace.mjs';

function plate(g){
  drum(g,cobalt,[[0,.282,0],.673,.841,.531,18]);
  const disc=handle(g,'lift right',[0,1.747,0]);
  drum(disc,brass,[[0,0,0],.923,.977,.154,8,front]);
  const rays=[1,3,4,2];
  for(let i=0;i<4;i++){
    const side=moving(disc,'四种孔距');side.rotation.z=i*Math.PI/2;
    for(let j=0;j<rays[i];j++)rivet(side,navy,[(j-(rays[i]-1)*.5)*.139,.729,.083,.053]);
  }
  star(disc,glow,[[0,0,.119],.546,8]);
  const back=wheel(g,'left',[-.698,.749,.577,.296,poppy]);
  const angle=rotation(.447);
  return (s,f)=>{disc.position.y=s.upright?1.697:.818;disc.rotation.x=s.upright?-.099:-1.364;
    disc.rotation.z=-angle(s.angle*Math.PI/2,f);back.rotation.z=s.angle*.706};
}
function tiles(g){
  bench(g,[3.657,.511,2.339]);
  const repair=handle(g,'mend');
  for(let i=-2;i<=2;i++){
    const x=i*.682;
    box(repair,tile,[[x,.598,-.269],[.646,.139,1.007],.048]);
    if(i)box(repair,tile,[[x,.598,-.897],[.646,.139,.29],.037]);
    else box(repair,tile,[[x-.17,.598,-.897],[.326,.139,.291],.037]);
    for(let j=0;j<i+3;j++)drum(repair,pearl,[[x+(j-(i+2)*.5)*.111,.683,.092],.03,.03,.018,7]);
  }
  const patch=moving(repair,'缺角瓦片');box(patch,honey,[[.17,.61,-.897],[.321,.14,.293],.034]);
  const dark=moving(repair,'一到五格瓦影',[-1.702,.689,-.377]);
  box(dark,navy,[[.5,0,0],[1,.026,.314],.017]);box(dark,glow,[[.5,.019,.161],[1,.027,.039]]);
  const round=handle(g,'round',[-.873,.673,.649]);drum(round,cobalt,[[0,0,0],.374,.381,.197,18]);
  const square=handle(g,'square',[.842,.671,.622]);
  prism(square,honey,[[[-.379,-.274],[.368,-.274],[.368,.018],[.051,.018],[.051,.273],[-.379,.273]],.156,[0,0,0],flat]);
  const reach=transfer(.482);
  return (s,f)=>{
    const n=reach(shadow(s),f);dark.visible=n>.001;dark.scale.x=Math.max(.01,n*.681);patch.visible=s.fitted;
    round.position.y=s.tile===1?.921:.671;square.position.y=s.tile===2?.923:.668;square.visible=!s.fitted;
  };
}
function glass(g){
  bench(g,[2.254,.472,1.428]);
  for(const d of sides)pole(g,[.814*d,-.077,1.736]);
  const disc=handle(g,'reflect',[0,1.411,0]);
  for(const d of sides)box(disc,d<0?denim:0xc4eff8,[[0,0,d*.057],[1.492,1.418,.127],.064]);
  for(let i=-1;i<=1;i++)rod(disc,milk,[[-.217+i*.284,-.471,.134],[.213+i*.284,.416,.134],.045]);
  const peg=handle(g,'pin',[0,.638,.614]);
  box(peg,brass,[[0,0,0],[.467,.201,.33],.042]);rivet(peg,poppy,[0,0,.169,.124]);
  return s=>{disc.rotation.x=s.glass?-.312:-1.562;peg.position.y=s.line?.514:.673};
}
function latch(g){
  drum(g,cobalt,[[0,.671,0],.376,.671,1.269,10]);
  const lock=handle(g,'touch turn',[0,1.511,0]);
  for(const d of sides){
    box(lock,brass,[[.453*d,0,0],[.186,1.037,.426],.054]);box(lock,brass,[[0,.452*d,0],[1.051,.179,.428],.043]);
  }
  const beam=moving(lock,'方孔里的夕照');star(beam,glow,[[0,0,0],.364,8]);
  return s=>{lock.rotation.z=s.hook?.786:0;beam.visible=shadow(s)===5};
}
function set(g){
  const trace=moving(g,'日影线');
  thread(trace,glow,[[[-4.228,1.649,-1.788],[-2.133,.662,-2.882],[1.817,.723,-3.055],[4.262,1.519,-1.712]],.038]);
  const path=moving(g,'屋脊上的轮印');
    for(const d of sides)thread(path,navy,[[[-4.123,.102,-1.094+d*.263],[-.018,.102,-1.356+d*.263],[.864,.102,1.108+d*.263]],.042]);
  return s=>{trace.visible=s.hook;path.visible=s.line};
}
export const build=({level})=>setPiece(level,terrace,{parts:{plate,tiles,glass,latch},set});
