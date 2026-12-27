import {blob,box,brass,drum,flat,front,glow,group,honey,milk,oak,prism,red,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {azure,green,navy,pearl,rivet,ruby,walnut} from './studio.mjs';

export const surf=0x40c5c4,coral=0xf16649,sand=0xf3be76,slate=0x526780,foam=0xcff8eb;
export function post(g,[x,z,h=1,r=.24,c=oak]){
  drum(g,c,[[x,h*.46,z],r,r*1.13,h*1.08,10]);
  drum(g,honey,[[x,h,z],r*1.06,r*1.06,.085,10]);
  torus(g,walnut,[[x,h+.045,z],r*.56,.019,flat]);
  for(const dy of [.164,.248])torus(g,pearl,[[x,h-dy,z],r*1.115,.043,flat]);
}
export function lifebelt(g,[x,y,z,r=.51]){
  const ring=group(g,'软木圈',[x,y,z]);
  torus(ring,red,[[0,0,0],r,r*.249]);
  for(let i=0;i<4;i++)torus(ring,milk,[[0,0,0],r,r*.273,[0,0,i*Math.PI/2-.218],.436]);
  torus(ring,pearl,[[0,0,0],r*1.379,r*.046]);return ring;
}
export function flag(g,[x,y,z,w=.72,c=red]){
  rod(g,oak,[[x,y-w*1.492,z],[x,y+.11,z],.043]);blob(g,brass,[[x,y+.115,z],[.094,.094,.094]]);
  prism(g,c,[[[0,0],[w,-w*.097],[w*.71,-w*.3],[w,-w*.62],[0,-w*.55]],.033,[x,y,z]]);
  star(g,milk,[[x+w*.353,y-w*.306,z+.05],w*.168,5]);
}
export function skiff(g,[x,y,z,size=1,c=red]){
  const hull=group(g,'翘首小船',[x,y,z]);hull.scale.setScalar(size);
  const rim=[[-1.42,.337],[-1.11,-.136],[-.835,-.237],[.93,-.237],[1.139,-.129],[1.437,.337],[.824,.245],[-.91,.245]];
  prism(hull,c,[rim,1.105,[0,0,-.55],null,.047]);
  for(const d of sides){
    thread(hull,pearl,[[[-1.431,.339,d*.55],[0,.239,d*.55],[1.437,.34,d*.55]],.067]);
    for(let i=-1;i<=1;i++)rivet(hull,brass,[i*.642,.006,d*.606,.076]);
  }
  for(let i=-1;i<=1;i++)box(hull,honey,[[i*.727,.285,0],[.362,.08,1.004],.027]);
  return hull;
}
export function sail(g,[x,y,z,r=1,c=milk]){
  const cloth=group(g,'三角帆',[x,y,z]);cloth.scale.setScalar(r);
  rod(cloth,oak,[[0,0,0],[0,2.305,0],.057]);
  rod(cloth,honey,[[-1.041,.399,0],[1.085,.399,0],.057]);
  for(const d of sides){
    const h=2.175-(d<0?.385:0);
    prism(cloth,d>0?c:pearl,[[[.084*d,h],[1.052*d,.497],[.084*d,.497]],.034,[0,0,0]]);
    rod(cloth,d>0?red:green,[[.086*d,h,.043],[1.056*d,.493,.043],.032]);
  }
  flag(cloth,[0,2.558,0,.547]);return cloth;
}
export function scallop(g,[x,y,z,size=1,c=coral]){
  const fan=group(g,'扇贝',[x,y,z]);fan.scale.setScalar(size);
  for(let i=-3;i<=3;i++){
    const a=i*.304,r=.477-.012*Math.abs(i);
    blob(fan,i%2?c:0xffc694,[[Math.sin(a)*r,Math.cos(a)*r,.078*Math.cos(a)],[.179,r,.141],[0,0,-a],10]);
  }
  blob(fan,milk,[[0,.076,.151],[.206,.14,.117]]);return fan;
}
export function conch(g,[x,y,z,size=1]){
  const shell=group(g,'鹦鹉螺',[x,y,z]);shell.scale.setScalar(size);
  blob(shell,pearl,[[0,0,0],[.844,.78,.626],null,24]);
  const spiral=[];
  for(let i=0;i<=50;i++){
    const a=i*.274,r=.04+i*.016;
    spiral.push([r*Math.cos(a),r*.926*Math.sin(a),.63*Math.sqrt(Math.max(0,1-r*r/.72))]);
  }
  thread(shell,coral,[spiral,.056,62]);
  drum(shell,sand,[[.648,-.39,0],.459,.215,.89,15,[0,0,-2.114]]);
  torus(shell,honey,[[1.017,-.628,0],.431,.065,[0,Math.PI/2,.531]]);return shell;
}
export function crab(g,[x,y,z,size=1]){
  const body=group(g,'小螃蟹',[x,y,z]);body.scale.setScalar(size);
  blob(body,red,[[0,.36,0],[.657,.389,.518]]);
  for(const d of sides){
    for(let i=0;i<3;i++)thread(body,coral,[[[d*.41,.33,i*.23-.26],[d*.69,.393,i*.318-.32],[d*.873,.057,i*.407-.386]],.056]);
    rod(body,red,[[d*.28,.5,.25],[d*.25,.757,.278],.077]);
    blob(body,milk,[[d*.25,.774,.283],[.146,.173,.147]]);
    blob(body,navy,[[d*.237,.785,.402],[.079,.103,.069]]);
    rod(body,ruby,[[d*.417,.318,.337],[d*.757,.606,.684],.087]);
    for(const k of sides)blob(body,coral,[[d*.769+k*.103,.686,.684],[.138,.247,.139],[0,0,-k*.506]]);
  }
  return body;
}
export function harborLamp(g,[x,y,z,r=1]){
  const lamp=group(g,'只亮外圈的港灯',[x,y,z]);lamp.scale.setScalar(r);
  drum(lamp,green,[[0,0,0],.432,.493,.14,16]);
  for(const d of sides)rod(lamp,brass,[[d*.39,0,0],[d*.39,.873,0],.042]);
  drum(lamp,navy,[[0,.44,0],.34,.34,.24,21,front]);
  torus(lamp,glow,[[0,.446,.14],.349,.066]);
  torus(lamp,honey,[[0,.446,.16],.186,.041]);rivet(lamp,walnut,[0,.446,.154,.112]);
  drum(lamp,red,[[0,.926,0],.115,.518,.319,16]);torus(lamp,brass,[[0,1.213,0],.167,.046]);
  return lamp;
}
export function pool(g,[w,d,h=.526]){
  box(g,green,[[0,h*.5-.041,0],[w,h,d],.121]);
  box(g,azure,[[0,h+.011,0],[w-.084,.099,d-.093],.047]);
  for(const s of sides){
    box(g,pearl,[[s*(w-.093)*.5,h,0],[.116,.222,d],.043]);
    box(g,honey,[[0,h,s*(d-.117)*.5],[w,.188,.114],.035]);
  }
}
export function steps(g,[x,y,z,w=1.63,n=6]){
  const ramp=group(g,'跳板',[x,y,z]);
  for(const d of sides)box(ramp,walnut,[[d*w*.419,0,n*.153],[.093,.141,n*.318],.023]);
  for(let i=0;i<n;i++)box(ramp,i%2?honey:0xf3c885,[[0,.089,i*.314],[w,.127,.29],.031]);return ramp;
}
