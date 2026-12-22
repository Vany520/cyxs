import {level,num,seats} from '../core/book.mjs';
import {items} from '../core/format.mjs';
import {score,names,objective,taskAt,ghost} from '../core/game.mjs';
import {choices,solution} from '../core/devices.mjs';
import {viewport} from '../../display.js';
import {$,icon,write,toast} from './common.js';

let previous='';
export function identify(v,i){
  const {s,solo}=v,boat=!!s.boat,l=level(s.id);
  write('level',`${num(l.index)}　${l.name}`);write('role',boat&&solo?'双桨':names[i]);
  write('room',solo?'单人':v.room);$('personal').innerHTML=icon(i?'moon':'sun');
  $('hud').dataset.seat=i;$('chat').hidden=solo;$('swap').hidden=!solo||boat;
  $('moves').hidden=$('stick').hidden=boat;$('oars').hidden=!boat;
  $('leftOar').hidden=!solo&&i!==0;$('rightOar').hidden=!solo&&i!==1;
  $('fork').hidden=true;previous='';
}
function deviceView(d){
  const key=JSON.stringify(d);
  if(key===previous)return;previous=key;
  const box=$('choices');box.hidden=!d;if(!d){box.replaceChildren();return}
  const tabs=d.labels.map((name,j)=>`<button data-act="${choices[j]}" aria-pressed="${!!(d.bits&1<<j)}">${name}</button>`);
  const undo=`<button data-act="undo" title="撤回一步" aria-label="撤回一步" ${d.undo?'':'disabled'}>${icon('rotate-ccw')}</button>`;
  const ready=`<button data-act="call" class="primary" title="确认" aria-label="确认" ${d.ok?'':'disabled'}>${icon('check')}</button>`;
  box.innerHTML=`<div class="readout ${d.error?'miss':''}"><b>${d.label}</b> ${d.text}</div><div class="adjust">${undo}${tabs.join('')}${ready}</div>`;
}
function arrow(job,view){
  const el=$('targetArrow');
  if(!job.target){el.hidden=true;return}
  let [x,y,z]=view.project(job.target);
  if(z<=1&&x>.07&&x<.93&&y>.15&&y<.82){el.hidden=true;return}
  const {width:w,height:h}=viewport;
  x=(x-.5)*(z>1?-1:1);y=(y-.5)*(z>1?-1:1);
  const norm=Math.max(Math.abs(x)/.387,Math.abs(y)/.246,.001);
  el.hidden=false;el.style.left=(.5+x/norm)*w-16+'px';el.style.top=(.5+y/norm)*h-16+'px';
  el.style.transform=`rotate(${Math.atan2(x*w,-y*h)}rad)`;
}
function hint(s,i,job,solo){
  if(s.finishAt!=null)return '';
  if(s.flight)return {spin:'牵紧，转一圈',toss:'向星形软垫落下',pull:'这次换你接住我'}[s.flight.name];
  if(job.kind==='wait'&&solo)return '换'+names[1-i]+'来接应';
  if(job.device?.ok)return '已对齐';
  if(job.device?.error)return '这一步没对上';
  if(job.near)return '已到位';
  if(job.kind==='travel')return '搭档替你铺好了路';
  if(ghost(s))return '光痕来自另一岸';
  return '';
}
export function hud(v,i,view){
  const {s,solo}=v,p=s.cats[i],l=level(s.id),job=objective(s,i),b=s.boat;
  $('hud').classList.toggle('sceneOnly',!!s.flight||s.finishAt!=null);
  write('stars',score(s).join('/'));write('job',job.title);write('hint',hint(s,i,job,solo));write('action',job.action);
  $('carried').hidden=!p.item;if(p.item)write('carried',items[p.item]);
  const progress=b?b.d/118:(s.open[0]+s.open[1]+p.pad)/(l.rounds.length*3);
  $('progress').style.width=progress*100+'%';$('jump').classList.toggle('air',!!p.extra);
  $('dash').classList.toggle('cool',!!p.cool||(!p.on&&!p.airDash));
  $('call').classList.toggle('ready',job.near);$('swap').classList.toggle('ready',job.kind==='wait'&&!s.flight);
  if(b){
    $('fork').hidden=b.d<17||b.d>=37;write('marks',b.marks.map(m=>m?m<0?'左':'右':'·').join(' / '));
    if(!$('fork').hidden){
      for(const [direction,value] of [['left',-1],['right',1]]){
        $('fork').querySelector(`[data-fork=${direction}]`).setAttribute('aria-pressed',b.marks[i]===value);
      }
      if(b.marks[0]&&b.marks[1])write('job',b.marks[0]===b.marks[1]?b.marks[0]<0?'一起去荷灯湾':'一起去星鱼湾':'分岔口 · 随船头转向');
    }
  }
  deviceView(job.near?job.device:null);arrow(job,view);
}
export function help(s,i){
  const job=objective(s,i);
  if(job.kind==='hook'&&job.near)return toast('将钩头转向星形扣，再抛钩');
  if(job.kind!=='device'||!job.near)return toast(job.title);
  const cmd=solution(taskAt(s,i).task.puzzle,s.devices[i])[0];
  const label=cmd==='undo'?'撤回一步':job.device.labels[choices.indexOf(cmd)]||'确认';toast('下一步 · '+label);
}
