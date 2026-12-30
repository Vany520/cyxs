import {T,bake,box,brass,drum,front,group,rod,sides,thread,torus} from '../../../lantern100/view/craft.js';
import {hand,midnight,teal,lacquer} from '../../levels/lettercraft.mjs';
import {place} from '../atelier/castings.mjs';

const fixture=(root,site)=>root.children.find(n=>n.userData.site===site);
const shift=(old,next,{calm,dt})=>calm?next:T.MathUtils.damp(old,next,12,dt||1/60);
export function latch(root){
  const bar=hand(root,['窗心撑杆','paper','brace'],[.41,2.572,-3.953]);
  box(bar,midnight,[[0,0,-.083],[1.452,.149,.143],.031]);
  for(const d of sides){
    rod(bar,brass,[[d*.562,-.23,-.094],[d*.562,.23,-.094],.047]);
    torus(bar,brass,[[d*.562,0,-.018],.076,.021]);
  }
  bake(bar);
  const grip=group(bar,'扣合');place(grip,'grabrail',{size:.0068});
  return ctx=>{
    const {s}=ctx;bar.visible=s.open&&!s.climb;
    grip.rotation.x=shift(grip.rotation.x,s.file.brace?1.1:0,ctx);
  };
}
export function coat(root){
  const rack=fixture(root,'coat');
  const strap=hand(rack,['承重肩带','coat','climb'],[-.399,2.899,.419]);
  for(const d of sides){
    const x=d*.273;
    thread(strap,teal,[[[x,.858,-.69],[x,.913,-.31],[x,.637,-.039],[x,0,0]],.046]);
  }
  bake(strap);place(strap,'grabrail',{size:.00569});
  const loop=hand(rack,['肘扣活绳','coat','elbow'],[-.352,2.49,.643]);
  thread(loop,midnight,[[[.677,-.08,.165],[.426,.111,.228],[.117,.162,.09],[0,.093,0]],.028]);
  torus(loop,brass,[[0,0,0],.125,.042,[0,-1.12,0]]);bake(loop);
  return ({s})=>{strap.visible=!s.hung;loop.visible=s.hung&&!s.elbow};
}
export function cabin(root){
  const car=root.getObjectByName('红舱');
  const mount=hand(car,['吊舱双向棘轮','wheel'],[0,1.081,-.428]);
  mount.rotation.x=-.53;
  box(mount,midnight,[[0,0,0],[1.25,.388,.139],.035]);
  for(const d of sides)rod(mount,brass,[[d*.522,-.759,-.464],[d*.522,.13,0],.046]);
  bake(mount);
  const rails=sides.map(d=>{
    const g=hand(mount,[d===1?'正转':'倒转','wheel',d===1?'rise':'return'],[d*.31,0,.073]);
    place(g,'grabrail',{size:.00438,colors:{grip:d===1?lacquer:teal}});return g;
  });
  return ctx=>{
    const {s}=ctx;mount.visible=s.board;
    rails.forEach((g,i)=>{g.rotation.x=shift(g.rotation.x,s.turn%4===2?sides[i]*.49:0,ctx)});
  };
}
export function cable(root){
  const ring=fixture(root,'sheet').getObjectByName('hook');
  const tab=hand(ring,['布耳拉带','sheet','hook'],[-.219,-.136,.093]);
  tab.rotation.z=.491;
  box(tab,lacquer,[[0,0,0],[.248,.154,.112],.033]);
  for(const d of sides)box(tab,brass,[[d*.083,0,.055],[.018,.123,.012],.006]);
  drum(tab,brass,[[0,0,.06],.034,.034,.022,12,front]);bake(tab);
  const press=hand(fixture(root,'shutter'),['绳控快门','shutter','print'],[.786,1.988,.542]);
  thread(press,midnight,[[[-.118,.568,-.44],[.245,.63,-.438],[.418,.394,-.27],[.335,.048,.018],[.134,.012,.025]],.029]);
  bake(press);
  const button=place(press,'striker',{size:.00338}).getObjectByName('key');
  return ctx=>{button.position.z=shift(button.position.z,ctx.s.printed?-8:0,ctx)};
}
export function windsock(root){
  const gauge=hand(root.getObjectByName('运苗架'),['风口量板','rack','test'],[1.242,2.255,.066]);
  box(gauge,brass,[[0,0,0],[1.043,.435,.075],.027]);
  box(gauge,teal,[[0,0,.042],[.981,.366,.023],.012]);
  for(let i=-4;i<=4;i++){
    const length=i%2===0?.077:.047;
    box(gauge,brass,[[i*.101,-.168+length/2,.061],[.016,length,.018],.005]);
  }
  for(const d of sides)drum(gauge,brass,[[.437*d,.125,.055],.032,.032,.031,12,front]);
  bake(gauge);
}
export function lintel(root){
  const arch=fixture(root,'archway');
  const groove=hand(arch,['横梁方卯','archway','slot'],[0,2.026,.729]);
  for(const d of sides){
    const x=d*1.238;
    box(groove,midnight,[[x,0,0],[.398,.42,.039],.019]);
    for(const edge of sides){
      box(groove,brass,[[x,.221*edge,.027],[.486,.048,.071],.019]);
      box(groove,brass,[[x+edge*.221,0,.027],[.048,.396,.071],.019]);
    }
    for(const y of [-.072,.072])box(groove,teal,[[x,y,.022],[.221,.032,.014]]);
  }
  const sill=hand(arch,['干沙上的门槛','archway','pass'],[0,.106,.487]);
  box(sill,0xba6b39,[[0,0,0],[2.11,.17,.575],.047]);
  for(const d of sides){
    box(sill,brass,[[0,.087,d*.208],[2.076,.023,.034]]);
    for(const x of [-.565,0,.565])box(sill,0xffcb79,[[x+d*.063,.092,d*.046],[.109,.023,.223],.009,[0,.201*d,0]]);
  }
  bake(groove);bake(sill);
  return ({s})=>{groove.visible=!s.beam;sill.visible=s.removed};
}
export function rigging(root){
  const mast=fixture(root,'vane');
  const pulls=sides.map(d=>{
    const key=d<0?'west':'east';
    const ring=hand(mast,[d<0?'左风绳':'右风绳','vane',key],[d*.371,1.302,.409]);
    thread(ring,midnight,[[[-.35*d,1.232,-.4],[-.081*d,1.064,-.136],[0,.637,-.016],[0,.132,0]],.022]);
    torus(ring,brass,[[0,0,0],.142,.031]);
    box(ring,d<0?teal:lacquer,[[0,-.137,0],[.216,.078,.091],.032]);
    bake(ring);return ring;
  });
  return ctx=>pulls.forEach((ring,i)=>{
    ring.position.y=shift(ring.position.y,ctx.s.wind===sides[i]?1.146:1.302,ctx);
  });
}
