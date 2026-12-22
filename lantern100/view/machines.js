import {box,drum,rod,torus,star,group,bake,flat,sides,spindle,brass,milk,glow,ice,oak,ink,
  jade,mint,honey,rust,rose,red,front,bloom} from './craft.js';
import {level,seats,side,station} from '../core/book.mjs';
import {objective,taskAt} from '../core/game.mjs';
import {preview} from '../core/devices.mjs';
import {items} from '../core/format.mjs';
import {prop} from './props.js';
import {lights,xyz} from './routes.js';
import {ivory} from './recital.js';
import {valve,postbox} from './post.js';
import {pane} from './train.js';
import {chart} from './return.js';
import {tools} from './tools.js';
import {decor} from './fixtures.js';
import {feedback,mechanism} from './response.js';

function lamp(g,arm){
  drum(g,brass,[[0,.102,0],.491,.554,.206]);
  rod(g,oak,[[0,.1,0],[0,1.22,0],.067]);arm.position.y=1.166;
  rod(arm,brass,[[0,.017,0],[.512,.46,0],.084]);
  drum(arm,jade,[[.712,.349,0],.178,.471,.53,20,[0,0,.63]]);
  drum(arm,glow,[[.871,.104,0],.461,.456,.043,20,[0,0,.63]]);
}
function shutter(g,arm){
  for(const d of sides)box(g,oak,[[d*.58,.79,0],[.136,1.69,.147],.031]);
  for(let j=0;j<6;j++)box(g,honey,[[0,.143+.247*j,0],[1.113,.208,.085],.032,[.29,0,0]]);
  arm.position.set(.04,.774,.159);spindle(arm,[0,0,0],.331);
}
function gauge(g,arm){
  drum(g,oak,[[0,.327,0],.171,.289,.65,10]);
  arm.position.y=.804;spindle(arm,[0,0,0],.525);
  rod(arm,red,[[0,0,.122],[0,.485,.122],.061]);
}
const fixtures={
  ...tools,...decor,
  shutter,lamp,winch:gauge,wheel:gauge,ivory,ebony:ivory,slot:postbox,sluice:valve,valve,pane,chart,
  quilt:g=>{box(g,mint,[[0,.108,0],[1.49,.212,1.08],.103]);bloom(g,milk,[0,.22,0,.353,-1.57])},
  sand:g=>{for(const d of sides)box(g,rust,[[d*.561,.09,0],[.161,.17,1.186],.079]);prop(g,'flag',[[0,.497,0],.815])}
};
export function instrument(parent,task){
  const g=group(parent,'机关_'+task.prop),arm=group(g,'活动部件');
  const shape=fixtures[task.prop];
  if(shape)shape(g,arm,task);
  else if(Object.hasOwn(items,task.prop))prop(arm,task.prop,[[0,.631,0],1.057]);
  else throw Error('缺少机关模型 '+task.prop);
  bake(g);bake(arm);return {g,arm};
}
function fixture(root,l,{task,i,k}){
  const {g,arm}=instrument(root,task),round=l.rounds[k],a=round.lead;
  const animate=mechanism(arm,task);
  if(task.prop===task.item)arm.visible=false;
  const cargo=task.item?prop(root,task.item,[[0,0,0],1.21]):null;
  const ring=torus(g,brass,[[0,.034,0],.714,.035,flat]);
  return s=>{
    const done=s.places.find(v=>v.stage===k&&v.i===i),current=s.stage===k;
    g.visible=k<=s.stage&&(!done||s.stage===k||done.row!==s.stage||s.stage===l.rounds.length);
    if(s.finishAt!=null&&['farewell','reunion','quilt'].includes(l.event))g.visible=false;
    const row=done?.row??(current?taskAt(s,i).row:k+Number(a!==2&&a!==i));
    const coord=station(l,k,i,row);
    g.position.set(coord.x+.686*side(i),coord.y,coord.z-.221);g.rotation.y=-side(i)*.53;
    const actual=current?taskAt(s,i).task.puzzle:null;
    animate(s,{puzzle:actual,done,i});
    ring.material=done?glow:lights[i];
    if(!cargo)return;
    const picked=s.cats[i].item===task.item;
    cargo.visible=!!done||(current&&taskAt(s,i).active&&!picked);
    if(l.event==='spin')cargo.visible=!picked&&!s.stage;
    if(l.event==='quilt'&&!i&&(s.finishAt!=null||picked))cargo.visible=false;
    if(l.event==='rack'&&done)cargo.visible=false;
    if(l.event==='farewell'&&s.finishAt!=null)cargo.visible=false;
    if(l.event==='reunion'&&done)cargo.visible=false;
    if(done&&round.tasks[1-i].item===task.item&&s.cats[1-i].item===task.item)cargo.visible=false;
    const at=done?coord:l.pockets[row][i];
    cargo.position.set(at.x,at.y+(done?.51:.69+Math.sin(s.t/35)*.072),at.z);
    cargo.rotation.y=done?-.21:.219*Math.sin(s.t/61);
  };
}
function beacon(root,i){
  const g=group(root,'指向'+i),c=lights[i];
  g.userData.overlay=true;
  const foot=torus(g,c,[[0,.061,0],.851,.049,flat]);
  const mark=group(g,'落点');drum(mark,c,[[0,0,0],.234,.011,.332,4]);
  torus(mark,ink,[[0,.16,0],.147,.021,flat]);bake(mark);
  return (s,me)=>{
    const job=objective(s,i),p=job.target;
    g.visible=!!p&&(i===me||s.help[i]);if(!g.visible)return;
    g.position.fromArray(xyz(p));foot.scale.setScalar(.964+.073*Math.sin(s.t/19));
    mark.position.y=(job.near?2.85:1.77)+Math.sin(s.t/26)*.116;mark.rotation.y=s.t/57;
  };
}
export function machinery(root,l){
  const tasks=l.rounds.flatMap((r,k)=>r.tasks.map((task,i)=>fixture(root,l,{task,i,k})));
  tasks.push(...seats.map(i=>feedback(root,l,i)));
  const beacons=seats.map(i=>beacon(root,i));
  return (s,me)=>{tasks.forEach(update=>update(s));beacons.forEach(update=>update(s,me))};
}
