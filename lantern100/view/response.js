import {box,star,torus,group,flat,brass,ice,glow} from './craft.js';
import {padPoint,side} from '../core/book.mjs';
import {preview} from '../core/devices.mjs';
import {taskAt} from '../core/game.mjs';
import {xyz,lights} from './routes.js';

function pose(arm,name,{pos,opening,time,turn,rest,done}){
  const swing=Math.sin(time*.037),spin=.63*pos+opening*1.54;
  if(name==='lamp'){arm.rotation.y=-1.1-1.6*opening;return}
  if(['winch','spool','shutter','gear','wheel'].includes(name)){arm.rotation.z=-spin;return}
  if(['fan','windmill'].includes(name)){arm.rotation.z=spin+time*(done?.043:.011);return}
  if(['prism','shelf','camera','signal','track','sail','mirror'].includes(name)){
    arm.rotation.y=(pos%5-1.5)*.434+opening*.44;return;
  }
  if(['bell','screen','pocket','paper','board','harp'].includes(name)){
    arm.rotation.x=(done?-.43:-.193)+swing*.123;return;
  }
  if(name==='scale'){arm.rotation.z=turn*(1-opening);return}
  if(name==='bolt'){arm.position.x=rest.x+opening*.343;return}
  if(name==='chart'){arm.rotation.z=done?0:-.883+pos*.873;return}
  if(['lever','valve','sluice','oar'].includes(name)){arm.rotation.z=Math.sin(spin+.45)*.694;return}
  if(name==='cart'||name==='crab'){arm.position.x=rest.x+opening*.571+swing*.12;return}
  if(name==='stamp'||name==='spring'){arm.position.y=rest.y-.232*Math.sin(opening*Math.PI);return}
  if(name==='magnet'){arm.rotation.z=-turn;return}
  if(name==='ivory'||name==='ebony'){arm.position.y=rest.y+.083*(pos%4)+.076*swing;return}
  if(name==='pane')return;
  arm.position.y=rest.y+(done?0:.045*swing);arm.rotation.z=.089*Math.sin(spin)+opening*.133;
}
export function mechanism(arm,task){
  const rest=arm.position.clone();
  return (s,{puzzle,done,i})=>{
    const data=puzzle&&!done?preview(puzzle,s.devices[i]):null;
    const pos=data?.pos??done?.choice??0,opening=done?Math.min(1,(s.t-done.at)/51):0;
    const target=puzzle?.target??puzzle?.goal??2;
    const turn=Math.max(-.437,Math.min(.437,(Number.isFinite(target)?target-pos:1)*.135));
    pose(arm,task.prop,{pos,opening,time:s.t,turn,rest,done});
  };
}
function mat(root,i){
  const g=group(root,'踏点'),rim=torus(g,brass,[[0,.054,0],.437,.048,flat]);
  const tick=star(g,lights[i],[[0,.075,0],.26,5]);tick.rotation.x=-Math.PI/2;
  return {g,rim,tick};
}
function indicators(root,i){
  const g=group(root,'回路预览');
  const bars=Array.from({length:4},(_,j)=>{
    const x=(j-1.5)*.301;
    const gem=box(g,brass,[[x,0,0],[.217,.214,.137],.05]);
    const light=star(g,lights[i],[[x,.214,0],.082]);return {gem,light};
  });
  return {g,bars};
}
function steps(root,l,i){
  const pads=Array.from({length:4},()=>mat(root,i));
  return (s,t)=>{
    const p=t?.task.puzzle,run=p?.kind==='steps'?p.route:[];
    pads.forEach(({g,rim,tick},j)=>{
      g.visible=run.includes(j);if(!g.visible)return;
      const point=padPoint(l,{row:t.row,seat:i},j);g.position.fromArray(xyz(point));
      const used=s.devices[i].moves.includes(j),next=run[s.devices[i].moves.length]===j;
      tick.visible=used;rim.material=next?lights[i]:used?glow:ice;
      rim.scale.setScalar(next?.403+.055*Math.sin(s.t/14):.343);
    });
  };
}
const electrical=['switch','circuit','weight','fork'];
export function feedback(root,l,i){
  const walk=steps(root,l,i),readout=indicators(root,i);
  return s=>{
    const t=taskAt(s,i),p=t?.active?t.task.puzzle:null;
    walk(s,t?.active?t:null);readout.g.visible=!!p&&electrical.includes(p.kind);
    if(!readout.g.visible)return;
    const point=l.nodes[t.row][i],d=preview(p,s.devices[i]);
    readout.g.position.set(point.x+side(i)*.647,point.y+1.974,point.z-1.633);
    readout.bars.forEach(({gem,light},j)=>{
      gem.visible=j<d.labels.length;light.visible=gem.visible&&!!(d.bits&(1<<j));
      gem.material=light.visible?lights[i]:ice;gem.scale.y=light.visible?1.545:.562;
    });
  };
}
