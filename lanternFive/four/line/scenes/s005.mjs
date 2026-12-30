import {bake,blob,box,brass,cast,copper,cream,deep,dial,drum,front,group,handle,hot,navy,oak,place,plaque,
  red,rod,scarlet,sides,star,switchText,teal,torus,wallText,moveTo} from './parts.mjs';
import {workshop} from './workshop.mjs';
import {horizon,floor} from './horizon.mjs';
import {depot,slots} from './dispatch.mjs';
import {town,repeater} from './miniature.mjs';
import {limit} from '../rules/town.mjs';

function printer(g,at){
  const strip=group(g,'行车纸带',at);
  box(strip,cream,[[0,0,0],[2.087,.326,.108],.052]);
  for(const d of sides)drum(strip,copper,[[d*1.017,0,.031],.083,.083,.391,14]);
  const cells=Array.from({length:limit},(_,i)=>{
    const cell=group(strip,'指向',[(i-4)*.205,0,.061]);
    box(cell,navy,[[0,-.012,.006],[.032,.132,.022]]);
    for(const d of sides)rod(cell,navy,[[d*.061,.008,0],[0,.082,0],.019]);
    bake(cell);return cell;
  });
  bake(strip);
  return ({s})=>cells.forEach((n,i)=>{
    n.visible=i<s.script.length;
    if(n.visible)n.rotation.z='ULDR'.indexOf(s.script[i])*Math.PI/2;
  });
}
function directions(g){
  box(g,deep,[[0,.523,-1.873],[5.384,1.056,3.924],.148]);
  for(const y of [.146,.957])box(g,brass,[[0,y,.081],[5.232,.051,.062]]);
  box(g,navy,[[0,.915,.101],[2.623,1.651,.23],.093]);
  const keys=[['up','↑',0,1.142],['left','←',-.424,.927],['right','→',.424,.927],['down','↓',0,.72]];
  for(const [a,sign,x,y] of keys)dial(g,a,[[x,y,.263],.169,teal,sign]);
  dial(g,'back',[[-.862,.922,.259],.165,copper,'退']);
  dial(g,'clear',[[.862,.922,.259],.165,scarlet,'清']);
  return printer(g,[0,1.553,.288]);
}
function winch(g){
  box(g,teal,[[0,1.073,-.339],[1.774,2.117,.716],.153]);
  const crank=handle(g,'pivot',[0,1.398,.126]);
  place(crank,'cog',{size:.0097});
  rod(crank,brass,[[0,0,.098],[.378,.041,.093],.056]);
  rod(crank,red,[[.378,.043,.088],[.379,.045,.267],.074]);bake(crank);
  const span=group(g,'桥架',[-.614,2.143,-.279]);
  rod(g,brass,[[-.614,1.651,-.283],[-.614,2.215,-.283],.071]);
  box(span,copper,[[.608,.034,0],[1.316,.123,.567],.036]);
  for(let j=0;j<=6;j++)rod(span,brass,[[j*.191,.072,.279],[j*.191,.289,.279],.021]);
  rod(span,brass,[[0,.289,.279],[1.146,.289,.279],.024]);bake(span);
  const state=switchText(g,['吊桥升起','吊桥落下'],[[0,1.983,.033],1.037,.202]);
  return frame=>{
    const {s}=frame;state(s.bridge);
    span.rotation.z=moveTo(span.rotation.z,s.bridge?0:1.119,frame);
    crank.rotation.z=moveTo(crank.rotation.z,s.bridge?Math.PI:0,frame);
  };
}
function motor(g){
  box(g,scarlet,[[0,1.048,-.406],[2.163,1.984,.844],.163]);
  const winding=handle(g,'wind',[-.306,1.225,.227]);
  for(const d of sides)torus(winding,brass,[[d*.174,0,0],.147,.05]);
  drum(winding,brass,[[0,0,-.079],.079,.064,.286,16,front]);bake(winding);
  const start=dial(g,'run',[[.464,1.232,.165],.223,teal,'发']);
  const show=printer(g,[0,1.821,.153]);
  const van=cast(g,'van',[[0,2.029,-.366],1.523]);
  const board=repeater(g);
  const ticks=Array.from({length:3},(_,i)=>{
    const dot=group(g,'刻度',[-.741,.84-i*.167,.094]);
    blob(dot,hot,[[0,0,0],[.067,.068,.062],null,9]);return dot;
  });
  return frame=>{
    const {s}=frame;show(frame);start.visible=s.wound===3;
    van.visible=!s.wound;board(frame);
    ticks.forEach((n,i)=>{n.visible=s.wound>i});
    winding.rotation.z=moveTo(winding.rotation.z,s.wound*1.765,frame);
    van.getObjectByName('spring').rotation.y=winding.rotation.z;
  };
}
function vault(g){
  box(g,navy,[[0,1.272,-.421],[1.982,2.55,.811],.174]);
  place(g,'porthole',{at:[0,1.731,.022],size:.0134});
  drum(g,teal,[[0,1.736,.102],.527,.527,.071,32,front]);
  const plate=handle(g,'retrieve',[0,1.669,.188]);
  drum(plate,copper,[[0,0,0],.445,.456,.091,30,front]);
  drum(plate,hot,[[0,0,.038],.324,.334,.056,30,front]);
  drum(plate,copper,[[.081,.072,.067],.282,.292,.052,30,front]);
  star(plate,hot,[[.144,.104,.102],.112,5]);bake(plate);
  plaque(g,'月牙邮局',[[0,2.713,-.231],1.524,.392]);
  return frame=>{plate.visible=frame.s.delivered&&!frame.s.done};
}
export function build({level}){
  const {root,posts:p,animate,complete}=workshop(level);
  root.userData.gaze.map=[0,1.884,-1.7];
  horizon(root,5);floor(root,level.size,[0xac7049,0xb77d49,oak]);
  animate(depot(root),town(p.map),directions(p.map),winch(p.bridge),motor(p.motor),vault(p.vault));
  slots(group(p.sorter,'失物格',[0,1.188,-.362]),3);
  return complete({map:[0,1.554,.393],motor:[0,.621,.104],bridge:[0,.695,.116],vault:[0,.768,.129],sorter:[0,1.048,.065]});
}
