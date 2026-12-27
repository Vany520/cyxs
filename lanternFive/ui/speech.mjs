import {Vector3,MathUtils} from 'three';
import {el,icon} from '../../lanternBox/ui/ink.mjs';
import {moods} from '../core/conversation.mjs';
import {siteAt} from '../core/motion.mjs';
import {roles} from '../core/session.mjs';

const lifetime=5.6,margin=10,pad=7,headHeight=2.58;
function layout(node,v,bounds){
  const {left,right,top,bottom}=bounds;
  const w=node.offsetWidth,h=node.offsetHeight;
  const x=MathUtils.clamp((v.x+1)*innerWidth/2-w/2,left,right-w);
  const y=MathUtils.clamp((1-v.y)*innerHeight/2-h,top,bottom-h);
  return {x,y,w,h,node};
}
function place(a,others,bounds){
  const {top,bottom}=bounds;
  for(const b of others){
    if(a.x+a.w+pad<b.x||b.x+b.w+pad<a.x||a.y+a.h+pad<b.y||b.y+b.h+pad<a.y)continue;
    const y=b.y-a.h-pad;
    if(y>=top)a.y=y;
    else if(b.y+b.h+pad+a.h<=bottom)a.y=b.y+b.h+pad;
    else{a.node.hidden=true;return}
  }
  a.node.style.transform=`translate(${Math.round(a.x)}px,${Math.round(a.y)}px)`;
  others.push(a);
}
function message(node,m){
  if(node.dataset.seq===String(m.seq))return;
  Object.assign(node.dataset,{kind:m.kind,seq:m.seq});
  const shape=m.mood?moods[m.mood][1]:m.kind==='share'?'book-open':'';
  node.innerHTML=`<b>${roles[m.seat]}</b>${shape?icon(shape):''}<span></span>`;
  node.querySelector('span').textContent=m.text;
}
function bounds(){
  let right=innerWidth-margin,bottom=innerHeight-80;
  if(!el('puzzle').hidden){
    const rect=el('puzzle').getBoundingClientRect();
    if(rect.left>innerWidth/3)right=rect.left-margin;
    else bottom=rect.top-margin;
  }
  const bar=el('together').getBoundingClientRect().bottom;
  return {top:Math.max(bar,el('talk').getBoundingClientRect().bottom)+margin,left:margin,right,bottom};
}
function marker(node,{w,seat,level},target){
  const b=w.beacon,site=siteAt(level,b.key,w.states[w.current]);
  if(node.dataset.seq!==String(b.seq)||node.dataset.seat!==String(seat)){
    Object.assign(node.dataset,{seq:b.seq,seat});
    node.disabled=b.seat===seat;
    node.title=node.disabled?'已标记':'回应：我看到了！';
    node.innerHTML=`${icon('flag')}<span>${site.name}</span>${node.disabled?'':icon('check-check')}`;
  }
  node.hidden=false;target.fromArray(site.focus);target.y+=.32;
}
export function projectSpeech(session,camera){
  const v=new Vector3(),balloons=[el('speech0'),el('speech1')],pin=el('beacon');
  function reset(){
    for(const node of [...balloons,pin]){node.hidden=true;delete node.dataset.seq;node.replaceChildren()}
  }
  function speech({level,models}){
    const {world:w,seat}=session,last=w.thread.at(-1);
    if(!w.beacon&&(!last||last.epoch!==w.epoch||w.elapsed-last.at>lifetime)){
      if(!pin.hidden||balloons.some(n=>!n.hidden))reset();
      return;
    }
    const area=bounds(),boxes=[];
    if(w.beacon&&el('chat').hidden){
      marker(pin,{w,seat,level},v);place(layout(pin,v.project(camera),area),boxes,area);
    }else pin.hidden=true;
    for(const i of [last.seat,1-last.seat]){
      const node=balloons[i],m=w.thread.findLast(t=>t.seat===i&&t.epoch===w.epoch);
      node.hidden=!m||w.elapsed-m.at>lifetime||m.kind==='mark'||!el('chat').hidden;
      if(node.hidden)continue;
      message(node,m);
      v.set(0,headHeight,0).applyMatrix4(models[i].matrixWorld).project(camera);
      place(layout(node,v,area),boxes,area);
    }
  }
  speech.reset=reset;return speech;
}
