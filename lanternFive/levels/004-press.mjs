import {bake,blob,box,brass,drum,front,group,honey,milk,oak,radial,rod,sides,torus} from '../../lantern100/view/craft.js';
import {envelope,hand,lacquer,midnight,paper,symbol,teal,turntable} from './lettercraft.mjs';

function pressBody(root){
  const g=hand(root,['活字印台','press'],[4.48,0,0]);
  box(g,midnight,[[0,.48,0],[1.46,.93,1.17],.082]);
  for(const d of sides){
    box(g,oak,[[d*.64,1.31,0],[.186,1.2,.93],.062]);
    box(g,brass,[[d*.64,1.54,.03],[.205,.265,1.02],.026]);
    box(g,teal,[[0,.42,d*.586],[1.24,.58,.061],.035]);
    torus(g,honey,[[0,.42,d*.639],.19,.027]);
    symbol(g,'moon',[0,.42,d*.68,.136,milk]);
    for(const x of sides)blob(g,brass,[[x*.527,.422,d*.641],[.065,.06,.061]]);
  }
  box(g,honey,[[0,.82,0],[1.61,.12,1.38],.035]);
  box(g,teal,[[0,1.81,0],[1.71,.25,1.16],.042]);
  box(g,brass,[[0,1.966,0],[1.55,.072,1.013],.032]);
  box(g,midnight,[[0,1.31,0],[1.04,.83,.46]]);
  bake(g);return g;
}
function crank(parent){
  const g=hand(parent,['印刷木柄','press','print'],[0,1.65,.71]);
  rod(g,lacquer,[[-.573,0,0],[.573,0,0],.096,14]);
  for(const d of sides){
    rod(g,honey,[[d*.447,0,-.08],[d*.447,-.339,-.07],.052]);
    blob(g,brass,[[d*.55,0,0],[.106,.11,.12]]);
  }
  box(g,teal,[[0,-.36,-.157],[.976,.298,.408],.04]);
  box(g,brass,[[0,-.528,-.157],[1.02,.069,.442],.026]);
  symbol(g,'moon',[0,-.347,.074,.118,paper]);return bake(g);
}
function roller(parent){
  const back=hand(parent,['字轮','type','rotate'],[0,1.304,-.488]);back.rotation.y=Math.PI;
  drum(back,midnight,[[0,0,0],.585,.585,.12,24,front]);
  const wheel=group(back,'三枚铜版');
  torus(wheel,brass,[[0,0,.171],.536,.043]);
  radial(3,(u,v,a,i)=>{
    const disk=group(wheel,'铜版',[0,0,.171]);disk.rotation.z=a;
    drum(disk,teal,[[0,.301,0],.204,.204,.049,20,front]);
    symbol(disk,['sun','star','moon'][i],[0,.301,.032,.136,milk]);bake(disk);
  });
  radial(15,(u,v,a)=>box(wheel,honey,[[u*.568,v*.568,.09],[.131,.064,.08],.015,[0,0,a]]));
  drum(wheel,brass,[[0,0,.165],.118,.118,.21,16,front]);
  blob(back,lacquer,[[0,.574,.217],[.099,.094,.068]]);
  bake(back);return bake(wheel);
}
export function letterpress(root){
  const g=pressBody(root),lever=crank(g),wheel=roller(g),sheet=hand(g,['印纸','press','feed'],[0,.91,.74]);
  const hinge=hand(g,['木柄连杆','press','print'],[0,1.522,.623]);
  box(hinge,lacquer,[[0,0,0],[.791,.284,.081],.036]);
  for(const d of sides)box(hinge,brass,[[d*.252,0,.042],[.054,.25,.036],.012]);
  bake(hinge);
  box(sheet,paper,[[0,0,0],[.87,.074,.79],.032]);
  for(const d of sides)box(sheet,lacquer,[[d*.342,.041,0],[.036,.01,.658]]);
  bake(sheet);
  const corner=hand(g,['纸角','type','rotate'],[0,.89,-.749]);
  box(corner,paper,[[0,0,0],[.715,.094,.34],.03]);
  const mail=envelope(g,[0,1.12,.82],.67);mail.rotation.x=-.55;
  const moon=group(g,'压印',[0,.957,.775]);moon.rotation.x=-Math.PI/2;
  symbol(moon,'moon',[0,0,0,.168,lacquer]);
  return turntable((n,{dt=.016,skip,kick,players})=>{
    const blend=skip?1:Math.min(1,dt*13),turn=n===6?2:n%3;
    const offset=-turn*Math.PI*2/3-wheel.rotation.z;
    wheel.rotation.z+=Math.atan2(Math.sin(offset),Math.cos(offset))*blend;
    sheet.position.z+=((n>=3?.46:.74)-sheet.position.z)*blend;
    sheet.userData.action=n>=3?'print':'feed';
    const touch=players?.find(p=>p.item==='press')?.gesture||0;
    lever.position.y=1.65-(skip?0:.159*Math.sin(Math.min(1,touch*1.35)*Math.PI));
    corner.visible=n>=3;mail.visible=moon.visible=n===6;mail.position.y=1.26+kick*.23;
  });
}
