import {T,box,drum,blob,rod,torus,star,flat,front,radial,group,bake,staticGroup,spindle,sides,
  oak,honey,ink,jade,glow,brass,red,milk,sky,ice,lantern,pot,rose,leaf} from './craft.js';
import {cottage} from '../../lantern3d/landmarks.js';
import {taskAt,FPS} from '../core/game.mjs';
import {preview} from '../core/devices.mjs';
import {prop} from './props.js';

function mill(root,at){
  const g=staticGroup(root,'水车',at);g.rotation.y=.515;
  const rotor=staticGroup(g,'木轮',[0,0,0]);
  for(const d of sides){
    torus(rotor,oak,[[0,0,d*.41],2.011,.151]);torus(rotor,brass,[[0,0,d*.545],1.975,.037]);
  }
  radial(12,(x,y,r)=>{
    rod(rotor,oak,[[0,0,0],[x*2.27,y*2.27,0],.09]);
    box(rotor,honey,[[x*2.26,y*2.26,0],[.471,.14,1.236],.041,[0,0,r]]);
    blob(rotor,brass,[[x*2.005,y*2.005,.565],[.073,.073,.073],null,7]);
  });
  drum(g,ink,[[0,0,0],.28,.28,2.93,15,front]);spindle(rotor,[0,0,.809],.538);
  return s=>rotor.rotation.z=s.t/FPS*.38+(s.open[1]?(s.t-s.places[0].at)/177:0);
}
function drops(root){
  const g=staticGroup(root,'雨线',[0,0,0]);
  for(let j=0;j<222;j++){
    const x=8.54*Math.cos(j*61.3),y=5.6*Math.cos(j*9.383),z=8.71*Math.sin(j*33.433)-4;
    box(g,sky,[[x,y,z],[.013,.182,.012],0,[0,0,-.31]]);
  }
  return t=>{g.position.y=2-(t*5%4);g.position.x=g.position.y*.315};
}
export function postbox(g,arm){
  box(g,0xbe3843,[[0,.689,0],[1.142,1.378,.797],.186]);
  box(g,ink,[[0,1.002,.394],[.77,.165,.043],.009]);
  star(g,brass,[[0,.563,.407],.24,5]);
  arm.position.set(.623,1.02,.09);rod(arm,brass,[[0,0,0],[0,.423,0],.036]);
  box(arm,red,[[.117,.442,0],[.281,.22,.049],.021]);
}
export function valve(g,arm){
  box(g,jade,[[0,.481,0],[1.144,.927,.492],.065]);
  for(const d of sides){
    box(g,brass,[[.51*d,.646,0],[.129,1.245,.552],.05]);
    box(g,ice,[[.327*d,.497,.26],[.094,.451,.021]]);
  }
  arm.position.set(0,1.083,.33);spindle(arm,[0,0,0],.441);
}
function tide(root,l){
  const water=staticGroup(root,'涨潮线',[0,-1.12,-1]);
  box(water,0x236487,[[0,-.12,-1],[87,.219,49]]);
  for(let j=0;j<128;j++){
    const x=11.89*Math.sin(j*21.318),z=9.46*Math.cos(j*14.67)-2;
    blob(water,j%4?sky:milk,[[x,0,z],[.375,.04,.086],null,6]);
  }
  const tanks=sides.map(d=>{
    const base=staticGroup(root,'量水槽',[d*.658,0,.764]);
    for(let j=0;j<6;j++)torus(base,brass,[[0,j*.212+.071,0],.438,.022,flat]);
    for(const x of sides)rod(base,ink,[[x*.44,0,0],[x*.44,1.173,0],.042]);
    return drum(base,ice,[[0,.054,0],.396,.396,.51]);
  });
  return s=>{
    const depth=s.open[0]?.13:s.open[1]?.989:.27;
    water.position.y=-1.156+depth+.031*Math.sin(s.t/35);water.position.x=.303*Math.sin(s.t/65);
    const p=l.rounds[0].tasks[0].puzzle,v=s.open[1]?{pos:2,outer:3}:preview(p,s.devices[0]);
    tanks.forEach((m,i)=>{m.scale.y=.046+(i?v.outer:v.pos)*.211;m.position.y=.024+m.scale.y/2});
  };
}
export function postal(root,l){
  const a=l.rows.at(-1),z=a.z-3.79,stage=staticGroup(root,'风暴邮路',[a.x,0,z]);
  const turn=mill(stage,[-5.615,1.543,.659]),rain=drops(root);
  const raise=l.event==='flood'?tide(root,l):null;
  for(const d of sides){
    const home=staticGroup(stage,'邮务楼',[d*6.669,-3.41,-2.3]);
    cottage(home,d>0?0xc76551:0xd9a165,[d>0?7:6]);
    box(stage,0x585769,[[d*6.714,-1.443,8.368],[2.15,2.32,16.8],.271]);
    for(let j=0;j<6;j++){
      const x=d*6.69,h=j*2.73;
      box(stage,0x777d8d,[[x,-.293,h],[2.13,.247,2.716],.07]);
      if(j%2)pot(stage,[x,-.156,h],rose);else lantern(stage,[x,-.135,h]);
    }
  }
  const slot=staticGroup(stage,'邮筒',[3.42,0,1.055]);postbox(slot,staticGroup(slot,'旗子'));slot.scale.setScalar(1.67);
  prop(stage,'letter',[[3.41,1.681,1.794],1.217,-.16]);
  return s=>{turn(s);rain(s.t/FPS);raise?.(s)};
}
