import {T,box,drum,blob,rod,star,torus,sides,staticGroup,group,brass,ink,glow,ice,flat,front,
  red,oak,milk,cocoa,jade,lantern,dialFace,honey,sky,board} from './craft.js';
import {seats,side,station} from '../core/book.mjs';
import {FPS} from '../core/game.mjs';
import {preview} from '../core/devices.mjs';
import {prop} from './props.js';

export function depart(s,i){
  if(s.finishAt==null)return 0;
  return side(i)*Math.min(1,(s.t-s.finishAt)/(2*FPS))**2*1.894;
}

const glass=new T.MeshBasicMaterial({color:0xb5eefc,transparent:true,opacity:.22,depthWrite:false});
const paint=[0x963749,0x145878];
export function wagon(g,{w,d},j){
  box(g,paint[j%2],[[0,-.921,0],[w,1.815,d],.19]);board(g,'pale',[w,d]);
  for(const x of sides){
    for(const z of sides){
      drum(g,ink,[[x*w*.335,-1.84,z*(d*.5-.19)],.537,.537,.253,19,front]);
      torus(g,brass,[[x*w*.335,-1.84,z*(d*.5-.31)],.397,.04]);
    }
    box(g,brass,[[x*(w/2-.091),.015,0],[.122,.096,d-.173],.044]);
    box(g,glow,[[x*.335*w,-.848,d*.5],[.449,.634,.138],.061]);
  }
  for(const y of [-.264,-1.408])box(g,brass,[[0,y,0],[w+.035,.074,d+.03],.03]);
  star(g,brass,[[0,-.826,d*.5],.416,5]);
}
export function pane(g,arm){
  box(g,glass,[[0,1.078,0],[1.441,1.702,.036]]);
  for(const d of sides){
    box(g,oak,[[d*.765,1.029,0],[.128,2.076,.123],.037]);
    box(g,brass,[[0,1.046+d*.957,0],[1.641,.105,.158],.026]);
  }
  arm.position.set(0,1.167,.034);torus(arm,brass,[[0,0,0],.269,.026]);
}
function print(root,l,i){
  const p=station(l,0,i,i),d=side(i),c=i?ice:glow;
  const g=staticGroup(root,'窗上的掌印',[p.x+.658*d,p.y+1.167,p.z-.102]);g.rotation.y=-d*.53;
  blob(g,c,[[0,-.039,.06],[.116,.096,.046]]);
  for(let j=-1;j<=1;j++)blob(g,c,[[j*.112,.108-Math.abs(j)*.03,.073],[.043,.057,.033]]);
  const halo=torus(g,c,[[0,0,.051],.422,.021]);
  return s=>{
    g.visible=s.marks[i]!=null;
    if(g.visible)halo.scale.setScalar(.39+((s.t-s.marks[i])%120)/214);
  };
}
function train(root,d,z){
  const g=staticGroup(root,'夜班车',[d*9.532,-2.78,z]);g.rotation.y=-d*.15;
  for(let j=0;j<6;j++){
    const p=j*4.78-8.8,c=paint[(d+1)/2];
    box(g,c,[[0,.913,p],[2.571,2.292,4.641],.168]);
    box(g,ink,[[0,2.11,p],[2.673,.511,4.681],.244]);
    for(const x of sides){
      box(g,brass,[[x*1.065,2.387,p],[.088,.041,4.529]]);
      box(g,c,[[x*.581,2.384,p],[.771,.063,3.894],.03]);
    }
    for(let j=-3;j<4;j++)box(g,brass,[[0,2.457,p+j*.361],[.446,.069,.125],.022]);
    box(g,brass,[[0,.61,p],[2.606,.073,4.657],.034]);
    for(const dir of sides){
      for(let m=-1;m<2;m++)box(g,glow,[[dir*1.265,1.396,p+m*1.242],[.082,.914,.827],.041]);
      drum(g,ink,[[-d*1.037,-.31,p+dir*1.241],.481,.481,.311,14,[0,0,1.57]]);
    }
  }
  return t=>g.position.z=z+d*((t*2.34)%4.78);
}
function rack(root,l){
  const g=staticGroup(root,'行李架',[0,1.417,-.338]);
  box(g,honey,[[0,0,0],[6.11,.185,1.143],.057]);
  for(const d of sides)rod(g,brass,[[d*2.927,1.38,0],[d*2.927,-.044,0],.058]);
  rod(g,brass,[[-2.927,1.38,0],[2.927,1.38,0],.033]);
  const toy=prop(g,'shark',[[0,.697,0],1.298]);
  const clamp=group(g,'滑环',[0,1.368,0]);torus(clamp,milk,[[0,0,0],.127,.039]);
  const caseBox=prop(g,'case',[[2.182,.46,0],1.058]);
  return s=>{
    const pos=s.open[1]?5:preview(l.rounds[0].tasks[0].puzzle,s.devices[0]).pos;
    const mounted=s.open[1]||s.cats[0].item&&s.devices[0].moves.length;
    clamp.visible=toy.visible=!!mounted;
    toy.position.x=clamp.position.x=1.428-pos*.679;
    toy.rotation.z=.04*Math.sin(s.t*.062);g.rotation.z=(pos-5)*.061;
    const f=s.open[0]?Math.min(1,(s.t-s.places[1].at)/93):0;
    caseBox.position.x=2.182-f*2.008;
    g.position.z=-.338+f*(l.rows[1].z-1.951);g.position.y=1.417-f*.407;
  };
}
export function railway(root,l){
  const a=l.rows.at(-1),g=staticGroup(root,'午夜列车',[a.x,a.y,a.z-2.991]);
  const cars=sides.map(d=>train(root,d,a.z-3.777));
  const marks=l.event==='windowKnock'?seats.map(i=>print(root,l,i)):[];
  const luggage=l.event==='rack'?rack(root,l):null;
  dialFace(g,[0,3.528,.042],1.06);
  for(const d of sides){
    const x=d*4.68;
    box(g,ink,[[x,.32,0],[.361,7.19,.395],.103]);
    rod(g,brass,[[x,.903,0],[d*2.044,3.599,0],.112]);lantern(g,[x,3.992,0]);
    for(let j=-3;j<=4;j++){
      const h=1.61-j*2.309;
      box(g,oak,[[d*3.096,-2.486,h+8.86],[4.095,.207,.373],.061]);
    }
    for(const f of sides)box(g,brass,[[d*3.096+f*1.286,-2.331,6.82],[.196,.19,24],.056]);
  }
  box(g,jade,[[0,3.68,-.133],[9.75,.414,.466],.131]);
  return s=>{cars.forEach(f=>f(s.t/FPS));marks.forEach(f=>f(s));luggage?.(s)};
}
