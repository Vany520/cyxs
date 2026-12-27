import {blob,box,brass,drum,flat,glow,honey,jade,milk,oak,prism,red,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,navy,rivet,setPiece,walnut,wheel} from './studio.mjs';
import {loads} from './l005.mjs';
import {symbol} from './lettercraft.mjs';
import {attic} from './attic.mjs';

function sack(g,key,i){
  const x=(i-1)*.829,r=.224+i*.052,c=[red,jade,navy][i];
  const bag=handle(g,key,[x,1.08,.521]);
  blob(bag,c,[[0,0,0],[r,.337,r]]);
  drum(bag,c,[[0,.351,0],.149,.068,.229,8]);
  torus(bag,brass,[[0,.283,0],.117,.034,flat]);
  for(let j=0;j<2**i;j++){
    const dx=i?j%2*.177-.084:0,dy=i===2?.096-.19*Math.floor(j/2):0;
    rivet(bag,milk,[dx,dy,r,.062]);
  }
  return s=>{
    const side=s[key];
    bag.position.set(side?(side===1?-.731:.731)+x*.424:x,side?1.927:1.08,side?.077:.516);
    bag.scale.setScalar(side?.754:1);
  };
}
function bags(g){
  bench(g,[2.691,.719,1.943]);
  box(g,walnut,[[0,1.67,-.426],[.155,2.368,.224],.05]);
  const rail=handle(g,'swapPan',[0,2.736,-.23]);
  box(rail,honey,[[0,0,0],[2.45,.183,.279],.044]);
  const mark=moving(g,'托盘朝向',[0,.506,.921]);
  prism(mark,brass,[[[-.146,.13],[.146,.13],[0,-.13]],.052,[0,0,0]]);
  for(const d of sides){
    const x=d*.732;
    for(const k of sides)rod(g,honey,[[x,2.74,-.14],[x+k*.53,1.682,-.073],.036]);
    drum(g,green,[[x,1.643,-.072],.592,.428,.191,14]);
    torus(g,brass,[[x,1.73,-.072],.591,.034,flat]);
  }
  rivet(g,brass,[-.735,1.6,.473,.138]);
  const cuff=handle(g,'cloth',[-.73,1.724,.493]);
  box(cuff,red,[[0,0,0],[.875,.498,.167],.053]);star(cuff,brass,[[0,0,.1],.153]);
  const draw=['one','two','four'].map((key,i)=>sack(g,key,i));
  return s=>{
    cuff.visible=!s.copper;mark.position.x=s.side===1?-.713:.713;
    const [a,b]=loads(s);rail.rotation.z=(a-b)*.032;
    for(const update of draw)update(s);
  };
}
function shaft(g){
  box(g,navy,[[0,1.988,-.55],[3.045,4.016,.317],.064]);
  for(const d of sides){
    rod(g,brass,[[d*.676,.16,-.299],[d*.676,3.944,-.299],.092]);
    for(const j of [-1,0,1])box(g,walnut,[[1.406*d,1.938+1.194*j,-.206],[.263,1.134,.624],.053]);
  }
  for(const y of [.549,2.351])box(g,honey,[[0,y,-.174],[2.165,.133,.086],.037]);
  box(g,red,[[-.919,1.455,-.095],[1.168,.45,.701],.059]);
  symbol(g,'moon',[-.667,3.525,-.189,.367,brass]);
  const cage=handle(g,'cross dock');
  box(cage,green,[[0,0,0],[1.113,.435,.949],.054]);
  for(const d of sides){
    rod(cage,honey,[[d*.484,.098,0],[d*.484,.79,0],.053]);
    box(cage,brass,[[0,d*.176,.475],[1.126,.072,.048]]);
  }
  rod(cage,honey,[[-.489,.742,0],[.489,.742,0],.072]);
  const slab=moving(cage,'热板');
  box(slab,glow,[[0,.272,0],[1,.144,.716],.041]);symbol(slab,'moon',[0,0,.51,.173,brass]);
  return (s,f)=>{
    const y=[.525,.525,2.32,3.385][s.lift];
    cage.position.set(s.rail?.674:-.674,y+(!s.latched&&s.trial?.086*Math.sin(f.time*4):0),.326);
    slab.visible=s.latched;slab.position.z=s.done?-.516:0;
  };
}
function scale(g){
  bench(g,[2.397,.655,1.537,navy]);
  box(g,walnut,[[0,1.758,-.352],[2.127,2.476,.339],.121]);
  const pins=sides.map(d=>{
    const x=d*.492;
    box(g,milk,[[x,1.95,-.149],[.812,1.853,.111],.052]);
    for(let i=0;i<=8;i++)box(g,i===4?red:oak,[[x,1.162+i*.194,-.065],[i===4?.694:.387,i===4?.073:.026,.04]]);
    const pin=moving(g,'秤针',[x,0,0]);
    prism(pin,green,[[[-d*.236,0],[d*.26,.087],[d*.26,-.088]],.043,[0,0,.036]]);
    return pin;
  });
  const crank=wheel(g,'test hoist',[-.633,1.03,.579,.356]);
  const lever=handle(g,'lock lower',[.614,1.053,.254]);
  rod(lever,brass,[[0,-.26,0],[0,.357,.267],.069]);
  box(lever,red,[[0,.357,.28],[.636,.22,.263],.084]);
  return s=>{
    loads(s).forEach((n,i)=>{pins[i].position.y=1.162+.194*n});
    crank.rotation.z=-s.lift*1.46-Number(s.trial)*.77;lever.rotation.x=s.latched?.959:0;
  };
}
export const build=({level})=>setPiece(level,attic,{parts:{bags,shaft,scale}});
