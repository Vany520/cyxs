import {box,brass,drum,front,glow,honey,milk,oak,rod,sides,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,navy,paper,rivet,ruby,setPiece,walnut} from './studio.mjs';
import {symbol} from './lettercraft.mjs';
import {aligned} from './l009.mjs';
import {attic} from './attic.mjs';

const glassBlue=0x71cbe5;
function groove(g,i){
  if(i===0)rivet(g,navy,[0,0,.068,.087]);
  if(i===1)box(g,navy,[[0,0,.077],[.277,.068,.058],.026]);
  if(i===2){
    torus(g,navy,[[0,.018,.092],.107,.034,[0,0,Math.PI],Math.PI]);
    rod(g,navy,[[.107,.018,.092],[.107,.142,.092],.034]);
  }
}
function lens(g,site){
  const far=site.key==='farLens',key=far?'far':'near';
  bench(g,[2.338,.792,1.682,navy]);
  const frame=handle(g,'secure',[0,1.957,-.089]);
  drum(frame,navy,[[0,0,0],.886,.869,.174,32,front]);
  drum(frame,glassBlue,[[0,0,.104],.754,.754,.073,32,front]);
  torus(frame,brass,[[0,0,.126],.821,.083]);
  for(const x of [-.16,.117])box(frame,milk,[[x,.069,.171],[.081,1.09,.032],.013,[0,0,-.46]]);
  for(const d of sides)rod(g,oak,[[d*.898,.693,-.123],[d*.898,2.138,-.123],.081]);
  const buttons=[0,1,2].map(i=>{
    const h=handle(g,key+i,[(i-1)*.577,1.081,.681]);
    rivet(h,brass,[0,0,0,.249]);rivet(h,milk,[0,0,.035,.21]);groove(h,i);return h;
  });
  const slip=handle(g,'pin',[0,2.347,.42]);paper(slip,[0,0,0,1.339,.413]);
  for(const d of sides)box(slip,ruby,[[d*.548,.153,.041],[.091,d<0?.289:.193,.095],.02]);
  const ink=moving(slip,'纸条墨痕');groove(ink,far?2:1);
  return s=>{
    slip.visible=far||s.strip;ink.visible=s.strip;slip.rotation.z=s.strip?0:.211;
    frame.rotation.y=[0,-.614,.178,.539][s[key]]*(far?-1:1);
    buttons.forEach((h,i)=>{h.position.y=s[key]===i+1?1.237:1.066});
  };
}
function triptych(g){
  const stamps=[],lit=[];
  for(let j=0;j<3;j++){
    const x=(j-1)*.582;
    paper(g,[x,1.192,.187,.537,.517]);
    const stamp=moving(g,'描痕格',[x,1.209,.246]);stamps.push(stamp);
    const pane=moving(g,'投影',[x,2.196,.123]);lit.push(pane);
    box(pane,honey,[[0,0,0],[.467,1.017,.071],.035]);
    for(const h of [pane,stamp]){
      const c=h===pane?glow:navy;
      if(j===1)symbol(h,'moon',[0,0,.06,.193,c]);
      else rivet(h,c,[0,0,.064,.121]);
    }
  }
  return s=>{
    stamps.forEach((h,i)=>{h.visible=!!(s.marks&1<<i)});
    lit.forEach((h,i)=>{h.visible=aligned(s)&&!(s.shut&1<<i)});
  };
}
function glass(g){
  bench(g,[3.058,.821,1.689,green]);
  const body=handle(g,'draw');
  box(body,walnut,[[0,1.986,-.212],[2.126,2.241,.381],.067]);
  box(body,navy,[[0,2.209,.031],[1.813,1.265,.167],.059]);
  const draw=triptych(body);
  const leaves=sides.map(d=>{
    const h=handle(g,d<0?'matte':'silver',[d*1.178,1.971,.358]);
    box(h,d<0?0xb76640:glassBlue,[[0,0,0],[.503,1.887,.168],.044]);
    rod(h,brass,[[0,-.429,.174],[0,.429,.174],.062]);return h;
  });
  const reflected=moving(g,'窗角');symbol(reflected,'moon',[.131,2.397,.244,.166,glow]);
  return s=>{
    draw(s);reflected.visible=s.screen===2&&s.shut===5&&aligned(s);
    leaves.forEach((h,i)=>{h.position.x=sides[i]*(s.screen===i+1?.779:1.178)});
  };
}
function slits(g){
  bench(g,[2.52,.642,1.648]);
  const flaps=[0,1,2].map(i=>{
    const h=handle(g,'slit'+i,[(i-1)*.747,1.191,0]);
    box(h,navy,[[0,0,0],[.68,1.183,.245],.059]);
    box(h,glow,[[0,0,.128],[.343,.985,.079],.034]);
    const flap=moving(h,'遮舌',[0,.526,.22]);
    box(flap,honey,[[0,-.491,0],[.58,1.016,.128],.038]);
    rivet(flap,ruby,[0,-.741,.078,.119]);return flap;
  });
  return s=>flaps.forEach((h,i)=>{h.rotation.x=s.shut&1<<i?0:-1.416});
}
export const build=({level})=>setPiece(level,attic,{parts:{nearLens:lens,farLens:lens,glass,slits}});
