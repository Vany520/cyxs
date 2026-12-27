import {blob,box,brass,drum,flat,glow,honey,milk,oak,red,rod,sides,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,navy,paper,rivet,setPiece,walnut} from './studio.mjs';
import {attic} from './attic.mjs';
import {envelope,symbol} from './lettercraft.mjs';

function palm(g,[x,y,z,r,c]){
  blob(g,c,[[x,y,z],[r*.87,r,.041]]);
  for(let i=-2;i<=2;i++)blob(g,c,[[x+r*.49*i,y+r*(1.286-.14*i*i),z],[r*.183,r*.421,.042],[0,0,-i*.307]]);
}
function stove(g){
  bench(g,[2.51,.723,1.558,walnut]);
  const lamp=handle(g,'light',[0,1.62,-.226]);
  box(lamp,green,[[0,0,0],[2.186,1.824,.415],.105]);
  box(lamp,honey,[[0,0,.216],[1.894,1.562,.042]]);
  const on=moving(lamp,'暖光');box(on,glow,[[0,0,.261],[1.896,1.565,.061]]);
  symbol(lamp,'moon',[0,.351,.323,.331,red]);
  for(const d of sides)palm(lamp,[d*.416,-.382,.32,.192,d<0?red:navy]);
  const shield=handle(g,'shield',[0,1.566,.353]);
  box(shield,0xab5340,[[0,0,0],[1.452,1.46,.113],.031]);
  for(const d of sides)for(const k of sides)rivet(shield,brass,[d*.586,k*.61,.067]);
  torus(shield,brass,[[0,0,.098],.271,.072]);
  const jaws=handle(g,'heat',[0,1.017,.591]);
  rod(jaws,oak,[[-1.074,0,0],[1.074,0,0],.122]);
  for(const d of sides)box(jaws,brass,[[d*.883,.121,0],[.191,.516,.274],.062]);
  return s=>{shield.visible=s.cover;on.visible=s.lamp;jaws.position.y=s.warm?1.312:1.017};
}
function crease(g){
  bench(g,[2.924,.82,2.118]);
  const leaf=moving(g,'蜡笔窗',[0,1.487,.05]);leaf.rotation.x=-.678;
  const panes=[],bars=[];
  for(const d of sides){
    const sheet=handle(leaf,d<0?'inside':'outside',[d*.637,0,0]);
    paper(sheet,[0,0,0,1.26,1.816]);
    const pane=moving(sheet,'窗格');panes.push(pane);
    box(pane,0x86cdd3,[[0,.072,.056],[.929,1.153,.053]]);
    for(const x of [-.479,0,.479])box(pane,oak,[[x,.063,.123],[.043,1.168,.031]]);
    for(const y of [-.525,.171,.632])box(pane,oak,[[0,y,.123],[.981,.057,.043]]);
    const bar=moving(pane,'窗闩');bars.push(bar);
    box(bar,red,[[0,0,.172],[1.284,.105,.056]]);
    const edge=handle(leaf,d<0?'under':'over',[d*.669,-.774,.105]);
    box(edge,honey,[[0,0,0],[1.123,.261,.095],.032]);
    for(let j=-2;j<=2;j++)rivet(edge,walnut,[j*.186,0,.051,.043]);
  }
  rod(leaf,red,[[0,-.919,.064],[0,.912,.064],.024]);
  return s=>{
    panes[1].visible=s.line===1;bars[0].visible=bars[1].visible=s.lamp;
    bars[0].position.y=-.467;bars[1].position.y=[-.114,.47,-.467][s.dot];
    leaf.rotation.z=s.line===2?.134:0;
  };
}
function roller(g){
  bench(g,[2.281,.669,1.607]);
  const lid=handle(g,'closeMail',[0,1.451,0]);
  const front=envelope(lid,[0,0,0],1.398);delete front.userData.action;
  const ink=moving(lid,'两个人的印');
  for(const d of sides)palm(ink,[d*.563,-.102,.237,d<0?.173:.217,d<0?red:navy]);
  const wide=handle(g,'wideInk',[0,2.346,.105]);
  rod(wide,navy,[[-.73,0,0],[.731,0,0],.258]);
  for(const d of sides)rod(wide,honey,[[d*.736,0,0],[d*1.144,0,0],.091]);
  const thin=handle(g,'slimInk',[0,.886,.566]);
  rod(thin,red,[[-.584,0,0],[.584,0,0],.109]);
  return s=>{wide.position.y=s.ink?.915:2.346;ink.visible=s.ink;lid.rotation.x=s.done?-.986:0};
}
function seal(g){
  bench(g,[2.24,.695,1.739,walnut]);
  const block=handle(g,'palm',[-.31,1.063,.131]);
  drum(block,red,[[0,0,0],.589,.615,.251,24]);torus(block,brass,[[0,.116,0],.584,.044,flat]);
  const print=moving(block,'掌心',[0,.142,0]);print.rotation.x=-Math.PI/2;palm(print,[0,0,0,.291,milk]);
  const slip=handle(g,'slip',[.631,1.16,0]);slip.rotation.x=-.832;
  paper(slip,[0,0,0,.513,1.564]);
  const marks=moving(slip,'两笔');
  box(marks,navy,[[0,.392,.056],[.381,.065,.042]]);
  torus(marks,navy,[[0,-.262,.062],.147,.033,[0,0,Math.PI],Math.PI]);
  return s=>{block.position.y=s.hand?.857:1.063;slip.visible=!s.strip;marks.visible=s.ink};
}
export const build=({level})=>setPiece(level,attic,{parts:{stove,crease,roller,seal}});
