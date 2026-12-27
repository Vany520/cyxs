import {blob,bloom,box,brass,drum,honey,jade,milk,oak,prism,red,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,knob,moving,navy,rivet,setPiece,tilt,walnut} from './studio.mjs';
import {garden} from './garden.mjs';
import {stencil} from './004-front.mjs';
import {symbol} from './lettercraft.mjs';
import {windToRoad} from './l018.mjs';

function vane(g){
  bench(g,[2.65,.729,1.516,navy]);
  const rudder=handle(g,'fit latch',[0,1.026,0]);
  rod(rudder,brass,[[0,-.191,0],[0,1.687,0],.096]);
  prism(rudder,red,[[[-1.06,.38],[.609,.38],[1.097,.649],[.609,.909],[-1.06,.909],[-.72,.656]],.119,[0,.582,0]]);
  star(rudder,brass,[[.363,1.239,.13],.196,5]);
  const fins=sides.map(d=>{
    const h=moving(g,'挡板',[d*.913,.801,-.233]);
    box(h,green,[[0,.521,0],[.576,1.131,.118],.029]);
    for(const y of [.28,.53,.78])box(h,honey,[[0,y,.078],[.465,.053,.066]]);return h;
  });
  const grips=[1,2,3].map(i=>knob(g,'tail'+i,[(i-2)*.711,1.07,.693,i===1?walnut:i===2?red:jade,.226]));
  return s=>{
    rudder.rotation.z=s.fitted?0:.481;rudder.rotation.y=[0,.216,-.665,-2.93][s.tail];
    for(const fin of fins)fin.rotation.x=s.fitted&&!s.done?0:1.264;
    grips.forEach((h,i)=>{h.position.y=s.tail===i+1?1.239:1.07});
  };
}
function glyph(g,i,[x,y,z,r]){
  if(i===0)rivet(g,navy,[x,y,z,r*.77]);
  if(i===1)symbol(g,'moon',[x,y,z,r,navy]);
  if(i===2)bloom(g,milk,[x,y,z,r,0]);
  if(i===3)star(g,brass,[[x,y,z],r,5]);
}
function sail(g,i){
  const h=handle(g,'flip');h.rotation.z=i*tilt;
  rod(h,walnut,[[0,0,-.16],[0,-1.904,-.16],.056]);
  const wing=moving(h,'弧叶',[0,-1.169,0]);
  if(i===1){
    stencil(wing,.349);
    for(const d of sides)rod(wing,red,[[d*.334,-.516,.092],[d*.349,.511,.092],.048]);
  }else{
    prism(wing,[0x38a89f,0,0xd95041,0x30728e][i],[[[-.201,.611],[.207,.656],[.496,-.385],[.407,-.704],[-.424,-.724],[-.519,-.414]],.132,[0,0,0]]);
    glyph(wing,i,[0,-.197,.165,.265]);
  }
  rod(wing,honey,[[-.351,-.59,.171],[.362,-.59,.171],.052]);
  const mark=moving(h,'茎夹');rod(mark,jade,[[-.274,-.846,.279],[.284,-.599,.268],.057]);
  return s=>{
    h.userData.moves[0]=s.wheel===i?'flip':'turn';
    wing.rotation.y=s.flips&1<<i?-.604:.521;mark.visible=!!(s.marked&1<<i);
  };
}
function sails(g){
  drum(g,milk,[[0,1.451,-.966],.658,1.121,2.946,12]);
  drum(g,red,[[0,3.397,-.965],.06,.981,1.162,12]);
  const wheel=moving(g,'风轮',[0,2.325,.046]);
  const draw=[0,1,2,3].map(i=>sail(wheel,i));
  const hub=handle(wheel,'turn',[0,0,.238]);rivet(hub,brass,[0,0,0,.438]);
  torus(hub,green,[[0,0,.036],.391,.069]);rivet(hub,red,[0,0,.076,.151]);
  const tuft=handle(g,'testWind',[-.955,.477,.694]);
  for(let i=-3;i<=3;i++)rod(tuft,i%2?jade:0xa2c53c,[[0,-.289,0],[i*.116,.45-Math.abs(i)*.038,0],.048]);
  return s=>{
    wheel.rotation.z=-s.wheel*tilt;for(const update of draw)update(s);
    tuft.rotation.z=s.tail===1?0:-.771;
  };
}
function bank(g){
  bench(g,[2.882,.719,1.742]);
  const clips=[0,1,2,3].map(i=>{
    const h=handle(g,'mark',[(i-1.5)*.662,1.366,.036]);
    box(h,oak,[[0,0,0],[.561,1.022,.191],.051]);
    box(h,honey,[[0,.191,.139],[.503,.513,.117],.039]);
    glyph(h,i,[0,.195,.217,.205]);
    const stalk=moving(h,'草茎');rod(stalk,jade,[[-.194,-.322,.162],[.166,-.139,.174],.051]);
    return {h,stalk};
  });
  const leaf=moving(g,'碎草');blob(leaf,jade,[[0,0,0],[.218,.04,.088],[.12,.321,.034]]);
  box(g,navy,[[0,.732,.609],[2.458,.047,.261]]);
  return s=>{
    clips.forEach(({h,stalk},i)=>{
      h.userData.moves[0]=i===s.wheel?'mark':'';
      h.position.y=i===s.wheel?1.582:1.299;stalk.visible=!!(s.marked&1<<i);
    });
    leaf.visible=s.sample;leaf.position.set((s.wheel-1.5)*.662,.809,windToRoad(s)?.369:.598);
  };
}
export const build=({level})=>setPiece(level,garden,{parts:{vane,sails,bank}});
