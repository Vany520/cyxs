import {blob,box,brass,drum,flat,front,honey,oak,red,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,knob,moving,navy,pearl,rivet,setPiece} from './studio.mjs';
import {aqua,cherry,spiral,stamp,stripe} from './midway.mjs';
import {transfer} from './travel.mjs';
import {fairground} from './fairground.mjs';

function ticket(g){
  bench(g,[2.777,.881,1.784]);
  const leaf=handle(g,'ridge slide',[-.153,1.264,.138]);leaf.rotation.x=-.879;
  stamp(leaf,[-.544,0,0]);
  const second=handle(leaf,'valley slide');
  stamp(second,[.544,0,0,1,0xffcc84]);star(second,cherry,[[.527,.013,-.127],.31,5]);
  const holes=moving(leaf,'钳孔');
  for(const d of sides)torus(holes,navy,[[d*.133,0,.101],.136,.061,[0,0,d*Math.PI/2],Math.PI]);
  knob(g,'reset',[.929,.797,.954,cherry,.227]);
  const fold=transfer(.369);
  return (s,f)=>{
    second.rotation.y=fold(s.flat?0:[0,-2.816,2.483][s.fold],f);
    second.position.y=s.shift?0:.163;second.position.z=s.fold&&!s.flat?.176:0;
    holes.visible=!!s.hole;holes.rotation.z=s.hole===1?.826:0;holes.position.x=s.hole===1?.255:0;
  };
}
function punch(g){
  bench(g,[2.391,.653,1.673]);
  box(g,green,[[0,1.486,-.417],[.492,1.938,.533],.101]);
  box(g,cherry,[[0,2.339,-.14],[1.118,.336,1.129],.074]);
  const jaw=handle(g,'press',[0,2,.158]);drum(jaw,brass,[[0,0,0],.263,.401,.65,15]);
  rod(jaw,oak,[[0,.099,0],[.818,.113,0],.085]);blob(jaw,red,[[.926,.111,0],[.194,.259,.182]]);
  const folded=handle(g,'flat',[0,.832,.146]);folded.rotation.x=-1.272;stamp(folded,[0,0,0]);
  const scrap=moving(g,'半颗月亮');torus(scrap,pearl,[[-.679,.824,.359],.189,.092,flat,Math.PI]);
  return s=>{jaw.position.y=s.hole&&!s.flat?1.547:2;folded.visible=!!s.fold&&!s.flat;scrap.visible=!!s.hole};
}
function turnstile(g){
  drum(g,green,[[0,.946,0],.546,.696,1.851,15]);
  const hub=handle(g,'pin pass',[0,1.764,.435]);
  drum(hub,cherry,[[0,0,0],.654,.694,.429,24,front]);torus(hub,brass,[[0,0,.22],.61,.044]);
  star(hub,pearl,[[0,0,.237],.456,5]);rivet(hub,aqua,[0,0,.327,.099]);
  const leaves=sides.map(d=>{
    const arm=handle(g,d<0?'bar1':'bar2',[0,1.35,.019]);
    for(const dy of [-.441,.526])rod(arm,honey,[[0,dy,0],[d*1.691,dy,0],.086]);
    box(arm,d<0?aqua:cherry,[[d*1.133,0,0],[1.096,1.274,.288],.09]);
    star(arm,brass,[[d*1.168,.103,.171],.327,5]);return arm;
  });
  return s=>{
    leaves.forEach((n,i)=>{n.rotation.y=s.stem&1<<i?sides[i]*1.249:0});
    hub.rotation.z=s.done?0:s.pinned?Math.PI*.2:Math.PI*.325;
  };
}
function stub(g){
  box(g,cherry,[[0,1.281,-.123],[2.021,2.568,1.171],.132]);
  box(g,navy,[[0,1.652,.49],[1.676,1.177,.136],.058]);stripe(g,[0,2.638,-.017,2.462,aqua]);
  const drawer=handle(g,'draw',[0,1.175,.515]);
  box(drawer,honey,[[0,0,0],[1.618,.278,.691],.063]);rivet(drawer,brass,[0,0,.342,.126]);
  const note=stamp(drawer,[0,.452,.207,.725]);
  return s=>{drawer.position.z=s.stub?.981:.515;note.visible=s.stub};
}
function set(g){
  for(const d of sides){
    const x=d*2.441;
    box(g,green,[[x,2.156,-4.39],[.499,4.339,.856],.098]);
    for(let j=0;j<3;j++)spiral(g,[x,1.276+j*.989,-3.917,.343,j%2?aqua:cherry]);
    const cloud=d<0?0xffb099:0xc1e9d5;
    for(let i=0;i<9;i++)blob(g,cloud,[[d*(4.342+Math.cos(i*1.952)),2.113+Math.sin(i*2),-4.609],[.884,.931,.619],null,10]);
  }
  stripe(g,[0,4.739,-4.549,5.992]);box(g,green,[[0,4.014,-4.447],[5.836,.909,.334],.099]);
  const stars=moving(g,'两半星');
  for(const d of sides)star(stars,brass,[[d*.641,0,.187],.647,5]);
  stars.position.set(0,4.113,-4.159);
  return s=>{stars.scale.x=s.done?.686:1;stars.rotation.z=s.done?0:.153};
}
export const build=({level})=>setPiece(level,fairground,{parts:{ticket,punch,turnstile,stub},set});
