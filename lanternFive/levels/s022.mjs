import {blob,box,brass,honey,milk,oak,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {green,handle,knob,moving,pearl,setPiece} from './studio.mjs';
import {conch,crab,post,scallop,slate,surf} from './marina.mjs';
import {transfer} from './travel.mjs';
import {quay} from './quay.mjs';

function shell(g){
  const mound=handle(g,'roll fetch');
  blob(mound,slate,[[0,.145,0],[1.246,.512,.896],null,10]);
  const core=handle(g,'spin fetch',[0,1.274,-.096]);
  conch(core,[0,0,0,.843]);
  const grip=knob(mound,'roll fetch',[0,.477,.766,red,.221]);
  const spin=transfer(.366);
  return (s,f)=>{core.visible=!s.roll;core.rotation.y=spin(s.facing*1.661,f);grip.position.y=s.roll?.633:.455};
}
function rock(g){
  blob(g,slate,[[0,.059,0],[1.968,.578,1.214],null,11]);
  const fork=handle(g,'slip');
  for(const d of sides){
    thread(fork,surf,[[[-.26,.523,.651],[0,.633,-.057],[d*1.506,.478,-.336]],.213]);
    for(let j=0;j<4;j++)box(fork,milk,[[d*(.551+.176*j),.611,.447-j*.064],[.053,.053,.119],.023,[0,d*.421,0]]);
  }
  const arm=handle(g,'gate',[0,.802,.05]);
  rod(arm,honey,[[0,0,0],[.78,.067,0],.102]);blob(arm,red,[[0,.115,0],[.232,.192,.221]]);
  const body=crab(fork,[-.777,.67,.018,.651]),shell=conch(fork,[0,.68,0,.413]);
  const slide=transfer(.672);
  return (s,f)=>{
    const x=slide(s.roll===2?1.083:-1.087,f);
    arm.rotation.y=s.gate?2.677:.439;body.position.x=x;
    body.position.y=.649+.055*Math.sin(f.time*4.7);body.rotation.y=.213*Math.sin(f.time*2.28);
    shell.visible=!!s.roll;shell.position.set(x,.957,-.362);shell.rotation.z=-x*2.731;
  };
}
function net(g){
  for(const d of sides)post(g,[d*1.076,0,2.773,.152]);
  const mesh=handle(g,'lift let',[0,.074,0]);
  box(mesh,green,[[0,2.353,0],[2.341,.148,.169],.051]);
  for(let i=-3;i<=3;i++){
    const p=i*.314;
    thread(mesh,pearl,[[[p,2.346,0],[p*.836,1.196,.189],[p,.062,.034]],.028]);
    thread(mesh,honey,[[[-1.033,p+1.26,.016],[0,p+1.139,.163],[1.033,p+1.26,.016]],.034]);
  }
  box(mesh,oak,[[0,.173,0],[2.248,.166,.185],.049]);torus(mesh,red,[[0,.501,.197],.256,.076]);
  const support=moving(g,'压网石');box(support,slate,[[.806,.479,0],[.654,1.044,.754],.127]);
  const height=transfer(.631);
  return (s,f)=>{
    const lift=height(s.done?.898:s.raised?1.292:0,f);
    mesh.position.y=.074+lift;mesh.scale.y=1-lift/2.427;support.visible=s.prop;
  };
}
function wedge(g){
  const pad=handle(g,'pad');
  box(pad,oak,[[0,.192,0],[2.071,.392,1.366],.071]);
  const round=handle(g,'round',[-.46,.808,0]),slab=handle(g,'slab',[.542,.636,0]);
  blob(round,0x859699,[[0,0,0],[.435,.436,.46],null,13]);
  box(slab,slate,[[0,0,0],[.741,.497,.941],.104]);
  for(const y of [-.077,.073])rod(slab,honey,[[-.27,y,.477],[.264,y,.477],.023]);
  knob(pad,'pad',[0,.25,.748,brass]);
  return s=>{round.position.y=s.stone===1?1.188:.809;slab.position.y=s.stone===2?1.03:.639;slab.visible=!s.prop};
}
function set(g){
  for(let j=0;j<=11;j++){
    const a=j*Math.PI/11,x=4.092*Math.cos(a),y=2.896*Math.sin(a);
    blob(g,j%3?slate:0x8395a4,[[x,y,-4.954],[1.04,1.169,1.011],[0,0,a],7]);
    if(j%3===0)scallop(g,[x,y+.113,-4.02,.467]).rotation.z=a-1.458;
  }
  const visitor=crab(g,[3.687,.111,-3.02,1.117]);
  return (s,f)=>{visitor.visible=s.done;visitor.position.x=3.783+.796*Math.sin(f.time*1.914)};
}
export const build=({level})=>setPiece(level,quay,{parts:{shell,rock,net,wedge},set});
