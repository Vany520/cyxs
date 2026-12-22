import {box,drum,blob,rod,star,torus,sides,group,staticGroup,bake,brass,ink,glow,ice,flat,front,
  red,oak,milk,cocoa,jade,lantern,pot,stringLights,rose} from './craft.js';
import {seats,side} from '../core/book.mjs';
import {bayWindow} from './places.js';
import {FPS} from '../core/game.mjs';

const velvet=0x982644;
function pipes(g,d){
  const organ=staticGroup(g,'风琴管',[d*5.97,0,.97]);organ.rotation.y=-d*.67;
  box(organ,oak,[[0,-.49,0],[4.07,2.25,1.65],.09]);
  for(let j=-3;j<=3;j++){
    const x=j*.517,h=3.2+(3-Math.abs(j))*.729;
    drum(organ,brass,[[x,h*.5,0],.213,.201,h,16]);
    drum(organ,oak,[[x,h+.005,0],.168,.168,.02,14]);
    for(const y of [1.29,h-.21])torus(organ,0xffce68,[[x,y,0],.207,.041,flat]);
    box(organ,ink,[[x,1.12,.19],[.249,.26,.043],.012]);
  }
  for(const x of sides)lantern(organ,[x*1.79,.68,.711]);
  for(let j=-4;j<5;j++)blob(g,j%2?velvet:0xb53149,[[d*(8+j*.338),3.261,0],[.38,6,.607],null,9]);
}
function note(g,c,x){
  blob(g,c,[[x,.032,0],[.181,.135,.089],[0,0,.373],10]);
  rod(g,c,[[x+.156,.051,0],[x+.156,.721,0],.033]);
  blob(g,c,[[x+.28,.623,0],[.182,.091,.061],[0,0,-.65],9]);
}
export function ivory(g,arm,task){
  const dark=task.prop==='ebony';
  box(g,oak,[[0,.31,0],[1.42,.607,.691],.086]);
  box(g,brass,[[0,.523,0],[1.433,.086,.709]]);
  for(let j=-2;j<=2;j++){
    box(g,dark?ink:milk,[[j*.259,.667,.13],[.243,.11,.717],.028]);
    if(j<2&&j!==0)box(g,dark?milk:ink,[[j*.259+.13,.748,-.04],[.133,.081,.398],.016]);
  }
  arm.position.y=.885;note(arm,dark?ice:glow,-.092);
}
export function staff(root,at){
  const g=staticGroup(root,'回声五线谱',at);
  for(let line=-2;line<=2;line++)box(g,brass,[[0,line*.215,0],[6.342,.029,.04]]);
  const dots=Array.from({length:8},(_,j)=>{
    const n=group(g,'留音',[(j-3.5)*.749,0,.058]);note(n,j%2?ice:glow,0);return bake(n);
  });
  return s=>{
    const recent=s.devices[0].moves.length+s.devices[1].moves.length;
    dots.forEach((n,j)=>{
      n.position.y=.252*Math.sin(j*2.3)+.06*Math.cos(s.t/30-j);
      n.scale.setScalar(j<recent+s.places.length?1.03:.516);
    });
  };
}
export function recital(root,l){
  const c=l.rows.at(-1),hall=staticGroup(root,'七声音廊',[c.x,c.y,c.z-3.12]);
  bayWindow(hall,[0,0,0],3.658);const draw=staff(root,[0,1.82,l.rows[1].z-2.44]);
  for(const d of sides){
    pipes(hall,d);pot(hall,[d*2.934,.21,.153],rose);
    const railing=staticGroup(root,'金边幕台',[d*6.13,-.111,.43]);
    for(let j=-1;j<=3;j++){
      drum(railing,cocoa,[[0,-1.377,-j*3],.113,.192,4.279]);lantern(railing,[0,.771,-j*3]);
    }
    box(railing,brass,[[0,.688,-3],[.191,.16,12.2],.073]);
    box(railing,velvet,[[0,-1.528,-3],[.698,2.5,13.17],.069]);
  }
  stringLights(hall,[[-6.837,5.463,1.321],[6.837,5.463,1.321]]);
  const bench=staticGroup(hall,'双人琴凳',[0,.19,1.367]);
  box(bench,oak,[[0,-.052,0],[2.64,.182,.844],.051]);
  for(const d of sides){
    box(bench,velvet,[[.62*d,.099,0],[1.236,.212,.851],.106]);
    rod(bench,brass,[[d,-.05,0],[d,-1.52,0],.101]);
  }
  const hands=staticGroup(hall,'节拍器',[0,3.74,.189]);
  torus(hands,brass,[[0,0,0],.84,.056]);star(hands,glow,[[0,0,0],.63,6]);
  return s=>{draw(s);hands.rotation.z=.29*Math.sin(s.t/FPS*1.983)};
}
